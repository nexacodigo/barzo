// =====================================================================
// realtime.js  —  la "tubería" que lleva el pedido del celular a la tablet
// =====================================================================
// Lo usan las DOS pantallas (cliente.html y barra.html).
//
// Idea general, sin tecnicismos:
//   - Hay una "tabla de pedidos" compartida (en la nube: Supabase).
//   - El celular AGREGA una fila cuando el cliente manda el pedido.
//   - La tablet se entera sola de que apareció una fila nueva.
//
// Hay dos modos:
//   "nube"  -> usa Supabase (funciona entre dispositivos distintos)
//   "local" -> usa el propio navegador (solo entre pestañas de la misma compu)
//              Es el modo de respaldo si config.js está vacío o no hay internet.
//
// Cómo se entera la tablet: Supabase nos avisa cuando algo cambia ("timbre"),
// y además preguntamos cada pocos segundos por las dudas (así, si el timbre
// falla, igual se actualiza). Cada vez que "suena" el timbre, simplemente
// volvemos a leer la lista y vemos qué cambió.

(function () {
  const cfg = window.BARZO_CONFIG || {};
  const params = new URLSearchParams(location.search);
  const forzarLocal = params.get("modo") === "local";   // truco: barra.html?modo=local
  const hayNube = !forzarLocal && !!cfg.SUPABASE_URL && !!cfg.SUPABASE_KEY && !!window.supabase;
  const modo = hayNube ? "nube" : "local";

  // ---------------------------------------------------------------
  // "Tienda": 4 acciones que sabe hacer cada modo (listar, insertar,
  // marcarListo, borrarTodo). El resto del código no se entera de cuál usa.
  // ---------------------------------------------------------------
  let tienda;
  let canalNube = null;

  if (modo === "nube") {
    const db = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_KEY);
    tienda = {
      async listar() {
        const desde = new Date(Date.now() - 12 * 3600 * 1000).toISOString(); // últimas 12 hs
        const r = await db.from("pedidos").select("*").gte("creado", desde).order("id", { ascending: true }).limit(200);
        if (r.error) { throw r.error; }
        return r.data;
      },
      async insertar(p) {
        const r = await db.from("pedidos").insert(p).select().single();
        if (r.error) { throw r.error; }
        return r.data;
      },
      async marcarListo(id) {
        const r = await db.from("pedidos").update({ listo: true }).eq("id", id);
        if (r.error) { throw r.error; }
      },
      async borrarTodo() {
        const r = await db.from("pedidos").delete().gt("id", 0);
        if (r.error) { throw r.error; }
      },
    };
    canalNube = db;
  } else {
    // ----- modo local: guardamos la lista en el navegador -----
    const CLAVE = "barzo_pedidos";
    let enMemoria = [];                       // por si el navegador no deja usar localStorage
    let canal = null;
    try { canal = new BroadcastChannel("barzo"); } catch (e) { canal = null; }

    function leer() {
      try { return JSON.parse(localStorage.getItem(CLAVE) || "[]"); } catch (e) { return enMemoria; }
    }
    function escribir(lista) {
      enMemoria = lista;
      try { localStorage.setItem(CLAVE, JSON.stringify(lista)); } catch (e) { /* seguimos en memoria */ }
      if (canal) { canal.postMessage("cambio"); }
    }
    tienda = {
      async listar() { return leer(); },
      async insertar(p) {
        const lista = leer();
        let maximo = 0;
        for (const f of lista) { if (f.id > maximo) { maximo = f.id; } }
        const fila = Object.assign({ id: maximo + 1, listo: false, creado: new Date().toISOString() }, p);
        lista.push(fila);
        escribir(lista);
        return fila;
      },
      async marcarListo(id) {
        const lista = leer();
        for (const f of lista) { if (f.id === id) { f.listo = true; } }
        escribir(lista);
      },
      async borrarTodo() { escribir([]); },
    };
    // Si otra pestaña cambió algo, "suena el timbre"
    if (canal) { canal.onmessage = function () { sincronizar(); }; }
    window.addEventListener("storage", function (e) { if (e.key === CLAVE) { sincronizar(); } });
  }

  // ---------------------------------------------------------------
  // Motor: compara la lista nueva con la que ya conocíamos y avisa qué pasó
  // ---------------------------------------------------------------
  let manejadores = {};
  let conocidos = new Map();        // id -> ¿está listo?
  let primeraVez = true;
  let sincronizando = false;
  let hayOtraPendiente = false;
  let suscripto = false;            // ¿el "timbre" en vivo de Supabase está activo?
  let escuchando = false;

  function avisarEstado(conexionOk) {
    if (!manejadores.alEstado) { return; }
    if (modo === "local") {
      manejadores.alEstado("Modo local (solo este navegador)", "aviso");
    } else if (!conexionOk) {
      manejadores.alEstado("Sin conexión, reintentando…", "mal");
    } else if (suscripto) {
      manejadores.alEstado("En vivo", "bien");
    } else {
      manejadores.alEstado("Conectado", "bien");
    }
  }

  async function sincronizar() {
    if (!escuchando) { return; }
    if (sincronizando) { hayOtraPendiente = true; return; }
    sincronizando = true;
    try {
      const lista = await tienda.listar();
      avisarEstado(true);
      const ids = new Set();
      for (const p of lista) {
        ids.add(p.id);
        if (!conocidos.has(p.id)) {
          conocidos.set(p.id, p.listo);
          if (manejadores.alNuevo) { manejadores.alNuevo(p, primeraVez); }
        } else if (conocidos.get(p.id) !== p.listo) {
          conocidos.set(p.id, p.listo);
          if (manejadores.alCambio) { manejadores.alCambio(p); }
        }
      }
      for (const id of Array.from(conocidos.keys())) {
        if (!ids.has(id)) {
          conocidos.delete(id);
          if (manejadores.alBorrar) { manejadores.alBorrar(id); }
        }
      }
      primeraVez = false;
    } catch (e) {
      console.warn("Barzo: no pude leer los pedidos", e);
      avisarEstado(false);
    } finally {
      sincronizando = false;
      if (hayOtraPendiente) { hayOtraPendiente = false; sincronizar(); }
    }
  }

  // ---------------------------------------------------------------
  // Lo que usan las pantallas
  // ---------------------------------------------------------------
  window.TiempoReal = {
    modo: modo,

    // El celular manda un pedido. Devuelve la fila creada (con su id).
    async enviarPedido(pedido) {
      const fila = await tienda.insertar(pedido);
      sincronizar();
      return fila;
    },

    // Empezar a escuchar. manejadores: { alNuevo(p, esInicial), alCambio(p), alBorrar(id), alEstado(texto, tipo) }
    escuchar(m) {
      manejadores = m || {};
      if (escuchando) { return; }
      escuchando = true;
      if (modo === "nube") {
        // el "timbre" en vivo: cuando algo cambia en la tabla, volvemos a leer
        canalNube
          .channel("barzo-pedidos")
          .on("postgres_changes", { event: "*", schema: "public", table: "pedidos" }, function () { sincronizar(); })
          .subscribe(function (estado) {
            suscripto = estado === "SUBSCRIBED";
            avisarEstado(true);
          });
      }
      sincronizar();
      // por las dudas, también preguntamos cada pocos segundos
      setInterval(sincronizar, modo === "nube" ? 4000 : 2500);
    },

    async marcarListo(id) { await tienda.marcarListo(id); sincronizar(); },
    async borrarPruebas() { await tienda.borrarTodo(); sincronizar(); },
  };
})();
