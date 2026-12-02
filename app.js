// CONSTANTES
const IVA = 0.21, DESC_CONTADO = 0.10, DESC_MONTO = 0.15, DESC_FRECUENTE = 0.05;
const MONTO_MINIMO = 50000, DESC_MAXIMO = 0.20;

// DATOS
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

// AUXILIARES
const $ = id => document.getElementById(id);
const buscar = id => productos.find(p => p.id === id);
const dinero = n => "$" + n.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const avisar = (el, texto, ok) => { el.className = ok ? "msg ok" : "msg"; el.textContent = texto; };

// CÁLCULO
function calcularVenta() {
    let subtotal = 0;
    for (let i = 0; i < carrito.length; i++) {
        subtotal += buscar(carrito[i].id).precio * carrito[i].cantidad;
    }
    let porcentaje = 0;
    switch ($("vPago").value) {
        case "efectivo": porcentaje += DESC_CONTADO; break;
        default: break;
    }
    if (subtotal > MONTO_MINIMO) porcentaje += DESC_MONTO;
    if ($("vFrecuente").checked) porcentaje += DESC_FRECUENTE;
    porcentaje = Math.min(porcentaje, DESC_MAXIMO);

    const descuento = subtotal * porcentaje;
    const iva = (subtotal - descuento) * IVA;
    return { subtotal, porcentaje, descuento, iva, total: subtotal - descuento + iva };
}

// MOSTRAR EN PANTALLA
function mostrarProductos() {
    let html = "";
    productos.forEach(p => {
        html += `<tr><td>${p.nombre}</td><td>${p.categoria}</td><td class='num'>${dinero(p.precio)}</td>
        <td class='num'>${p.stock}</td><td><button onclick='agregarAlCarrito(${p.id})'>Agregar</button></td></tr>`;
    });
    $("tablaProductos").innerHTML = html;
}

function mostrarCarrito() {
    let html = "";
    carrito.forEach(i => {
        const p = buscar(i.id);
        html += `<tr><td>${p.nombre}</td><td class='num'>${dinero(p.precio)}</td>
        <td><input type='number' value='${i.cantidad}' onchange='cambiarCantidad(${p.id}, this.value)'></td>
        <td class='num'>${dinero(p.precio * i.cantidad)}</td>
        <td><button class='peligro' onclick='quitarDelCarrito(${p.id})'>Quitar</button></td></tr>`;
    });
    $("tablaCarrito").innerHTML = html || "<tr><td colspan='5' class='vacio'>El carrito está vacío.</td></tr>";
    mostrarTotales();
}

function mostrarTotales() {
    const v = calcularVenta();
    $("totalVivo").textContent = dinero(v.subtotal);
    $("resumen").innerHTML =
        `<div><span>Subtotal</span><span>${dinero(v.subtotal)}</span></div>
        <div><span>Descuentos (${Math.round(v.porcentaje * 100)}%)</span><span>-${dinero(v.descuento)}</span></div>
        <div><span>IVA (21%)</span><span>${dinero(v.iva)}</span></div>
        <div class='final'><span>Total final</span><span>${dinero(v.total)}</span></div>`;
}

function mostrarHistorial() {
    let html = "";
    historial.forEach(v => {
        html += `<tr><td>${v.numero}</td><td>${v.fecha}</td><td>${v.cliente}</td><td>${v.pago}</td><td class='num'>${dinero(v.total)}</td></tr>`;
    });
    $("tablaHistorial").innerHTML = html || "<tr><td colspan='5' class='vacio'>Todavía no hay ventas.</td></tr>";
}

// CARRITO
function agregarAlCarrito(id) {
    const p = buscar(id), item = carrito.find(i => i.id === id);
    if (!item && p.stock > 0) carrito.push({ id, cantidad: 1 });
    else if (item && item.cantidad < p.stock) item.cantidad++;
    else alert(p.stock > 0 ? "No hay más stock de " + p.nombre : "Sin stock");
    mostrarCarrito();
}

function cambiarCantidad(id, valor) {
    let cantidad = parseInt(valor) || 1;
    cantidad = Math.min(Math.max(cantidad, 1), buscar(id).stock);
    carrito.find(i => i.id === id).cantidad = cantidad;
    mostrarCarrito();
}

function quitarDelCarrito(id) {
    carrito = carrito.filter(i => i.id !== id);
    mostrarCarrito();
}

// REGISTRAR PRODUCTO
$("formProducto").addEventListener("submit", function (e) {
    e.preventDefault();
    const nombre = $("pNombre").value.trim(), categoria = $("pCategoria").value;
    const precio = Number($("pPrecio").value), stock = Number($("pStock").value);

    if (!nombre || !categoria || precio <= 0 || stock < 0) {
        return avisar($("msgProducto"), "Completá todos los campos (precio mayor a 0).");
    }
    productos.push({ id: proximoId++, nombre, precio, stock, categoria });
    this.reset();
    mostrarProductos();
    avisar($("msgProducto"), "Producto registrado.", true);
});

// FINALIZAR VENTA
$("formVenta").addEventListener("submit", function (e) {
    e.preventDefault();
    const nombre = $("vNombre").value.trim(), email = $("vEmail").value.trim();
    const telefono = $("vTelefono").value.trim(), pago = $("vPago");
    const msg = $("msgVenta");

    if (nombre.length < 3 || !telefono || !pago.value) return avisar(msg, "Completá nombre, teléfono y forma de pago.");
    if (!email.includes("@") || !email.includes(".")) return avisar(msg, "El email no es válido.");
    if (carrito.length === 0) return avisar(msg, "El carrito está vacío.");

    const c = calcularVenta();
    const venta = {
        numero: numeroVenta, fecha: new Date().toLocaleString("es-AR"),
        cliente: nombre, pago: pago.options[pago.selectedIndex].text, total: c.total
    };

    let detalle = "";
    carrito.forEach(i => {
        const p = buscar(i.id);
        p.stock -= i.cantidad;
        detalle += `<div>${p.nombre}</div><div class='fila'><span>${i.cantidad} x ${dinero(p.precio)}</span><span>${dinero(p.precio * i.cantidad)}</span></div>`;
    });

    $("ticket").innerHTML =
        `<h3>TIENDA EL LORITO</h3><div class='centro'>Coronel Brandsen</div><hr>
        <div>Ticket N° ${venta.numero}</div><div>Fecha: ${venta.fecha}</div>
        <div>Cliente: ${venta.cliente}</div><div>Pago: ${venta.pago}</div><hr>
        ${detalle}<hr>
        <div class='fila'><span>Subtotal</span><span>${dinero(c.subtotal)}</span></div>
        <div class='fila'><span>Descuentos</span><span>-${dinero(c.descuento)}</span></div>
        <div class='fila'><span>IVA (21%)</span><span>${dinero(c.iva)}</span></div>
        <div class='fila'><strong>TOTAL</strong><strong>${dinero(c.total)}</strong></div><hr>
        <div class='centro'>¡Gracias por su compra!</div>`;
    $("seccionTicket").hidden = false;

    historial.unshift(venta);
    numeroVenta++;
    carrito = [];
    this.reset();
    avisar(msg, "Venta registrada.", true);
    mostrarProductos();
    mostrarCarrito();
    mostrarHistorial();
});

function nuevaVenta() {
    $("seccionTicket").hidden = true;
    $("msgVenta").textContent = "";
}

// EVENTOS DE DESCUENTO
$("vPago").addEventListener("change", mostrarTotales);
$("vFrecuente").addEventListener("change", mostrarTotales);

mostrarProductos();
mostrarCarrito();
mostrarHistorial();