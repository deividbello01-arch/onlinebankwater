# 🏦 WaterBank - Banco Digital Colegial

Este es un proyecto simulado de banca digital de alta fidelidad estética, diseñado con una interfaz premium para el colegio. Cuenta con un sistema completo de inicio de sesión seguro, panel de cliente, transferencias del mismo banco y a terceros (ACH), e interactividad para cálculo de amortización mediante el sistema francés.

---

## 🛠️ Stack Tecnológico

*   **Servidor**: Node.js & Express.js
*   **Vistas**: EJS (Embedded JavaScript)
*   **Diseño**: Tailwind CSS (vía CDN) & CSS personalizado
*   **Base de datos simulada**: JSON local (`data/database.json`)
*   **Manejo de Sesiones**: `express-session` en memoria

---

## 🚀 Instrucciones para Ejecución Local

Sigue los siguientes pasos en la terminal de tu computadora:

### 1. Instalar dependencias
Desde la carpeta raíz del proyecto, ejecuta:
```bash
npm install
```

### 2. Iniciar el Servidor
Ejecuta el comando para encender el servidor:
```bash
npm start
```
O si tienes `nodemon` instalado de manera global:
```bash
npm run dev
```

### 3. Acceder al navegador
Ingresa a la siguiente dirección en tu navegador preferido:
👉 [http://localhost:3000](http://localhost:3000)

---

## 🔐 Datos de Acceso de Prueba (Colegio)

Puedes probar el flujo completo utilizando cualquiera de los siguientes accesos (o haciendo clic directamente en sus tarjetas en la landing page):

1.  **Profesora**
    *   **Código de Cliente**: `101001`
    *   **PIN de Seguridad**: `1111`
2.  **Paul**
    *   **Código de Cliente**: `202002`
    *   **PIN de Seguridad**: `2222`
3.  **Deivid**
    *   **Código de Cliente**: `303003`
    *   **PIN de Seguridad**: `3333`
4.  **Kenly**
    *   **Código de Cliente**: `404004`
    *   **PIN de Seguridad**: `4444`
5.  **Winanyer**
    *   **Código de Cliente**: `505005`
    *   **PIN de Seguridad**: `5555`
6.  **Lia**
    *   **Código de Cliente**: `606006`
    *   **PIN de Seguridad**: `6666`

---

## 💡 Flujos Principales para Probar

1.  **Simulador de Préstamos**: Puedes ir a la pestaña "Simulador" desde la landing page o el panel. Observa el cálculo del sistema francés con su tabla detallada de amortización.
2.  **Login Virtual**: Accede a la banca en línea. Utiliza el teclado numérico en pantalla para digitar tu PIN.
3.  **Módulo de Transferencias**: Inicia sesión y realiza una transferencia del *mismo banco* a otra cuenta de prueba (ej. la cuenta de Profesora: `1002003001` o Deivid: `1002003003`). Ingresa un monto y verás cómo se descuenta de tu balance y se genera un comprobante digital.

