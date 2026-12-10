const CLAVE_CARRITO = "gtiCarritoCotizacion";

function obtenerCarritoGuardado() {
    const raw = localStorage.getItem(CLAVE_CARRITO);
    const parseado = raw ? JSON.parse(raw) : [];
    return Array.isArray(parseado) ? parseado : [];
}

function guardarCarritoStorage(carrito) {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
}

function limpiarCarritoStorage() {
    localStorage.removeItem(CLAVE_CARRITO);
}