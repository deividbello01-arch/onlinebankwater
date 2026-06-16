// Helper de Formateo de Moneda (Pesos Dominicanos)
function formatDOP(amount) {
  return new Intl.NumberFormat('es-DO', {
    style: 'currency',
    currency: 'DOP'
  }).format(amount);
}

// Lógica de Teclado Numérico Virtual para Login
document.addEventListener('DOMContentLoaded', () => {
  const pinInput = document.getElementById('pin');
  const pinDisplay = document.getElementById('pin-display');
  const keys = document.querySelectorAll('.keypad-key');
  const clearKey = document.getElementById('keypad-clear');
  const deleteKey = document.getElementById('keypad-delete');

  if (pinInput && keys) {
    keys.forEach(key => {
      key.addEventListener('click', () => {
        const val = key.getAttribute('data-value');
        if (pinInput.value.length < 4) {
          pinInput.value += val;
          updatePinDisplay();
        }
      });
    });
  }

  if (clearKey) {
    clearKey.addEventListener('click', () => {
      pinInput.value = '';
      updatePinDisplay();
    });
  }

  if (deleteKey) {
    deleteKey.addEventListener('click', () => {
      pinInput.value = pinInput.value.slice(0, -1);
      updatePinDisplay();
    });
  }

  function updatePinDisplay() {
    if (!pinDisplay) return;
    const len = pinInput.value.length;
    let dots = '';
    for (let i = 0; i < 4; i++) {
      if (i < len) {
        dots += '<span class="inline-block w-3 h-3 mx-1 bg-teal-600 rounded-full animate-ping-once"></span>';
      } else {
        dots += '<span class="inline-block w-3 h-3 mx-1 bg-gray-300 rounded-full border border-gray-400"></span>';
      }
    }
    pinDisplay.innerHTML = dots;
  }
});

// Lógica de Simulador de Amortización (Sistema Francés)
function calcularAmortizacion() {
  const montoInput = document.getElementById('monto');
  const tasaInput = document.getElementById('tasa');
  const plazoInput = document.getElementById('plazo');
  const tableBody = document.getElementById('amortizacion-body');
  const resultCard = document.getElementById('resultado-simulacion');
  
  if (!montoInput || !tasaInput || !plazoInput || !tableBody || !resultCard) return;

  const monto = parseFloat(montoInput.value);
  const tasaAnual = parseFloat(tasaInput.value);
  const plazo = parseInt(plazoInput.value);

  // Validaciones
  if (isNaN(monto) || monto <= 0) {
    alert("Por favor, ingrese un monto de préstamo válido.");
    return;
  }
  if (isNaN(tasaAnual) || tasaAnual <= 0) {
    alert("Por favor, ingrese una tasa de interés válida.");
    return;
  }
  if (isNaN(plazo) || plazo <= 0) {
    alert("Por favor, seleccione un plazo válido.");
    return;
  }

  const tasaMensual = (tasaAnual / 12) / 100;
  const n = plazo;
  
  // Fórmula Francesa: A = P * (r * (1+r)^n) / ((1+r)^n - 1)
  let cuotaMensual = 0;
  if (tasaMensual === 0) {
    cuotaMensual = monto / n;
  } else {
    cuotaMensual = monto * (tasaMensual * Math.pow(1 + tasaMensual, n)) / (Math.pow(1 + tasaMensual, n) - 1);
  }

  let balanceRestante = monto;
  let totalInteres = 0;
  let html = '';

  for (let i = 1; i <= n; i++) {
    const interesPeriodo = balanceRestante * tasaMensual;
    const capitalAmortizado = cuotaMensual - interesPeriodo;
    balanceRestante -= capitalAmortizado;
    
    // Asegurar que el último balance sea exactamente 0
    let balanceMostrado = balanceRestante;
    if (i === n) {
      balanceMostrado = 0;
    }

    totalInteres += interesPeriodo;

    html += `
      <tr class="hover:bg-slate-50 transition-colors border-b border-slate-100">
        <td class="px-6 py-4 text-sm font-semibold text-slate-600 text-center">${i}</td>
        <td class="px-6 py-4 text-sm font-medium text-slate-900">${formatDOP(cuotaMensual)}</td>
        <td class="px-6 py-4 text-sm text-red-600">${formatDOP(interesPeriodo)}</td>
        <td class="px-6 py-4 text-sm text-emerald-600">${formatDOP(capitalAmortizado)}</td>
        <td class="px-6 py-4 text-sm text-slate-500 font-mono">${formatDOP(balanceMostrado)}</td>
      </tr>
    `;
  }

  const pagoTotal = cuotaMensual * n;

  // Actualizar Resumen
  document.getElementById('resumen-cuota').innerText = formatDOP(cuotaMensual);
  document.getElementById('resumen-interes').innerText = formatDOP(totalInteres);
  document.getElementById('resumen-total').innerText = formatDOP(pagoTotal);

  // Inyectar en tabla
  tableBody.innerHTML = html;

  // Mostrar resultados con transición
  resultCard.classList.remove('hidden');
  resultCard.scrollIntoView({ behavior: 'smooth' });
}

// Imprimir Comprobante Digital
function imprimirComprobante() {
  window.print();
}
