# Barzo: historial de decisiones (resumen de la conversación con el coach)

Este archivo explica el PORQUÉ de cada decisión y el cronograma completo.
Para saber EN QUÉ DÍA está Mariana, leer la sección "Estado" de CLAUDE.md.

## Instrucciones al empezar cada sesión
1. Leer CLAUDE.md (estado) y este archivo.
2. Decirle a Mariana en qué día está, qué toca hoy y cómo ese día se conecta con el resultado final (la demo completa).
3. Mirar `referencia-visual.pdf` (si está en la carpeta): es el objetivo visual. Lo construido debe verse igual.
4. Guiarla paso a paso, sin resolver todo. Si algo es una decisión de negocio (cobro, qué entra al MVP, entrevistas), decirle que lo consulte con su coach en la otra conversación.

## Quién es Mariana y cómo trabajamos
- Mariana es la líder del grupo (5 personas: ella, Santi y Mati como programadores, Ceci en comunidad/redes, Fer en ventas). Se define "ponele programadora": hace años que no programa y nunca aprendió backend.
- Me pidió un coach empresarial honesto: **nunca prometer que va a funcionar**, sino decir cómo hacer que funcione. Si algo es una hipótesis, decirlo.
- Ella arma toda la demo, aprendiendo con acompañamiento. Prefiere pasos chicos, explicados, y quiere entender el código (para no quedar mal frente a Santi y Mati).
- Sabe HTML y CSS; el JavaScript es lo nuevo. Quiere HTML, CSS y JS en archivos separados.

## La idea
App web para bares de Córdoba: el cliente escanea un QR en la mesa, ve la carta, pide y paga por ronda; el pedido llega a la barra del bar como comanda. Nombre de trabajo: Barzo (falta chequear dominio, Instagram y marca; logo para después).

## Lo aprendido de la reunión con Gastón (dueño de un restobar)
- Los bares rechazan la comisión (PedidosYa cobra hasta ~38%).
- Los módulos se venden como abono fijo (hablaron de ~$10.000 por módulo sobre una base de ~$42.000). A confirmar en entrevistas.
- Integrar con el sistema de cada bar es muy difícil; el sector es informal y la herramienta tiene que ser simplísima.
- Por eso se DESCARTÓ el modelo de comisión del 2–3% y la cuenta de rentabilidad con 10 bares que venían de la primera IA.

## Informe de viabilidad de Mati (hecho con una IA)
- Valioso como lista de riesgos: doble carga si el pedido no entra al sistema del bar, boicot del mozo si pierde propina, pago por ronda vs cuenta abierta, señal débil, pausar producto sin stock.
- NO es evidencia: el "+18% de rotación", el abono de $120.000 y que "la mayoría usa Fudo/Maxirest/Toteat" son hipótesis sin fuente.
- Errores de cuentas corregidos: el abono de $120.000 se cubre con ~9 o 10 mesas extra por mes (decía 4 o 5), ~1% más de ventas; el ROI sobre el abono es 15,9x (decía 16,9x).
- Hay un tablero con "informe ordenado" (ideas útiles / hipótesis / a verificar), cuentas corregidas, MVP vs después, y preguntas para entrevistas.
- La demo de Mati es una buena referencia visual, pero tiene datos inventados ("78% de las mesas lo pide así", "rotación +20%"), todo pasa en una sola página y dice "impreso en cocina" o "sincronizado con Fudo", que no existen. No mostrarlo a dueños como real.

## Decisión sobre cobro (clave)
- Preocupación de Mariana: muchos bares hacen descuento por efectivo/transferencia y Mercado Pago les cuesta; una app solo con Mercado Pago les caería mal, y que el ticket llegue a la barra puede cambiar su dinámica de cobro.
- Decisión: SEPARAR pedir y pagar. El pedido siempre llega a la barra. El cliente elige Mercado Pago (simulado en la demo), transferencia o efectivo en la mesa; el bar puede mostrar su descuento (10% de ejemplo). En la tablet el ticket sale "PAGADO" o "A COBRAR EN MESA".
- Para el piloto real podría no integrarse ningún pago (lo más difícil y riesgoso); Mercado Pago como opcional después.
- Riesgos: el efectivo trae el riesgo de que se vayan sin pagar, las transferencias se verifican a mano, y el valor que se vende pasa de "cobramos por vos" a "tus clientes piden sin esperar al mozo". Se valida en entrevistas.

## Estrategia con Santi y las entrevistas
- Acuerdo: primero entrevistas a dueños de bares (lideradas por Santi/Fer) y, en paralelo, una demo descartable hecha por Mariana (datos falsos, sin integración).
- Regla propuesta (a ajustar entre todos): si unos 3 de cada 10 dueños dicen que lo probarían y aceptan abono fijo, seguir; si no, cambiar el enfoque.
- Preguntas clave: cómo se pide hoy la segunda ronda, qué sistema usan, cómo cobran (efectivo/transferencia/MP) y qué descuentos hacen, cuánto pagarían (fijo o comisión), qué opinan los mozos, cómo se reparte la propina, qué dolor tienen que no pensamos.

## La demo (qué es y qué no es)
- Es una demo CON CÓDIGO: páginas web reales; todo simulado salvo que el pedido viaja en tiempo real del celular a la tablet.
- Pago de Mercado Pago simulado con pantalla propia, sin copiar su logo ni su aspecto, con cartel "DEMO".
- No hay impresora (una web no imprime directo en una térmica de red); se muestra el ticket en la tablet.
- Tiempo real: Supabase (o Firebase) desde el navegador, sin servidor propio; plan B botón "Simular pedido" y video de respaldo; hotspot del celular por si el wifi del bar falla; alojar en Netlify y generar el QR con la mesa en el link (?mesa=4). Dejar un botón para borrar pedidos de prueba, y tocar la tablet una vez para activar el sonido.
- Estilo: celular claro (hueso), tablet de la barra oscura (carbón). La promo "2ª IPA con 20% off" aparece al pagar, una sola vez, como ejemplo para ver la reacción del dueño (es una hipótesis, no una promesa de ventas).

## Fuera del MVP (versión completa, para después)
Check-in con amigos y carrito compartido, dividir la cuenta, propina digital, factura A, billeteras extra (MODO), seguimiento del pedido, stock en vivo, estadísticas, integración con el sistema del bar o impresora de red. Hay un PDF "versión completa" y otro "MVP".

## Hardware y otros pendientes
- Tablet: analizadas Samsung Tab A11, Honor Pad X8b, Xiaomi Pad 7, Redmi Pad 2, Galaxy Tab S10 FE. Mariana ya tiene una tablet; no se decidió comprar otra (precios sin verificar; falta su presupuesto máximo).
- Presentación del equipo: 17 diapositivas hechas, con dos cosas por corregir (PedidosYa/Rappi sí se integran por API y Uber usa dispositivo propio; y sacar las diapositivas de comisión y rentabilidad).

## Cómo ayudarla en el código
- Español rioplatense (voseo), tono cálido y directo, sin tecnicismos innecesarios.
- Explicar el porqué, dar pasos chicos y tareas cortas, no resolver todo. Pedirle que pruebe y cuente qué pasó.
- Si algo falla, enseñarle a mirar F12 > Consola.
- No inventar datos ni prometer resultados.


## CRONOGRAMA DE 7 DÍAS (cada día deja algo que funciona)
Meta final: celular con QR + tablet de la barra; escanear, pedir, pagar (simulado) y ver el ticket aparecer SOLO en la tablet, con tickets de ejemplo. Pensado para 2 o 3 horas por día; si se atrasa, se ajusta el calendario, no el objetivo. Puntos de control: el día 3 ya hay una demo mostrable (con datos fijos); si el día 5 se complica, queda el botón "Simular pedido".

**Día 1 · Carta y carrito** (hecho). `cliente.html`, `estilos.css`, `app.js`, `img/`. Lista `bebidas`, `dibujarCarta()`, `sumar()`, total abajo, `?mesa=` en el link. Listo cuando: suma 3 bebidas y el total cuadra.

**Día 2 · Mesa, promo y pago simulado.** Se hace en 4 pasos chicos:
1. Pantallas: bloques `.pantalla` escondidos (carta, pago, pago simulado, pedido enviado) y `mostrar(id)` que cambia la clase `activa`.
2. Promo: cartel `#promo` que sube desde abajo al tocar Pagar, solo si pidió IPA y solo una vez. "Sí" suma un producto oculto (id 99, "2ª IPA (promo −20%)", $3.600). "No, gracias" sigue.
3. Pago: lista del pedido y 3 opciones (Mercado Pago, transferencia, efectivo en la mesa), con `DESCUENTO = 0.10` en transferencia y efectivo. Si elige Mercado Pago: pantalla "Pagar" con sello SIMULADO, botón con `setTimeout(1500)` ("Procesando…") y sigue. `enviarPedido()` arma el objeto `{mesa, items, total, metodo, estado}` y por ahora lo muestra con `console.log`. Termina en "¡Pedido enviado!" con "Pedir otra ronda".
4. Retoque visual: etiquetas de categoría (Todo, Cervezas, Para picar, Burgers) como en la referencia (solo visuales; filtrar después) y cartel DEMO arriba.
Listo cuando: llega a "Pedido enviado" por los 3 caminos de pago. Hay un día 2 completo de referencia ya hecho (3 archivos); Mariana quiere escribirlo ella de a partes, leyendo la referencia.

**Día 3 · Pantalla de la barra.** Crear `barra.html` + `barra.css` + `barra.js` (o reutilizar `app.js` con cuidado). Tablet, oscura: fondo carbón, tarjetas `#26211C`, texto espuma, ámbar para nuevo, lúpulo para listo. Encabezado "Barzo · Barra" y "N pedidos en cola". Tickets de ejemplo con datos fijos (Mesa 9: 3 × Honey, PAGADO Mercado Pago; Mesa 2: 1 × Smash burger · 2 × Stout, PAGADO transferencia; Mesa 7: 4 × Fernet con coca, PAGADO Mercado Pago). Cada ticket: mesa, ítems, estado (etiqueta verde "PAGADO" o ámbar "A COBRAR EN MESA"), hora relativa y botón "Listo" (lúpulo) que lo saca de la cola. Un ticket "NUEVO" lleva borde ámbar. Listo cuando: se ve como la referencia en la tablet y "Listo" funciona. PUNTO DE CONTROL: ya hay una demo mostrable.

**Día 4 · Nube: enviar el pedido.** Proyecto gratis en Supabase (o Firebase). Tabla `pedidos`: id, mesa, items (json), total, metodo, estado ("PAGADO" o "A COBRAR EN MESA"), listo (boolean, default false), creado (timestamp). Para la demo, políticas abiertas (leer, insertar, actualizar, borrar) con la clave pública: SOLO datos de prueba, nada sensible; borrar el proyecto o las filas después. En el celular, `enviarPedido()` inserta la fila (con la librería supabase-js por CDN). Listo cuando: se ve el pedido aparecer en la tabla de Supabase al pagar.

**Día 5 · Tiempo real en la tablet.** `barra` se suscribe a los INSERT/UPDATE de `pedidos` (Realtime) y dibuja el ticket NUEVO solo, con sonido. Botón "Activar sonido" (el navegador exige un toque antes de reproducir), "Borrar pedidos de prueba", y que la pantalla no se apague (Wake Lock o configuración de la tablet). "Listo" marca `listo = true`. Listo cuando: paga en el celular y aparece en la tablet sin tocar nada.

**Día 6 · Publicar y QR.** Subir la carpeta a Netlify (arrastrar y soltar). Generar el QR (generador gratis) con el link `https://…/cliente.html?mesa=4`. Probar con datos móviles, no solo wifi. Si da el tiempo: animación de entrada de Barzo de menos de 1 segundo (CSS). Listo cuando: escanea el QR con el celular y funciona fuera de la casa.

**Día 7 · Ensayo y plan B.** Probar la demo completa 3 veces seguidas sin fallar. Grabar un video de respaldo. Botón "Simular pedido" en la barra (inserta un pedido falso). Llevar: papel con el QR, celular con datos o hotspot, tablet cargada con pantalla siempre encendida, video de respaldo. Preparar las preguntas para el dueño (ver "Estrategia con Santi y las entrevistas").

## Objetivo visual (debe verse IGUAL a `referencia-visual.pdf`)
Celular claro: fondo hueso `#F5EFE3`, tarjetas `#FBF7EE`, texto carbón `#1A1714`, botones ámbar `#E8A33D`, confirmado lúpulo `#8FA859`, bordes `#E2D9C7`. Cartel ámbar "DEMO · pago simulado" arriba de todo.
- Pantalla 1 · Carta: "Barzo" y "Mesa N"; etiquetas de categoría; tarjetas con foto arriba, nombre, detalle, precio y botón Sumar ámbar; barra inferior carbón con "N en tu pedido", total grande y botón Pagar.
- Pantalla 2 · Promo: sobre la carta oscurecida sube una hoja con foto, "¿Sumás una 2ª IPA con 20% off?", texto corto, botón ámbar "Sí, sumar por $3.600" y "No, gracias".
- Pantalla 3 · Cómo pagás: lista del pedido y 3 opciones con precio a la derecha; transferencia y efectivo con etiqueta verde −10% y monto con descuento; la elegida con borde ámbar; nota de que el descuento lo define cada bar.
- Pantalla 4 · Tablet oscura: como en el Día 3.


---
## Actualización del 2 de noviembre: Claude armó la demo completa
- Mariana contó que estaba muy ocupada y pidió que Claude (en claude.ai) arme el proyecto, para aprender el código después.
- Se armó todo en una sola tanda: cliente (carta con categorías y fotos, promo, tachito, pago simulado, pedido enviado con estado «en preparación» → «listo») y barra (oscura, tickets con NUEVO/PAGADO, botón Listo, sonido, pantalla encendida, herramientas de prueba: Simular pedido, Cargar ejemplos, Borrar pruebas).
- Tiempo real: `realtime.js` usa Supabase (tabla `pedidos`, ver SQL en `LEEME.md`) y cae a «modo local» (entre pestañas del mismo navegador) si `config.js` está vacío o no hay internet. La tablet se entera por el aviso en vivo de Supabase y además consulta cada 4 segundos por las dudas.
- Cambios de criterio: transferencia = «VERIFICAR TRANSFERENCIA»; método preseleccionado = transferencia; la promo se muestra una sola vez por sesión (incluso si saca todo y vuelve a sumar IPA).
- Un bug encontrado en las pruebas y corregido: el primer toque en «Listo» se perdía porque el aviso de sonido se escondía y movía la pantalla; ahora se activa con `click`.
- Pendiente de Mariana: Supabase (URL + clave en `config.js`), probar con celular y tablet reales, Netlify, QR, ensayo ×3 y plan B. Después: aprender el código con los ejercicios de `LEEME.md`.
