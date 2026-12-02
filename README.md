# Tienda El Lorito – Sistema de ventas

Sistema web básico para el registro de ventas de un comercio familiar de Coronel Brandsen. Funciona completamente en el navegador, sin servidor ni base de datos.

## Contexto

El comercio llevaba todos sus registros de ventas en papel, lo que le generaba varios problemas:

- Pérdida frecuente de información.
- Cálculos manuales propensos a errores.
- Falta de un registro histórico de ventas.
- Dificultad para aplicar los descuentos correctamente.
- Imposibilidad de generar tickets digitales.

Este sistema resuelve esas necesidades: permite registrar productos, armar carritos de compra, calcular totales con descuentos e IVA y generar tickets de venta.

## Funcionalidades

1. **Registro de productos:** nombre, categoría, precio unitario y stock disponible.
2. **Carrito de compras:** agregar productos, modificar cantidades, eliminar productos y ver el total en tiempo real.
3. **Cálculo de la venta:** subtotal, descuentos, IVA (21%) y total final.
4. **Descuentos automáticos** (acumulables, con un máximo de 20%):
   - 10% por pago de contado (efectivo).
   - 15% por compras mayores a $50.000.
   - 5% por ser cliente frecuente.
5. **Ticket de venta:** se muestra en pantalla, es imprimible e incluye fecha, hora y detalle de los productos.
6. **Historial de ventas:** listado de las ventas realizadas durante la sesión.

## Estructura de archivos

```
Tienda-Web-dinamica/
├── index.html    (Página principal)
├── styles.css    (Estilos)
├── app.js        (Lógica en JavaScript)
└── README.md     (Este archivo)
```

## Cambio respecto a la consigna original: JavaScript en lugar de PHP

La consigna original incluía un archivo `procesar_venta.php` para el procesamiento de la venta. En esta versión **PHP fue reemplazado por JavaScript**, por lo que no hace falta ningún servidor. Todo lo que ese archivo hubiera hecho (validar los datos del formulario, procesar la venta y generar el ticket) lo resuelve `app.js` directamente en el navegador.

Como consecuencia:

- No existe `procesar_venta.php` ni se necesita instalar PHP, Apache ni XAMPP.
- La aplicación se abre con un doble clic en `index.html`.
- Los datos viven en memoria: **al recargar la página se pierden** las ventas y los productos agregados.

## Cómo usarlo

1. Descargar o clonar el proyecto.
2. Abrir `index.html` en el navegador.
3. Registrar productos (o usar los 4 que vienen de ejemplo) y agregarlos al carrito.
4. Completar los datos del cliente y la forma de pago.
5. Presionar **Finalizar venta** para generar el ticket y guardarlo en el historial.

## Requisitos técnicos cubiertos

### JavaScript

| Requisito | Dónde se cumple en `app.js` |
|---|---|
| Al menos 10 variables con `let` | `productos`, `carrito`, `historial`, `proximoId`, `numeroVenta`, `subtotal`, `porcentaje`, `html`, `cantidad`, `detalle` |
| Al menos 5 constantes con `const` | `IVA`, `DESC_CONTADO`, `DESC_MONTO`, `DESC_FRECUENTE`, `MONTO_MINIMO`, `DESC_MAXIMO` |
| Los 3 tipos de operadores | Aritméticos (`+`, `*`, `-`), relacionales (`>`, `<`, `===`) y lógicos (`&&`, `\|\|`, `!`) |
| `if-else if-else` | `agregarAlCarrito()` |
| Al menos 1 `switch` | `calcularVenta()`, según la forma de pago |
| `for` para recorrer arrays | `calcularVenta()`, para sumar el subtotal del carrito |
| `forEach` para mostrar resultados | `mostrarProductos()`, `mostrarCarrito()`, `mostrarHistorial()` y el detalle del ticket |
| Al menos 5 funciones | `calcularVenta()`, `mostrarProductos()`, `mostrarCarrito()`, `mostrarTotales()`, `agregarAlCarrito()`, entre otras |
| Al menos 2 objetos | Productos, ítems del carrito, la venta y el resultado de `calcularVenta()` |
| Manipulación del DOM | `getElementById`, `innerHTML` y `textContent` para mostrar tablas, totales y ticket |
| Validación de formularios | Se valida antes de registrar un producto o de finalizar una venta |

### HTML / CSS

- Estructura HTML5 válida.
- Formularios con al menos 5 campos (el de venta tiene nombre, email, teléfono, forma de pago y cliente frecuente; el de producto tiene 4).
- Estilos CSS básicos: paleta verde y marrón, botones, contenido centrado y márgenes laterales.

## Tecnologías

HTML5, CSS3 y JavaScript (sin librerías externas).