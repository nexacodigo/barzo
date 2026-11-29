// =====================================================================
// barra.js  —  el "cerebro" de la TABLET de la barra
// =====================================================================
// Hace 4 cosas:
//   1. Se entera de los pedidos nuevos (TiempoReal.escuchar, en realtime.js)
//   2. Dibuja un ticket por cada pedido
//   3. Hace sonar un aviso cuando llega uno nuevo
//   4. Marca "Listo" cuando el pedido sale de la barra

const pedidos = new Map();        // id -> pedido (los que hay en pantalla)
const nuevosHasta = new Map();    // id -> hasta qué hora mostramos "NUEVO"
let sonidoActivado = false;       // ¿el navegador ya nos dejó hacer ruido?
let sonidoSi = true;              // ¿el usuario quiere sonido?
let audio = null;
let wakeLock = null;

const NOMBRE_METODO = { mp: "Mercado Pago", transferencia: "Transferencia", efectivo: "Efectivo" };

// ---------- Tickets de ejemplo (solo viven en esta pantalla, no en la nube) ----------
function crearEjemplos() {
  const ahora = Date.now();
  const hace = function (min) { return new Date(ahora - min * 60000).toISOString(); };
  return [
    { id: "ej-1", mesa: "9", items: [{ nombre: "Honey", cantidad: 3 }], total: 12600, metodo: "mp", estado: "PAGADO", listo: false, creado: hace(3) },
    { id: "ej-2", mesa: "2", items: [{ nombre: "Smash burger", cantidad: 1 }, { nombre: "Stout", cantidad: 2 }], total: 19900, metodo: "transferencia", estado: "PAGADO", listo: false, creado: hace(6) },
    { id: "ej-3", mesa: "7", items: [{ nombre: "Fernet con coca", cantidad: 4 }], total: 22000, metodo: "mp", estado: "PAGADO", listo: false, creado: hace(9) },
  ];
}
function cargarEjemplos() {
  for (const e of crearEjemplos()) { pedidos.set(e.id, e); }
  dibujar();
}

// ---------- Ayudas ----------
function precioLindo(n) { return "$" + Math.round(n).toLocaleString("es-AR"); }
function textoItems(items) {
  return items.map(function (i) { return i.cantidad + " × " + i.nombre; }).join(" · ");
}
function haceCuanto(iso) {
  const min = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  return min < 1 ? "recién" : "hace " + min + " min";
}

// ---------- Dibujar ----------
// → MIRÁ: cada vez que algo cambia, volvemos a dibujar toda la lista. Es simple y alcanza.
function dibujar() {
  const ahora = Date.now();
  const lista = Array.from(pedidos.values()).filter(function (p) { return !p.listo; });
  // los más nuevos arriba
  lista.sort(function (a, b) { return new Date(b.creado).getTime() - new Date(a.creado).getTime(); });

  document.getElementById("cola").textContent =
    lista.length === 0 ? "Sin pedidos en cola"
    : lista.length === 1 ? "1 pedido en cola"
    : lista.length + " pedidos en cola";

  if (lista.length === 0) {
    document.getElementById("tickets").innerHTML = "<div class='vacio'>Esperando pedidos…</div>";
    return;
  }

  let html = "";
  for (const p of lista) {
    const esNuevo = (nuevosHasta.get(p.id) || 0) > ahora;
    const pagado = p.estado === "PAGADO";
    let meta;
    if (pagado) {
      meta = NOMBRE_METODO[p.metodo] + " · " + haceCuanto(p.creado);
    } else if (p.metodo === "transferencia") {
      meta = "<b>" + p.estado + "</b> · " + precioLindo(p.total) + " · " + haceCuanto(p.creado);
    } else {
      meta = "<b>" + p.estado + "</b> · " + (NOMBRE_METODO[p.metodo] || "").toLowerCase() + " " + precioLindo(p.total) + " · " + haceCuanto(p.creado);
    }
    html +=
      "<div class='t" + (esNuevo ? " nuevo" : "") + "'>" +
        "<div><h5>Mesa " + p.mesa +
          (esNuevo ? " <span class='tg'>NUEVO</span>" : "") +
          (pagado ? " <span class='tg v'>PAGADO</span>" : "") + "</h5>" +
          "<div class='items'>" + textoItems(p.items) + "</div>" +
          "<div class='meta'>" + meta + "</div></div>" +
        "<button class='listo' onclick='marcarListo(\"" + p.id + "\")'>Listo</button>" +
      "</div>";
  }
  document.getElementById("tickets").innerHTML = html;
}

// ---------- Botón "Listo" ----------
async function marcarListo(idTexto) {
  // el id puede ser número (pedido real) o texto "ej-1" (ejemplo)
  const id = pedidos.has(idTexto) ? idTexto : Number(idTexto);
  const p = pedidos.get(id);
  if (!p) { return; }
  p.listo = true;                         // lo sacamos de la pantalla enseguida
  dibujar();
  if (typeof id === "string") { pedidos.delete(id); return; }   // ejemplo: no hay nada en la nube
  try {
    await TiempoReal.marcarListo(id);
  } catch (e) {
    console.error("Barzo: no pude marcar listo", e);
    p.listo = false;                      // si falló, lo volvemos a mostrar
    dibujar();
  }
}

// ---------- Sonido ----------
function sonar() {
  if (!sonidoActivado || !sonidoSi || !audio) { return; }
  try {
    const t = audio.currentTime;
    [[880, 0], [1175, 0.16]].forEach(function (nota) {
      const osc = audio.createOscillator();
      const vol = audio.createGain();
      osc.type = "sine";
      osc.frequency.value = nota[0];
      vol.gain.setValueAtTime(0.0001, t + nota[1]);
      vol.gain.exponentialRampToValueAtTime(0.35, t + nota[1] + 0.02);
      vol.gain.exponentialRampToValueAtTime(0.0001, t + nota[1] + 0.3);
      osc.connect(vol);
      vol.connect(audio.destination);
      osc.start(t + nota[1]);
      osc.stop(t + nota[1] + 0.32);
    });
  } catch (e) { /* si falla el sonido, no pasa nada */ }
}

async function pedirPantallaEncendida() {
  try {
    if ("wakeLock" in navigator && !wakeLock) {
      wakeLock = await navigator.wakeLock.request("screen");
      wakeLock.addEventListener("release", function () { wakeLock = null; });
    }
  } catch (e) { /* no todos los navegadores lo permiten */ }
}

// → MIRÁ: los navegadores no dejan hacer ruido hasta que la persona toca la pantalla una vez
function activarSonido() {
  const eraNuevo = !sonidoActivado;
  if (eraNuevo) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audio = new Ctx();
      if (audio.state === "suspended") { audio.resume(); }
      sonidoActivado = true;
    } catch (e) { sonidoActivado = false; }
  }
  document.getElementById("aviso-sonido").classList.add("oculto");
  pedirPantallaEncendida();
  if (eraNuevo) { sonar(); }              // un "ding" de prueba
}
function alternarSonido() {
  sonidoSi = !sonidoSi;
  document.getElementById("btn-sonido").textContent = "Sonido: " + (sonidoSi ? "sí" : "no");
  if (sonidoSi) { activarSonido(); }
}
document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "visible" && sonidoActivado) { pedirPantallaEncendida(); }
});
// cualquier primer toque en la pantalla también activa el sonido.
// (Usamos "click" y no "pointerdown": el aviso de arriba se esconde y, si lo hiciéramos
//  antes de soltar el dedo, la pantalla se correría y el toque se perdería.)
document.addEventListener("click", function () { if (!sonidoActivado) { activarSonido(); } }, { once: true });

// ---------- Herramientas de prueba ----------
function alternarHerramientas() {
  document.getElementById("herramientas").classList.toggle("abierta");
}

const COMBOS = [
  { items: [{ nombre: "IPA", cantidad: 2 }, { nombre: "Papas con cheddar", cantidad: 1 }], total: 16200 },
  { items: [{ nombre: "Smash burger", cantidad: 2 }], total: 21800 },
  { items: [{ nombre: "Honey", cantidad: 3 }], total: 12600 },
  { items: [{ nombre: "IPA", cantidad: 1 }, { nombre: "Honey", cantidad: 1 }, { nombre: "Papas con cheddar", cantidad: 1 }], total: 15900 },
];
async function simularPedido() {
  const combo = COMBOS[Math.floor(Math.random() * COMBOS.length)];
  const metodos = ["mp", "transferencia", "efectivo"];
  const metodo = metodos[Math.floor(Math.random() * metodos.length)];
  const estados = { mp: "PAGADO", transferencia: "VERIFICAR TRANSFERENCIA", efectivo: "A COBRAR EN MESA" };
  const total = metodo === "mp" ? combo.total : Math.round(combo.total * 0.9);
  try {
    await TiempoReal.enviarPedido({
      mesa: String(1 + Math.floor(Math.random() * 12)),
      items: combo.items, total: total, metodo: metodo, estado: estados[metodo],
    });
  } catch (e) {
    console.error("Barzo: no pude simular el pedido", e);
  }
}

let borrarConfirmando = false;
async function borrarPruebas() {
  const btn = document.getElementById("btn-borrar");
  if (!borrarConfirmando) {            // primer toque: pedimos confirmación
    borrarConfirmando = true;
    btn.textContent = "¿Seguro? Tocá de nuevo";
    btn.classList.add("peligro");
    setTimeout(function () {
      borrarConfirmando = false;
      btn.textContent = "Borrar pruebas";
      btn.classList.remove("peligro");
    }, 3000);
    return;
  }
  borrarConfirmando = false;
  btn.textContent = "Borrar pruebas";
  btn.classList.remove("peligro");
  pedidos.clear();                      // borramos también los ejemplos de esta pantalla
  dibujar();
  try { await TiempoReal.borrarPruebas(); } catch (e) { console.error("Barzo: no pude borrar", e); }
}

function pantallaCompleta() {
  try {
    if (document.fullscreenElement) { document.exitFullscreen(); }
    else { document.documentElement.requestFullscreen(); }
  } catch (e) { /* algunos navegadores no lo permiten */ }
}

// ---------- ARRANQUE ----------
// → MIRÁ: esto es lo que conecta todo. TiempoReal nos avisa cuando pasa algo.
TiempoReal.escuchar({
  alNuevo: function (p, esInicial) {
    pedidos.set(p.id, p);
    if (!esInicial && !p.listo) {                       // llegó uno nuevo mientras mirábamos
      nuevosHasta.set(p.id, Date.now() + 60000);        // "NUEVO" durante 1 minuto
      sonar();
    }
    dibujar();
  },
  alCambio: function (p) { pedidos.set(p.id, p); dibujar(); },
  alBorrar: function (id) { pedidos.delete(id); dibujar(); },
  alEstado: function (texto, tipo) {
    document.getElementById("estado-texto").textContent = texto;
    document.getElementById("estado").className = "estado " + tipo;
  },
});

if (!new URLSearchParams(location.search).has("sinejemplos")) { cargarEjemplos(); }
dibujar();
setInterval(dibujar, 20000);   // refresca los "hace X min" y apaga los "NUEVO"
