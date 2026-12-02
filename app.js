/*
  Tienda El Ahorro - Sistema de ventas
  Alumno/a: TU NOMBRE Y APELLIDO - 7mo 5ta - EET N°1 Coronel Brandsen
*/

// ============ CONSTANTES (const) ============
const IVA = 0.21;                 // 21% de IVA
const DESC_CONTADO = 0.10;        // 10% por pago al contado
const DESC_MONTO = 0.15;          // 15% por compras grandes
const DESC_FRECUENTE = 0.05;      // 5% por cliente frecuente
const DESC_MAXIMO = 0.20;         // los descuentos acumulados no pasan del 20%
const MONTO_MINIMO_DESC = 50000;  // compras mayores a $50.000
const CLAVE_STORAGE = "tiendaElAhorro";

// Objeto de configuración (objeto 1)
const configuracion = {
  tienda: "Tienda El Ahorro",
  ciudad: "Coronel Brandsen",
  moneda: "$"
};

// ============ VARIABLES GLOBALES (let) ============
let productos = [];       // array 1: catálogo
let carrito = [];         // array 2: productos de la venta actual
let ventas = [];          // array 3: historial de ventas
let siguienteId = 1;      // id para el próximo producto
let ultimoTicket = null;  // ticket de la última venta

// ============ ELEMENTOS DEL DOM ============
const formProducto = document.getElementById("form-producto");
const tablaProductos = document.getElementById("tabla-productos");
const tablaCarrito = document.getElementById("tabla-carrito");
const carritoVacio = document.getElementById("carrito-vacio");
const selectPago = document.getElementById("pago");
const checkFrecuente = document.getElementById("frecuente");
const inputCliente = document.getElementById("cliente");
const cajaMensaje = document.getElementById("mensaje");
const seccionTicket = document.getElementById("seccion-ticket");
const cajaTicket = document.getElementById("ticket");

// ============ FUNCIONES ============

// Guarda los datos en el navegador (así no se pierden al recargar)
function guardarDatos() {
  try {
    localStorage.setItem(CLAVE_STORAGE, JSON.stringify({ productos, ventas, siguienteId }));
  } catch (error) {
    console.error("No se pudo guardar:", error);
  }
}

// Carga los datos guardados; si no hay, usa productos de ejemplo
function cargarDatos() {
  let guardado = null;
  try {
    guardado = JSON.parse(localStorage.getItem(CLAVE_STORAGE));
  } catch (error) {
    guardado = null;
  }
  if (guardado && Array.isArray(guardado.productos)) {
    productos = guardado.productos;
    ventas = guardado.ventas || [];
    siguienteId = guardado.siguienteId || productos.length + 1;
  } else {
    productos = [
      { id: 1, nombre: "Yerba mate 1 kg", precio: 4500, stock: 20, categoria: "Almacén", descripcion: "" },
      { id: 2, nombre: "Gaseosa 2,25 L", precio: 3200, stock: 30, categoria: "Bebidas", descripcion: "" },
      { id: 3, nombre: "Leche entera 1 L", precio: 1800, stock: 25, categoria: "Lácteos", descripcion: "" },
      { id: 4, nombre: "Lavandina 1 L", precio: 1500, stock: 15, categoria: "Limpieza", descripcion: "" }
    ];
    siguienteId = 5;
  }
}

// Muestra un mensaje de éxito, error o aviso durante 3 segundos
function mostrarMensaje(texto, tipo) {
  cajaMensaje.textContent = texto;
  cajaMensaje.className = "alerta " + tipo;
  setTimeout(function () {
    cajaMensaje.className = "alerta oculto";
  }, 3000);
}

// Da formato de pesos argentinos: 1234.5 -> $1.234,50
function formatearPesos(numero) {
  return configuracion.moneda + numero.toLocaleString("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

// Valida el formulario de producto. Devuelve la lista de errores (array vacío = todo bien)
function validarProducto(nombre, precio, stock, categoria) {
  const errores = [];
  if (nombre.length < 2) {
    errores.push("El nombre debe tener al menos 2 caracteres.");
  }
  if (isNaN(precio) || precio <= 0) {
    errores.push("El precio debe ser mayor a 0.");
  }
  if (isNaN(stock) || stock < 0 || !Number.isInteger(stock)) {
    errores.push("El stock debe ser un número entero, 0 o más.");
  }
  if (categoria === "") {
    errores.push("Elegí una categoría.");
  }
  return errores;
}

// Registra un producto nuevo (se llama al enviar el formulario)
function agregarProducto(evento) {
  evento.preventDefault(); // evita que la página se recargue

  const campoNombre = document.getElementById("nombre");
  const campoPrecio = document.getElementById("precio");
  const campoStock = document.getElementById("stock");
  const campoCategoria = document.getElementById("categoria");
  const campoDescripcion = document.getElementById("descripcion");

  const nombre = campoNombre.value.trim();
  const precio = parseFloat(campoPrecio.value);
  const stock = parseInt(campoStock.value, 10);
  const categoria = campoCategoria.value;

  const errores = validarProducto(nombre, precio, stock, categoria);

  // Marcamos en rojo los campos con error
  campoNombre.classList.toggle("invalido", nombre.length < 2);
  campoPrecio.classList.toggle("invalido", isNaN(precio) || precio <= 0);
  campoStock.classList.toggle("invalido", isNaN(stock) || stock < 0 || !Number.isInteger(stock));
  campoCategoria.classList.toggle("invalido", categoria === "");

  if (errores.length > 0) {
    mostrarMensaje(errores.join(" "), "error");
    return;
  }

  // Objeto producto (objeto 2)
  const producto = {
    id: siguienteId,
    nombre: nombre,
    precio: precio,
    stock: stock,
    categoria: categoria,
    descripcion: campoDescripcion.value.trim()
  };
  productos.push(producto);
  siguienteId++;

  guardarDatos();
  formProducto.reset();
  mostrarCatalogo();
  mostrarMensaje("Producto guardado: " + nombre, "ok");
}

// Crea una celda <td> con texto
function crearCelda(texto) {
  const td = document.createElement("td");
  td.textContent = texto;
  return td;
}

// Dibuja la tabla de productos
function mostrarCatalogo() {
  tablaProductos.innerHTML = "";
  productos.forEach(function (producto) {
    const fila = document.createElement("tr");
    fila.appendChild(crearCelda(producto.nombre));
    fila.appendChild(crearCelda(producto.categoria));
    fila.appendChild(crearCelda(formatearPesos(producto.precio)));
    fila.appendChild(crearCelda(producto.stock));

    const celdaBoton = document.createElement("td");
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "btn btn-azul btn-chico";
    boton.textContent = "Agregar";
    boton.disabled = producto.stock === 0;
    boton.addEventListener("click", function () {
      agregarAlCarrito(producto.id);
    });
    celdaBoton.appendChild(boton);
    fila.appendChild(celdaBoton);

    tablaProductos.appendChild(fila);
  });
}

// Agrega un producto al carrito (o suma 1 si ya estaba)
function agregarAlCarrito(id) {
  const producto = productos.find(function (p) { return p.id === id; });
  const enCarrito = carrito.find(function (item) { return item.id === id; });

  if (enCarrito) {
    if (enCarrito.cantidad < producto.stock) {
      enCarrito.cantidad++;
    } else {
      mostrarMensaje("No hay más stock de " + producto.nombre, "aviso");
      return;
    }
  } else {
    carrito.push({ id: producto.id, nombre: producto.nombre, precio: producto.precio, cantidad: 1 });
  }
  mostrarCarrito();
}

// Cambia la cantidad de un producto del carrito
function cambiarCantidad(id, nuevaCantidad) {
  const item = carrito.find(function (i) { return i.id === id; });
  const producto = productos.find(function (p) { return p.id === id; });

  if (isNaN(nuevaCantidad) || nuevaCantidad < 1) {
    nuevaCantidad = 1;
  } else if (nuevaCantidad > producto.stock) {
    nuevaCantidad = producto.stock;
    mostrarMensaje("Solo hay " + producto.stock + " unidades de " + producto.nombre, "aviso");
  }
  item.cantidad = nuevaCantidad;
  mostrarCarrito();
}

// Saca un producto del carrito
function eliminarDelCarrito(id) {
  carrito = carrito.filter(function (item) { return item.id !== id; });
  mostrarCarrito();
}

// Dibuja el carrito y actualiza los totales
function mostrarCarrito() {
  tablaCarrito.innerHTML = "";
  carritoVacio.classList.toggle("oculto", carrito.length > 0);

  carrito.forEach(function (item) {
    const fila = document.createElement("tr");
    fila.appendChild(crearCelda(item.nombre));

    const celdaCantidad = document.createElement("td");
    const inputCantidad = document.createElement("input");
    inputCantidad.type = "number";
    inputCantidad.min = 1;
    inputCantidad.value = item.cantidad;
    inputCantidad.addEventListener("change", function () {
      cambiarCantidad(item.id, parseInt(inputCantidad.value, 10));
    });
    celdaCantidad.appendChild(inputCantidad);
    fila.appendChild(celdaCantidad);

    fila.appendChild(crearCelda(formatearPesos(item.precio * item.cantidad)));

    const celdaQuitar = document.createElement("td");
    const botonQuitar = document.createElement("button");
    botonQuitar.type = "button";
    botonQuitar.className = "btn btn-rojo btn-chico";
    botonQuitar.textContent = "Quitar";
    botonQuitar.addEventListener("click", function () {
      eliminarDelCarrito(item.id);
    });
    celdaQuitar.appendChild(botonQuitar);
    fila.appendChild(celdaQuitar);

    tablaCarrito.appendChild(fila);
  });

  mostrarTotales();
}

// Devuelve el descuento según la forma de pago (usa switch)
function obtenerDescuentoPago(formaPago) {
  switch (formaPago) {
    case "contado":
      return DESC_CONTADO;
    case "tarjeta":
    case "transferencia":
      return 0;
    default:
      return 0;
  }
}

// Calcula subtotal, descuentos, IVA y total. Devuelve un objeto (objeto 3)
function calcularTotales() {
  let subtotal = 0;
  let porcentaje = 0;
  const detalle = []; // lista de descuentos aplicados

  // Suma de todos los productos con un for
  for (let i = 0; i < carrito.length; i++) {
    subtotal += carrito[i].precio * carrito[i].cantidad;
  }

  // Descuento por forma de pago
  const descPago = obtenerDescuentoPago(selectPago.value);
  if (descPago > 0) {
    porcentaje += descPago;
    detalle.push("Pago al contado: 10%");
  }

  // Descuento por monto (compras mayores a $50.000)
  if (subtotal > MONTO_MINIMO_DESC) {
    porcentaje += DESC_MONTO;
    detalle.push("Compra mayor a $50.000: 15%");
  }

  // Descuento por cliente frecuente
  if (checkFrecuente.checked) {
    porcentaje += DESC_FRECUENTE;
    detalle.push("Cliente frecuente: 5%");
  }

  // Tope del 20%
  if (porcentaje > DESC_MAXIMO) {
    porcentaje = DESC_MAXIMO;
    detalle.push("Se aplicó el tope máximo de 20%");
  }

  const descuento = subtotal * porcentaje;
  const baseImponible = subtotal - descuento;
  const iva = baseImponible * IVA;
  const total = baseImponible + iva;

  return { subtotal, porcentaje, descuento, iva, total, detalle };
}

// Muestra los totales en pantalla (tiempo real)
function mostrarTotales() {
  const totales = calcularTotales();
  document.getElementById("res-subtotal").textContent = formatearPesos(totales.subtotal);
  document.getElementById("res-descuento").textContent = "-" + formatearPesos(totales.descuento);
  document.getElementById("res-iva").textContent = formatearPesos(totales.iva);
  document.getElementById("res-total").textContent = formatearPesos(totales.total);

  const lista = document.getElementById("lista-descuentos");
  lista.innerHTML = "";
  totales.detalle.forEach(function (texto) {
    const li = document.createElement("li");
    li.textContent = texto;
    lista.appendChild(li);
  });
}

// Cierra la venta: descuenta stock, guarda el historial y arma el ticket
function finalizarVenta() {
  if (carrito.length === 0) {
    mostrarMensaje("Agregá al menos un producto al carrito.", "error");
    return;
  }

  const totales = calcularTotales();
  const ahora = new Date();

  // Objeto ticket (objeto 4)
  ultimoTicket = {
    numero: ventas.length + 1,
    fecha: ahora.toLocaleDateString("es-AR"),
    hora: ahora.toLocaleTimeString("es-AR"),
    cliente: inputCliente.value.trim() || "Consumidor final",
    pago: selectPago.value,
    frecuente: checkFrecuente.checked,
    items: carrito.map(function (item) { return Object.assign({}, item); }),
    totales: totales
  };

  // Descontar stock
  carrito.forEach(function (item) {
    const producto = productos.find(function (p) { return p.id === item.id; });
    producto.stock -= item.cantidad;
  });

  ventas.push(ultimoTicket);
  guardarDatos();
  mostrarTicket(ultimoTicket);
  mostrarCatalogo();
  mostrarMensaje("Venta registrada. Ticket N° " + ultimoTicket.numero, "ok");
}

// Crea una fila de texto del ticket: izquierda + derecha
function crearFilaTicket(izquierda, derecha, claseExtra) {
  const fila = document.createElement("div");
  fila.className = "fila" + (claseExtra ? " " + claseExtra : "");
  const a = document.createElement("span");
  const b = document.createElement("span");
  a.textContent = izquierda;
  b.textContent = derecha;
  fila.appendChild(a);
  fila.appendChild(b);
  return fila;
}

// Dibuja el ticket en pantalla
function mostrarTicket(ticket) {
  cajaTicket.innerHTML = "";

  const titulo = document.createElement("h3");
  titulo.textContent = configuracion.tienda;
  const sub = document.createElement("p");
  sub.style.textAlign = "center";
  sub.textContent = configuracion.ciudad;
  cajaTicket.appendChild(titulo);
  cajaTicket.appendChild(sub);
  cajaTicket.appendChild(document.createElement("hr"));

  cajaTicket.appendChild(crearFilaTicket("Ticket N° " + ticket.numero, ""));
  cajaTicket.appendChild(crearFilaTicket("Fecha: " + ticket.fecha, "Hora: " + ticket.hora));
  cajaTicket.appendChild(crearFilaTicket("Cliente: " + ticket.cliente, ""));
  cajaTicket.appendChild(crearFilaTicket("Pago: " + ticket.pago, ""));
  cajaTicket.appendChild(document.createElement("hr"));

  ticket.items.forEach(function (item) {
    cajaTicket.appendChild(crearFilaTicket(
      item.cantidad + " x " + item.nombre,
      formatearPesos(item.precio * item.cantidad)
    ));
  });

  cajaTicket.appendChild(document.createElement("hr"));
  cajaTicket.appendChild(crearFilaTicket("Subtotal", formatearPesos(ticket.totales.subtotal)));
  cajaTicket.appendChild(crearFilaTicket("Descuentos", "-" + formatearPesos(ticket.totales.descuento)));
  cajaTicket.appendChild(crearFilaTicket("IVA (21%)", formatearPesos(ticket.totales.iva)));
  cajaTicket.appendChild(crearFilaTicket("TOTAL", formatearPesos(ticket.totales.total), "total"));

  prepararEnvioPHP(ticket);

  seccionTicket.classList.remove("oculto");
  seccionTicket.scrollIntoView({ behavior: "smooth" });
}

// Completa el formulario oculto que se envía a procesar_venta.php
function prepararEnvioPHP(ticket) {
  document.getElementById("srv-numero").value = ticket.numero;
  document.getElementById("srv-fecha").value = ticket.fecha;
  document.getElementById("srv-hora").value = ticket.hora;
  document.getElementById("srv-cliente").value = ticket.cliente;
  document.getElementById("srv-pago").value = ticket.pago;
  document.getElementById("srv-frecuente").value = ticket.frecuente ? "1" : "0";
  document.getElementById("srv-total").value = ticket.totales.total;
  document.getElementById("srv-items").value = JSON.stringify(ticket.items);
}

// Limpia todo para empezar otra venta
function nuevaVenta() {
  carrito = [];
  ultimoTicket = null;
  inputCliente.value = "";
  checkFrecuente.checked = false;
  selectPago.value = "contado";
  seccionTicket.classList.add("oculto");
  mostrarCarrito();
}

// ============ EVENT LISTENERS ============
formProducto.addEventListener("submit", agregarProducto);
selectPago.addEventListener("change", mostrarTotales);
checkFrecuente.addEventListener("change", mostrarTotales);
document.getElementById("btn-finalizar").addEventListener("click", finalizarVenta);
document.getElementById("btn-imprimir").addEventListener("click", function () { window.print(); });
document.getElementById("btn-nueva").addEventListener("click", nuevaVenta);

// ============ INICIO ============
cargarDatos();
mostrarCatalogo();
mostrarCarrito();