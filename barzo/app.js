// =====================================================================
// app.js  —  el "cerebro" del CELULAR del cliente
// =====================================================================
// Está ordenado en el mismo orden en que se usa la app:
//   1. Datos  2. Estado  3. Ayudas  4. Carta  5. Promo
//   6. Tu pedido y cómo pagás  7. Pago simulado  8. Pedido enviado
// Los comentarios "→ MIRÁ" marcan las partes más lindas para aprender.

// =============== 1. DATOS ===============
const DESCUENTO = 0.10;   // 10% de descuento en efectivo/transferencia (ejemplo)
const ID_IPA = 1;
const ID_PROMO = 99;

const categorias = ["Todo", "Cervezas", "Para picar", "Burgers"];

// → MIRÁ: la carta entera es esta lista. Para agregar un producto, agregás una línea.
const bebidas = [
  { id: 1, nombre: "IPA",               detalle: "Cítrica y bien lupulada",  precio: 4500,  foto: "img/ipa.jpg",    categoria: "Cervezas" },
  { id: 2, nombre: "Honey",             detalle: "Suave, con toque de miel", precio: 4200,  foto: "img/hero.jpg",   categoria: "Cervezas" },
  { id: 3, nombre: "Papas con cheddar", detalle: "Para compartir",           precio: 7200,  foto: "img/papas.jpg",  categoria: "Para picar" },
  { id: 4, nombre: "Smash burger",      detalle: "Doble carne y cheddar",    precio: 10900, foto: "img/burger.jpg", categoria: "Burgers" },
  // Este producto no se ve en la carta ("oculto"): solo aparece si aceptan la promo
  { id: 99, nombre: "2ª IPA (promo −20%)", precio: 3600, oculto: true },
];

// =============== 2. ESTADO (lo que cambia mientras se usa la app) ===============
let carrito = [];                 // [{ id, cantidad }]
let metodo = "transferencia";     // "mp" | "transferencia" | "efectivo"
let promoYaMostrada = false;
let filtro = "Todo";              // categoría elegida en la carta
let enviando = false;             // para que un doble toque no mande el pedido dos veces
let miPedidoId = null;            // el número del pedido que mandé (para saber cuándo está listo)
let escuchandoMiPedido = false;

// → MIRÁ: el número de mesa viene en el link:  cliente.html?mesa=4
const params = new URLSearchParams(location.search);
const mesa = (params.get("mesa") || "1").replace(/[^a-zA-Z0-9 -]/g, "").slice(0, 10) || "1";
for (const id of ["mesa", "mesa2", "mesa3"]) {
  document.getElementById(id).textContent = "Mesa " + mesa;
}

// =============== 3. AYUDAS ===============
function precioLindo(n) { return "$" + Math.round(n).toLocaleString("es-AR"); }
function buscar(id) { return bebidas.find(function (b) { return b.id === id; }); }

// → MIRÁ: muestra una pantalla y esconde las demás
function mostrar(idPantalla) {
  for (const p of document.querySelectorAll(".pantalla")) { p.classList.remove("activa"); }
  document.getElementById(idPantalla).classList.add("activa");
  // las barras de abajo solo se ven en su pantalla
  document.getElementById("barra-pedido").style.display = idPantalla === "pantalla-carta" ? "block" : "none";
  document.getElementById("barra-pago").style.display = idPantalla === "pantalla-pago" ? "block" : "none";
  window.scrollTo(0, 0);
}

function totalPedido() {
  let t = 0;
  for (const item of carrito) { t += buscar(item.id).precio * item.cantidad; }
  return t;
}
function cantidadTotal() {
  let c = 0;
  for (const item of carrito) { c += item.cantidad; }
  return c;
}
function cantidadDe(id) {
  const item = carrito.find(function (i) { return i.id === id; });
  return item ? item.cantidad : 0;
}

// =============== 4. CARTA ===============
function dibujarCategorias() {
  let html = "";
  for (const c of categorias) {
    html += "<button class='chip" + (c === filtro ? " on" : "") + "' onclick='filtrar(\"" + c + "\")'>" + c + "</button>";
  }
  document.getElementById("cats").innerHTML = html;
}

function filtrar(categoria) {
  filtro = categoria;
  dibujarCategorias();
  dibujarCarta();
}

function dibujarCarta() {
  const contenedor = document.getElementById("carta");
  contenedor.innerHTML = "";
  for (const b of bebidas) {
    if (b.oculto) { continue; }                                  // salteamos los productos ocultos
    if (filtro !== "Todo" && b.categoria !== filtro) { continue; } // y los que no son de la categoría elegida
    const caja = document.createElement("div");
    caja.className = "bebida";
    caja.innerHTML =
      "<img src='" + b.foto + "' alt='" + b.nombre + "'>" +
      "<div class='insignia' id='insignia-" + b.id + "'></div>" +
      "<div class='info'><div>" +
        "<h2>" + b.nombre + "</h2><p>" + b.detalle + "</p>" +
        "<div class='precio'>" + precioLindo(b.precio) + "</div>" +
      "</div><button onclick='sumar(" + b.id + ")'>Sumar</button></div>";
    contenedor.appendChild(caja);
  }
  actualizarInsignias();
}

// La "insignia" es el numerito (×2) que aparece sobre la foto cuando ya sumaste algo
function actualizarInsignias() {
  for (const b of bebidas) {
    const el = document.getElementById("insignia-" + b.id);
    if (!el) { continue; }
    const c = cantidadDe(b.id);
    el.textContent = "× " + c;
    el.classList.toggle("visible", c > 0);
  }
}

function sumar(id) {
  const item = carrito.find(function (i) { return i.id === id; });
  if (item) { item.cantidad = item.cantidad + 1; } else { carrito.push({ id: id, cantidad: 1 }); }
  actualizarBarra();
}

function actualizarBarra() {
  document.getElementById("total").textContent = precioLindo(totalPedido());
  const c = cantidadTotal();
  document.getElementById("resumen").textContent = c === 0 ? "Todavía no pediste nada" : c + " en tu pedido";
  actualizarInsignias();
}

// =============== 5. PROMO ===============
// Al tocar "Pagar": si pidió IPA y todavía no vio la promo, se la mostramos (una sola vez)
function tocarPagar() {
  if (carrito.length === 0) { return; }                       // pedido vacío: no hacemos nada
  const pidioIPA = cantidadDe(ID_IPA) > 0;
  if (pidioIPA && !promoYaMostrada) {
    promoYaMostrada = true;
    document.getElementById("promo").classList.add("visible");
  } else {
    irAPago();
  }
}
function aceptarPromo() { sumar(ID_PROMO); cerrarPromo(); }
function rechazarPromo() { cerrarPromo(); }
function cerrarPromo() {
  document.getElementById("promo").classList.remove("visible");
  irAPago();
}

// =============== 6. TU PEDIDO Y ¿CÓMO PAGÁS? ===============
const ICONO_TACHO =
  "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>" +
  "<path d='M3 6h18'/><path d='M8 6V4h8v2'/><path d='M6 6l1 14h10l1-14'/><path d='M10 10v7M14 10v7'/></svg>";

function irAPago() {
  setError("");
  dibujarPedido();
  mostrar("pantalla-pago");
}

// → MIRÁ: dibuja la lista del pedido, con un tachito para sacar cada producto
function dibujarPedido() {
  let html = "";
  for (const item of carrito) {
    const b = buscar(item.id);
    html +=
      "<div class='fila'>" +
        "<span class='nombre'>" + item.cantidad + " × " + b.nombre + "</span>" +
        "<span class='importe'>" + precioLindo(b.precio * item.cantidad) + "</span>" +
        "<button class='tacho' aria-label='Quitar " + b.nombre + "' onclick='quitar(" + item.id + ")'>" + ICONO_TACHO + "</button>" +
      "</div>";
  }
  document.getElementById("lista-pedido").innerHTML = html;
  dibujarOpciones();
}

// → MIRÁ: filter() se queda con todo MENOS el producto que sacamos
function quitar(id) {
  carrito = carrito.filter(function (i) { return i.id !== id; });
  if (id === ID_IPA) {
    // sin IPA no tiene sentido la "2ª IPA": también la sacamos
    carrito = carrito.filter(function (i) { return i.id !== ID_PROMO; });
  }
  actualizarBarra();
  if (carrito.length === 0) {
    mostrar("pantalla-carta");      // si sacó todo, volvemos a la carta
  } else {
    dibujarPedido();
  }
}

function montoSegunMetodo(m) {
  return m === "mp" ? totalPedido() : totalPedido() * (1 - DESCUENTO);
}

function dibujarOpciones() {
  const lista = [
    { id: "mp",            nombre: "Mercado Pago",        detalle: "Pagás ahora desde el celular",    desc: false },
    { id: "transferencia", nombre: "Transferencia",       detalle: "Al alias del bar (de ejemplo)",   desc: true },
    { id: "efectivo",      nombre: "Efectivo en la mesa", detalle: "Pagás cuando te traen el pedido", desc: true },
  ];
  let html = "";
  for (const o of lista) {
    html += "<div class='opcion" + (metodo === o.id ? " elegida" : "") + "' onclick='elegirMetodo(\"" + o.id + "\")'>" +
      "<div><b>" + o.nombre + (o.desc ? "<span class='descuento'>−10%</span>" : "") + "</b><span>" + o.detalle + "</span></div>" +
      "<em>" + precioLindo(montoSegunMetodo(o.id)) + "</em></div>";
  }
  document.getElementById("opciones").innerHTML = html;
  document.getElementById("total-pago").textContent = precioLindo(montoSegunMetodo(metodo));
  document.getElementById("btn-confirmar").textContent = metodo === "mp" ? "Continuar al pago" : "Enviar pedido";
}
function elegirMetodo(m) { metodo = m; dibujarOpciones(); }

function setError(texto) {
  document.getElementById("error-envio").textContent = texto;
  document.getElementById("error-mp").textContent = texto;
}

function confirmarPago() {
  if (enviando || carrito.length === 0) { return; }
  if (metodo === "mp") {
    document.getElementById("monto-mp").textContent = precioLindo(montoSegunMetodo("mp"));
    setError("");
    mostrar("pantalla-mp");
  } else {
    enviarPedido();
  }
}

// =============== 7. PAGO SIMULADO ===============
function pagarSimulado() {
  if (enviando) { return; }
  const btn = document.getElementById("btn-mp");
  btn.disabled = true;
  btn.textContent = "Procesando…";
  setTimeout(enviarPedido, 1500);     // esperamos 1,5 segundos para que parezca real
}
function reiniciarBotonMP() {
  const btn = document.getElementById("btn-mp");
  btn.disabled = false;
  btn.textContent = "Pagar";
}

// =============== 8. PEDIDO ENVIADO ===============
const ESTADOS = { mp: "PAGADO", transferencia: "VERIFICAR TRANSFERENCIA", efectivo: "A COBRAR EN MESA" };

// → MIRÁ: acá el pedido sale del celular. TiempoReal.enviarPedido() está en realtime.js
async function enviarPedido() {
  if (enviando) { return; }
  enviando = true;
  document.getElementById("btn-confirmar").disabled = true;
  setError("");

  // Armamos el pedido tal como lo va a recibir la barra
  const pedido = {
    mesa: mesa,
    items: carrito.map(function (i) { return { nombre: buscar(i.id).nombre, cantidad: i.cantidad }; }),
    total: Math.round(montoSegunMetodo(metodo)),
    metodo: metodo,
    estado: ESTADOS[metodo],
  };

  try {
    const fila = await TiempoReal.enviarPedido(pedido);
    miPedidoId = fila.id;
    mostrarPedidoEnviado();
    escucharMiPedido();
  } catch (error) {
    console.error("Barzo: no se pudo enviar el pedido", error);
    setError("No pudimos enviar el pedido. Revisá la conexión y probá de nuevo.");
    mostrar("pantalla-pago");
  } finally {
    enviando = false;
    document.getElementById("btn-confirmar").disabled = false;
    reiniciarBotonMP();
  }
}

function mostrarPedidoEnviado() {
  document.getElementById("icono-listo").textContent = "✓";
  document.getElementById("titulo-listo").textContent = "¡Pedido enviado!";
  document.getElementById("texto-listo").textContent =
    metodo === "mp" ? "Pago simulado aprobado. Ya lo están preparando."
    : metodo === "transferencia" ? "Mostrá el comprobante de la transferencia cuando te lo traigan."
    : "Pagás en efectivo cuando te traigan el pedido.";
  const estado = document.getElementById("estado-pedido");
  estado.textContent = "En preparación";
  estado.classList.remove("listo");
  mostrar("pantalla-listo");
}

// Cuando la barra toca "Listo", acá nos enteramos (también en tiempo real)
function escucharMiPedido() {
  if (escuchandoMiPedido) { return; }
  escuchandoMiPedido = true;
  function revisar(p) { if (miPedidoId !== null && p.id === miPedidoId && p.listo) { pedidoListo(); } }
  TiempoReal.escuchar({ alNuevo: revisar, alCambio: revisar });
}
function pedidoListo() {
  document.getElementById("titulo-listo").textContent = "¡Tu pedido está listo!";
  document.getElementById("texto-listo").textContent = "El mozo lo lleva a tu mesa.";
  const estado = document.getElementById("estado-pedido");
  estado.textContent = "Listo";
  estado.classList.add("listo");
}

function otraRonda() {
  carrito = [];
  promoYaMostrada = false;
  miPedidoId = null;
  actualizarBarra();
  mostrar("pantalla-carta");
}

// =============== ARRANQUE ===============
dibujarCategorias();
dibujarCarta();
actualizarBarra();
mostrar("pantalla-carta");

// Si no hay conexión con la nube, avisamos en el cartel (así no nos pasa en plena demo sin darnos cuenta)
if (window.TiempoReal && TiempoReal.modo === "local") {
  document.getElementById("cartel-demo").textContent += " · modo local (no llega a otra pantalla)";
}

// Animación de entrada
const splash = document.getElementById("splash");
if (params.has("sinsplash")) {
  splash.remove();
} else {
  setTimeout(function () { splash.classList.add("fuera"); }, 1300);
  setTimeout(function () { splash.remove(); }, 1900);
}
