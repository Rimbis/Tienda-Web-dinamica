//CONSTANTES
const IVA = 0.21;
const DESC_CONTADO = 0.10;
const DESC_MONTO = 0.15;
const DESC_FRECUENTE = 0.05;
const MONTO_MINIMO = 50000;
const DESC_MAXIMO = 0.20;

//VARIABLES
let productos = [
    { id: 1, nombre: "Sueter rayas azul", precio: 25000, stock: 10, categoria: "Sueter" },
    { id: 2, nombre: "Bufanda lana gris", precio: 9000, stock: 15, categoria: "Bufandas" },
    { id: 3, nombre: "Guantes tejidos", precio: 6000, stock: 20, categoria: "Guantes" },
    { id: 4, nombre: "Chaleco beige", precio: 18000, stock: 8, categoria: "Chaleco" }
];
let carrito = [];
let historial = [];
let proximoId = 5;
let numeroVenta = 1;

//FUNCIONES AUXILIARES
function dinero(numero) {
    return "$" + numero.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function buscarProducto(id) {
    for (let i = 0; i < productos.length; i++) {
        if (productos[i].id === id) {
            return productos[i];
        }
    }
}

//CÁLCULO DE LA VENTA
function calcularVenta() {
    let subtotal = 0;
    for (let i = 0; i < carrito.length; i++) {
        subtotal = subtotal + buscarProducto(carrito[i].id).precio * carrito[i].cantidad;
    }

    let porcentaje = 0;
    const pago = document.getElementById("vPago").value;

    switch (pago) {
        case "efectivo":
            porcentaje = porcentaje + DESC_CONTADO;
            break;
        default:
            break;
    }
    if (subtotal > MONTO_MINIMO) {
        porcentaje = porcentaje + DESC_MONTO;
    }
    if (document.getElementById("vFrecuente").checked) {
        porcentaje = porcentaje + DESC_FRECUENTE;
    }
    if (porcentaje > DESC_MAXIMO) {
        porcentaje = DESC_MAXIMO;
    }

    const descuento = subtotal * porcentaje;
    const iva = (subtotal - descuento) * IVA;
    const total = subtotal - descuento + iva;
    return { subtotal: subtotal, porcentaje: porcentaje, descuento: descuento, iva: iva, total: total };
}

//MOSTRAR EN PANTALLA
function mostrarProductos() {
    let html = "";
    productos.forEach(function (p) {
        html += "<tr><td>" + p.nombre + "</td><td>" + p.categoria + "</td>" +
            "<td class='num'>" + dinero(p.precio) + "</td><td class='num'>" + p.stock + "</td>" +
            "<td><button onclick='agregarAlCarrito(" + p.id + ")'>Agregar</button></td></tr>";
    });
    document.getElementById("tablaProductos").innerHTML = html;
}

function mostrarCarrito() {
    let html = "";
    if (carrito.length === 0) {
        html = "<tr><td colspan='5' class='vacio'>El carrito está vacío.</td></tr>";
    }
    carrito.forEach(function (item) {
        const p = buscarProducto(item.id);
        html += "<tr><td>" + p.nombre + "</td><td class='num'>" + dinero(p.precio) + "</td>" +
            "<td><input type='number' value='" + item.cantidad + "' onchange='cambiarCantidad(" + p.id + ", this.value)'></td>" +
            "<td class='num'>" + dinero(p.precio * item.cantidad) + "</td>" +
            "<td><button class='peligro' onclick='quitarDelCarrito(" + p.id + ")'>Quitar</button></td></tr>";
    });
    document.getElementById("tablaCarrito").innerHTML = html;
    mostrarTotales();
}

function mostrarTotales() {
    const v = calcularVenta();
    document.getElementById("totalVivo").textContent = dinero(v.subtotal);
    document.getElementById("resumen").innerHTML =
        "<div><span>Subtotal</span><span>" + dinero(v.subtotal) + "</span></div>" +
        "<div><span>Descuentos (" + Math.round(v.porcentaje * 100) + "%)</span><span>-" + dinero(v.descuento) + "</span></div>" +
        "<div><span>IVA (21%)</span><span>" + dinero(v.iva) + "</span></div>" +
        "<div class='final'><span>Total final</span><span>" + dinero(v.total) + "</span></div>";
}

function mostrarHistorial() {
    let html = "";
    historial.forEach(function (venta) {
        html += "<tr><td>" + venta.numero + "</td><td>" + venta.fecha + "</td><td>" + venta.cliente + "</td>" +
            "<td>" + venta.pago + "</td><td class='num'>" + dinero(venta.total) + "</td></tr>";
    });
    if (html === "") {
        html = "<tr><td colspan='5' class='vacio'>Todavía no hay ventas.</td></tr>";
    }
    document.getElementById("tablaHistorial").innerHTML = html;
}

// CARRITO
function agregarAlCarrito(id) {
    const producto = buscarProducto(id);
    let item = null;
    carrito.forEach(function (i) {
        if (i.id === id) {
            item = i;
        }
    });

    if (item === null) {
        if (producto.stock > 0) {
            carrito.push({ id: id, cantidad: 1 });
        } else {
            alert("Sin stock");
        }
    } else if (item.cantidad < producto.stock) {
        item.cantidad++;
    } else {
        alert("No hay más stock de " + producto.nombre);
    }
    mostrarCarrito();
}

function cambiarCantidad(id, valor) {
    const producto = buscarProducto(id);
    let cantidad = parseInt(valor);
    if (isNaN(cantidad) || cantidad < 1) {
        cantidad = 1;
    } else if (cantidad > producto.stock) {
        cantidad = producto.stock;
    }
    carrito.forEach(function (item) {
        if (item.id === id) {
            item.cantidad = cantidad;
        }
    });
    mostrarCarrito();
}

function quitarDelCarrito(id) {
    carrito = carrito.filter(function (item) {
        return item.id !== id;
    });
    mostrarCarrito();
}

// REGISTRAR PRODUCTO
document.getElementById("formProducto").addEventListener("submit", function (e) {
    e.preventDefault();
    const nombre = document.getElementById("pNombre").value.trim();
    const categoria = document.getElementById("pCategoria").value;
    const precio = Number(document.getElementById("pPrecio").value);
    const stock = Number(document.getElementById("pStock").value);
    const mensaje = document.getElementById("msgProducto");

    if (nombre === "" || categoria === "" || precio <= 0 || stock < 0) {
        mensaje.className = "msg";
        mensaje.textContent = "Completá todos los campos (precio mayor a 0).";
        return;
    }

    productos.push({ id: proximoId, nombre: nombre, precio: precio, stock: stock, categoria: categoria });
    proximoId++;
    this.reset();
    mostrarProductos();
    mensaje.className = "msg ok";
    mensaje.textContent = "Producto registrado.";
});

// FINALIZAR VENTA
document.getElementById("formVenta").addEventListener("submit", function (e) {
    e.preventDefault();
    const nombre = document.getElementById("vNombre").value.trim();
    const email = document.getElementById("vEmail").value.trim();
    const telefono = document.getElementById("vTelefono").value.trim();
    const pagoSelect = document.getElementById("vPago");
    const mensaje = document.getElementById("msgVenta");
    mensaje.className = "msg";

    if (nombre.length < 3 || telefono === "" || pagoSelect.value === "") {
        mensaje.textContent = "Completá nombre, teléfono y forma de pago.";
        return;
    }
    if (!email.includes("@") || !email.includes(".")) {
        mensaje.textContent = "El email no es válido.";
        return;
    }
    if (carrito.length === 0) {
        mensaje.textContent = "El carrito está vacío.";
        return;
    }

    const calculo = calcularVenta();
    const venta = {
        numero: numeroVenta,
        fecha: new Date().toLocaleString("es-AR"),
        cliente: nombre,
        pago: pagoSelect.options[pagoSelect.selectedIndex].text,
        total: calculo.total
    };

    // Ticket
    let detalle = "";
    carrito.forEach(function (item) {
        const p = buscarProducto(item.id);
        detalle += "<div>" + p.nombre + "</div><div class='fila'><span>" + item.cantidad + " x " + dinero(p.precio) +
            "</span><span>" + dinero(p.precio * item.cantidad) + "</span></div>";
        p.stock = p.stock - item.cantidad;
    });

    document.getElementById("ticket").innerHTML =
        "<h3>TIENDA EL LORITO</h3><div class='centro'>Coronel Brandsen</div><hr>" +
        "<div>Ticket N° " + venta.numero + "</div><div>Fecha: " + venta.fecha + "</div>" +
        "<div>Cliente: " + venta.cliente + "</div><div>Pago: " + venta.pago + "</div><hr>" +
        detalle + "<hr>" +
        "<div class='fila'><span>Subtotal</span><span>" + dinero(calculo.subtotal) + "</span></div>" +
        "<div class='fila'><span>Descuentos</span><span>-" + dinero(calculo.descuento) + "</span></div>" +
        "<div class='fila'><span>IVA (21%)</span><span>" + dinero(calculo.iva) + "</span></div>" +
        "<div class='fila'><strong>TOTAL</strong><strong>" + dinero(calculo.total) + "</strong></div><hr>" +
        "<div class='centro'>¡Gracias por su compra!</div>";
    document.getElementById("seccionTicket").hidden = false;

    historial.unshift(venta);
    numeroVenta++;
    carrito = [];
    this.reset();
    mensaje.className = "msg ok";
    mensaje.textContent = "Venta registrada.";
    mostrarProductos();
    mostrarCarrito();
    mostrarHistorial();
});

function nuevaVenta() {
    document.getElementById("seccionTicket").hidden = true;
    document.getElementById("msgVenta").textContent = "";
}

// EVENTOS DE DESCUENTO
document.getElementById("vPago").addEventListener("change", mostrarTotales);
document.getElementById("vFrecuente").addEventListener("change", mostrarTotales);





mostrarProductos();
mostrarCarrito();
mostrarHistorial();