# 02 · Ventas

> **Capítulo parcial.** Están escritas las secciones "Fechas del proceso",
> "Origen del lead (¿Cómo nos conoció?)", "Cotizador de propuestas: precargas y saludo de la carta", "Varias
> instalaciones en una misma propuesta", "Costeo a medida de una cotización",
> "Cotizaciones a medida", "Cotizador B2B: propuestas a empresas", "Qué se le factura: se define al
> crear el proyecto", "Comisión del asesor: cómo se registra al ganar",
> "Leads sin tomar", "Línea de negocio: fotovoltaica o movilidad eléctrica", "Instagram: contestar desde Ventas", "Contactos y empresas (CRM)" y "El panel del lead en el celular". El resto del módulo funciona en producción pero
> todavía no está documentado.

Leads, pipeline comercial, reclamos, propuestas, conversión a proyecto y comisiones.

---

# Fechas del proceso

## Para qué existen

Son las que miden cuánto tarda el ciclo comercial: de la propuesta a la visita, y
de la visita al cierre. Alimentan los indicadores de Métricas y el reporte
semanal. Si quedan vacías, esos promedios no se calculan.

## Cómo se usa

En el panel del cliente potencial, sección **"Fechas del proceso"**: creación,
propuesta enviada, visita agendada, visita realizada y cierre. Todas se editan a
mano con "Guardar fechas". Las que el sistema completó solo llevan la etiqueta
**Auto**.

También se pueden corregir desde el chat de Claude con `editar_lead` (cap. 13):
un día (`AAAA-MM-DD`) o `"borrar"` por fecha. Es para casos especiales: lo
normal sigue siendo que se completen solas.

## Cómo funciona

`cambiarEtapaLead()` en `server/src/services/sales/leads.service.ts` arma un
objeto `dateAutoFills` según la etapa de destino:

| Etapa de destino | Fecha que completa | ¿Pisa lo que ya había? |
|---|---|---|
| `AGENDAR_VISITA` | visita agendada | no |
| `VISITADO` | visita realizada | no |
| `CERRADO_GANADO` / `CERRADO_PERDIDO` | fecha de cierre | **sí, siempre** |

**Sólo se aplica si la etapa realmente cambia.** Reconfirmar la misma etapa no es
un hito nuevo: mover un lead de Visitado a Visitado no significa que se lo haya
visitado hoy otra vez, y estampar la fecha de hoy sobre un hito de hace semanas
queda peor que el campo vacío.

### Qué significa cada fecha de visita

Son dos cosas distintas y se confunden fácil:

- **Visita agendada**: el día en que se **acordó** la visita con el cliente, no el
  día en que se va a hacer. Si hoy 8 se coordina para el 9, queda el 8.
- **Visita realizada**: el día en que efectivamente se visitó.

### El bot de minutas

Cargar la minuta **es** el hito de visita realizada: si hay minuta, la visita se
hizo. Por eso, al publicar una minuta en un lead, el bot de Telegram
(`minutas-bot`, repo aparte) hace dos cosas contra la API:

1. `PATCH /api/leads/:id` con `visitCompletedAt` = **la fecha que figura en la
   minuta**, no la de hoy. La minuta puede subirse días después de la visita.
2. `PATCH /api/leads/:id/stage` con `VISITADO`, si el lead no está ya ahí.

En ese orden: si la fecha se setea primero, el autocompletado de la etapa no la
pisa (sólo actúa sobre campos vacíos). Un lead **ya cerrado no se toca**: una
minuta que llega tarde no lo devuelve a Visitado. Ambos pasos son no bloqueantes
— si fallan, la minuta igual quedó subida y el bot lo reporta como advertencia.

Si durante la minuta se mandó la ubicación del cliente, al publicar también la
carga en el lead (`PUT /api/leads/:id/ubicacion`, ver *Ubicación GPS del lead y
del proyecto* al final del capítulo), con el mismo criterio no bloqueante.

La edición manual va por `PATCH /api/leads/:id` (no hay endpoint aparte de
fechas) y acepta `null` para vaciar cualquiera de ellas. El chat usa el mismo
servicio, `editarLead()`.

### Cómo se guarda un día cargado a mano

Las cinco fechas son columnas **con hora**. Un día cargado a mano se guarda como
las **00:00 de Uruguay** (03:00 UTC): en la app, `inicioDiaUruguayIso()` de
`client/src/utils/date.ts`; en el chat, `diaManualUruguay()` de
`server/src/utils/uruguay.ts`. Para mostrarlas y editarlas, el panel toma el día
de Uruguay (`diaUruguay()`), igual que el listado y las métricas.

Los cambios de fecha quedan en la auditoría ("Actualizó la fecha de visita
agendada del lead … de 22/07/2026 a 22/09/2026"), con `source: "mcp"` si vinieron
del chat.

## Reglas y decisiones

- **Las fechas de visita no se pisan si ya tienen valor.** La visita pudo hacerse
  el martes y el lead moverse el viernes; esa fecha real vale más que la de hoy.
  Si se vacía el campo y se vuelve a mover a la etapa, se completa de nuevo.
- **La fecha de cierre sí se pisa siempre.** Un lead que se reabre y se vuelve a
  cerrar tiene que quedar con la fecha del último cierre real.
- **Ninguna otra etapa toca fechas**, y volver hacia atrás en el pipeline nunca
  borra una fecha ya cargada.

## Casos borde

- **`VISITADO` no completaba la fecha de visita realizada** hasta el 8/8/2026: la
  regla directamente no existía y el campo quedaba vacío salvo carga manual, lo
  que rompía el indicador de "días entre visita y cierre". El frontend incluso
  tenía la etiqueta "Auto" apagada a mano en ese campo, reflejando el hueco.
- **Hasta v10.9 un día cargado a mano se guardaba a las 00:00 UTC**, que en
  Uruguay son las 21:00 del día anterior. El panel lo mostraba bien (recortaba la
  fecha UTC) pero el listado de leads lo mostraba un día antes, y las métricas,
  que cortan a medianoche de Uruguay, lo habrían contado en el día anterior.
  `scripts/backfill-fechas-lead-uruguay.ts` corre esos valores (exactamente
  00:00:00.000 UTC) a las 03:00 UTC. Además, hasta v10.9 los cambios de fecha
  no quedaban auditados: `editarLead()` no las comparaba.
- El filtro por rango de fechas del listado de leads corta en días de Uruguay.
- Un lead puede llegar a `CERRADO_GANADO` sin pasar por `VISITADO`, y en ese caso
  no hay fecha de visita: el promedio de "visita a cierre" lo ignora en vez de
  contarlo como cero.

---

# Leads sin tomar

## Para qué existe

Para que un lead que entra sin vendedor no quede tirado. Hoy los crea Marketing
desde una conversación de Instagram (capítulo 20), que no sabe a qué vendedor
le toca. Decidido por Nicolás el 30-oct-2026: **lo ven todos los de Ventas y el
primero que lo toma se lo queda**. No hay reparto por turno ni lo asigna nadie.

## Cómo se usa

- **Arriba de Ventas**, en cualquiera de las tres vistas, una franja violeta
  «N leads sin tomar» con los leads abiertos sin vendedor, **el que más espera
  primero**: nombre, origen, hace cuánto entró y las notas. Tocar el lead lo
  abre; **Tomar** lo asigna a quien lo toca. Sin leads sin tomar, la franja no
  aparece.
- En el **tablero** (y en la vista priorizada) la tarjeta del lead sin vendedor
  va con fondo y borde violeta, la etiqueta «Sin tomar» y su botón **Tomar**. En
  la **lista**, la columna del vendedor dice «Sin tomar» en violeta.
- Cuando entra uno, a quien puede tomarlo le llega un aviso (campanita y push)
  que abre el lead.

## Cómo funciona

`services/sales/leads-sin-tomar.service.ts`:

- `listarLeadsSinTomar()` (`GET /api/leads/sin-tomar`): leads sin borrar, sin
  `assignedToId` y fuera de Cerrado ganado o perdido, por `createdAt`
  ascendente, hasta 100.
- `tomarLead()` (`POST /api/leads/:id/tomar`): `updateMany` con
  `assignedToId: null` en el `where`, así que **la toma es atómica**: si dos
  tocan a la vez, uno se lo queda y el otro recibe 409 «Ya lo tomó …». Deja una
  actividad `lead_tomado` en el historial del lead y una entrada de auditoría.
- `avisarLeadSinTomar()`: una notificación `lead_sin_tomar` a cada usuario cuyo
  rol tiene `VENTAS:TOMAR_LEAD`. Si falla, no frena el alta. Hoy la llama solo
  la creación de lead desde Marketing; un lead que queda sin vendedor por otro
  camino (el alta a mano o el bot de minutas sin asesor) igual aparece en la
  franja, pero sin aviso.

El color violeta (`SIN_TOMAR` en `components/sales/LeadsSinTomar.tsx`) no lo usa
ninguna etapa.

## Permisos

| Permiso | Qué habilita |
|---|---|
| `VENTAS:VIEW` | Ver la franja y los leads sin tomar |
| `VENTAS:TOMAR_LEAD` | El botón Tomar y el aviso de cada lead nuevo sin tomar |

`TOMAR_LEAD` es una acción nueva (migración
`20261030040100_leads_sin_tomar_permisos`) y arranca en ADMIN,
ASESOR_COMERCIAL y GERENTE_COMERCIAL. No se usó `VENTAS:EDIT` porque también la
tienen Logística, Experiencia Solar y Posventa, que no venden.

## Reglas y decisiones

- **Tomar no reemplaza a reasignar.** Una vez tomado, el vendedor se cambia como
  siempre, desde el panel del lead (con `VENTAS:EDIT`).
- Al 30-oct-2026 no había en producción ningún lead abierto sin vendedor, así
  que la franja arrancó vacía.

## Casos borde

- Un lead sin vendedor no se puede ganar: el congelado de la comisión exige
  asesor (`LEAD_NO_ASESOR`). Hay que tomarlo antes.
- ADMIN siempre ve el botón Tomar: en el cliente `usePermission()` le devuelve
  `true` a ADMIN para todo.

---

# Origen del lead (¿Cómo nos conoció?)

## Para qué existe

Para saber qué canal trae **ventas**, no solo consultas. La planilla de
indicadores cuenta las consultas por canal, pero al pasar a lead se perdía de
dónde venía. Es la base de las metas de Marketing a 2027 (encargo de Tabaré,
aprobado por Nicolás el 21-oct-2026).

## Cómo se usa

- **Alta** (Ventas → **Nuevo lead**): el selector **¿Cómo nos conoció?** es
  obligatorio, y con **Otro** también el **Detalle**. Mientras falte, **Crear
  lead** queda apagado.
- **Panel del lead**: el mismo campo, editable, junto a "Tipo de cliente". En los
  leads viejos aparece **Sin dato (preguntárselo)** y se puede dejar así.
- **Chat de Claude**: `crear_lead` y `editar_lead` aceptan `origen` y
  `origen_detalle`; `buscar_lead` y `ficha_lead` lo muestran; `leads_por_origen`
  da el reporte (cap. 13).

## Cómo funciona

Dos columnas en `sales_leads` (migración `20261022180000_lead_origen`, aditiva):
`origen` (enum `OrigenLead`, nullable, con índice) y `origenDetalle` (texto).

| Valor | Etiqueta |
|---|---|
| `ANUNCIO_META` | Anuncio en Instagram o Facebook |
| `REDES_ORGANICO` | Redes sociales (sin anuncio) |
| `RECOMENDACION` | Recomendación |
| `GOOGLE_WEB` | Google o la web |
| `LINKEDIN` | LinkedIn |
| `INTELIGENCIA_ARTIFICIAL` | Inteligencia artificial |
| `CLIENTE_EXISTENTE` | Ya es cliente |
| `MARCA_ALIADA` | Marca aliada |
| `PROSPECCION` | Prospección (salimos a buscarlo): la prospección activa, por ejemplo los mails a empresas. Agregado el 16-dic-2026; los leads que estaban como `OTRO` con detalle «Prospección…» se pasaron acá |
| `OTRO` | Otro (exige detalle) |

La lógica vive en `server/src/services/sales/origen-lead.ts`, sin base, con sus
pruebas (`npm run test:origen-lead`):

- `normalizarOrigen()` la usan `crearLead()` y `editarLead()`: recorta el
  detalle (vacío → null), borra el detalle si se borra el origen y rechaza
  `OTRO` sin detalle (`400 ORIGEN_DETALLE_REQUIRED`). En la edición valida contra
  lo que el lead ya tiene, así que vaciar solo el detalle de un `OTRO` también se
  rechaza, y cambiar solo el origen conserva el detalle.
- `ORIGEN_LEAD_LABEL` y `describirOrigen()` dan las etiquetas del conector y de la
  auditoría ("Actualizó cómo nos conoció del lead 'X' de Recomendación a Otro").
- `resumirPorOrigen()` agrupa para el reporte. La consulta está en
  `services/metricas/indicadores.service.ts` → `leadsPorOrigen()`.

Las etiquetas de la pantalla están repetidas en `client/src/types/leads.types.ts`
(`ORIGEN_LEAD_OPTIONS`, con ejemplos y el texto de ayuda del detalle); el campo es
`components/sales/OrigenLeadField.tsx`.

## Permisos

Los del lead: crear con `VENTAS:CREATE`, editar con `VENTAS:EDIT`, ver con
`VENTAS:VIEW`. El reporte `leads_por_origen` pide `METRICAS:VIEW`, como
`indicadores`.

## Reglas y decisiones

- **Obligatorio solo en la pantalla.** `POST /api/leads` y `crear_lead` lo
  aceptan opcional: el bot de minutas y las cargas por planilla crean leads sin
  preguntarlo, y exigirlo los rompía. `crear_lead` avisa cuando queda sin cargar.
- **Los leads viejos quedan en null.** No se infiere un dato que nadie preguntó;
  en el reporte figuran como "Sin dato".
- **El reporte usa las definiciones de `indicadores`**: leads por `createdAt`,
  propuestas por `proposalSentAt`, ventas ganadas por `closedAt`, monto con
  `montoDeVenta()`. Son hechos del período, no una cohorte: un lead que entró en
  el período y una venta cerrada en él no tienen por qué ser el mismo. A cambio,
  los totales coinciden con `indicadores` (verificado el 22-oct-2026 en local
  para el año 2026).
- **Preparado para WhatsApp** (parte 2 del encargo, pendiente de número real):
  `origenDesdeAnuncio()` arma `ANUNCIO_META` con el título y el id del anuncio
  del bloque `referral`, y `completarOrigenSiFalta()` lo aplica solo si el lead no
  tiene origen —lo que contestó el cliente vale más que la inferencia—. Hoy no los
  llama nadie (cap. 15).

## Casos borde

- **Mientras haya leads viejos, "Sin dato" domina el reporte**: los porcentajes
  por origen solo son confiables sobre lo que tiene dato, y la herramienta lo
  avisa.
- Las ventas sin monto determinable (sin comisión, sin propuesta publicada y sin
  presupuesto estimado) cuentan como venta pero no suman; el reporte dice
  cuántas son.
- El listado de leads y el Kanban **no** muestran el origen todavía; solo el
  panel del lead.

---

# Línea de negocio: fotovoltaica o movilidad eléctrica

## Para qué existe

Para que los leads de **cargadores de autos eléctricos** se trabajen en Ventas
como cualquier otro pero **no ensucien los números de lo fotovoltaico**:
leads nuevos, propuestas, visitas, ventas, tasa de conversión, tiempos del
embudo, metas y reportes son del negocio solar. Pedido de Nicolás el
9-dic-2026, cuando la agenda de cargadores empezó a crear leads sola.

## Cómo se usa

- **Kanban, lista y vista priorizada**: los de movilidad eléctrica llevan la
  etiqueta **⚡ Cargador** (en el kanban reemplaza a la línea de kWp). El
  selector **Todas las líneas / Fotovoltaica / Cargadores** filtra el tablero;
  en el celular está en el sheet de **Filtros**. Las sumas en USD del pie de
  cada columna salen de lo que se ve, así que con "Todas las líneas" mezclan.
- **Nuevo lead** y **panel del lead**: selector **Línea de negocio**
  (Fotovoltaica por defecto). Al elegir movilidad eléctrica avisa que no cuenta
  en indicadores.
- Los que entran por la **agenda de cargadores** nacen como movilidad
  eléctrica (`crearReserva()` → `crearLead({ lineaNegocio })`).
- **Pedido de instalación en el panel del lead**: si el lead es de movilidad
  eléctrica, arriba de la columna de datos aparece la caja «Pedido de
  instalación de cargador» (`components/sales/PedidoCargadorLead.tsx`) con cada
  pedido de ese lead: día y horario, dirección, si tiene el cargador, el auto y
  el estado. Con **Aprobar** y **Rechazar** hace lo mismo que Admin → Agenda de
  cargadores (`aprobarReserva()` / `rechazarReserva()`, mismos mails). Los datos
  salen de `GET /api/cargadores/reservas/del-lead/:leadId`
  (`reservasDeLead()`), que pide **VENTAS · VIEW**; los botones se muestran con
  **OPERACIONES · EDIT**, el permiso que exigen las rutas de aprobar y rechazar.
  Cancelar una confirmada sigue siendo solo desde Admin.
- **Chat de Claude**: `buscar_lead` dice "cargador de auto (movilidad
  eléctrica)" y `ficha_lead` muestra la línea; `mi_dia` los lista con
  "(cargador)" pero no los cuenta en el embudo. `crear_lead` y `editar_lead`
  **no** reciben la línea todavía: un lead de cargador creado por el conector
  queda fotovoltaico hasta que se cambie en la pantalla.

## Cómo funciona

- Columna `sales_leads.lineaNegocio` (enum `LineaNegocio`: `FOTOVOLTAICA`,
  `MOVILIDAD_ELECTRICA`), no nula, default `FOTOVOLTAICA`, con índice. La
  migración `20261209171919_lead_linea_negocio` además marca como movilidad
  eléctrica los leads que ya tenían una reserva de cargador.
- `crearLead()` y `editarLead()` (`services/sales/leads.service.ts`) la aceptan;
  el cambio queda en la auditoría como "la línea de negocio"
  (`LINEA_NEGOCIO_LABEL`). `POST /leads` y `PATCH /leads/:id` la validan con
  `z.nativeEnum`; `GET /leads` acepta `?lineaNegocio=` en kanban y lista, y la
  devuelve en cada fila y en el detalle.
- **Lo que la deja afuera**: la constante `LEAD_FV`
  (`services/metricas/indicadores.service.ts`, `{ deletedAt: null,
  lineaNegocio: FOTOVOLTAICA }`) reemplaza a `deletedAt: null` en todas las
  consultas de leads que alimentan números: `ventasGanadas()`,
  `visitasRealizadas()`, `leadsPorOrigen()`, `contarPeriodo()`,
  `indicadoresDelPeriodo()`; el reporte semanal y mensual
  (`recolectarIndicadores()`); `GET /metrics/sales`; y el panel de tiempos de
  Ventas (`leadsAbiertosWhere()` → risk-summary y leads-trabados,
  `/ventas/embudo-por-tramo`, `/ventas/por-vendedor`). Por eso también quedan
  afuera de las herramientas del conector que usan esas funciones
  (`indicadores`, `leads_por_origen`, `metas`) y de la planilla externa de
  indicadores, que se carga desde `indicadores`.
- **Si un lead de cargador se convierte en proyecto**,
  `convertirLeadAProyecto()` lo crea con `excludedFromMetrics: true`: no cuenta
  como obra ni en kWp. Se puede volver a incluir a mano como cualquier proyecto.

## Reglas y decisiones

- Se eligió una **columna propia** y no el origen ("¿Cómo nos conoció?") porque
  son cosas distintas: un cliente de cargador también llega por Instagram o por
  recomendación, y ese dato se sigue midiendo.
- Las **listas de trabajo** (pipeline, buscar, leads sin tomar, bandejas de
  WhatsApp, cotizaciones) **no filtran**: un cargador es trabajo del asesor
  igual. Solo se excluye de lo que se mide.
- **Comisiones**: no se tocaron. La comisión automática al ganar sale de una
  propuesta fotovoltaica publicada, que un lead de cargador normalmente no
  tiene, así que en la práctica no se congela; si se carga a mano, cuenta en las
  métricas de comisiones.

## Casos borde

- Cambiar la línea de un lead viejo **mueve los números hacia atrás**: los
  indicadores se recalculan cada vez, así que un período ya informado puede dar
  distinto al volver a pedirlo.
- El asistente de consultas libres (Text-to-SQL) no conoce la columna: una
  pregunta suelta sobre "cuántos leads" puede contar los cargadores.
- La franja de **Leads sin tomar** no muestra la etiqueta; los de la agenda se
  reconocen por la nota, que empieza con "Instalación de cargador de auto
  eléctrico".

---

# Cotizador de propuestas: precargas y saludo de la carta

## Para qué existe

Lo que el asesor escribe en el cotizador debería ser solo lo que cambia de un
cliente a otro. Todo lo demás —la marca y la potencia de los paneles que se
venden hoy, la cotización del dólar, el markup— sale del singleton
`ProposalDefaults`, editable en **Admin → Defaults de propuestas**. Cada variable
es `{ value, asesorCanOverride }`: el flag decide si el asesor la puede pisar en
el cotizador o si el campo aparece deshabilitado con "Fijado por administración".

## Cómo se usa

En Admin, la sección **"Equipos por defecto"** agrupa marca de paneles, **potencia
por panel (W)** y marca de inversor. Al abrir el cotizador de un lead nuevo, esos
tres valores vienen precargados.

El **saludo de la carta** no se escribe: se arma solo con el nombre del cliente y
se muestra en el formulario como texto de solo lectura, debajo del nombre. En el
**cotizador B2B** se arma con el **contacto** de la empresa ("Estimada Rossina,");
si no hay contacto, saluda al directorio ("Estimado Directorio de {razón social},"). El nombre del cliente en B2B suele ser
el del local o la obra, y saludar con él daba cosas como "Estimado/a Estación,".

## Cómo funciona

- `client/src/lib/proposalDraft.ts` → `buildInitialDraftData()` lee las claves del
  singleton (`potenciaPanelWDefault`, `marcaPanelesDefault`, `cotizacionDolarDefault`…)
  y arma el borrador inicial. `mergeDraft()` superpone el borrador guardado.
- La clave `potenciaPanelWDefault` se siembra en
  `server/prisma/scripts/seed-proposal-defaults.ts` (valor inicial **590 W**,
  `asesorCanOverride: true`). El seed es idempotente: agrega solo las claves que
  faltan y no pisa lo que ya se editó desde Admin. **Al agregar una variable nueva
  hay que correrlo de nuevo en cada ambiente**, porque el formulario de Admin solo
  renderiza las claves que existen en el JSON `data`.
- El saludo lo calcula `saludoDePropuesta()`, que en
  residencial delega en `saludoPara(nombre)` y en B2B usa el contacto o
  el directorio de la razón social ("Estimados," si no hay ninguna de las dos). Está igual en `client/src/lib/salutation.ts` y en
  `server/src/services/proposal/salutation.ts` (con tests en `salutation.test.ts`),
  y se escribe en `cliente.dirigidoA` del borrador en tres momentos: al armar el
  borrador inicial (`buildInitialDraftData`), al mergear uno guardado
  (`mergeDraftData`, en el servidor) y cada vez que cambia el nombre o el contacto
  en el formulario. La plantilla del PDF (`carta.hbs`) sigue leyendo `dirigidoA`, así que
  el backend no cambió.

### Cómo infiere el género

`saludoPara()` mira el **primer nombre**: primero dos listas explícitas (femeninos
que no terminan en -a como Beatriz o Nair; masculinos frecuentes que terminan en
consonante como Miguel o Daniel, y los que terminan en -a como Luca), después la
terminación (-a → femenino, -o → masculino). **Si no hay señal confiable escribe
"Estimado/a Nombre,"** — un tratamiento neutro es preferible a errarle al género
en la primera línea de la propuesta. Los ambiguos en Uruguay (Ariel, Noel, Cruz)
quedan a propósito fuera de las listas para que caigan ahí.

Casos especiales: nombre vacío → "Estimado/a cliente,"; razón social (SRL, S.A.,
Ltda., cooperativa…) → "Estimados,"; nombre todo en mayúsculas o todo en
minúsculas → se capitaliza ("SOFÍA" → "Estimada Sofía,").

### La fecha del documento

La fecha que sale en la portada es la de **emisión**, no la del día en que se
abrió el cotizador por primera vez. El borrador es uno por lead y sobrevive
entre versiones, así que su `fecha` quedaba clavada en la de la V1: una V2
emitida una semana después salía con la fecha vieja impresa.

`initial-draft.ts` → `fechaVigente()` la corrige **solo hacia adelante**: si
quedó en el pasado la lleva al día de hoy; si es de hoy o futura la respeta
(fechar una propuesta para más adelante es intencional). Se aplica en tres
puntos, porque publicar no pasa necesariamente por el formulario: al armar el
borrador (`mergeDraftData`), en el preview y en `publishVersion`, que además
persiste la corrección en el borrador. El conector entra por el mismo camino.

`todayIso()` calcula el día en **America/Montevideo** y no en UTC: el servidor
corre en UTC y un `toISOString()` pelado fecha el documento al día siguiente
desde las 21:00 hora local.

## Reglas y decisiones

- **El saludo dejó de ser editable a mano.** Era un campo que repetía un dato ya
  ingresado y la falla típica era dejar el nombre de otro cliente al reutilizar un
  borrador.
- **La lógica del saludo está duplicada en cliente y servidor**, con las mismas
  listas de nombres: el formulario la necesita para mostrarlo al instante y el
  servidor para normalizar los borradores guardados. Si se cambia una, hay que
  cambiar la otra.
- **Los borradores viejos se normalizan al abrirse**: `mergeDraft()` recalcula el
  saludo aunque el guardado traiga uno tipeado a mano. Las versiones ya publicadas
  no se tocan (su PDF ya está generado).
- **Al reabrir, el cotizador trae siempre lo guardado** (`ProposalBuilderModal`:
  la consulta del borrador va con `staleTime: 0` y `gcTime: 0`). Con la caché por
  defecto mostraba la copia de la primera apertura y el autosave la volvía a
  guardar encima. Además `useDraftAutosave` guarda lo pendiente al desmontarse,
  así no se pierde lo escrito en el último segundo y medio antes de cerrar.

## Casos borde

- Un nombre extranjero fuera de las listas y terminado en consonante (Kevin ya
  está; Bjorn no) sale como "Estimado/a". Se corrige agregándolo a la lista de
  `salutation.ts`, no desde la interfaz.
- Un nombre con apellido primero ("Vanoli Daniel") saluda al apellido: la función
  siempre toma la primera palabra.

---

# Varios inversores en una misma propuesta

## Para qué existe

A veces un cliente quiere dos instalaciones a la vez (dos techos, dos padrones,
dos casas), o una sola instalación con más de un inversor, a veces de marcas o
potencias distintas (por ejemplo, un Growatt de 8 kW y un Huawei de 6 kW). El
cotizador asumía **un solo inversor**.

## Cómo se usa

En "Datos técnicos del sistema" (`ProposalForm.tsx`):

- **Por defecto se ve UN inversor**: **Marca de inversor** y **Potencia
  inversor (kW)**, como en el 99% de los casos. El campo "Cantidad de
  inversores" no está a la vista.
- Debajo hay un botón chico **+ Agregar inversor**. Al tocarlo se pasa a la
  **lista** (`InversoresDistintosField.tsx`): una tarjeta por inversor con
  **Marca**, **Potencia (kW)** y **Paneles**. La primera queda con la marca y
  potencia que ya estaban; la nueva, con la misma marca y la potencia en 0 para
  que se cargue la suya.
- **Dos inversores iguales se cotizan igual**: agregando otro con los mismos
  valores. No hay un modo aparte para "iguales" en la pantalla.
- En la lista, **Agregar inversor** suma otra fila (con la marca de la última) y
  el tachito quita cualquiera. **Si se quitan hasta quedar uno, se vuelve a la
  vista simple** con la marca y potencia del que quedó (sin lista, cantidad 1).
- **Paneles por inversor**: vacío = automático (el valor repartido se ve como
  placeholder). Escribir un número lo fija; borrarlo vuelve al automático.
  Debajo de la lista se ve el resumen ("1 Growatt de 8 kW + 1 Huawei de 6 kW ·
  14 kW en total · 24 de 24 paneles") y, si lo cargado a mano no cuadra, un aviso
  rojo.
- **Borradores de antes con varios inversores iguales** (`cantidadInversores` >
  1 y sin lista): se muestran tal cual, con el campo **Cantidad de inversores**
  heredado a la vista y una nota. No cambian de precio si nadie los toca. Si se
  pone la cantidad en 1, vuelve a la vista simple; si se toca **+ Agregar
  inversor**, recién ahí se convierte a la lista (N filas iguales + la nueva).
  Es la opción conservadora: convertir no es neutro en precio. La forma
  clásica cotiza cada inversor sobre `ceil(paneles / N)` (el más grande), y la
  lista reparte exacto (21 paneles en 2: clásica 11 y 11; lista 11 y 10). Si un
  inversor cruza un escalón de la eléctrica, el precio baja un poco. Por eso
  solo se convierte cuando el usuario toca el botón.

En todos los casos, el costo del **inversor** y el de la **instalación
eléctrica** van **uno por inversor**. Nada más se multiplica.

Desde el chat: `preparar_propuesta` acepta `cantidad_inversores` (iguales) y
`inversores` (lista de `{ marca, potencia_kw, paneles? }`). Los argumentos de
cantidad siguen existiendo en el chat aunque la pantalla ya no los muestre. Ver
capítulo 13.

## Cómo funciona

### Datos

- `sistema.cantidadInversores`: entero ≥ 1 con **`.default(1)`**: los snapshots
  publicados antes no lo traen y, si fuera obligatorio, quedarían no
  regenerables (mismo motivo que `variante` y `costos`).
- `sistema.inversores?: { marca, potenciaKw, paneles? }[]`: **opcional**. Con
  **0 o 1 elementos se ignora** y manda la forma clásica
  (`listaInversoresDistintos()` devuelve `null`). Recién con **2 o más** la
  propuesta está en modo distintos. Esa regla es la que garantiza que ninguna
  versión ya emitida cambie de precio.
- En modo distintos, `cantidadInversores`, `potenciaInversorKw` y
  `marcaInversor` quedan **derivados** de la lista por
  `sincronizarSistemaInversores()`: cantidad = largo de la lista, potencia =
  **suma** de kW, marca = marcas sin repetir unidas con " + " ("Growatt +
  Huawei"). Se derivan en el formulario al editar y otra vez en el servidor en
  `upsertDraft()` (y en `preparar_propuesta`), así que cualquier camino de
  escritura deja el borrador coherente. Sirven solo para lo que los lee aguas
  abajo (contrato, proforma, conector, el `varios` de las plantillas): **el
  cálculo no los usa** en modo distintos.

Toda la lógica pura vive en `server/src/services/proposal/inversores.ts`. El
cliente tiene una **copia** en `client/src/lib/inversores.ts` (cliente y
servidor no comparten código) para mostrar el reparto mientras se escribe; hay
que mantenerlas en sincronía.

### Reparto de paneles

`resolverPanelesInversores(cantidadPaneles, inversores)`:

- Los inversores con `paneles` cargado se respetan tal cual.
- Lo que queda del total se reparte entre los demás **en proporción a su
  potencia**, con `repartirProporcional()` (método de los **mayores restos**:
  cada uno recibe la parte entera de su cuota y los sobrantes van de a uno a los
  de resto más grande; desempate por potencia y después por orden). La suma da
  siempre exacto el total. Con 24 paneles y 8 + 6 kW: 14 y 10.
- Si todas las potencias están en 0, reparte en partes iguales.
- Si lo cargado a mano supera el total, los automáticos quedan en 0.

`panelesInversoresDescuadre()` da la diferencia entre lo asignado y el total. Si
no es 0, el `superRefine` de `draftDataPublishSchema` agrega un issue en
`sistema.inversores` y **no se puede publicar** (ni ver costeo/preview, que usan
el mismo schema). Solo puede pasar con paneles cargados a mano.

### Cálculo

En `calculator.ts` §2:

- **Inversores iguales**: `panelesPorInstalacion = ceil(cantidadPaneles /
  cantidadInversores)`. Ese número —no el total— alimenta el escalón de la
  eléctrica (`getMultiplicadorElectrica`) y el precio del inversor
  (`obtenerPrecioInversor`, que usa los paneles para el caso especial trifásico
  de menos de 13). Sin ese reparto se contaría dos veces el tamaño.
- **Inversores distintos**: cada inversor se cotiza con **sus** paneles y **su**
  potencia: `obtenerPrecioInversor(suministro, potenciaKw, paneles)` y
  `precioElectricaBase × getMultiplicadorElectrica(paneles)`. La línea del
  costeo lleva como **costo/unidad el promedio** y como cantidad la cantidad de
  inversores, así precio × cantidad = la suma exacta. El detalle va en
  `calculated.inversoresDetalle` (marca, potencia, paneles, si son manuales,
  precio del inversor, multiplicador y precio de la eléctrica). Esa clave
  **solo existe en modo distintos**: se agrega condicionalmente para que el
  resultado de una propuesta clásica sea el mismo objeto de siempre. En el
  debug de la calculadora se excluye (`ExcludedKeys` en `calculator-labels.ts`).

Las cantidades efectivas del costeo:

```ts
const inversorCantidad  = ajustes.inversorCantidad  ?? cantidadInversores;
const electricaCantidad = ajustes.electricaCantidad ?? cantidadInversores;
```

**Ajustes manuales del costeo** (`costos.inversorPrecioUnitario`, etc.): siguen
ganando y **pisan la línea entera**. En modo distintos eso significa que el
precio pisado vale igual para todos los inversores (se pierde la diferencia
entre uno y otro); si se pisa solo la cantidad, se multiplica el promedio. El
panel de costeo muestra debajo de las líneas Inversor y Eléctrica una sub-fila
por inversor con su precio de fábrica; si la línea está pisada, esas sub-filas
se tachan y un aviso lo explica. Si la cantidad del costeo difiere de la de la
propuesta, el aviso rojo de siempre.

La compatibilidad se verificó comparando el `calculate()` nuevo contra el de la
versión anterior en 4320 combinaciones clásicas (suministro, paneles, potencia,
cantidad, escalones, ajustes): resultado idéntico. Tests en
`calculator-inversores.test.ts` (`npm run test:inversores`).

### Documento

Helpers de `template.ts`:

- `{{#if (varios n)}}`: plural solo con más de un inversor (inversores iguales).
- `{{#if (inversoresDistintos data.sistema)}}` y `{{inversoresTexto
  data.sistema}}`: en modo distintos el bloque del inversor muestra
  `describirInversores()`: "1 Growatt de 8 kW + 1 Huawei de 6 kW", agrupando
  los iguales ("2 Growatt de 6 kW + 1 Huawei de 8 kW"), en el orden de la lista.

Tocan `carta.hbs` (las dos variantes), `resumen.hbs`, `resumen-ejecutivo.hbs`
(empresa: "Inversores: 1 Growatt de 8 kW + …") y `cotizacion.hbs` ("N
inversores", que usa la cantidad derivada).

### Aguas abajo (contrato, proforma, conector)

**Con más de un inversor, la conversión crea los sistemas.** Si la última
propuesta publicada lleva inversores distintos, o varios iguales, al convertir
el lead se crea **un `SolarSystem` por inversor** (marca, potencia, paneles del
reparto), cada uno es un **suministro** con su trámite UTE
(`suministros.service.ts` → `crearSuministrosDesdePropuesta()`; el detalle en
el capítulo 07, "Proyectos con varios suministros"). Con un solo inversor no se
crea nada y el sistema se sigue cargando a mano, como siempre.

Lo que lee el snapshot cuando el proyecto no tiene `SolarSystem`:

- **Contrato** (`contract-context.service.ts` → `buildContractContext()`):
  cantidad = `cantidadInversores` del snapshot (antes no se precargaba), potencia
  = `potenciaInversorKw` (en modo distintos, la **suma**), y marca = en modo
  distintos **la descripción completa** ("1 Growatt de 8 kW + 1 Huawei de
  6 kW"), porque el contrato tiene un solo campo de marca y uno de potencia. Es
  precarga: se corrige en el formulario.
- **Proforma** (`proforma-context.service.ts`): en modo distintos, "• 2
  inversores monofásicos: 1 Growatt de 8 kW + 1 Huawei de 6 kW."; con varios
  iguales, "• 2 inversores monofásicos de 6 kW cada uno." (antes decía "1
  inversor" porque no leía la cantidad del snapshot).
- **Documentos UTE**: leen solo el `SolarSystem` del suministro 1; la tanda por
  suministro está pendiente (capítulo 07).
- **Con varios `SolarSystem`** (un suministro por inversor), contrato y proforma
  leen **todos** (`suministros.service.ts` → `resumirSistemasVarios()`): paneles
  sumados, inversores descritos uno por uno y, en el contrato, la potencia
  total. Con un solo sistema no cambia nada.
- **El rótulo de la potencia en el contrato** depende de
  `sistema.inversoresDistintos` (opcional en `contract.schema.ts`, así los
  contratos guardados antes siguen validando): con `true` la fila dice "Potencia
  nominal **total** de los inversores" y la de marca pasa a "Inversores"; sin él,
  con más de un inversor dice "de **cada** inversor"; con uno, como siempre. La
  precarga lo pone en `true` con varios `SolarSystem` o con inversores distintos
  en la propuesta; el formulario tiene la casilla para cambiarlo. Sin esto, un proyecto convertido
  con dos inversores habría salido con el del primero.
- **Conector**: `preparar_propuesta` y `ver_propuesta` muestran la descripción
  (capítulo 13). `computeDraftResumenComercial()` devuelve la descripción en
  `marcaInversor` en modo distintos.

## Reglas y decisiones

- **Con 0 o 1 elemento en la lista, manda la forma clásica.** Es lo que protege
  a las versiones ya emitidas.
- **Potencia derivada = suma.** Es la potencia total de inversores, que es lo
  que le importa a quien la lee aguas abajo. Ojo: en modo iguales el mismo campo
  es la potencia de **uno**; las plantillas y el conector ya distinguen los dos
  modos, pero cualquier lector nuevo tiene que mirar `listaInversoresDistintos()`
  antes de multiplicar.
- **Los paneles se reparten por potencia** y se pueden pisar a mano; lo pisado
  tiene que cuadrar con el total para publicar.
- **La pantalla no tiene modo "iguales"**: dos inversores iguales son dos filas
  iguales de la lista. La forma clásica (`cantidadInversores` sin lista) sigue
  existiendo en los datos por compatibilidad y para el chat.
- **Si administración fijó la marca del inversor** (`marcaInversorDefault` sin
  `asesorCanOverride`), las marcas de cada fila tampoco se pueden editar.
- **Paneles por instalación redondeados para arriba** (solo inversores iguales):
  con 25 paneles en 2 instalaciones se cotiza sobre 13.
- **Con un inversor el documento sale idéntico al de siempre.**

## Casos borde

- **La mano de obra no se duplica.** La cuadrilla se calcula por cantidad total
  de paneles, en los dos modos.
- **El medidor queda en 1.**
- **El documento no separa instalaciones**: muestra un sistema con varios
  inversores.
- **La potencia pico, la generación y el ahorro no cambian**: dependen de los
  paneles.
- **El suministro es uno solo para toda la propuesta**: no se puede cotizar un
  inversor monofásico y otro trifásico en la misma.
- **Un ajuste manual del precio del inversor en modo distintos** borra la
  diferencia entre inversores (vale el mismo para todos). Si se necesita costear
  cada uno a otro precio, no hay ajuste por inversor: se pisa con el total
  dividido por la cantidad.

---

# Costeo a medida de una cotización

## Para qué existe

El cotizador calcula el costo del sistema con precios de lista: el panel a tanto,
la estructura a tanto, la eléctrica según el suministro y el escalón de paneles,
el inversor según una tabla por potencia. Eso sirve para el 90% de los casos,
pero no para el que se sale de la norma: un proveedor que cambió el precio esta
semana, una obra con acceso difícil que dispara la mano de obra, un cliente que
pone su propio medidor.

Antes, cualquiera de esos casos se costeaba en una planilla aparte y el número
se metía a mano moviendo el markup hasta que el total diera. Esta sección trae
esa planilla adentro del cotizador.

## Cómo se usa

En el cotizador, con el **ícono de calculadora** del encabezado, al lado del
botón de publicar. Es a propósito discreto: son los costos del negocio, no un
dato de la propuesta, y no tienen por qué estar a la vista de todo el que
cotiza. Abre un panel lateral que replica la planilla original en tres bloques:

- **Costeo** (editable): los cinco ítems con su costo unitario y su cantidad,
  más los costos fijos y los variables.
- **Pricing**: costos, mano de obra (editable), markup, comisión de ventas
  (editable), comisión BBVA (editable), IVA y total.
- **Flujo de caja**: cobros, pagos, ganancia final, margen y USD por watt.

Un campo en blanco usa el valor de lista; el placeholder muestra cuál es. Al
escribir un número, el campo queda resaltado y aparece una flecha para volver al
original. Arriba hay un botón que devuelve todo de una.

Todo lo demás se recalcula al instante, porque el cálculo lo hace el servidor y
la consulta se refresca con cada autosave.

**Desde el chat de Claude** se hace lo mismo con `preparar_propuesta`: se le
dice qué costo cambiar ("la estructura a 45 por panel", "la mano de obra en
900", "volvé el inversor al original") y devuelve la tabla del costeo con lo que
valía cada línea pisada. Escribe los mismos ajustes, así que lo que se cambia
por el chat aparece pisado en el panel y al revés. Detalle en el cap. 13.

## Cómo funciona

Los ajustes viven en `data.costos` del borrador (`ProposalV2Draft`), no en
`ProposalDefaults`. Son **por cotización**: no tocan los precios de lista ni
ninguna otra propuesta. Se autoguardan con el resto del formulario y viajan
dentro del snapshot al publicar, así la versión emitida se regenera con los
mismos números con que se cotizó.

- Schema: `costosOverrideSchema` en `schemas/draft.schema.ts`, presente en las
  dos variantes (la lenient del autosave y la strict de publicación).
- Cálculo: `calculator.ts` §2 y §3 resuelven primero el valor de lista y recién
  después lo pisan con el ajuste.
- Endpoint: `GET /api/proposals-v2/leads/:leadId/draft/costeo`, en
  `draft.service.ts` → `computeDraftCosteo()`.
- Pantalla: `components/proposals-v2/CosteoDrawer.tsx` (el panel lateral y su
  botón) + `CosteoPanel.tsx` (las tablas) + `hooks/useDraftCosteo.ts`.

Va en un drawer **aparte del de debug de calculadora**, aunque se parezcan: ese
es de solo lectura y de administración (`VENTAS:DEBUG_CALCULADORA`), este edita
el borrador y lo usa quien cotiza. Comparten la forma, no el permiso.

Los valores "de fábrica" que se muestran como referencia **no se recalculan a
mano**: el servicio corre el motor una segunda vez con los ajustes vaciados. Así
las reglas de precio (el multiplicador de la eléctrica, la tabla de inversores)
viven en un solo lugar.

## Permisos

`VENTAS:EDIT`, o sea quien cotiza. Se eligió así —y no el permiso del drawer de
debug, que es de administración— porque el asesor ajusta los costos de su propia
propuesta.

**Consecuencia asumida:** el asesor ve el costo real del negocio y, como ya
editaba el markup, también la ganancia. Fue una decisión tomada al construirlo,
no un descuido.

## Reglas y decisiones

- **Un campo vacío es "usar el valor de lista"**, no "cero". Borrar el ajuste es
  la forma de volver al original; la clave se elimina del objeto en vez de
  quedar como `undefined`, que el autosave mandaría igual y el backend rechaza.
- **Un cero sí vale**: un ítem bonificado o que aporta el cliente cuesta 0. Por
  eso el cálculo usa `??` y no `||`.
- **Paneles y estructuras arrastran la cantidad del sistema** salvo que se la
  pise. La eléctrica, el inversor y el meter van en cantidad 1 porque su precio
  de lista ya es el total de la línea.
- **Las dos comisiones se pueden fijar a mano** (`costos.comisionVentas` y
  `costos.comisionBbva`, en USD sin IVA). El caso de uso es **sacarlas** con un
  0: una venta sin asesor, o un cliente que no financia con el BBVA. Son un
  costo dentro del precio, así que sacarlas baja el total y **no** toca la
  ganancia (`gananciaFinal ≡ markupUsdSinIva` se mantiene). Una comisión del
  asesor fijada a mano **reemplaza el cálculo entero**: en B2B queda toda como
  base y el excedente en 0, y el panel "Tu comisión" lo dice en vez de mostrar
  un desglose que ya no aplica (`comisionFijadaAMano` en `/draft/comision`).
- **El placeholder de las comisiones es el valor que daría hoy**, no el de
  fábrica: las comisiones son un porcentaje sobre costo + mano de obra +
  markup, así que si se pisó otro costo el valor de fábrica (calculado sin
  ningún ajuste) no es el que correspondería. Las otras líneas no dependen de
  nada y muestran el de fábrica.
- **Subir un costo sube el precio final, no la ganancia relativa**: el markup es
  un porcentaje sobre costo + mano de obra, así que se mueven juntos. El
  invariante del motor (`gananciaFinal ≡ markupUsdSinIva`) se mantiene.

## Casos borde

- **La cantidad de paneles queda en dos lugares**: el sistema cotizado y la
  línea del costeo. Se puede costear 11 y vender 12 — es legítimo, pero pasa
  desapercibido, así que la pantalla lo avisa en rojo cuando no coinciden.
- **Si el borrador está incompleto no hay costeo**: el cálculo necesita paneles,
  suministro, dólar y markup. La sección muestra qué falta en vez de una tabla
  vacía.
- **Las propuestas publicadas antes de esta funcionalidad no traen `costos`.**
  El campo es opcional a propósito: si fuera obligatorio, todas esas versiones
  quedarían no regenerables (mismo motivo que `variante`).
- **Cambiar un precio de lista en Admin no mueve las cotizaciones ya ajustadas**
  en esa línea: el ajuste gana. Sí mueve las líneas sin ajustar.

---

# Cotizaciones a medida

## Para qué existe

Para cotizar lo que no sale del cotizador solar: ampliaciones de paneles,
cargadores de auto eléctrico, trabajos eléctricos o cualquier cosa que se arme
renglón por renglón. Antes se hacían en otro programa (las 2026-002, 004 y 005);
el formato del PDF copia esas, en especial las de Rodrigo Álvarez y Rubén Penedo,
con las secciones, la unidad y el Incluye / No incluye de la de Julio Ciambelli.

## Cómo se usa

- **Ventas → Cotizaciones → A medida** (`/ventas/cotizaciones`): lista con
  filtro por estado y búsqueda (número, cliente, nombre del contacto, del lead o
  del cliente del proyecto). La cotización se abre con `?id=<id>`, y
  `?id=nueva` abre una en blanco.
- El constructor es un `LargeModal` a dos columnas: el formulario a la
  izquierda y la vista previa del PDF a la derecha, que se regenera un segundo
  después del último cambio.
- **Para quién**: un buscador único que trae leads, contactos, empresas y
  proyectos, o el botón **Cliente nuevo** (nombre obligatorio, teléfono y mail).
  Al elegir, se copian los datos del cliente al formulario, que se pueden
  corregir a mano.
- Fecha, validez (por defecto, 30 días), moneda (USD o UYU), vendedor (por
  defecto, el usuario que la arma) y forma de trabajo.
- **Ítems**: renglones de ítem (descripción, detalle, cantidad, unidad, precio
  unitario) o de sección (un título que agrupa). Se suben, bajan y quitan.
  **Desde artículos** agrega uno de la lista de artículos de venta; avisa si el
  artículo está en otra moneda que la cotización (no convierte).
- Totales con IVA editable (22 % por defecto), condiciones de pago, plazo,
  incluye, no incluye y observaciones.
- Barra de abajo: **Crear cotización / Guardar**, **Bajar PDF**, **Duplicar**, **Borrar** y
  el estado (borrador, enviada, aceptada, rechazada).
- **Ventas → Cotizaciones → Artículos de venta** (`/ventas/articulos`): la lista
  de artículos con nombre, detalle, unidad, precio y moneda, en una ficha
  lateral (`Sheet`).

## Cómo funciona

- Modelos `Cotizacion` (`cotizaciones`) y `ArticuloVenta` (`articulos_venta`),
  enum `CotizacionEstado`. Validación en `services/cotizaciones/cotizaciones.schema.ts`
  (`contenidoSchema`, `destinoSchema`, `renglonSchema`, `articuloBody`).
- Lógica en `cotizaciones.service.ts`; rutas en `routes/cotizaciones.routes.ts`.
- **Los ítems se guardan como JSON** en la cotización, no en una tabla aparte.
  El artículo elegido deja su `articuloId` en el renglón, pero el texto y el
  precio se copian: cambiar el artículo después no cambia cotizaciones hechas.
- **Los datos del cliente se copian** a la cotización (nombre, dirección,
  ciudad, teléfono, mail). Si se corrige el contacto o el proyecto, la
  cotización no se entera.
- **Cliente nuevo**: `crearCotizacion()` crea primero el contacto con
  `crearContacto()` del CRM y después la cotización apuntando a él. Rige la
  regla del CRM: un teléfono es de un solo contacto, así que si el teléfono ya
  existe el alta falla y hay que elegir el contacto existente.
- **Lead de ampliación** (31-dic-2026): «Con el cotizador solar» en
  `AmpliacionModal` llama a `POST /projects/:id/lead-ampliacion` →
  `crearLeadDeAmpliacion()` (`services/sales/lead-ampliacion.service.ts`): lead
  con los datos del cliente de la raíz, origen `CLIENTE_EXISTENTE`, asesor = el
  vendedor de la obra y `SalesLead.ampliacionDeProjectId` = la raíz (si ya hay
  uno abierto para esa obra, devuelve ese). `instaladoDe()` arma "15 paneles de
  580 W; inversor de 12 kW" desde `getDatosTecnicosObra()`: va a las notas y al
  aviso del cotizador (`GET /leads/:id` devuelve `ampliacionDe`).
  - Borrador: `buildInitialDraftData()` con `ampliacionDeProjectId` pone
    `esAmpliacion: true` y `costos.inversorCantidad: 0` (se usa el inversor que
    ya tiene; el inversor y su marca siguen en el sistema, y el costeo manda).
  - PDF: con `esAmpliacion`, `render()` pasa `ampliacion` e `inversorExistente`
    (ampliación y cantidad de inversor 0 en el costeo). Carta, resumen y
    cotización (residencial y B2B) dicen «ampliar» / «Propuesta de ampliación» /
    «Ampliación del sistema solar fotovoltaico», y el inversor figura como "Se
    usa el inversor que ya tiene instalado". La tapa es el PDF subido: no cambia.
  - El ahorro y el retorno salen de la energía que se agrega (el cálculo no
    sabe de la factura actual con paneles): es el ahorro adicional.
  - Conversión: `datosConversion()` toma `ampliacionDeProjectId` si el pedido no
    trae `ampliacionDe` (un `null` explícito lo desvincula); el modal de
    conversión ya viene con la obra marcada.
  - Métricas: `LEAD_FV` exige `ampliacionDeProjectId: null`, así que no cuentan
    en indicadores, metas, reporte semanal ni el panel de Ventas del Dashboard.
  - Conector: `crear_lead_ampliacion` y `crear_ampliacion` (cap. 13).
- **De la cotización a la ampliación** (21-dic-2026):
  - **Cotizar primero** (`AmpliacionModal`) abre
    `/ventas/cotizaciones?id=nueva&projectId=<id>`; el constructor pide el
    proyecto con `GET /cotizaciones/destinatarios?projectId=` y lo deja elegido.
  - Con la cotización **aceptada** y vinculada a un proyecto, `PasarAAmpliacion`
    (`VentasCotizaciones.tsx`) pide potencia, inicio y monto y llama a
    `POST /cotizaciones/:id/ampliacion` → `crearAmpliacionDesdeCotizacion()`,
    que usa `crearAmpliacionCompleta()` (cap. 03), pone al vendedor de la
    cotización y guarda `Cotizacion.ampliacionCreadaId` (único).
  - Una cotización se pasa una sola vez (`AMPLIACION_YA_CREADA`), salvo que la
    ampliación se haya borrado. En pesos hay que indicar el monto en dólares
    (`FALTA_MONTO`): no se convierte.
- **Numeración**: `AAAA-NNN` por año, arrancando en 2026-006 (las 001 a 005 se
  hicieron fuera de Voltia PM). El siguiente número cuenta también las
  cotizaciones borradas (borrado lógico), así que un número borrado no se
  reutiliza. Si dos se crean a la vez, el choque de número único se reintenta.
- **El PDF** se arma con HTML (`template.ts`) y Puppeteer
  (`renderHtmlToPdf`), en `pdf.ts` → `generarCotizacionPdf()`. Para que entre
  en una hoja, el HTML mide el contenido y lo achica con `zoom` hasta un mínimo
  de 0,8; si ni así entra, sigue en una segunda hoja. La vista previa
  (`POST /cotizaciones/vista-previa`) usa el mismo armado con lo que está en
  pantalla, sin guardar.
- **Precios sin IVA**: el total es la suma de cantidad × precio unitario, más
  el IVA a la tasa de la cotización.
- **Duplicar** crea una cotización nueva (número nuevo, en borrador) con el
  mismo contenido y destinatario.
- Cada alta, edición, cambio de estado y borrado deja auditoría con el tipo
  `cotizacion`.

## Permisos

Todo cuelga del módulo **VENTAS**:

| Endpoint | Acción |
|---|---|
| `GET /api/cotizaciones`, `GET /api/cotizaciones/:id`, `GET /api/cotizaciones/destinatarios`, `GET /api/cotizaciones/:id/pdf`, `POST /api/cotizaciones/vista-previa` | VIEW |
| `POST /api/cotizaciones`, `POST /api/cotizaciones/:id/duplicar` | CREATE |
| `POST /api/cotizaciones/:id/ampliacion` | VIEW, más `OPERACIONES:VIEW` (lo mismo que pide crear una ampliación directa) |
| `PUT /api/cotizaciones/:id`, `PATCH /api/cotizaciones/:id/estado` | EDIT |
| `DELETE /api/cotizaciones/:id` | DELETE |
| `GET /api/articulos-venta` | VIEW |
| `POST /api/articulos-venta`, `PUT /api/articulos-venta/:id` | EDIT |

Las dos pantallas están detrás de `PermissionRoute` VENTAS VIEW.

## Reglas y decisiones

- **La ampliación desde la cotización no registra comisión ni qué se le
  factura**: no pasa por un lead ganado. Es igual en la creación directa.
- **Al menos un destinatario** (lead, contacto, empresa o proyecto) o un
  cliente nuevo; si no, `SIN_DESTINATARIO`.
- **No hay que crear el cliente antes**: el cliente nuevo se carga en el mismo
  formulario, solo con el nombre obligatorio.
- **Los artículos no se borran, se desactivan**: un artículo inactivo no
  aparece para agregar, pero las cotizaciones que lo usaron quedan iguales.
- **"Vencida" es solo visual**: la lista la muestra cuando la cotización está
  enviada y pasó la fecha de validez. No cambia el estado guardado ni hay un
  proceso que la marque.
- **"Bajar PDF" exige guardar primero**: está deshabilitado con cambios sin
  guardar, para que el PDF bajado sea igual a lo guardado. La vista previa sí
  muestra lo no guardado.

## Casos borde

- **La vista previa depende del visor de PDF del navegador**: es un `iframe`
  con el PDF. En un navegador sin visor (algunos celulares, Chrome sin
  pantalla) queda en blanco aunque el PDF se haya generado bien; "Bajar PDF"
  funciona igual.
- **Artículo en otra moneda**: se agrega con su precio tal cual, solo se avisa.
  Hay que corregir el precio a mano.
- **Cotización muy larga**: si con zoom 0,8 no entra, el PDF sale en dos hojas.
- **Cerrar el constructor con cambios sin guardar** pide confirmación.
- **No está en el MCP**: desde el chat de Claude no se pueden ver ni armar estas
  cotizaciones.

---

# Cotizador B2B: propuestas a empresas

## Para qué existe

Una propuesta a una empresa no es la misma que a una casa. El documento
residencial tutea, habla de "tu hogar" y menciona el 12% de IRPF —un impuesto de
persona física que a una empresa no le aplica—, y no tiene dónde poner razón
social ni RUT. Además, en B2B cada negociación es particular: el asesor discute
el precio caso por caso, y con la comisión fija del 4% le daba casi lo mismo
cerrar con markup 20% que con 30%.

## Cómo se usa

En la ficha del cliente potencial hay **dos botones**: "Armar propuesta" (el de
siempre) y **"Cotizador B2B"**. Abren el mismo constructor con **borradores
separados**: se puede tener a la vez una cotización residencial y una de empresa
sobre el mismo lead, sin que una pise a la otra.

El lead se clasifica con **Tipo de cliente: Residencial / Empresa (B2B)**. Eso
**precarga y resalta**, pero no restringe: desde cualquier lead se puede abrir
cualquiera de los dos cotizadores.

En el cotizador B2B aparecen, además de lo habitual:

- Un chip **B2B** en el encabezado.
- La sección **"Datos de la empresa"** (razón social, RUT, contacto y cargo).
  Razón social y RUT son obligatorios para publicar; el resto es opcional.
- **Régimen de conexión** (microgeneración / suscriptor con generación) y la
  casillas de lo opcional: página de baterías (`incluirBess`) y financiación del
  BBVA (`incluirFinanciacion`, apagada si falta). Las dos en `RegimenField`.
- **Tarifa de UTE** real, tensión y consumo anual (`TarifaEmpresaFields`), y los
  **supuestos del ahorro**: autoconsumo y precio de lo inyectado
  (`SupuestosAhorroFields`). Los tres viven en `EmpresaSuministroFields.tsx`. La
  tarifa es obligatoria para publicar.
- El markup arranca en el valor propio de B2B, no en el residencial.
- Un panel plegable **"Tu comisión"** debajo del markup, con el desglose en vivo.

## Cómo funciona

### La variante

`variante: RESIDENCIAL | EMPRESA` vive en **dos lugares con roles distintos**:
como **columna** de `ProposalV2Draft` (rutea el borrador; la unicidad es
`@@unique([leadId, variante])`) y dentro de **`data`** (viaja al snapshot al
publicar, y de ahí la leen el calculador y las plantillas).

En el schema Zod es `.default("RESIDENCIAL")` **a propósito**: los snapshots
publicados antes de esta función no la traen, y si fuera obligatoria todos
quedarían no-regenerables. Lo mismo con `empresa`, que es opcional y solo se
exige (vía `superRefine`) cuando la variante es EMPRESA.

Las rutas de borrador aceptan `?variante=EMPRESA`; sin el parámetro asumen
residencial, así que cualquier cliente anterior sigue funcionando.

### La comisión variable

En `calculator.ts` (§4 Pricing):

```
markup excedente = max(0, markup% − referencia%) × (costo + mano de obra)   ← 0 si no es EMPRESA
comisión         = base% × (costo + mano de obra + markup)
                 + tajada% × markup excedente                                ← 0 si no es EMPRESA
```

Los tres parámetros viven en el subobjeto `b2b` del singleton
(`markupReferenciaPorcentaje` **en porcentaje**, `comisionBasePorcentaje` y
`comisionExcedentePorcentaje` **en fracción** — la mezcla de unidades es la del
resto del archivo) y se editan en **Admin → Defaults de propuestas → Propuestas a
empresas (B2B)**.

`resolveDefaults` los aplana a `b2bMarkupReferenciaPorcentaje`,
`b2bComisionBasePorcentaje` y `b2bComisionExcedentePorcentaje`, **con fallback a
los valores semilla** en vez de tirar como el resto de las claves: un ambiente
sin el seed corrido tumbaría también las propuestas residenciales, que son el
grueso de la operación.

La comisión sigue siendo un **costo dentro del precio**: la paga el cliente y la
ganancia de la empresa sigue siendo exactamente el markup (`gananciaFinal ≡
markupUsdSinIva`, con test que lo fija).

El cálculo emite cuatro campos nuevos —`markupExcedenteUsdSinIva`,
`comisionVentasBaseUsdSinIva`, `comisionVentasExcedenteUsdSinIva` y
`comisionVentasPctEfectivo`— que alimentan el panel del cotizador
(`GET /draft/comision`, gateado por **VENTAS:EDIT**, no VIEW: la comisión no la
tiene que ver cualquiera que pueda mirar Ventas) y el congelamiento de la
comisión al ganar el lead.

### Ahorro en residencial

`calculator.ts`: ahorro mensual en pesos = watts de paneles × factor de la
tarifa (`factorAhorroSimple`, `factorAhorroDoble`, `factorAhorroTriple`, en los
defaults de propuestas, editables desde Admin). No mira el consumo, el
autoconsumo ni los precios de UTE. También lo usan las empresas sin tarifa real.

Valores decididos el 24-dic-2026: **0,98 / 0,70 / 0,72** (antes 1,05 / 0,88 /
0,88, del Excel). Lo medido en 48 plantas con tarifas 2026 da 0,98 / 0,54 / 0,58:
Doble y Triple quedaron en un punto intermedio a propósito, así que **siguen
dando más ahorro que el medido**. Esos factores ya incluyen la menor generación
real (unos 1.317 kWh por kWp al año): no bajar además
`rendimientoAnualKwhPorKwp` sin recalcularlos. Los tests usan los valores viejos
como fixture, para seguir comparando contra el Excel.

### Balance de energía

`balance-energia.ts` → `calcularBalanceEnergia()` compara la generación anual
estimada con `factura.consumoAnualKwh` (opcional). UTE no deja inyectar en el año
más de lo que se compra; como el autoconsumo se resta de los dos lados, equivale a
generar menos de lo que se consume, y no hace falta suponer un autoconsumo.

- Es informativo: no valida, no bloquea y no va al documento residencial.
- Da `null` sin consumo cargado y en suscriptor. Como sale de la calculadora,
  tampoco aparece hasta que el borrador está completo.
- Lo muestran `ViabilityIndicators` y el resumen de `preparar_propuesta`.
- Usa el rendimiento de los defaults (1.479 kWh por kWp), más alto que el medido:
  avisa antes de lo que correspondería, no después.
- **No calcula el saldo en plata.** El porcentaje de ahorro sigue saliendo del
  factor por watt, que no distingue el consumo nocturno.

### Régimen, tarifa y ahorro en empresa

Todo sale de `server/src/services/proposal/tarifas-ute.ts`:

- `TARIFAS_UTE`: precio de llano por tarifa, del pliego 2026, **escrito en el
  código**. Cuando UTE cambia el pliego hay que actualizarlo ahí y en el client.
- `regimenDeducido()`: tarifa de media tensión, o más de 150 kW (`MICRO_MAX_KW`),
  da suscriptor. Mira **el menor** entre la potencia de paneles y la de
  inversores. `regimenEfectivo()` respeta el elegido a mano.
- El ahorro (`calculator.ts`) es por energía y sin IVA: autoconsumo × precio de
  la tarifa (`precioEnergiaEvitada()`) + el resto × precio de inyección. En
  microgeneración lo inyectado vale el precio de la tarifa; en suscriptor,
  `precioInyeccionSpotPesos`. Los valores de fábrica (85 % y 1,5 pesos) están en
  los defaults B2B y se cambian desde Admin.
- En la General Simple, el precio depende del tramo. Sin consumo anual se usa el
  tramo barato, para no prometer de más.

**Condiciones de pago (5/45/30/20).** `condiciones-pago.service.ts` decide si un
proyecto va con las de empresa. `condicionesPropuestas()` mira la variante de la
última propuesta publicada del lead y, si no hay, el tipo de cliente: con eso se
precarga `comercial.condicionesPago` del contrato (`ContractForm.tsx`, editable) y
se completan los borradores viejos (`datosDelBorrador()`).
`proyectosConCondicionesEmpresa()` le da prioridad al contrato publicado (sin el
dato = residencial) y la usan el plan de pagos y el aviso de cobro (cap. 08). El
texto está en `contract/template.ts` (`seniaConfirmacion()`, `calendarioPagos()`).
Al convertir el lead, la subetapa "Cobro de seña (USD 500)" pasa a llamarse
"Cobro de seña (5 %)"; se busca por ese nombre exacto, así que si la plantilla de
etapas se renombra desde Admin queda como esté.

**Limitaciones conocidas.** El contrato no menciona la autorización del MIEM (caso
suscriptor). La comisión del BBVA sigue en el costeo aunque no se muestre la
financiación: es una decisión. El
contrato, la facturación y las métricas sí toman el total con ítems adicionales
(`totalFinalConIva`).

**Ítems adicionales: fuera de los cálculos** (residencial y empresa). El repago, la
TIR, el gráfico a 15 años y las cuotas del BBVA salen de `totalConIva` en
`calculator.ts`; en empresa, el resumen ejecutivo también muestra la inversión
base. Los ítems aparecen como Variante B en la cotización, con una aclaración en
el resumen ejecutivo y en la página de financiación. Las versiones publicadas
hasta el 24-dic-2026 guardan su cálculo, así que conservan el gráfico y las cuotas con
los ítems sumados.

### El documento

`server/src/templates/proposal-v2-empresa/` contiene **solo lo que
cambia**: su propio layout (`full.hbs`) y estilos, y los partials `carta`,
`como-funciona`, `resumen`, `resumen-ejecutivo`, `cotizacion`, `plazo-entrega` y
`bess` (baterías, opcional). La página `financiacion` es la residencial, sin el
Plan de Granizo, y sale solo con `b2b.financiacion`. El resto se hereda de la carpeta residencial por
fallback. Las frases sueltas se resuelven con el helper
`{{t "tu inversión" "la inversión"}}`, y lo que depende del régimen con
`b2b.suscriptor`.

Los partials se registran namespaceados (`EMPRESA/carta`) porque **el registro de
Handlebars es global al proceso**: con nombres planos, dos `carta.hbs`
competirían y ganaría el último leído.

Sobre el IRPF: el documento B2B **no afirma ninguna tasa**. Dice "con los
descuentos impositivos que correspondan según la situación fiscal de la empresa"
porque no está verificado qué régimen aplica. Es una decisión consciente, no un
olvido.

### La tapa

`ProposalDefaults` tiene un segundo par de columnas
(`coverEmpresaPdfAttachmentId`, `coverEmpresaOverlay`). Si están vacías, el
cotizador B2B **usa la tapa residencial**, así funciona desde el día uno. En la
tapa B2B se imprime la **razón social**, no el nombre del contacto.

`publishVersion` snapshotea la tapa **ya resuelta** por variante, así que
regenerar el PDF años después no depende de qué tapa esté cargada en ese momento.

`coverOverlay.ts` → `acomodarTexto()`: las coordenadas se configuran una vez
pensando en un nombre de persona, y una razón social larga se salía de la
página. El orden es **dejarlo → encogerlo un poco → partirlo en dos líneas →
recortarlo con "…"**. Recortar es el último recurso.

## Permisos

| Acción | Permiso |
|---|---|
| Abrir cualquiera de los dos cotizadores, ver borrador y preview | `VENTAS:VIEW` |
| Guardar el borrador y ver el desglose de comisión | `VENTAS:EDIT` |
| Publicar una versión | `VENTAS:CREATE` |
| Editar los parámetros B2B y subir la tapa de empresa | ADMIN (chequeo por rol dentro del handler) |

**No se agregó ningún permiso nuevo**: la variante no es un eje de la matriz.
Quien puede cotizar, puede cotizar B2B.

## Reglas y decisiones

- **Dos cotizadores, no un selector adentro.** Es lo que se pidió y además evita
  que un mismo borrador cambie de naturaleza a mitad de camino.
- **Un lead puede tener las dos propuestas.** Las versiones publicadas comparten
  la numeración del lead (V1 residencial y V2 de empresa conviven en la lista) y
  cada una congela su variante.
- **La lógica de comisión no se duplica en el front.** El panel del cotizador
  pide el desglose al servidor; si cambian los parámetros, el panel los refleja
  sin tocar código.

## Casos borde

- **Una versión publicada antes de julio no se puede regenerar**
  (`VERSION_SNAPSHOT_OUTDATED`), pero no por la variante: a esos snapshots les
  faltan `plazoEntrega` y `tipoMontaje`, obligatorios desde antes. Deuda previa.
- **El saludo de la carta** en B2B sin contacto va al directorio de la razón social.
- **Cambiar los parámetros B2B no afecta a las propuestas ya publicadas**: cada
  una congeló su comisión y su porcentaje efectivo en el snapshot.
- Al abrir el constructor sobre una versión publicada **antes** de este cambio,
  el aviso "sin cambios" del modal de publicación puede decir que hay cambios
  (el snapshot viejo no tiene `variante`). Es cosmético: no afecta cálculo ni PDF.

---

## Qué se le factura: se define al crear el proyecto

### Para qué existe

Que Finanzas sepa qué factura emitirle a cada cliente sin adivinarlo: el
presupuesto (con IVA) es lo que paga el cliente, pero lo facturado puede ser
menos (un descuento, una parte que financia el banco, una parte a nombre de su
empresa).

### Cómo se usa

En la ventana **«Crear proyecto desde lead»** (`LeadToProjectModal.tsx`), que se
abre al marcar el lead como ganado, el bloque **«¿Qué se le factura?»** es
obligatorio: casilla **«Facturación normal»** (todo el presupuesto, nota
opcional) o el monto **sin IVA / con IVA / % del presupuesto** (al escribir uno
se calculan los otros) con el **motivo**. Monto 0 = no lleva factura. El campo
del presupuesto se rotula «Presupuesto (USD, con IVA)». Con un monto parcial,
**«Ver detalle»** muestra la cuenta factura / restante / total / descuento de
IVA y la copia para WhatsApp (ver capítulo 08).

### Cómo funciona

`POST /leads/:id/convert` recibe `facturacion` y sin ella responde
`MISSING_PROJECT_FIELDS` («qué se le factura al cliente»).
La lógica de la conversión vive en `services/proyecto-alta.service.ts` →
`convertirLeadAProyecto()`, compartida con la tool del chat de Claude
`convertir_lead_en_proyecto` (cap. 13), que pide lo mismo y muestra una vista
previa antes de crear.

Con `ampliacionDe` (id de la obra original) el proyecto se crea con
`crearAmpliacion()`, colgado de la raíz: hereda ubicación, documentos UTE y
acceso al portal, y lo que trae el lead (potencia, monto, venta, vendedor,
facturación) pisa lo heredado. No emite el hecho `proyecto.creado`, así que no
sale la bienvenida a quien ya es cliente. El monto por defecto sale de la última
propuesta publicada; si no hay, de `cotizacionMedidaDelLead()` (la cotización a
medida aceptada o, si no, la última enviada, solo en dólares); si no, del
estimado del lead.

Se guarda con
`datosFacturacion()` de `services/finance/a-facturar.service.ts`; el detalle de
los campos y de cómo lo usa Finanzas está en el capítulo 08, «Qué se le factura
(definido al ganar el lead)».

### Reglas y decisiones

- Lo define el asesor porque es quien lo acordó con el cliente (22-oct-2026).
- El monto se guarda **sin IVA**, que es como se emite la factura.

---

## Comisión del asesor: cómo se registra al ganar

### Para qué existe

Cerrar una venta tiene que dejar dos cosas registradas solas: cuánto se vendió y
cuánto se le debe al asesor. El precio es un dato de la **propuesta**, así que la
comisión se deriva de ahí y no al revés.

### Cómo funciona

- Al pasar el lead a **CERRADO_GANADO** (por la app o por el conector MCP: los
  dos entran por `moverEtapaLead`), se llama a `congelarComisionAlGanar`
  (`commission.service.ts`), que toma la **última propuesta publicada no
  descartada** y congela la comisión con el monto de su snapshot
  (`comisionVentasUsdSinIva`), más el pendiente en Finanzas (`FinanceMovement`
  PREVISTO, subcategoría "Comisiones ventas").
- Es **best-effort**: si algo falla, el cambio de etapa no se cae. La venta queda
  ganada y la comisión se puede cargar después.
- Es **idempotente**: si el lead ya tiene comisión, no la toca.
- **Comisión en 0** (se la sacó en el costeo de la propuesta): la comisión se
  congela igual —es de donde los informes leen el monto de la venta— pero **sin
  gasto previsto** en Finanzas (`financeMovementId` null). Si se re-congela
  desde el modal pasando a una propuesta sin comisión, el gasto previsto que
  había se borra. El caso inverso (de una propuesta en 0 a una con comisión) no
  crea el gasto: hay que cargarlo a mano. Suposición de que es raro; no se
  cubrió.
- El modal "Comisión del asesor" (`CommissionCaptureModal`) sigue abriéndose al
  ganar, pero ya **no es lo que hace que la comisión exista**: muestra cuál
  propuesta quedó tomada y sirve para **cambiarla**. Al elegir otra versión,
  `confirmCommission` re-congela sobre la misma comisión (`recongelarDesdePropuesta`):
  recalcula el monto y arrastra el movimiento de Finanzas.
- El **monto de la venta** que leen los informes sale de la propuesta: la
  congelada en la comisión, si no la última publicada del lead, y como último
  recurso el presupuesto estimado del lead (ver `montoDeVenta` en el reporte
  semanal).

### Reglas y decisiones

- Se congela aunque nadie confirme nada. La decisión es de negocio: es preferible
  una comisión de más (que después no se paga) a una venta sin monto.
- Una comisión **ya pagada** no se re-congela desde el modal
  (`COMISION_PAGADA`): su movimiento puede tener pagos aplicados, así que se
  edita desde Finanzas, que deja nota de edición.
- Cambiar la propuesta elegida requiere `VENTAS:EDIT` (el mismo permiso que
  congelarla). Editar montos/fechas de una comisión sigue siendo solo ADMIN.

### Casos borde

- **Venta sin ninguna propuesta publicada**: no hay monto que leer, así que no se
  congela nada y hay que cargarlo a mano (ADMIN/FINANZAS, monto manual). Pasa con
  ventas cerradas sin haber emitido propuesta desde la app.
- **Propuestas viejas (v1, sin snapshot)**: tampoco tienen comisión calculada;
  mismo camino manual.
- Ventas cerradas **antes** de este cambio quedaron sin comisión: se arreglan con
  `server/scripts/backfill-comisiones-ganados.ts` (dry-run por defecto,
  `--execute` aplica; `--lead <id> --precio-sin-iva <USD> --precio-con-iva <USD>`
  para las que no tienen propuesta).

---

## Qué falta cubrir en este capítulo

- El pipeline de 7 etapas y qué significa cada una
- Reclamos: el contador transversal y su diferencia con la etapa RECLAMADO
- Propuestas v2: borrador, cálculo, viabilidad, publicación y versionado
  (los defaults del cotizador y el saludo ya están documentados arriba)
- Propuestas v1 (generador viejo por Excel) y la lista unificada
- Conversión de lead a proyecto: precondiciones y qué se copia
- Comisiones del asesor: el pago y el circuito en Finanzas (el congelamiento al
  ganar ya está documentado arriba)
- Adjuntos, fotos y videos de la visita comercial

---

## Plantilla

Al escribirlo, seguir la estructura común (ver `README.md`):

```
## Para qué existe
## Cómo se usa
## Cómo funciona
## Permisos
## Reglas y decisiones
## Casos borde
```

## Mientras tanto

Fuentes para consultar, con la advertencia de que **ninguna es fuente de verdad
sobre cómo funciona hoy**:

- El código, que es lo único que no miente.
- `CHANGELOG.md` para saber qué cambió y cuándo.
- `docs/features/*/SPEC.md` si existe para este módulo: es diseño previo, puede
  contradecir a la implementación.
- `docs/pendientes/` para saber qué falta.

---

## Presentación de Experiencia Solar (mensaje para copiar)

### Para qué existe

Al cerrar la venta, el asesor le presenta al cliente a la persona de Experiencia
Solar, que desde ahí es su contacto para la fecha de obra, la instalación y el
trámite con UTE. El mensaje se escribía cada vez a mano.

### Cómo funciona

- `components/sales/PresentacionExperienciaSolar.tsx`, en la columna izquierda
  del panel del lead (`Sales.tsx` → `LeadPanel`; en el celular, pestaña
  **Datos**), solo con el lead en
  `CERRADO_GANADO`.
- Texto fijo (`PLANTILLA_PRESENTACION_ES`): «{nombre}, te presento a
  {responsable}, de Experiencia Solar. Desde ahora es tu contacto para todo lo que
  sigue: la fecha de obra, la instalación y el trámite con UTE. Te comparto su
  contacto; en estos días te va a escribir. Cualquier cosa, seguí con ella.»
- `{nombre}` = nombre del cliente del lead, completo (no se recorta al nombre de
  pila: muchos clientes son empresas). `{responsable}` = nombre de pila del
  usuario activo con rol `EXPERIENCIA_SOLAR`, sacado de `GET /api/users/assignable`
  (solo pide estar logueado). Si hay varios, aparece un selector; si no hay
  ninguno, el marcador `{responsable}` queda a la vista para escribirlo a mano.
- Se puede retocar en el cuadro de texto y **Copiar mensaje** lo pasa al
  portapapeles. No registra nada en la bitácora del cliente.

### Reglas y decisiones

- No hay un "responsable de Experiencia Solar" configurado en el sistema: se toma
  del rol. No se dejó "Alejandra" escrito en el código para no tener que tocarlo
  si cambia la persona.



## Contrato firmado: no frena el onboarding (11-oct-2026)

En la subetapa **Contrato** del Onboarding, el ítem "Recibido firmado" dejó de ser
obligatorio y bloqueante (`pipeline-definitions.ts`). El firmado se sube en el
bloque **Contrato firmado** del proyecto y el asesor recibe la lista de
pendientes en el resumen diario. También se sacó del código la subetapa
"Registro en planilla de operaciones", que Nicolás ya había borrado de la
plantilla en producción. Para la plantilla guardada y los proyectos con
Onboarding abierto: `prisma/scripts/contrato-firmado-no-bloquea.ts` (`--apply`).

# Instagram: contestar desde Ventas

## Para qué existe

Decidido por Nicolás el 1-nov-2026: el asesor comercial no usa Instagram. Las
personas que el asistente de Instagram (capítulo 20) pasa a Ventas se contestan
desde Voltia PM, sin abrir Instagram. **Solo se ven las que califican** como
potencial cliente, no todas las que contesta el asistente. La venta sigue por
WhatsApp cuando la persona deja su celular; esta pantalla es para las que
prefieren seguir por Instagram.

## Cómo se usa

- **Arriba de Ventas**, debajo de «Leads sin tomar», una franja **Instagram**.
  En ámbar si alguien espera respuesta: cuántos, quiénes y cuánto le queda a la
  primera para que Instagram deje contestarle. Si nadie espera, en gris con
  cuántas conversaciones hay. Sin ninguna, no aparece. Lleva a
  **Ventas → Instagram** (`/ventas/instagram`).
- La pantalla es la misma bandeja de Marketing: lista a la izquierda y el chat a
  la derecha. Filtros **Por contestar** (escribió la persona, nadie le contestó y
  la ventana sigue abierta; es el que arranca elegido) · **Sin leer** · **Todas**.
  En la lista, las que esperan dicen «quedan N h».
- **Contestar**: sale por Instagram como mensaje de Voltia. Al contestar, la
  conversación **pasa a ser de quien contestó** (queda «Tomada») y el asistente
  no le escribe más. Solo con la ventana de Instagram abierta: 24 horas desde el
  último mensaje de la persona, 7 días si vino de un anuncio.
- Si dejó el celular, arriba dice «Cel. … (WhatsApp)»: mejor seguir por WhatsApp.
- **Crear lead**: queda a nombre de quien lo crea (no pasa por «Leads sin
  tomar»), con el origen de Instagram y el celular precargado si lo dejó. La
  factura y las fotos que mandó por Instagram quedan en los adjuntos del lead.
- **Lo que mandó** (la factura, fotos del techo, PDF) se ve en el chat: la foto
  en miniatura, que se abre grande al tocarla, y el PDF para abrir. También
  llega adjunto en el mail de la derivación.
- No se ve lo que decidió el asistente ni el modo sombra: eso es de Marketing.

## Cómo funciona

`bandeja.service.ts` (Marketing), con los permisos de Ventas: `GET
/api/ventas/instagram/conversaciones` (VIEW), `GET …/:id` (VIEW), `POST
…/:id/enviar` (EDIT) y `POST …/:id/lead` (CREATE). **Califica** (`CALIFICA`):
`potencialEn`, `derivadaEn`, `leadId` o `telefono` no vacíos; una que no
califica da 404. `potencialEn` lo pone el asistente cuando marca a la persona
como **interesada** (le interesa instalar: preguntó el precio, cómo funciona
para su caso, contó su consumo o su techo) o como lead, y **también en modo
sombra** junto con el celular, porque no le escribe a nadie. Antes del
3-nov-2026 no existía y en sombra no se marcaba nada, así que Ventas veía muy
pocas; para las viejas está `scripts/instagram-clasificar.ts` (ensayo por
defecto, `--aplicar`, `--dias 30`), que le pregunta al asistente por cada una y
no manda nada.
`contestarDesdeVentas()` manda con `enviarMensaje()` y marca `tomadaEn` y
`tomadaPorId` si no estaba tomada. El "leído" es el mismo que en Marketing. El
mail de derivación del asistente trae el link a esta pantalla.

---

# Contactos y empresas (CRM)

## Para qué existe

Hasta noviembre de 2026 el cliente era texto suelto copiado en cada lead y cada
proyecto (`clientName`, `clientPhone`, `clientEmail`): la misma persona con un
lead y un proyecto eran dos copias que no se conocían, y no había forma de
modelar una empresa con varias personas. Desde v14.9 hay **Contactos** (personas)
y **Empresas**, y los leads y proyectos apuntan a ellos.

## Cómo se usa

Menú lateral de Ventas (`components/sales/VentasLayout.tsx`, igual al
`AdminSidebar` de Administración; envuelve las rutas `/ventas*` en `App.tsx`):
**Pipeline**, **Contactos** (`/ventas/contactos`), **Empresas**
(`/ventas/empresas`), **WhatsApp** e **Instagram**. Las dos
pantallas (`pages/VentasCrm.tsx`) son un listado con buscador y una ficha en panel
lateral (`?id=` en la URL, así se puede linkear) con los datos editables, el
vínculo contacto ↔ empresa (cargo y principal) y los leads y proyectos.

## Cómo funciona

- **Modelos** (`schema.prisma`): `Contacto` (`contactos`), `Empresa` (`empresas`)
  y `ContactoEmpresa` (`contactos_empresas`, clave `contactoId+empresaId`, con
  `cargo` y `principal`). `SalesLead` y `Project` ganan `contactoId` y
  `empresaId` (nullable, `onDelete: SetNull`). En `Project` la relación se llama
  `empresaCliente` porque `empresa` ya existía: es el booleano de titular
  empresa para UTE, que no tiene nada que ver.
- **Servicio**: `services/crm/contactos.service.ts` (listar, ficha, crear, editar,
  borrar, `vincular()`, `desvincular()`), rutas en `routes/crm.routes.ts`
  (`/api/crm/...`). Auditoría con `AuditEntityType.contacto` y `.empresa`.
- **Teléfono**: se guarda solo con dígitos y código de país (`normalizarTelefono()`
  de ese servicio, que usa la de WhatsApp: "099 123 456" → `59899123456`). Es la
  clave que van a usar las bandejas de WhatsApp en la fase 3.
- **Un teléfono, un contacto**: `exigirTelefonoLibre()` lo controla al crear y
  editar. No hay índice único en la base (la regla es de aplicación).
- **Un principal por empresa**: `vincular()` con `principal: true` apaga el resto.
- **Pasaje inicial**: `scripts/crm-pasar-contactos.ts`. Agrupa leads y proyectos
  por teléfono (últimos 8 dígitos) o mail (union-find); en cada grupo, una persona
  por nombre distinto (el primero se queda con el teléfono y el mail; dos nombres
  donde uno empieza como el otro son la misma persona) y, si algún nombre es de
  empresa (`esNombreDeEmpresa()` / `separarEmpresaPersona()`: S.A., S.R.L.,
  S.A.S., hotel, club…; "X S.A. — Persona" se separa; "FEDORIL SA Garzón" →
  empresa "FEDORIL SA"), una empresa con esas personas como contactos. Sin nombre
  de persona no se inventa un contacto: la empresa se queda con el teléfono y el
  mail. Al final aplica `ajustesRevisados()`: las correcciones de la revisión con
  Nicolás del 15-nov-2026 (teléfonos de familiares, contactos de Barenof y Hotel
  Lamas). Modo prueba por defecto; `--aplicar --por <email>` guarda; `--json`
  arma la lista con datos exportados de otra base y nunca guarda. Es idempotente:
  salta lo que ya tiene `contactoId` o `empresaId`.

- **Vínculo de leads y proyectos (fase 2)**: `resolverVinculo()` arma el
  contacto y la empresa a partir de nombre, teléfono y mail: si el teléfono (o,
  sin teléfono, el mail) ya es de un contacto, lo reusa aunque el nombre sea otro;
  si no, lo crea. La empresa sale de `separarEmpresaPersona()` o del
  `tipoCliente = EMPRESA`; se busca por razón social exacta (sin mayúsculas) o se
  crea. Lo llaman `crearLead()` (`leads.service.ts`, si no vienen `contactoId` ni
  `empresaId`: lo usan la pantalla, el conector MCP y la bandeja de Instagram) y
  el alta manual de proyecto (`POST /projects`). La conversión (`POST
  /leads/:id/convert`) copia los del lead y la ampliación los hereda
  (`CAMPOS_HEREDADOS` de `ampliacion.service.ts`).
- **Cambio a mano**: `cambiarVinculo()` vía `PUT /crm/leads/:id/vinculo` y `PUT
  /crm/proyectos/:id/vinculo`; si vienen contacto y empresa, los vincula entre sí.
  En la pantalla, `components/crm/TarjetaCliente.tsx` (panel del lead en
  `Sales.tsx` y debajo del encabezado en `ProjectDetail.tsx`). `GET /leads/:id`
  y `GET /projects/:id` devuelven `contacto` y `empresaCliente` (`VINCULO_SELECT`).

## Permisos

Módulo VENTAS: VIEW ve las dos pantallas, CREATE da de alta, EDIT edita y
vincula (también el contacto de un lead), DELETE borra. Cambiar el contacto de un
proyecto pide EDIT en algún módulo del pipeline del proyecto
(`authorizeProjectEditAnyPipeline`); crear un contacto nuevo desde el proyecto
pide VENTAS:CREATE.

## Reglas y decisiones

- El **lead conserva su nombre** (es la oportunidad u obra) y no se renombra al
  vincularlo: "FEDORIL SA Garzón" sigue llamándose así y apunta a la empresa
  FEDORIL SA.
- **Un teléfono es de un contacto.** Cuando una pareja o un padre e hijo comparten
  un celular, el teléfono va en el que lo usa y el otro queda sin teléfono.
- Contactos y empresas se **borran solo si no tienen leads ni proyectos**
  (baja lógica, `deletedAt`).

## Casos borde

- `clientName`, `clientPhone` y `clientEmail` de lead y proyecto **siguen
  existiendo y siendo los que usan** el pipeline, las propuestas, el portal, los
  avisos. Los contactos son una capa al lado, no los reemplazan. WhatsApp sí
  reconoce por contacto (fase 3; detalle en el capítulo 15, *Quién es cada
  chat*). Instagram no tiene vínculo propio con el contacto: lo tiene a través del
  lead que se crea desde la bandeja de Instagram, que `crearLead()` vincula solo.
- Editar el teléfono de un contacto **no** cambia el del lead ni el del proyecto,
  ni al revés.
- Un lead nuevo con el teléfono de un contacto existente se vincula a ese
  contacto **aunque el nombre sea otro** (un familiar con el mismo celular):
  regla "un teléfono, un contacto". Se corrige con *Cambiar*.
- Un lead de una empresa ya conocida pero con un teléfono nuevo y sin nombre de
  persona queda vinculado a la empresa, y ese teléfono **no** se guarda en ella
  (queda solo en el lead).


---

# Ubicación GPS del lead y del proyecto

## Para qué existe

Para que quien va a la obra (visita, instalación, soporte) la abra con un toque
en Google Maps o en Waze, sin depender de que la dirección escrita esté bien o de
que el lugar tenga número (chacras, balnearios, rutas).

## Cómo se usa

- En el **panel del lead** (Ventas), arriba de los datos, y en la **cabecera del
  proyecto**, debajo de la dirección, aparece el componente `UbicacionGps.tsx`:
  con ubicación, dos botones (**Google Maps** y **Waze**) y un lápiz; sin
  ubicación, **Cargar ubicación GPS**. El tooltip dice de dónde vino y cuándo.
- Con el lápiz se pegan **coordenadas** (`-34.9, -56.1`) o un **link largo de
  Google Maps**, y se guarda o se borra.
- Llega sola por dos caminos:
  - el cliente manda su **ubicación por WhatsApp** a una bandeja de Voltia PM;
  - en el **bot de minutas** de Telegram se manda la ubicación (📎 → Ubicación)
    mientras se arma la minuta, y va al lead al publicar con `/ok`.
- Desde el chat de Claude, `editar_lead` con `ubicacion` (coordenadas, link o
  `"borrar"`); `ficha_lead` y `ficha_proyecto` la muestran con los dos links.

## Cómo funciona

- **Datos**: cuatro columnas iguales en `sales_leads` y `projects`:
  `ubicacionLat`, `ubicacionLng`, `ubicacionEn` (cuándo se cargó) y
  `ubicacionOrigen` (`WHATSAPP`, `TELEGRAM` o `MANUAL`). Migración
  `ubicacion_gps_lead_proyecto`.
- **Servicio** `ubicacion.service.ts`:
  - `parsearCoordenadas()` lee coordenadas sueltas y links de Google Maps
    (`@lat,lng`, `?q=`, `query=`, `ll=`, `destination=`, `center=`,
    `!3d…!4d…`) y de Waze (`ll=`). Redondea a 6 decimales y rechaza `0,0` y
    valores fuera de rango.
  - `linksMapa()` arma los dos links: Google Maps
    (`/maps/search/?api=1&query=`) y Waze (`ul?ll=…&navigate=yes`).
  - `guardarUbicacionLead()` guarda en el lead y, si el lead **ya se convirtió**
    (`convertedToProjectId`), también en su proyecto: es el mismo domicilio.
    `guardarUbicacionProyecto()` guarda solo en el proyecto. Ambas auditan
    (`fieldChanged: "ubicacion"`) cuando hay usuario.
- **Endpoints**: `PUT /api/leads/:id/ubicacion` y
  `PUT /api/projects/:id/ubicacion`. Cuerpo `{ texto }` (lo que se pegó; `null`
  borra) o `{ lat, lng }`, más `origen` opcional (`MANUAL` por defecto,
  `TELEGRAM` lo manda el bot). Si no se encuentran coordenadas, 400
  `UBICACION_INVALIDA` con un mensaje que explica lo de los links cortos. Los
  `GET` del lead y del proyecto ya devuelven las columnas.
- **Conversión**: `proyecto-alta.service.ts` copia las cuatro columnas del lead
  al proyecto nuevo.
- **WhatsApp**: en `webhook.service.ts`, un mensaje **entrante** de tipo
  `location` (no los del historial de coexistencia) dispara
  `guardarUbicacionDelCliente()`: resuelve el chat con `clienteDe()` (la misma
  lógica que la bandeja, con la asociación a mano primero) y guarda en el lead
  si lo hay, si no en el proyecto. El texto que se ve en la bandeja es el nombre
  y la dirección del lugar si Meta los manda.
- **Bot de minutas** (`minutas-bot`, repo aparte): guarda la última ubicación en
  la minuta (`minutes.ubicacion_lat/lng` en su SQLite) y al publicar llama al
  `PUT` del lead con `origen: "TELEGRAM"`.

## Permisos

- `PUT /api/leads/:id/ubicacion`: `VENTAS:EDIT` (el mismo que ya usa el bot para
  mover la etapa).
- `PUT /api/projects/:id/ubicacion`: edición de proyecto de cualquier pipeline
  (`authorizeProjectEditAnyPipeline(EDIT)`). En la pantalla, el lápiz aparece a
  quien puede editar la cabecera del proyecto o el lead.
- `editar_lead` en el conector: `VENTAS:EDIT`. El webhook de WhatsApp no tiene
  usuario.

## Reglas y decisiones

- **Una sola ubicación**: la última pisa a la anterior, venga de donde venga. No
  hay historial más allá de la auditoría.
- Lead convertido → la ubicación se carga **en los dos**. Desde el proyecto, en
  cambio, solo en el proyecto (el lead ya cerró).
- En el bot, la ubicación **no genera versión nueva ni entra al PDF**, igual que
  los videos. Si falla al publicar, la minuta igual queda subida y se avisa como
  advertencia.

## Casos borde

- **Los links cortos** (`maps.app.goo.gl`, los de "Compartir") **no traen las
  coordenadas**: se rechazan con un mensaje. No se resuelve el redireccionamiento
  del lado del servidor.
- Si el cliente manda por WhatsApp la ubicación **de otro lugar** (la de un
  comercio, la de su trabajo), igual se guarda y pisa la buena: no hay forma de
  distinguirlo. Se corrige con el lápiz.
- Desde una bandeja de **Dirección**, el chat se resuelve como en la bandeja: si
  el teléfono tiene proyecto, gana el proyecto y la ubicación no llega al lead.
- Un chat que solo es **contacto** del CRM (sin lead ni proyecto) o **usuario del
  equipo** no guarda nada.
- La auditoría del camino de WhatsApp se escribe solo si la bandeja tiene
  **responsable**; sin responsable la ubicación se guarda igual, sin entrada de
  auditoría.
- El `PUT` del proyecto no frena si el proyecto está borrado (baja lógica): no
  se ve en ningún lado, no hace daño.

---

# El panel del lead en el celular

## Para qué existe

En el teléfono el panel del lead era inusable: ventana con márgenes, dos medias
columnas con su propio scroll cada una, la tabla de adjuntos y la fila de
botones de cada propuesta corridas para el costado, y Safari del iPhone
agrandando la pantalla al tocar cualquier campo. No se podía descargar un
adjunto ni una propuesta.

## Cómo se usa

- Por debajo de `lg` (1024 px) el panel ocupa toda la pantalla y muestra una
  barra de pestañas: **Datos**, **Propuestas**, **Archivos** y **Seguimiento**.
  Una sola pestaña visible a la vez, con un solo scroll.
- En la barra de la X va el nombre del cliente (el título grande se oculta para
  ganar alto).
- En computadora no cambia nada: dos columnas, como siempre.

## Cómo funciona

- `components/ui/LargeModal.tsx`: en pantallas chicas (< `sm`) el panel es
  `h-[100dvh] w-full` sin bordes redondeados ni margen; desde `sm` vuelve al
  tamaño de siempre. Prop nueva `mobileTitle`, que se muestra en la barra de la X
  solo en el celular. Afecta a todos los `LargeModal` (también al constructor de
  propuestas), que pasan a pantalla completa en el teléfono.
- `pages/Sales.tsx` → `LeadPanel`: estado `mobileTab` (`LEAD_PANEL_TABS`) y
  helper `enTab(t)`, que devuelve `""` para la pestaña activa y
  `hidden lg:block` para las demás. Así cada sección se esconde solo en el
  celular y en `lg` todo vuelve a la grilla de dos columnas. Reparto:
  - **Datos**: toda la columna izquierda (presentación de Experiencia Solar,
    cliente, GPS, datos, etapa, fechas).
  - **Propuestas**: la sección de propuestas comerciales.
  - **Archivos**: fotos y videos de la visita + adjuntos.
  - **Seguimiento**: WhatsApp, pendientes, historial, comentarios y la zona de
    peligro.
- El cuerpo usa un solo scroll en el celular (`overflow-y-auto`) y en `lg` cada
  columna el suyo. `pb-24` abajo para que el botón flotante del asistente
  (`z-[55]`, encima del panel a propósito) no tape lo último.
- `components/sales/LeadProposalsList.tsx`: en el celular la fila de cada
  propuesta se apila (datos arriba, botones abajo con `flex-wrap`) y los botones
  son de 36 px con borde y rótulo (**Ver**, **Descartar**, **Restaurar**); desde
  `sm` vuelven a ser íconos chicos.
- `components/sales/LeadAttachments.tsx`: en el celular, una lista de tarjetas
  (nombre completo, tamaño · quién lo subió · fecha, botón **Descargar** y
  papelera) que reusa `handleDownload` y `setDeleteTarget`; la tabla queda solo
  desde `sm`.
- `styles/index.css`: regla global `@media (max-width: 767px)` que pone 16 px a
  `input` (menos checkbox/radio), `select` y `textarea`. Safari de iOS hace zoom
  al enfocar un campo con letra menor a 16 px; con esto no lo hace. Vale para
  toda la app en el teléfono.

## Reglas y decisiones

- Pestañas solo en el celular: en computadora las dos columnas siguen
  funcionando bien y no se tocaron.
- Se eligió esconder con clases (`hidden lg:block`) en vez de renderizar
  condicional: el contenido de las pestañas ocultas queda montado y no se
  vuelve a pedir al cambiar de pestaña.
- El anti-zoom es global y con `!important`: es más simple que revisar campo
  por campo.

## Casos borde

- Al abrir un lead siempre arranca en **Datos**; no recuerda la última pestaña.
- El anti-zoom de iOS no se puede probar en Playwright (Chromium no lo emula):
  se verificó el diseño con emulación de iPhone 13, el zoom hay que confirmarlo
  en un iPhone real.
- Entre `sm` y `lg` (tablet) el panel ya no es pantalla completa pero sigue con
  pestañas.
