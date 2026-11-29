# Barzo — demo completa (celular del cliente + tablet de la barra)

Esto es una **demo con un poco de código**: casi todo es simulado (el pago, la promo, los
tickets de ejemplo), **salvo una cosa real**: el pedido viaja de verdad, en tiempo real,
del celular a la tablet.

---

## 1. Qué hay en la carpeta

| Archivo | Para qué sirve |
|---|---|
| `cliente.html` | La pantalla del **celular** (el QR abre esta, con `?mesa=4`) |
| `estilos.css` | Cómo se ve el celular (colores, tarjetas, botones) |
| `app.js` | Lo que hace el celular: carta, pedido, promo, pago simulado |
| `barra.html` | La pantalla de la **tablet** (oscura) |
| `barra.css` | Cómo se ve la tablet |
| `barra.js` | Lo que hace la tablet: dibujar tickets, sonido, botón «Listo» |
| `realtime.js` | La "tubería": lleva el pedido del celular a la tablet |
| `config.js` | Los **dos datos** para conectar con la nube (los completás en el paso 3) |
| `img/` | Las fotos de la carta |
| `CLAUDE.md`, `HISTORIAL.md`, `referencia-visual.pdf` | Contexto del proyecto para el Claude de VS Code (no son parte de la app) |

---

## 2. Probarlo ya mismo (sin crear nada)

1. En VS Code, instalá la extensión **Live Server** (si no la tenés).
2. Abrí la carpeta `barzo`, click derecho sobre `barra.html` → **Open with Live Server**.
3. En **otra pestaña del mismo navegador** abrí `cliente.html?mesa=4`
   (por ejemplo `http://127.0.0.1:5500/cliente.html?mesa=4`).
4. Pedí algo en la pestaña del cliente y mirá la pestaña de la barra: aparece el ticket.
   Tocá **Listo** en la barra y fijate cómo el cliente se entera.

Esto funciona en **"modo local"**: las dos pestañas se hablan porque están en el mismo
navegador. En la barra vas a ver el aviso amarillo «Modo local» y en el celular el cartel
dice «modo local (no llega a otra pantalla)». **Para que llegue a otro aparato (celular →
tablet) tenés que hacer el paso 3.**

---

## 3. Conectar la nube (Supabase) — una sola vez, ~15 minutos

1. Entrá a **supabase.com**, creá una cuenta gratis y un proyecto nuevo (nombre: `barzo-demo`;
   región: la más cercana a Argentina que te ofrezca, por ejemplo São Paulo; guardá la contraseña).
2. Cuando el proyecto esté listo, andá a **SQL Editor** → *New query*, pegá esto y apretá **Run**:

```sql
create table pedidos (
  id bigint generated always as identity primary key,
  mesa text,
  items jsonb,
  total integer,
  metodo text,
  estado text,
  listo boolean default false,
  creado timestamptz default now()
);
alter table pedidos enable row level security;
create policy "demo abierta" on pedidos for all to anon using (true) with check (true);
alter publication supabase_realtime add table pedidos;
```

3. Andá a **Project Settings → API** (o «API Keys»; los nombres de los menús cambian de vez en
   cuando). Copiá dos cosas:
   - **Project URL** (algo como `https://abcdefgh.supabase.co`)
   - la clave **anon / publishable** (empieza con `eyJ...` o con `sb_publishable_...`)
4. Abrí `config.js` y pegalas entre las comillas:

```js
window.BARZO_CONFIG = {
  SUPABASE_URL: "https://abcdefgh.supabase.co",
  SUPABASE_KEY: "eyJ...",
};
```

5. Recargá `barra.html`. El indicador de arriba a la derecha tiene que decir **«En vivo»**
   (verde). Si dice «Conectado» también anda (se actualiza cada 4 segundos). Si dice
   «Sin conexión», revisá que la URL y la clave estén bien copiadas.

**Importante sobre seguridad:** esa clave es pública a propósito, y la política `demo abierta`
deja que cualquiera que tenga el link lea y escriba pedidos. **Es solo para la demo: no cargues
datos reales de clientes.** Nunca pegues la clave `service_role` (esa es secreta). Antes de un
piloto real hay que cambiar esto.

**Ojo:** los proyectos gratis de Supabase se **pausan si pasa una semana sin usarlos**. El día
antes de una entrevista, entrá al panel y fijate que esté activo (o hacé un pedido de prueba).

---

## 4. Publicarla en internet (Netlify) para que el QR funcione

1. Entrá a **app.netlify.com/drop** (cuenta gratis).
2. Arrastrá la **carpeta `barzo` entera** (con `config.js` ya completo).
3. Te da una dirección tipo `https://algo-raro.netlify.app`. Podés cambiarle el nombre en *Site settings*.
4. Tus dos direcciones son:
   - Celular: `https://TU-SITIO.netlify.app/cliente.html?mesa=4`
   - Tablet: `https://TU-SITIO.netlify.app/barra.html`

Cada vez que cambies algo en los archivos, volvé a arrastrar la carpeta (pestaña *Deploys*).

## 5. El QR

Con cualquier generador de QR gratuito (buscá «generador de QR»), pegá la dirección del
celular y generá uno por mesa cambiando el número: `...cliente.html?mesa=1`, `?mesa=2`, etc.
**Probalo con la cámara de tu celular de verdad**, no solo en pantalla.

---

## 6. Checklist del día de la entrevista

- [ ] Tablet cargada y cargador a mano. Brillo alto; en Ajustes, que **no se apague la pantalla**.
- [ ] Abrí `barra.html` **10 minutos antes**, tocá la pantalla una vez (activa el sonido y mantiene la pantalla encendida) y probá con un pedido.
- [ ] Herramientas de prueba → **Borrar pruebas** y después **Cargar ejemplos**, así la barra se ve "viva".
- [ ] Internet: usá el **hotspot de tu celular** (los wifi de los bares a veces bloquean o son lentos). Probalo antes en ese mismo lugar.
- [ ] Un QR impreso (o en otro celular) para que el dueño escanee.
- [ ] **Plan B 1:** si el celular falla, en la tablet: Herramientas de prueba → **Simular pedido**.
- [ ] **Plan B 2:** un video corto de respaldo grabado con la demo funcionando.
- [ ] Ensayá el recorrido completo **3 veces**, con alguien de Nexa mirando.

### Qué decirle al dueño (honesto)
- «Esto es un prototipo: el pedido viaja de verdad, pero el pago es **simulado** y no está conectado a su sistema.»
- No digas que imprime en cocina, que se integra con su sistema de caja ni que funciona con Mercado Pago real: **no lo hace**.
- Los números del cartel (10% de descuento, 2ª IPA −20%) son ejemplos; cada bar define los suyos.

---

## 7. Para aprender: qué hace cada parte

`app.js` está ordenado igual que la app. Buscá los comentarios que dicen **«→ MIRÁ»**:

| Función | Qué hace |
|---|---|
| `bebidas` (lista) | Toda la carta. Agregar un producto = agregar una línea |
| `dibujarCarta()` | Arma las tarjetas a partir de la lista |
| `mostrar(id)` | Muestra una pantalla y esconde las demás |
| `sumar(id)` / `quitar(id)` | Agrega al pedido / saca con el tachito (usa `filter`) |
| `tocarPagar()` | Decide si mostrar la promo (una sola vez) o ir a pagar |
| `montoSegunMetodo(m)` | Calcula el total con o sin descuento |
| `enviarPedido()` | Arma el pedido y lo manda con `TiempoReal.enviarPedido()` |

### Ejercicios cortos (de menos a más)
1. En `estilos.css`, cambiá `--ambar` por otro color y mirá qué cambia.
2. En `app.js`, cambiá el precio de la IPA.
3. Cambiá `DESCUENTO = 0.10` a `0.15`. (El «−10%» del cartelito es texto: ¿dónde lo cambiás?)
4. Agregá un producto nuevo a `bebidas` (podés reusar una foto).
5. Cambiá el texto de la promo en `cliente.html`.
6. En `barra.js`, cambiá cuánto dura el cartelito NUEVO (buscá `60000`).

**Si algo falla:** `F12` → pestaña **Consola**. Copiá el mensaje rojo y buscalo (o preguntá).

---

## 8. Qué cambié respecto al día 2 (para que no te sorprenda)

- La pantalla «Tu pedido» ahora tiene el **tachito** para sacar productos (si sacás la IPA, se va también la 2ª IPA de la promo; si sacás todo, volvés a la carta).
- Opción de pago preseleccionada: **Transferencia** (como en las imágenes).
- Transferencia ya no dice «PAGADO» en la barra: dice **«VERIFICAR TRANSFERENCIA»**, porque el bar tiene que mirar que la plata haya llegado. Mercado Pago = PAGADO; efectivo = A COBRAR EN MESA.
- Categorías (Todo / Cervezas / Para picar / Burgers), numerito «× 2» sobre la foto, animación de entrada.
- Al terminar, el celular muestra «En preparación» y cambia a **«¡Tu pedido está listo!»** cuando la barra toca Listo.
- Protección contra doble toque (no se manda dos veces) y mensaje si falla el envío.

## 9. Lo que NO está probado todavía

- Se probó con un navegador de prueba, con dos "dispositivos" separados y una nube **simulada**. Falta que lo pruebes con **tu proyecto real de Supabase, tu celular y tu tablet**. Si el indicador queda en «Conectado» y no «En vivo», igual funciona (con hasta 4 segundos de demora).
- El **sonido** necesita un toque previo en la tablet. En iPad/Safari y en algunas tablets Android puede comportarse distinto: probalo en **tu** tablet.
- No se probó en una tablet física ni con la pantalla bloqueada por mucho tiempo.
