let catalogoBase = [];
let carritoActual = obtenerCarritoGuardado();

const contenedorCatalogo = document.getElementById("contenedorCatalogo");
const contenedorCarrito = document.getElementById("contenedorCarrito");
const inputBusqueda = document.getElementById("inputBusqueda");
const selectCategoria = document.getElementById("selectCategoria");
const estadoCarga = document.getElementById("estadoCarga");
const btnConfirmarCompra = document.getElementById("btnConfirmarCompra");
const btnVaciarCarrito = document.getElementById("btnVaciarCarrito");

const nodosResumen = {
    nodoUnidades: document.getElementById("totalUnidades"),
    nodoTotal: document.getElementById("totalCotizacion")
};

function obtenerCatalogoConStockAjustado() {
    return catalogoBase.map((pieza) => {
        const itemEnCarrito = carritoActual.find((item) => item.id === pieza.id);
        const descontado = itemEnCarrito ? itemEnCarrito.cantidad : 0;
        const stockRestante = Math.max(0, pieza.stock - descontado);
        return { ...pieza, stock: stockRestante };
    });
}

function aplicarFiltros() {
    const texto = (inputBusqueda.value || "").trim().toLowerCase();
    const categoriaSeleccionada = selectCategoria.value || "todas";
    const catalogoDisponible = obtenerCatalogoConStockAjustado();

    const filtrados = catalogoDisponible.filter(({ nombre, categoria }) => {
        const coincideTexto = nombre.toLowerCase().includes(texto) || categoria.toLowerCase().includes(texto);
        const coincideCategoria = categoriaSeleccionada === "todas" || categoria === categoriaSeleccionada;
        return coincideTexto && coincideCategoria;
    });

    renderizarCatalogo(filtrados, contenedorCatalogo, manejarAgregarAlCarrito);
}

function sincronizarEstado() {
    guardarCarritoStorage(carritoActual);
    aplicarFiltros();
    renderizarCarrito(carritoActual, contenedorCarrito, nodosResumen, {
        onCambiarCantidad: manejarCambiarCantidad,
        onEliminarItem: manejarEliminarDelCarrito
    });
}

function manejarAgregarAlCarrito(idPieza) {
    const piezaOriginal = catalogoBase.find((item) => item.id === idPieza);
    if (!piezaOriginal) {
        return;
    }

    const existente = carritoActual.find((item) => item.id === idPieza);
    const cantidadActual = existente ? existente.cantidad : 0;

    if (cantidadActual >= piezaOriginal.stock) {
        notificarAlerta("Stock limite", "No hay mas unidades disponibles de esta pieza.", "warning");
        return;
    }

    if (existente) {
        carritoActual = carritoActual.map((item) =>
            item.id === idPieza ? { ...item, cantidad: item.cantidad + 1 } : item
        );
    } else {
        const { id, nombre, precio } = piezaOriginal;
        carritoActual = [...carritoActual, { id, nombre, precio, cantidad: 1 }];
    }

    sincronizarEstado();
    notificarAlerta("Agregado", `${piezaOriginal.nombre} se sumo a la cotizacion.`, "success");
}

function manejarCambiarCantidad(idPieza, delta) {
    const piezaOriginal = catalogoBase.find((item) => item.id === idPieza);
    const itemCarrito = carritoActual.find((item) => item.id === idPieza);

    if (!itemCarrito || !piezaOriginal) {
        return;
    }

    const nuevaCantidad = itemCarrito.cantidad + delta;

    if (nuevaCantidad > piezaOriginal.stock) {
        notificarAlerta("Stock maximo", `Solo hay ${piezaOriginal.stock} unidades en stock.`, "warning");
        return;
    }

    if (nuevaCantidad <= 0) {
        manejarEliminarDelCarrito(idPieza);
        return;
    }

    carritoActual = carritoActual.map((item) =>
        item.id === idPieza ? { ...item, cantidad: nuevaCantidad } : item
    );

    sincronizarEstado();
}

function manejarEliminarDelCarrito(idPieza) {
    carritoActual = carritoActual.filter((item) => item.id !== idPieza);
    sincronizarEstado();
}

async function manejarVaciarCarrito() {
    if (carritoActual.length === 0) {
        notificarAlerta("Carrito vacio", "No hay piezas cargadas para vaciar.", "info");
        return;
    }

    const resultado = await confirmarAccion(
        "Vaciar carrito",
        "Se eliminaran todos los componentes seleccionados y se limpiara el almacenamiento.",
        "Si, vaciar"
    );

    if (resultado.isConfirmed) {
        carritoActual = [];
        limpiarCarritoStorage();
        sincronizarEstado();
        notificarAlerta("Carrito vaciado", "El almacenamiento local se limpio correctamente.", "success");
    }
}

async function manejarConfirmarCompra() {
    if (carritoActual.length === 0) {
        notificarAlerta("Sin seleccion", "Agrega al menos un componente antes de confirmar.", "warning");
        return;
    }

    const totalPedido = carritoActual.reduce((acum, { precio, cantidad }) => acum + (precio * cantidad), 0);
    const totalPiezas = carritoActual.reduce((acum, { cantidad }) => acum + cantidad, 0);

    const confirmacion = await confirmarAccion(
        "Confirmar cotizacion / compra",
        `Vas a confirmar ${totalPiezas} pieza(s) por un total de $${totalPedido.toLocaleString()}.`,
        "Confirmar"
    );

    if (confirmacion.isConfirmed) {
        carritoActual = [];
        limpiarCarritoStorage();
        sincronizarEstado();
        await notificarAlerta(
            "Pedido confirmado",
            `Tu cotizacion por $${totalPedido.toLocaleString()} quedo registrada con exito.`,
            "success"
        );
    }
}

async function inicializarSimulador() {
    estadoCarga.style.display = "block";

    try {
        const respuesta = await fetch("./data/componentes.json");
        if (!respuesta.ok) {
            throw new Error("No se pudo cargar el archivo de componentes.");
        }

        const datos = await respuesta.json();
        catalogoBase = Array.isArray(datos) ? datos : [];
        sincronizarEstado();
    } catch (error) {
        renderizarCatalogo([], contenedorCatalogo, manejarAgregarAlCarrito);
        notificarAlerta(
            "Error de carga",
            error?.message || "Hubo un problema al obtener los datos del catalogo.",
            "error"
        );
    } finally {
        estadoCarga.style.display = "none";
    }
}

inputBusqueda.addEventListener("input", aplicarFiltros);
selectCategoria.addEventListener("change", aplicarFiltros);
btnVaciarCarrito.addEventListener("click", manejarVaciarCarrito);
btnConfirmarCompra.addEventListener("click", manejarConfirmarCompra);

inicializarSimulador();