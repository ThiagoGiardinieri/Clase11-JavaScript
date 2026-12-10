function notificarAlerta(titulo, mensaje, icono = "info") {
    return Swal.fire({
        title: titulo,
        text: mensaje,
        icon: icono,
        background: "#1e1e1e",
        color: "#ffffff",
        confirmButtonColor: "#d32f2f"
    });
}

function confirmarAccion(titulo, texto, textoConfirmar) {
    return Swal.fire({
        title: titulo,
        text: texto,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d32f2f",
        cancelButtonColor: "#444444",
        confirmButtonText: textoConfirmar,
        cancelButtonText: "Cancelar",
        background: "#1e1e1e",
        color: "#ffffff"
    });
}

function renderizarCatalogo(componentes, contenedor, onAgregar) {
    contenedor.innerHTML = "";

    if (componentes.length === 0) {
        contenedor.innerHTML = `<p class="mensaje-vacio">No hay piezas que coincidan con el filtro.</p>`;
        return;
    }

    componentes.forEach((pieza) => {
        const { id, nombre, categoria, precio, stock } = pieza;
        const sinStock = stock <= 0;

        const tarjeta = document.createElement("article");
        tarjeta.className = "tarjeta-pieza";
        tarjeta.innerHTML = `
            <div>
                <span class="etiqueta-cat">${categoria}</span>
                <h3>${nombre}</h3>
                <p class="stock-info">Stock disponible: ${stock}</p>
                <p class="precio-pieza">$${precio.toLocaleString()}</p>
            </div>
            <button
                type="button"
                class="btn-agregar"
                data-id="${id}"
                ${sinStock ? "disabled" : ""}
            >
                ${sinStock ? "Sin stock" : "Agregar"}
            </button>
        `;

        const botonAgregar = tarjeta.querySelector(".btn-agregar");
        botonAgregar.addEventListener("click", () => onAgregar(id));
        contenedor.appendChild(tarjeta);
    });
}

function renderizarCarrito(carrito, contenedor, nodosResumen, callbacks) {
    const { nodoUnidades, nodoTotal } = nodosResumen;
    const { onCambiarCantidad, onEliminarItem } = callbacks;

    contenedor.innerHTML = "";

    if (carrito.length === 0) {
        contenedor.innerHTML = `<p class="mensaje-vacio">Tu carrito esta vacio.</p>`;
        nodoUnidades.textContent = "0";
        nodoTotal.textContent = "$0";
        return;
    }

    carrito.forEach((item) => {
        const { id, nombre, precio, cantidad } = item;
        const subtotal = precio * cantidad;

        const fila = document.createElement("div");
        fila.className = "item-carrito";
        fila.innerHTML = `
            <div class="item-info">
                <h4>${nombre}</h4>
                <p>$${precio.toLocaleString()} c/u · Subtotal: <strong>$${subtotal.toLocaleString()}</strong></p>
            </div>
            <div class="item-controles">
                <button type="button" class="btn-qty" data-accion="restar" aria-label="Restar unidad">-</button>
                <span class="cantidad-valor">${cantidad}</span>
                <button type="button" class="btn-qty" data-accion="sumar" aria-label="Sumar unidad">+</button>
                <button type="button" class="btn-quitar" aria-label="Eliminar componente">Quitar</button>
            </div>
        `;

        const [btnRestar, btnSumar] = fila.querySelectorAll(".btn-qty");
        const btnQuitar = fila.querySelector(".btn-quitar");

        btnRestar.addEventListener("click", () => onCambiarCantidad(id, -1));
        btnSumar.addEventListener("click", () => onCambiarCantidad(id, 1));
        btnQuitar.addEventListener("click", () => onEliminarItem(id));

        contenedor.appendChild(fila);
    });

    const unidadesTotales = carrito.reduce((acum, { cantidad }) => acum + cantidad, 0);
    const montoTotal = carrito.reduce((acum, { precio, cantidad }) => acum + (precio * cantidad), 0);

    nodoUnidades.textContent = String(unidadesTotales);
    nodoTotal.textContent = `$${montoTotal.toLocaleString()}`;
}