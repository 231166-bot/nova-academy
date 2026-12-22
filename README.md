# Nova Academy — versión 1 (frontend)

Aplicación académica de demostración en React, React Router y Vite. Incluye página pública, acceso simulado, paneles de administración y estudiante, estudiantes, ciclos, inscripciones, cuotas, pagos parciales, comprobantes manuales y reportes imprimibles. Los datos y precios son ficticios.

## Requisitos y puesta en marcha en Windows

1. Instala Node.js 18 o superior desde https://nodejs.org/.
2. Descomprime el ZIP. Abre la carpeta que contiene `package.json` con Visual Studio Code.
3. Abre **Terminal > Nueva terminal** y ejecuta:

```bash
npm install
npm run dev
```

4. Abre en el navegador la dirección que muestra la terminal (normalmente http://localhost:5173/).

## Cuentas de prueba

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | admin@nova.com | demo123 |
| Estudiante | estudiante@nova.com | demo123 |

El estudiante de demostración es Andrea. Los estudiantes creados en esta versión no reciben cuentas individuales.

## Probar el flujo de comprobantes

Ingresa como estudiante, abre **Mis comprobantes**, elige una cuota, escribe un monto y adjunta una imagen JPG o PNG. Cierra sesión sin recargar la página e ingresa como administrador: en **Comprobantes**, aprueba o rechaza la solicitud. El saldo se actualiza solamente al aprobarla. La imagen de ejemplo incluida es únicamente un nombre y no corresponde a un archivo real.

Para imprimir el reporte administrativo, abre **Reportes**, selecciona los filtros y pulsa **Imprimir / guardar PDF**. En el panel del estudiante también se puede imprimir el historial.

## Límites de la V1

- Los datos se guardan solo en memoria y se restablecen al recargar; no hay backend, base de datos ni persistencia.
- El inicio de sesión es simulado y no ofrece seguridad real.
- Las imágenes seleccionadas solo están disponibles durante la sesión del navegador.
- No se realizan pagos reales ni se valida automáticamente ninguna operación de Yape o Plin.
- No se permite eliminar estudiantes o ciclos que tienen cuotas; el usuario de demostración tampoco puede eliminarse.
- El proyecto es una demostración académica; para utilizarlo en una empresa se requieren backend, control de acceso real, base de datos, validaciones y pruebas integrales.

## Organización

`src/pages`: páginas públicas y de gestión; `src/components`: diseño compartido, pagos, comprobantes y reportes; `src/data/mockData.js`: datos de muestra; `src/App.jsx`: navegación y estado compartido. Los cambios de costo de un ciclo no modifican las cuotas previamente generadas.
