Esta entrega final es un proyecto sobre una web interactiva para cotizar piezas y armar un carrito de compras enfocado en el Golf GTI Mk6. La información de los componentes se carga desde un archivo JSON local y la interfaz se actualiza de forma dinámica a medida que el usuario agrega, modifica o quita elementos y calcula los totales. Además, guarda el estado del carrito en el navegador usando localStorage para que no se pierda al recargar la página. Para probarlo de forma local y que la carga de datos funcione sin problemas
## Características principales
- Carga dinámica de datos desde `data/componentes.json`.
- Cotización y gestión de ítems en el carrito (agregar, modificar cantidades, calcular totales y limpiar).
- Persistencia de datos en el navegador mediante `localStorage`.
- Interfaz actualizada dinámicamente desde el DOM.

- ## Estructura del proyecto
├── index.html
├── assets/
│   └── gti-badge.png
├── css/
│   └── style.css
├── data/
│   └── componentes.json
└── js/
    ├── main.js
    ├── storage.js
    └── ui.js
