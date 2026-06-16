const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'data', 'database.json');

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: 'waterbank_secret_key_dominicano_2026',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false } // Para desarrollo local http
}));

// Configuración EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Helpers para base de datos
function readDatabase() {
  try {
    const data = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error("Error al leer la base de datos:", error);
    return { clientes: [] };
  }
}

function writeDatabase(data) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    console.error("Error al escribir en la base de datos:", error);
  }
}

// Middleware de autenticación
function requireLogin(req, res, next) {
  if (req.session && req.session.clientId) {
    return next();
  }
  res.redirect('/login');
}

// Inyectar datos de sesión a todas las vistas dinámicas
app.use((req, res, next) => {
  res.locals.isLogged = req.session && req.session.clientId ? true : false;
  res.locals.clientId = req.session ? req.session.clientId : null;
  res.locals.clientName = req.session ? req.session.clientName : null;
  next();
});

// --- RUTAS ---

// Autologin por ID de Cliente
app.get('/autologin/:clientId', (req, res) => {
  const clientId = req.params.clientId;
  const db = readDatabase();
  const cliente = db.clientes.find(c => c.idClient === clientId);
  if (cliente) {
    req.session.clientId = cliente.idClient;
    req.session.clientName = cliente.nombre;
    res.redirect('/dashboard');
  } else {
    res.redirect('/');
  }
});

// Landing Page
app.get('/', (req, res) => {
  res.render('index');
});

// GET Login
app.get('/login', (req, res) => {
  if (req.session && req.session.clientId) {
    return res.redirect('/dashboard');
  }
  res.render('login', { error: null });
});

// POST Login
app.post('/login', (req, res) => {
  const { idClient, pin } = req.body;
  const db = readDatabase();
  const cliente = db.clientes.find(c => c.idClient === idClient && c.pin === pin);

  if (cliente) {
    req.session.clientId = cliente.idClient;
    req.session.clientName = cliente.nombre;
    res.redirect('/dashboard');
  } else {
    res.render('login', { error: 'Código de Cliente o PIN de seguridad incorrecto.' });
  }
});

// GET Logout
app.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Error al cerrar sesión:", err);
    }
    res.redirect('/');
  });
});

// GET Dashboard
app.get('/dashboard', requireLogin, (req, res) => {
  const db = readDatabase();
  const cliente = db.clientes.find(c => c.idClient === req.session.clientId);
  
  if (!cliente) {
    req.session.destroy();
    return res.redirect('/login');
  }

  res.render('dashboard', { cliente });
});

// GET Simulador
app.get('/simulador', requireLogin, (req, res) => {
  const db = readDatabase();
  const cliente = db.clientes.find(c => c.idClient === req.session.clientId);
  res.render('simulador', { cliente });
});

// POST Simulador - Aprobar Préstamo (Asíncrono)
app.post('/simulador/aprobar', requireLogin, (req, res) => {
  const { cuentaDestino, monto, tipoPrestamo, segurosContratados } = req.body;
  const montoNum = parseFloat(monto);

  if (isNaN(montoNum) || montoNum <= 0) {
    return res.status(400).json({ error: 'El monto del préstamo debe ser mayor a cero.' });
  }

  const db = readDatabase();
  const clienteIndex = db.clientes.findIndex(c => c.idClient === req.session.clientId);
  if (clienteIndex === -1) {
    return res.status(404).json({ error: 'Cliente no encontrado.' });
  }

  const cliente = db.clientes[clienteIndex];
  const cuenta = cliente.cuentas.find(c => c.numeroCuenta === cuentaDestino);

  if (!cuenta) {
    return res.status(400).json({ error: 'La cuenta de destino seleccionada no existe.' });
  }

  // Desembolso: sumamos el balance
  cuenta.saldo += montoNum;

  // Registrar transacción
  const refUnica = 'DES-' + Math.floor(100000 + Math.random() * 900000);
  const nuevaTransaccion = {
    id: refUnica,
    fecha: new Date().toISOString(),
    descripcion: `Desembolso Préstamo ${tipoPrestamo} WaterBank`,
    monto: montoNum,
    tipo: 'Credito',
    estado: 'Completado'
  };
  cliente.transacciones.unshift(nuevaTransaccion);

  // Agregar seguros si se contrataron
  if (segurosContratados && Array.isArray(segurosContratados)) {
    segurosContratados.forEach(seguro => {
      if (!cliente.seguros.includes(seguro)) {
        cliente.seguros.push(seguro);
      }
    });
  }

  // Guardar en la base de datos
  writeDatabase(db);

  res.json({
    success: true,
    mensaje: `¡Préstamo de DOP ${montoNum.toLocaleString('es-DO')} desembolsado con éxito en tu cuenta ${cuenta.numeroCuenta}!`,
    balanceActualizado: cuenta.saldo,
    seguros: cliente.seguros
  });
});

// GET Transferencias
app.get('/transferencias', requireLogin, (req, res) => {
  const db = readDatabase();
  const cliente = db.clientes.find(c => c.idClient === req.session.clientId);
  res.render('transferencias', { cliente, success: null, error: null, comprobante: null });
});

// POST Transferencias
app.post('/transferencias', requireLogin, (req, res) => {
  const { cuentaOrigen, tipoTransferencia, bancoDestino, cuentaDestino, nombreBeneficiario, monto, concepto } = req.body;
  const montoNum = parseFloat(monto);

  const db = readDatabase();
  const clienteIndex = db.clientes.findIndex(c => c.idClient === req.session.clientId);
  const cliente = db.clientes[clienteIndex];

  // Encontrar la cuenta de origen
  const cOrigen = cliente.cuentas.find(c => c.numeroCuenta === cuentaOrigen);

  if (!cOrigen) {
    return res.render('transferencias', {
      cliente,
      success: null,
      error: 'La cuenta de origen seleccionada no existe.',
      comprobante: null
    });
  }

  // Validaciones
  if (isNaN(montoNum) || montoNum <= 0) {
    return res.render('transferencias', {
      cliente,
      success: null,
      error: 'El monto ingresado debe ser mayor que cero.',
      comprobante: null
    });
  }

  if (cOrigen.saldo < montoNum) {
    return res.render('transferencias', {
      cliente,
      success: null,
      error: 'Fondos insuficientes en la cuenta seleccionada.',
      comprobante: null
    });
  }

  // Procesar transferencia: restar balance
  cOrigen.saldo -= montoNum;

  // Registrar transacción en el cliente emisor
  const refUnica = 'REF-' + Math.floor(100000 + Math.random() * 900000);
  const desc = `Transferencia ${tipoTransferencia === 'mismo' ? 'mismo banco' : 'ACH a ' + (bancoDestino || 'Tercero')} al beneficiario ${nombreBeneficiario}`;
  
  const nuevaTransaccion = {
    id: refUnica,
    fecha: new Date().toISOString(),
    descripcion: desc,
    monto: -montoNum,
    tipo: 'Debito',
    estado: 'Completado'
  };

  cliente.transacciones.unshift(nuevaTransaccion);

  // Si es al mismo banco y la cuenta existe en otro cliente, sumamos
  if (tipoTransferencia === 'mismo') {
    let receptorEncontrado = false;
    for (let c of db.clientes) {
      const cDest = c.cuentas.find(cuenta => cuenta.numeroCuenta === cuentaDestino);
      if (cDest) {
        cDest.saldo += montoNum;
        c.transacciones.unshift({
          id: refUnica,
          fecha: new Date().toISOString(),
          descripcion: `Transferencia recibida de ${cliente.nombre} por concepto de: ${concepto || 'Transferencia'}`,
          monto: montoNum,
          tipo: 'Credito',
          estado: 'Completado'
        });
        receptorEncontrado = true;
        break;
      }
    }
  }

  // Guardar en la base de datos
  writeDatabase(db);

  // Crear datos del comprobante
  const comprobante = {
    referencia: refUnica,
    fecha: new Date().toLocaleString('es-DO', { timeZone: 'America/Santo_Domingo' }),
    cuentaOrigen: cOrigen.numeroCuenta,
    tipoCuentaOrigen: cOrigen.tipo,
    tipoTransferencia: tipoTransferencia === 'mismo' ? 'Mismo Banco' : 'ACH / LBTR',
    bancoDestino: tipoTransferencia === 'mismo' ? 'WaterBank' : bancoDestino,
    cuentaDestino: cuentaDestino,
    beneficiario: nombreBeneficiario,
    monto: montoNum,
    concepto: concepto || 'Transferencia de fondos',
    estado: 'PROCESADA CON ÉXITO'
  };

  res.render('transferencias', {
    cliente,
    success: '¡Transferencia procesada con éxito!',
    error: null,
    comprobante
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`=================================================`);
  console.log(`🚀 WaterBank corriendo localmente en: http://localhost:${PORT}`);
  console.log(`📱 Diseñado con estética premium minimalista de lujo`);
  console.log(`=================================================`);
});
