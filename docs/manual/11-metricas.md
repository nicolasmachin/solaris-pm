# 11 · Métricas

> **Capítulo pendiente de escribir.** La funcionalidad existe y está en
> producción; lo que falta es la documentación. Se completa cuando se trabaje
> sobre este módulo.

Dashboard, metas del trimestre, indicadores y los reportes semanal y mensual por correo.

---

## Qué tiene que cubrir este capítulo

- El dashboard y sus tarjetas
- Metas: cómo se cargan (el cálculo del avance ya está abajo)
- Las tarjetas de portafolio del dashboard (presupuesto, ejecutado, CO₂, avance)

---

## Panel de operaciones (Dashboard · Tiempos & SLA)

### Para qué existe

Triage operativo en vivo dentro del **Dashboard**: responde "¿quién está en
riesgo ahora?" para atajar el problema antes del reclamo. No es análisis
histórico (eso es Métricas): es una lista accionable del día. Es el primer panel
de un Dashboard pensado para ser **modular por rol** — cada área verá el suyo.

### Cómo se usa

Aparece arriba de las tarjetas del Dashboard, solo para quien tiene
`OPERACIONES:VIEW`. Cuatro bloques:

- **En riesgo ahora**: cuántos proyectos activos están vencidos / por vencer / en
  plazo contra el SLA de su etapa actual.
- **Sin fecha de instalación**: vendidos sin agenda de obra, ordenados por días
  desde la venta (más demorado arriba). Cada fila linkea a la ficha.
- **Sin comunicación hace X días**: los clientes **fuera de cadencia**, los mismos
  que ve Experiencia Solar: la última interacción registrada superó la cadencia de
  su recorrido más un día hábil de tolerancia, contada en **días hábiles**. El día
  de tolerancia no aparece acá ("toca hoy" se ve en Experiencia Solar). "Sin
  contacto" si nunca se registró una. Sale de `clientesFueraDeCadencia()` en
  `services/clientes/index.ts` (ver capítulo 09), así que la cartera, la etapa de
  cada cliente y el criterio son los del listado de Experiencia Solar. Qué
  recorridos tienen cadencia depende de Administración (lo decidido es E1 y E2,
  E3 sin cadencia; verificar la configuración de producción).
- **¿Dónde se rompe el proceso?**: promedio real + % cumplimiento SLA por etapa, y
  el cliente más trabado en cada una.
- **Trámites UTE** (banda): sin habilitar por demora desde la venta, con quién lo
  tiene ahora (Voltia, UTE u obra) + cuántos esperan a cada uno y el tiempo
  acumulado promedio + promedio de cada tramo (4 de Voltia, 5 de UTE). Endpoint
  `GET /ops/ute-panel` → `panelUte()`, con `calcularTiemposUte()`: los tramos
  están en el capítulo 07 («Tiempos del trámite»). Los archivados no cuentan como
  trámites en curso, pero sus tramos cerrados sí entran en los promedios.

### Cómo funciona

- **Un solo motor**: reutiliza `stage-sla.service.ts` (`getSlaMap`,
  `currentStageStart`, `countdownForStage` → semáforo ok/warning/overdue en días
  hábiles). No recalcula nada por su cuenta.
- Endpoints backend `GET /ops/risk-summary`, `/ops/sin-fecha-instalacion`,
  `/ops/sin-comunicacion`, `/ops/proceso-por-etapa` y `/ops/ute-panel`
  (`api.routes.ts`). Cada uno es una línea que llama a su función en
  `server/src/services/ops-panel.service.ts` (`resumenRiesgo()`,
  `obrasSinFechaInstalacion()`, `clientesSinComunicacion()`, `procesoPorEtapa()`,
  `panelUte()`), las mismas que usa el conector MCP. Al moverlas se comparó la
  respuesta de los seis endpoints y del listado de proyectos antes y después:
  idéntica.
- La etapa actual y su vencimiento salen de `vencimientoEtapaActual()`: la
  cuenta arranca cuando la obra llegó a la etapa (cierre de la anterior); si no
  hay, la fecha de venta, de inicio o de alta. Es el mismo cálculo del listado de
  Proyectos. `controlEtapas()` devuelve todas las obras activas con ese dato y
  el responsable de la etapa; `resumenRiesgo()` cuenta sobre esa lista.
- Frontend: `client/src/components/dashboard/OperationsPanel.tsx`, montado en
  `Dashboard.tsx` con `usePermission("OPERACIONES","VIEW")`.
- **Unidades**: el SLA por etapa y "sin comunicación hace X días" van en días
  **hábiles**; "días desde la venta" va en días **calendario**. Los días hábiles
  descuentan los feriados no laborables de fecha fija, el Carnaval, la Semana de
  Turismo y los de `FERIADOS_EXTRA` (`utils/business-days.ts` → `esFeriado()`).
- **Las etapas de Experiencia Solar no tienen plazo.** Post-habilitación y los
  dos seguimientos paralelos (preobra y habilitación) no aparecen en
  Administración → Plazos por etapa (`STAGE_TYPES_CON_SLA` las excluye), así que
  nunca figuran como vencidas. El control de Experiencia Solar es la cadencia de
  contacto por recorrido: "Sin comunicación".
- **Universo distinto al listado de Proyectos.** "En riesgo ahora" y el chat
  cuentan solo obras **activas** (sin las cargadas por planilla ni las omitidas).
  El filtro "Solo vencidos" de Proyectos trabaja sobre los estados que estén
  tildados, que por defecto incluyen también pausados, prospectos y archivados.
- La última comunicación sale de `ClientInteraction` (las interacciones que se
  registran en Experiencia Solar), no de WhatsApp/mail reales: es "última
  interacción **registrada**".

### Permisos

- Los cuatro endpoints y el panel se gatean con `OPERACIONES:VIEW`. Lo tienen
  ADMIN, GERENTE_OPERACIONES y los roles operativos/comerciales; **no**
  EXPERIENCIA_SOLAR, FINANZAS ni CLIENT.
- La cadencia de contacto se edita en **Administración → Cadencia de contacto**
  (`CONFIGURACION:EDIT`), modelo `RecorridoCadencia` (una fila por E1/E2/E3, en
  días hábiles; el comentario del schema que dice "calendario" está mal), con seed
  `seed-recorrido-cadencias.ts` (defaults 3/5/10). La tolerancia de un día se
  cambia con la variable `CADENCIA_TOLERANCIA_DIAS`.

### Reglas y decisiones

- "En riesgo" = estado del countdown de la **etapa actual** (no un score
  compuesto). Proyectos en etapas sin SLA activo (POST_HABILITACION, paralelas)
  quedan fuera del semáforo.
- "¿Dónde se rompe?" ordena por el pipeline canónico (`PIPELINE_DEFINITIONS`) y
  solo muestra etapas con dato histórico o alguien trabado.
- Los generadores livianos (CSV / Experiencia Solar) quedan fuera del panel, salvo en "Sin comunicación", que muestra toda la cartera de Experiencia Solar.

### Casos borde

- Cliente nunca contactado → "Sin contacto" (siempre aparece, sin importar el
  objetivo).
- Cadencia inactiva para un recorrido → ese recorrido no dispara "Sin comunicación".
- Un día no laborable que no es feriado fijo, Carnaval ni Turismo (un puente) se
  descuenta solo si se carga en `FERIADOS_EXTRA`.

---

## Definiciones compartidas: qué cuenta como lead, venta y obra

### Para qué existe

El dashboard, el mail de los lunes y el conector MCP (cap. 13) muestran los
mismos indicadores. Para que no puedan dar números distintos, las definiciones
y las cuentas viven en un solo lugar: `services/metricas/indicadores.service.ts`
(y `services/metricas/tiempos-etapa.service.ts` para los tiempos por etapa).

### Cómo funciona

| Indicador | Qué cuenta | Función |
|---|---|---|
| Lead nuevo | `createdAt` en el período (no `leadCreatedAt`, la fecha editable) | `contarPeriodo()`, `indicadoresDelPeriodo()` |
| Propuesta enviada | `proposalSentAt` en el período | ídem |
| Visita realizada | `visitCompletedAt` en el período | `visitasRealizadas()` |
| Venta | etapa CERRADO_GANADO y `closedAt` en el período; monto según `montoDeVenta()` | `ventasGanadas()` |
| Venta perdida | etapa CERRADO_PERDIDO y `closedAt` en el período | `indicadoresDelPeriodo()` |
| Obra realizada | ver abajo | `obrasRealizadasDe()`, `listarObrasRealizadas()` |
| Tiempos del embudo | días promedio entre dos hitos, sobre los leads cuyo hito final cae en el período | `promedioDias()` |
| Tiempos por etapa | duración real de cada etapa COMPLETED, filtrada por su fecha de fin; cumplimiento contra el plazo en días hábiles | `tiemposPorEtapa()` |

**Solo lo fotovoltaico**: todas las cuentas de leads (leads, propuestas,
visitas, ventas, perdidos, tiempos del embudo y metas) filtran con `LEAD_FV`, que
deja afuera los leads de movilidad eléctrica (cargadores de autos). Ver cap. 02,
"Línea de negocio". Un lead de cargador convertido en proyecto nace "fuera de
métricas", así que tampoco cuenta como obra.

**Obra realizada**: el proyecto tiene la etapa "Ejecución de obra" finalizada
con fecha de fin, o está finalizado aunque esa etapa no figure cerrada. La fecha
es la del fin de la obra, o si no hay, la de finalización del proyecto. Los
generadores cargados por planilla cuentan en su fecha de entrega. Quedan fuera
los proyectos borrados y los marcados "fuera de métricas".

Quién usa qué:

- `GET /metrics/overview` → `obrasRealizadasDe()` sobre los proyectos que ya
  carga para el resto de las tarjetas.
- `GET /metrics/sales` → `promedioDias()`; los conteos los sigue haciendo en la
  ruta, con la misma definición.
- `GET /metrics/stages` → `tiemposPorEtapa()`.
- El mail semanal → `ventasGanadas()`, `visitasRealizadas()`,
  `listarObrasRealizadas()`, `contarPeriodo()` y los helpers de metas.
- El conector → `indicadoresDelPeriodo()`, `avanceMetas()`, `tiemposPorEtapa()`.

Al extraer todo esto se comparó la salida antes y después: 16 respuestas del
dashboard (overview, sales y stages en 5 períodos, más el histórico de etapas)
y el mail de 13 semanas distintas, 8 de ellas con ventas o visitas. Todas
idénticas. (Después se corrigió la hora de corte, que sí cambia algunas semanas del
mail: ver Casos borde.)

### Reglas y decisiones

- **Avance de metas**: una meta va "en ritmo" si la fracción lograda es al menos
  la fracción de tiempo transcurrida del período (`fraccionTranscurrida()`).
  Cada meta se mide sobre su propio período: la trimestral sobre el trimestre,
  la anual sobre el año.

### Casos borde

- **Hora de corte: siempre Uruguay, según el tipo de fecha** (`utils/uruguay.ts`).
  Los períodos se arman en días calendario (`RangoDias`, medianoche UTC). Las
  columnas con hora (alta del lead, propuesta, visita, cierre, alta del
  proyecto) se cortan a medianoche de Uruguay con `instantesUruguay()`; las de
  solo día (fin de obra, fin de etapa, trámite UTE) y los movimientos
  financieros, que se guardan a medianoche, se comparan por día. Correr una
  fecha de solo día 3 horas la pasaría al día anterior: el mail semanal lo hacía
  y anotaba en la semana previa las obras terminadas un lunes. El dashboard
  cortaba las fechas con hora a medianoche UTC (el servidor corre en UTC), o
  sea a las 21:00 de Uruguay; se corrigió el 19/9/2026 (en producción no cambió
  ningún número de ese momento).
- **La semana del dashboard empieza el domingo** ("esta semana" en
  `/metrics/sales`); la del mail y el chat, el lunes.
- Hasta esta extracción, el mail semanal **no** excluía los proyectos marcados
  "fuera de métricas" y el dashboard sí. Ahora los dos los excluyen. En
  producción no había ninguno marcado, así que ningún número cambió.
- `tiemposPorEtapa()` corta a medianoche UTC, igual que la pantalla: las etapas
  guardan su fecha de fin como día.

---

## Reporte semanal y mensual de indicadores por correo

### Para qué existe

Replica por mail el tablero de indicadores con los datos que la app ya
calcula, para tenerlo el lunes (la semana) y el día 1 (el mes) sin entrar a la
app. Las definiciones son las
compartidas (ver la sección anterior); lo mismo, para cualquier período, se
puede pedir en el chat con la herramienta `indicadores` del conector.

### Cómo se usa

- Sale solo los **lunes 00:01 hora de Uruguay** y reporta la semana que acaba de
  cerrar (lunes 00:00 a domingo 23:59). Asunto: `Indicadores · Semana N (…)`.
- En **Métricas → pestaña "Reporte semanal"** se ve el mismo informe en pantalla
  (`WeeklyReportTab`), con el destinatario a la vista.
- El botón **"Enviar el mail ahora"** lo dispara a mano, siempre a la casilla
  configurada (no al usuario que aprieta el botón).
- **Mensual** (desde v11.6): sale solo el **día 1 de cada mes a las 00:01 hora de
  Uruguay** con el mes que acaba de cerrar. Asunto: `Indicadores · Septiembre de
  2026`. Trae los mismos números y listados que el semanal y, debajo de cada
  número, el del **mes anterior** para comparar. No tiene pantalla propia: se
  reenvía a mano con `POST /metrics/monthly-report/send`, que manda el último mes
  cerrado.

### Cómo funciona

- Job `server/src/services/reporteSemanal/reporte-semanal.job.ts`, registrado en
  `index.ts` con `startReporteSemanalJob()`.
- Destinatario: `destinatario()`, que lee `REPORTE_SEMANAL_EMAIL` y, si no está
  seteada, usa `nicolas@voltia.com.uy`. **Es el único lugar con ese default**: las
  rutas lo importan de ahí. En producción la variable no está seteada, así que
  rige el default.
- El mail se manda con `type: "client_facing"` para que el guardrail de
  "solo usuarios internos" de `sendEmail` no lo frene si algún día el
  destinatario es una casilla externa.
- Funciones puras testeables: `calcularSemana`, `calcularTrimestre`,
  `numeroSemanaIso`; después `recolectarDatos` (DB) y `renderHtml` / `renderTexto`.
  `recolectarDatos` solo arma la semana y el trimestre: las cuentas las hace
  `services/metricas/indicadores.service.ts`. `montoDeVenta` vive ahí y el job
  lo reexporta.
- Endpoints en `api.routes.ts`: `GET /metrics/weekly-report` y
  `POST /metrics/weekly-report/send`.
- **El mensual** vive en `reporteSemanal/reporte-mensual.job.ts`
  (`startReporteMensualJob()`, `ejecutarReporteMensual()`). No repite cuentas:
  el semanal expone `recolectarIndicadores(periodo, ref)` (los indicadores de
  cualquier rango) y `renderIndicadoresHtml` / `renderIndicadoresTexto`, que
  reciben el encabezado y, opcional, el período anterior para comparar. El
  semanal es ese mismo núcleo con la semana; el mensual, con el mes cerrado y el
  previo. Fechas puras testeables: `calcularMesCerrado`, `mesAnterior`. Mismo
  destinatario que el semanal (`destinatario()`).

### Permisos

- Ver la pestaña y el endpoint `GET`: `METRICAS:VIEW`.
- Disparar el envío (`POST` del semanal y del mensual): `METRICAS:VIEW` **más**
  un guard hardcodeado `role === "ADMIN"` que devuelve 403 al resto. Es un guard
  por rol, no matriz.

### Reglas y decisiones

- Se **listan** solo las ventas ganadas (cliente, asesor, monto c/IVA) y las
  visitas comerciales (cliente, asesor). El resto va como número.
- El monto de cada venta sale de la **propuesta**, en este orden: la propuesta
  congelada en la comisión → la última propuesta publicada del lead →
  `estimatedBudgetUsd`. Si no hay ninguna, muestra "s/dato" y no suma a la
  facturación (`montoDeVenta`).
- El avance de metas usa solo las metas **trimestrales**. En el semanal, las del
  trimestre en curso; en el mensual, las del trimestre **al que pertenece el mes
  cerrado, medidas al cierre del mes**: el mail del 1 de octubre muestra cómo
  terminó el tercer trimestre, no el arranque del cuarto. Verde = en ritmo
  (fracción lograda ≥ fracción de tiempo transcurrido).
- Flags: `REPORTE_SEMANAL_ENABLED=false` / `REPORTE_MENSUAL_ENABLED=false` los
  apagan; `CRON_REPORTE_SEMANAL` / `CRON_REPORTE_MENSUAL` cambian la expresión
  cron (default mensual: `1 0 1 * *`).

### Casos borde

- **Venta sin ninguna propuesta y sin presupuesto en el lead → "s/dato"**. Desde
  v10.7 la comisión se congela sola al ganar y el monto se lee de la propuesta,
  así que solo quedan sin monto las ventas cerradas sin propuesta en el sistema.
  El mail no avisa de la diferencia: la venta se cuenta pero la facturación queda
  corta. Ver el capítulo de [Ventas](02-ventas.md).
- `CRON_REPORTE_SEMANAL` la lee **también** el reporte semanal de traspasos
  (`services/traspasos/reportes.service.ts`): cambiar el horario de uno cambia el
  del otro.
- Todo el bloque de marketing social (seguidores, pauta, consultas de Meta y
  TikTok) queda fuera: necesita integrar esas APIs.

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
