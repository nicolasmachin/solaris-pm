# 09 · Experiencia del cliente

Post-habilitación y acompañamiento: el procedimiento de posventa, interacciones,
encuestas, mantenimientos, reportes fotovoltaicos y monitoreo diario.

> **Estado del capítulo.** El procedimiento de posventa, el monitoreo diario de
> plantas y la ingesta Huawei están escritos y al día. De los reportes
> fotovoltaicos mensuales está escrito el período, el día de corte y el envío;
> falta el resto del circuito (motor de cálculo, tarifas, panel). Tampoco está el
> detalle fino de encuestas. El manual de uso de Reportes FV para el equipo vive
> dentro de la app (`reportesFv/manual/manual.content.ts`).

---

# El proceso de posventa

> **El procedimiento para el equipo vive en
> [`docs/Manual-Posventa-Experiencia-Solar.md`](../Manual-Posventa-Experiencia-Solar.md)**,
> escrito para Alejandra, los capataces y el resto de las áreas: qué hacer, quién,
> en qué plazo y en qué pantalla. Este capítulo es el de desarrollo — qué sostiene
> ese procedimiento en el código y por qué está resuelto así. Lo que sigue resume
> el procedimiento sólo lo necesario para poder leer el resto.

## Para qué existe

Voltia le vende a una persona una instalación que tarda meses entre la firma y el
día en que puede encenderla. En ese tiempo el cliente no ve casi nada: la obra
depende del clima, el trámite de UTE depende de un tercero, y adentro de Voltia
el proyecto pasa por comercial, ingeniería, operaciones y tramitación.

Sin un procedimiento, el resultado es predecible y ya pasó: el cliente se entera
de las cosas cuando pregunta, lo derivan de un área a otra, y termina diciendo
—textual— *"nunca me queda claro con quién hablar"* y *"están muy mal
comunicados"*. En un caso real, un equipo fue a dejar materiales a la casa de un
cliente sin avisarle, y la visita **ni siquiera estaba registrada en el
calendario**.

Este proceso existe para que el cliente **nunca dependa de preguntar** y para que
**siempre sepa a quién recurrir**. Es antes que nada un acuerdo de trabajo entre
personas; el sistema sólo lo hace posible y visible.

## Cómo se usa

### El principio rector

> **Experiencia Solar es la dueña del caso, no el canal por donde pasa todo.**

Son cosas distintas y confundirlas rompe el modelo. Si se la convierte en
intermediaria obligatoria —todos le cuentan a ella para que ella le cuente al
cliente— se arma un teléfono descompuesto que agrega fricción a cada mensaje y no
escala. Lo que sí es: **la responsable de que el cliente esté bien informado**,
aunque otros hablen con él.

La analogía es el **médico de cabecera**: el especialista te atiende directo, pero
él es tu referente y tiene tu historia clínica completa.

De ahí salen las dos reglas que sostienen todo:

1. **Nunca se le devuelve el organigrama al cliente.** Decirle *"mi función es
   coordinar la primera fecha de arranque"* o *"eso lo tenés que hablar con el
   capataz"* es explicarle cómo está organizada Voltia por dentro. Al cliente no
   le sirve: él contrató a Voltia, no a un área. Las dos frases del ejemplo son
   ciertas, y las dos generaron la queja.
2. **La pelota circula internamente, nunca a través del cliente.** Si a alguien le
   preguntan algo que no es suyo, la respuesta no es derivar al cliente: es
   *"te averiguo y te confirmo"*, y se resuelve puertas adentro. **El cliente no
   es el mensajero de Voltia.**

### Quién habla con el cliente

| Tipo de mensaje | Quién |
|---|---|
| Operativo del día en obra (horario, acceso, "llegamos 8:30") | **El capataz, directo** — sin pasar por Experiencia Solar |
| Compromisos y fechas (arranque, reprogramación, fin de obra) | **Experiencia Solar** |
| Estado general ("¿en qué anda lo mío?") | **Experiencia Solar** |
| Malas noticias y reclamos | **Experiencia Solar** |

Al arrancar la obra el capataz **se presenta, no se deriva**:

> *"Durante la obra te va a coordinar Fernando, el capataz, para horarios y
> accesos — te paso su contacto. Cualquier otra cosa seguí conmigo, que te sigo
> acompañando."*

Es la misma información que "hablá con el capataz", y cambia por completo la
experiencia.

### La tabla de referentes que se le entrega al cliente

En la bienvenida se le da al cliente una tabla simple de a quién preguntarle qué:

| Si querés saber… | Escribile a |
|---|---|
| Horarios, accesos, el día a día de la obra | El capataz asignado |
| Cuándo arranca / cuándo termina / si se reprogramó | Experiencia Solar |
| Cómo viene el trámite de UTE | Experiencia Solar |
| Facturación y pagos | Experiencia Solar (lo deriva internamente) |
| **Cualquier otra cosa, o no sabés a quién** | **Experiencia Solar** |

**Salvaguarda obligatoria:** la tabla se presenta como *"este es tu equipo"*,
nunca como *"estas son nuestras áreas"*, y siempre cierra con la última fila. **No
puede usarse jamás para rebotar a un cliente que preguntó en el lugar
equivocado**: eso sería devolverle el organigrama otra vez, que es exactamente el
problema que la tabla viene a resolver.

### Cadencia: por eventos, no por calendario

**No se le promete al cliente ninguna frecuencia de contacto.** Prometer "te
escribo todas las semanas" y no cumplirlo es peor que no prometer nada. Lo que se
le garantiza es que **en cada hito se entera**.

Como no hay contacto de rutina, **la conversación de expectativa inicial es
obligatoria, no opcional**: si al principio no se le explica cuánto demora cada
etapa, el silencio se lee como abandono. Con esa conversación hecha, el mismo
silencio se lee como "seguimos esperando a UTE, como me avisaron".

**Vigilancia interna** (esto no es una promesa al cliente, es gestión): el sistema
mantiene un semáforo de días **hábiles** sin contacto por etapa del recorrido —
**E1: 5 · E2: 5 · E3: sin cadencia** — para que ningún cliente quede olvidado.
Ver "Semáforo de días sin contacto" más abajo.

### Los 6 hitos que se avisan sí o sí

| # | Hito | Qué se le dice |
|---|---|---|
| 1 | **Bienvenida** | Quién es su referente, el recorrido completo y cuánto demora cada etapa — **incluido el trámite de UTE y su plazo**. Es la que sostiene todo el modelo por eventos. |
| 2 | **Fecha de obra** | Primero la tentativa, después la **confirmada**. Toda reprogramación se comunica **el mismo día**. |
| 3 | **Visita a su propiedad** | Materiales, relevamiento o cuadrilla. **Regla dura: si no está agendado, no vamos.** |
| 4 | **Obra terminada** | Que terminó y **qué sigue ahora**: arranca el trámite, con su plazo. |
| 5 | **Ya podés encender** | Dentro de **24-48 h** de la habilitación. Cada día que pasa el cliente deja de ahorrar. |
| 6 | **Capacitación** | **En el mismo contacto que el hito 5**: cómo usar la app, qué generación esperar, accesos. |

El trámite de UTE **no tiene aviso propio de inicio**: se explica en la bienvenida
(hito 1) junto con su plazo esperable.

### Reclamos

**Se responde el mismo día hábil, siempre**, aunque la respuesta sea *"lo estoy
viendo, mañana te confirmo"*. La solución puede demorar; **el cliente nunca queda
sin respuesta**.

### Tono

Los mensajes modelo de más abajo son para **usar y adaptar**, no textos fijos. Lo
que no se negocia son los principios:

- **No explicar el organigrama.** Nunca "mi función es…", "eso es de otra área".
- **No dejar sin respuesta.** Un acuse cuenta como respuesta; el silencio no.
- **Cerrar siempre con el próximo paso.** Qué pasa ahora y cuándo.
- **Las malas noticias se dan antes de que el cliente pregunte.** Una obra que se
  atrasa por lluvia se avisa; no se espera a que él escriba.

## Mensajes modelo

Adaptar el nombre, las fechas y el detalle. El objetivo es el tono y que no falte
información, no copiarlos literal.

**Están en la app, no sólo acá.** Ficha del cliente: se clickea una etapa del
recorrido y su lista de pasos trae el botón **"Plantillas"** con los mensajes de
esa etapa; cada paso que tiene mensaje propio abre el suyo directo con el ícono
(`plantillas.ts` + `PlantillasModal.tsx`). Que estén en el documento y no en la
mano de quien escribe es lo mismo que no tenerlos: si copiar cuesta, el aviso sale
improvisado o no sale.

Tres decisiones del catálogo de la app:

- **Se rellenan solo los marcadores que el sistema sabe de verdad** (el nombre del
  cliente y el de quien manda). La fecha, el motivo o el plazo quedan como
  `{marcador}` a la vista, y el modal lista abajo los que falten completar. Un
  hueco sin llenar se nota al leer; uno inventado por el sistema se manda mal.
- **El texto es editable antes de copiar.** Son un piso de tono, no un molde.
- **Al mandar el mensaje se registra el contacto en la bitácora y se cierran los
  pasos que resuelve**, tildado por defecto (se puede destildar). Hay dos formas
  de mandarlo: **Copiar mensaje** y **Abrir en WhatsApp**, que abre
  `https://wa.me/<teléfono>?text=…` con el teléfono del cliente normalizado a
  598 (`whatsapp.ts` → `telefonoWhatsApp()`; sin un teléfono válido el botón no
  aparece). Las dos registran un WhatsApp saliente con el motivo de la plantilla y
  mandan en `checks` los pasos de `plantilla.checks`, que el backend cierra con
  `cerrarChecks()` (fuente `contacto`). No es una comodidad: hasta el 17-oct-2026
  copiar la plantilla registraba el contacto pero dejaba el paso abierto, y la
  lista de vencidos se llenaba de cosas ya hechas. La bienvenida ya no cierra la
  conversación de expectativa: son pasos distintos.
- **La plantilla de acceso al portal sale con las credenciales reales.** El paso
  `e1_portal` lleva el botón de crear (o reenviar) el acceso, y al terminar abre
  esa plantilla ya completa. La contraseña se pasa por callback y no por la ficha
  porque **sólo existe en ese instante**: después queda hasheada. El
  identificador sí queda en la ficha (`portalIdentificador`), así que una
  plantilla abierta más tarde trae el usuario y deja el hueco de la contraseña a
  la vista — inventarla sería peor que dejarla en blanco.

El catálogo de la app cubre además de los 6 hitos: acceso al portal, fecha
tentativa, reprogramación, visita a la propiedad, los avisos de encuesta, y los
cuatro del cierre de puesta en marcha.

**1 · Bienvenida**

> Hola {nombre}, soy {referente} de Voltia. Voy a ser tu contacto durante todo el
> proceso, así que cualquier cosa escribime directo a mí.
> Te cuento cómo sigue: primero preparamos la ingeniería y los materiales, después
> hacemos la instalación (te aviso la fecha apenas la tengamos), y cuando la obra
> está pronta arranca el trámite con UTE, que es el paso más largo y depende de
> ellos — suele llevar {plazo}. Cuando UTE habilita, te aviso enseguida para que
> puedas encender.
> No te voy a escribir todas las semanas porque muchas veces no hay novedades,
> pero **cada vez que pase algo te aviso**. Y si querés saber cómo viene, me
> preguntás cuando quieras.

**2 · Fecha de obra (tentativa → confirmada)**

> Hola {nombre}, ya tenemos fecha tentativa para tu instalación: **{fecha}**.
> Todavía depende del clima y de la logística, así que te la confirmo en cuanto
> esté cerrada.

> Hola {nombre}, te confirmo la instalación para el **{fecha}**. El equipo llega
> cerca de las {hora}. Durante la obra te va a coordinar {capataz} para horarios y
> accesos, te paso su contacto: {teléfono}. Cualquier otra cosa seguí conmigo.

**Si se reprograma (el mismo día):**

> Hola {nombre}, te aviso que tenemos que mover la fecha de {fecha} por
> {motivo}. Apenas tengamos la nueva te la confirmo — calculamos {estimación}.
> Perdón por el cambio.

**3 · Visita a la propiedad**

> Hola {nombre}, te aviso que **{día} entre {franja horaria}** pasa el equipo por
> tu casa a {motivo: dejar los materiales / hacer un relevamiento}. No hace falta
> que estés, pero necesitamos {acceso requerido}. ¿Te queda bien ese día?

**4 · Obra terminada**

> Hola {nombre}, terminamos la instalación. Ahora arranca el trámite con UTE para
> que te habiliten la conexión: es el paso más largo y depende de ellos, suele
> llevar {plazo}. **Todavía no podés encender el sistema** hasta que UTE habilite
> — apenas lo hagan te aviso el mismo día.

**5 + 6 · Ya podés encender + capacitación** (van juntos)

> Hola {nombre}, **UTE ya habilitó tu instalación: ya podés encenderla**. Te
> explico cómo:
> {pasos para encender}
> Te dejo también el acceso a la app para que veas cuánto estás generando:
> {accesos e instrucciones}. En un día soleado como hoy deberías ver unos
> {generación esperable}. Los primeros días conviene mirarla seguido para
> acostumbrarte.
> Cualquier duda con la app o con lo que ves, escribime.


## La ficha del cliente como historia clínica

Para que Experiencia Solar sea dueña del caso sin ser cuello de botella,
**necesita ver lo que pasó sin tener que preguntarlo**. Si tiene que ir a
preguntarle al capataz qué le dijo al cliente, el modelo no escala.

Por eso: **todas las áreas registran sus intercambios e incidentes con el
cliente** en la ficha. Es la historia clínica del paciente — el médico de cabecera
tiene que poder leer lo que hizo el especialista.

La regla de diseño que lo hace viable:

> **El registro se hace donde cada uno ya está trabajando; la lectura se
> consolida en la ficha del cliente.**

Si al capataz se lo obliga a entrar al módulo de Experiencia Solar para registrar,
no lo va a hacer nunca. Tiene que poder dejar la nota desde donde ya está, desde
el celular, en segundos. **Si registrar cuesta, no se registra.**

**Cómo se registra hoy, por área:**

- **Experiencia Solar y Comercial** cargan en la **bitácora del cliente**
  (`ClientInteraction`), desde la ficha. Es lo que mueve "Último contacto".
- **WhatsApp por el número general** (Experiencia Solar → WhatsApp): el primer
  mensaje del día que se le manda al cliente desde Voltia PM queda solo en la
  bitácora como contacto. Lo que el cliente escribe no va a la bitácora: se ve en
  la tarjeta **WhatsApp** de la ficha, que además avisa en rojo si escribió y
  nadie le contestó (detalle en `15-whatsapp.md`).
- **Operaciones e Ingeniería** registran **comentando el proyecto**. El endpoint de
  comentarios no exige un permiso de módulo, así que cualquier usuario interno
  puede hacerlo desde donde ya trabaja, y esos comentarios **aparecen en el
  historial de la ficha del cliente**. No hace falta que entren al módulo de
  Experiencia Solar.
- Los **informes de visita técnica** admiten audio con transcripción automática,
  que es la vía más rápida para dejar registro desde la obra.

**Todo comentario del proyecto llega a la ficha.** No importa dónde se haya
dejado — sobre el proyecto, dentro de una etapa, de una subetapa, de un ítem de
checklist o de una tarea: aparece en el historial del cliente, y con una etiqueta
que dice de dónde salió (por ejemplo *"en Ejecución de obra"*), para que no llegue
suelto y se entienda el contexto.

**Límite conocido:** **no se distingue un intercambio con el cliente de una nota
interna.** "Revisar el cableado" y "le avisé al cliente que vamos el martes" se ven
igual en el historial, y el segundo debería además contar como contacto (mover
"Último contacto").

**Estado medido (producción, agosto 2026):** de 67 interacciones de bitácora en
180 días, **65 las cargó la responsable de Experiencia Solar**. El registro
compartido todavía es más aspiración que práctica.

## Las tres vistas del mismo cliente

Un mismo cliente aparece en tres lugares y **eso es correcto, no una duplicación a
corregir**:

| Vista | Pregunta que responde | Quién la usa |
|---|---|---|
| **Lead** (Ventas) | *¿Vamos a vender esto?* | Comercial |
| **Proyecto** | *¿Cómo ejecuto esto?* | Ingeniería, Operaciones |
| **Ficha del cliente** (Experiencia Solar) | *¿Cómo está la relación?* | Experiencia Solar |

Lo que se unifica son **los datos y el hilo de historial**, no las pantallas. El
error a evitar no es tener tres vistas: es que cada una tenga **su propia versión
de la verdad**.

Regla de presentación: **cada vista muestra en primer plano lo suyo y en segundo
plano un resumen de lo demás**, con acceso al detalle. En la ficha del cliente, el
estado del proyecto; en la vista de proyecto, los últimos intercambios y si el
cliente está esperando una respuesta. Ese segundo plano es lo que evita que un
área avance sin saber que el cliente está caliente.

## Cómo funciona

Qué del procedimiento está soportado hoy por el sistema, y con qué.

**El proceso está declarado fuera del pipeline.** El acompañamiento vive en los
**checks del recorrido** (`RecorridoCheck` + el catálogo de
`services/clientes/recorrido-checks.ts`), no en etapas del proyecto — ver "Los
checks del recorrido" más abajo, incluido por qué se sacaron del pipeline en
septiembre de 2026. Del pipeline técnico solo queda la etapa `POST_HABILITACION`
(capacitación, alta en monitoreo, garantías y documentación final), que sí marca
el cierre del proyecto.

**Bitácora de interacciones.** Modelo `ClientInteraction`, con canal
(`WHATSAPP`, `EMAIL`, `LLAMADA`, `VISITA`, `OTRO`), dirección (`ENTRANTE` /
`SALIENTE`) y motivo (`BIENVENIDA`, `SEGUIMIENTO`, `AVISO_HABILITACION`,
`CONSULTA`, `OTRO`). **El formulario sólo pide el canal**: dirección y motivo
salieron de la pantalla en septiembre de 2026 porque eran dos selects que había
que tocar en cada registro y con los que no se filtraba ni se decidía nada. Los
campos siguen en el modelo y el motivo lo pone el sistema donde significa algo —
`AVISO_HABILITACION` desde el botón de la Regla de Oro, y el motivo de la
plantilla al copiar un mensaje. **Un contacto saliente cierra pasos**: los que
manda en `checks` y el que corresponde a su motivo (`CHECK_POR_MOTIVO` en
`recorrido-checks.ts`: `BIENVENIDA` → bienvenida, `AVISO_HABILITACION` → aviso de
habilitación). Antes el aviso de habilitación registrado por la bitácora apagaba
la alerta del cron pero dejaba el paso abierto: dos fuentes que no se hablaban. Se carga desde la ficha del cliente
(`ClienteInteractionForm`) o por el conector MCP. Es **100 % manual**: lo que no
se transcribe no existe para el sistema. Alimenta la columna "Último contacto".

**Semáforo de días sin contacto.** `RecorridoCadencia` guarda el objetivo por
etapa del recorrido (hoy **E1: 5 · E2: 5 días hábiles · E3: desactivada**,
configurable en **Administración → Cadencia de contacto**). Es la **única** fuente
del criterio: el backend calcula `diasSinContacto` y `fueraDeCadencia` por cliente
y la pantalla usa ese veredicto, en vez del umbral fijo de 7 días que tenía antes.

**Se cuenta en días hábiles**, con `businessDaysBetween()` de
`utils/business-days.ts`: excluye sábados, domingos y los feriados no laborables
de fecha fija (1-ene, 1-may, 18-jul, 25-ago y 25-dic), el Carnaval (lunes y
martes) y la Semana de Turismo (lunes a viernes), que Voltia no trabaja. Los dos
últimos se calculan cada año desde la Pascua (`domingoDePascua()`); todo en
`esFeriado()`. Un puente u otro día suelto se agrega con la variable
`FERIADOS_EXTRA`.

**Un día de tolerancia.** El criterio vive en un solo lugar,
`clientes/cadencia.ts` → `estadoCadencia()`: hasta el objetivo el cliente está al
día; el día siguiente (`TOLERANCIA_CADENCIA_DIAS`, 1 por defecto, variable
`CADENCIA_TOLERANCIA_DIAS`) **toca contactarlo hoy** (`tocaContactoHoy`, amarillo
y "toca hoy" en el Recorrido, el listado y la ficha); recién después cuenta como
`fueraDeCadencia`. Se decidió el 17-oct-2026: el aviso de que le toca contacto
llega el día en que se cumple el plazo, y que figurara en rojo mientras se lo
estaba contactando era injusto y llenaba el número de falsos atrasos. Los
proyectos omitidos de métricas (`excludedFromMetrics`) no se marcan.
`diasSinContacto` **es** ese número hábil, no el corrido: se decidió así para que
el número que se muestra sea el mismo que decide el color, y no se vea un 7 sin
marcar al lado de un 6 marcado. La UI lo rotula "d háb.".

**E3 no tiene cadencia**, y es a propósito. `getCadenciaMap()` solo devuelve las
filas con `activo: true` y `diasObjetivo > 0`, así que una etapa desactivada deja
`umbral == null` y `marcarCadencia()` nunca la marca. El motivo: E3 va desde la
habilitación **para siempre**, así que un plazo que se repite marcaba en rojo a
todo cliente habilitado sin que hubiera nada que decirle — al cambiarlo, 17 de los
22 habilitados en producción figuraban fuera de cadencia con sus cuatro pasos de
E3 ya completos, y 17 de esos 22 venían recibiendo el reporte mensual por mail.
En E3 el contacto recurrente lo dan el reporte mensual, la encuesta de aniversario
y el mantenimiento; el extraordinario, los hechos (nota baja, reclamo, caída de
generación).

Se usa en tres lugares:

- La columna **Último contacto** del listado, que muestra los días y se pinta
  cuando el cliente está fuera de umbral.
- El filtro **"Fuera de cadencia"** del listado.
- El endpoint `/ops/sin-comunicacion` del panel de Operaciones del Dashboard y la
  herramienta `sin_comunicacion` del conector. Desde el 17-oct-2026 salen de
  `clientesFueraDeCadencia()`, sobre el mismo listado: antes Operaciones calculaba
  por su cuenta, con otro universo (sin PAUSED) y otra etapa para los importados
  (E1 por defecto), y el mismo cliente daba distinto en cada lado.

Las tres son **vistas de consulta**: mirarlas no dispara nada por sí mismo. Lo que
empuja es el **resumen diario del recorrido** por correo (ver más abajo), que sale
de estos mismos datos.

**Los checks del recorrido** (`RecorridoCheck`) viven **fuera del pipeline del
proyecto**. Hasta septiembre de 2026 el acompañamiento eran dos carriles paralelos
(`SEGUIMIENTO_PREOBRA` y `SEGUIMIENTO_HABILITACION`) dentro del pipeline; se
retiraron con `prisma/scripts/retirar-carriles-cx.ts` (soft-delete, reversible).
Medido antes de hacerlo: **71 proyectos los tenían y solo 1 estaba completado** —
no se usaban, porque eran casillas que se tildan una vez y quedan tildadas para
siempre. El enum `StageType` los conserva por los datos históricos.

Que vivan afuera es una decisión, no una casualidad: al equipo de obra no le
aportan y le ensucian su vista, y acá sí pueden tener plazo y vencer **sin frenar
la obra**. El avance de etapa lo sigue determinando el proyecto.

**Sacar un check del catálogo no lo saca de la base.** El listado se arma con las
filas de `recorrido_checks`, no con el catálogo: `serializar()` sólo va al catálogo
a buscar el detalle y el `clave`. Una definición retirada deja las filas viejas
visibles y sin detalle, así que retirar un paso son dos cosas — sacar la definición
y borrar las filas con un script. Precedente:
`prisma/scripts/retirar-check-garantias.ts` (borrado duro; `RecorridoCheck` no
tiene `deletedAt`).

**Se retiró `e3_garantias` ("Repaso de garantías") el 24-09-2026.** No se hacía: la
garantía ya está en el contrato firmado y el paso no producía ningún documento
nuevo. Medido antes de sacarlo: 72 filas en producción, 28 tildadas, y las 28
marcadas el mismo día y dentro del mismo minuto que otros checks de E3 del mismo
proyecto — limpieza en masa, no 28 repasos. Con él se retiró la plantilla de
mensaje "Garantías y cierre", que se ofrecía desde ese paso. **La subetapa
`POST_HABILITACION` del pipeline del proyecto sigue teniendo su "Garantías y
documentación final"**: es otra cosa (el cierre del proyecto, no el recorrido del
cliente) y no se tocó.

**Se retiró `e3_acceso_inversor` ("Entrega del acceso a la plataforma del
inversor") el 28-10-2026.** Decisión de Nicolás: el portal ya muestra la
generación, el consumo y el flujo de energía en vivo, y mandar al cliente a la
aplicación de otra marca para ver lo mismo no suma. Medido antes: 93 filas en
producción, 41 tildadas, ninguna con nota. Se borran con
`prisma/scripts/retirar-check-acceso-inversor.ts`, que además corre un lugar el
orden de `e3_alta_reportes` (3 → 2) y `e3_portal_recorrido` (4 → 3). Con él se
retiró la plantilla "Acceso a la plataforma del inversor", y el mensaje "Ya podés
encender + capacitación" manda a mirar la generación en el portal. El alta del
visitante de Growatt desde Voltia PM (link de un solo uso), hecha el mismo día,
se sacó entera antes de llegar a producción: queda en el historial de git.

- Se crean **por demanda** (`ensureChecks`, idempotente): la primera vez que se
  piden para un proyecto. Así los ~95 clientes que ya existen entran sin backfill,
  y un cambio del catálogo alcanza a todos.
- **Nacen sin plazo.** El reloj lo arranca el **hecho** que los dispara
  (`activarPorHecho()` con `HECHO_ACTIVA_CHECKS`). Si el plazo corriera desde la
  creación, todo nacería vencido. Desde el 17-oct-2026 todos tienen plazo:

  | Hecho | Dónde se dispara | Pasos (días hábiles) |
  |---|---|---|
  | Cierre del onboarding | `project.service` al completarse ONBOARDING | bienvenida (1), expectativa (3), acceso al portal (2), contrato firmado (5) |
  | Fecha de obra confirmada | `PATCH /calendar/:id/confirm` | aviso de fecha (2), capataz (2) |
  | Fin de obra | `project.service` al completarse EJECUCION_OBRA | obra terminada (1) |
  | Encuesta generada | `crearEncuestaSiNoExiste()` | aviso de encuesta de obra o de habilitación (2) |
  | UTE finalizó | `ute-sync.service` | aviso de habilitación (**48 horas reales**, `plazoHoras`), los cuatro de E3 (15) |

  El aviso de habilitación es el único en horas: corre desde `finalizedAt`, con
  fines de semana, porque cada día que pasa el cliente deja de ahorrar. Los pasos
  que ya estaban abiertos sin plazo antes del cambio siguen sin plazo hasta que
  ocurra su hecho: no hay backfill.
- **Se cierran solos cuando Voltia PM ve el hecho** (`cerrarChecks()`, fuente
  `hecho`): acceso al portal al crear o vincular el usuario
  (`createPortalUserForProject`; no cuando lo crea Voltia PM solo con
  `asegurarUsuarioPortal()`, que pasa `cerrarPasoPortal: false`: el usuario
  existe pero nadie le mandó el acceso), contrato firmado al subirlo
  (`contrato-firmado.routes`), alta en reportes cuando la config queda habilitada
  y con al menos un destinatario (`upsertConfig`). Cada cierre automático queda en
  auditoría ("Se completó solo el paso…") y en `RecorridoCheck.cierreFuente`
  (`manual` / `contacto` / `hecho`; null en los cerrados antes del 17-oct-2026),
  que es la base para medir cuánto se cierra solo y cuánto a mano.
- **La IA sugiere, no cierra**: si la conversación de WhatsApp del día parece
  cumplir un paso pendiente, el paso muestra "Parece hecho por WhatsApp" con
  Confirmar / No es, y el bloque de la etapa en el pipeline muestra cuántos hay
  para confirmar. Confirmar lo cierra con fuente `contacto`. Detalle en el
  capítulo 15 (WhatsApp), "Sugerencia de pasos del recorrido".
- **Vencido solo aplica a lo pendiente**: uno completado tarde no es un pendiente,
  es historia.
- **No hay check de "contacto semanal"**: el cumplimiento se calcula desde las
  interacciones registradas. Los checks son para hitos puntuales.
- **Los checks son de aviso al cliente, no de tarea interna.** El de la encuesta
  no es "encuesta enviada" —eso lo hace el sistema solo— sino "le avisé al cliente
  que la tiene", que es lo que falta hoy.

**Dónde se ven.** En la ficha del cliente (`RecorridoChecks.tsx`), debajo del
recorrido: se clickea una etapa del pipeline y aparecen **los pasos de esa etapa**
—no las tres a la vez, que obligaba a scrollear para llegar a lo de hoy. Se tildan
con un clic, con permiso `EXPERIENCIA_CLIENTES:EDIT` — sin él se ven pero no se
tocan; hay además un botón **"Completar los N"** que los manda de a uno (no hay
endpoint de lote: son siete como máximo). El plazo solo se muestra mientras el
paso está pendiente. Completar y reabrir quedan auditados; repetir el mismo estado
devuelve `CHECK_SIN_CAMBIO`.

Los tres marcados `clave: true` en el catálogo —bienvenida, fecha de obra y
habilitación— se resaltan aunque estén al día. Y el de habilitación tiene un
efecto extra: **tildarlo apaga la alarma de la Regla de Oro** (ver más abajo).

**Checks dinámicos por reprogramación.** Cada reagenda de una obra ya confirmada
crea **su propio check** (`crearCheckReagenda`) con el motivo adentro, en vez de
reutilizar uno. Una casilla que se tilda una vez y queda tildada para siempre es
justo lo que hacía que la segunda reagenda no se avisara. Además, mover una obra
confirmada **exige motivo** (`MOTIVO_REQUERIDO`): sin él, quien tiene que avisarle
al cliente no sabe qué decirle. Si la obra todavía era tentativa no se exige —
nadie prometió nada y no hay nada que explicar.

Vale para los **dos caminos** que mueven fechas: `PATCH /calendar/:id` (reemplazo
de tramos) y `PATCH /calendar/:id/reschedule` (un tramo puntual, que es el que usan
el botón **Reprogramar**, el arrastre del mes y el arrastre y el estirado de la
vista anual). Hasta el 5-oct-2026 el segundo **no pedía motivo ni creaba el
check**, así que desde la web ninguna reprogramación le llegaba a Experiencia
Solar. En `/reschedule` hay un matiz: si la obra confirmada se lleva a una fecha
**pasada** no se pide motivo ni se crea check, porque es ajustar el calendario a
lo que de verdad pasó (la ruta admite fechas pasadas a propósito). En el cliente,
`pideMotivo()` de `Calendar.tsx` aplica el mismo criterio: el arrastre que cae en
ese caso abre el diálogo de mover con el campo de motivo, en vez de guardar
directo. **Agujero conocido:** agregar, editar o borrar un tramo
(`/calendar/:id/segments`) no pide motivo.

**La pestaña Recorrido** (`/clientes/recorrido`) es la otra vista de trabajo del
área, además del listado:
la cartera partida en los tres bloques del proceso, una columna por etapa.

Reglas de orden, que son el corazón de la vista (`getRecorrido`):

1. **Las alertas con plazo van arriba** de su bloque — hoy, el aviso de
   habilitación pendiente. El reloj corre.
2. Después, **por días sin contacto**, del más urgente al menos, con el mismo
   criterio en las tres etapas. **Los que nunca tuvieron contacto van primero:**
   `diasSinContacto` es null, no hay número con el que ordenarlos, así que dónde
   van es una decisión. Van arriba porque son los únicos de los que **no se sabe
   si se les explicó el proceso**; el modelo no promete cadencia y descansa en esa
   explicación inicial, así que un cliente sin contacto registrado puede estar
   esperando sin saber qué esperar. Ojo con leerlo como un hecho del cliente:
   puede haber habido contacto real y no registrado — es una laguna de la bitácora
   tanto como del trato, y hasta que alguien la mire son indistinguibles.
3. **La novedad NO reordena.** Es un "no leído", no una tarea. Si reordenara, un
   cliente con novedad pero contactado ayer taparía al que lleva quince días sin
   que nadie le hable.

Las **dos señales son distintas a propósito**:

| Señal | Qué dice | Cuándo se apaga |
|---|---|---|
| Triángulo rojo | Hay que avisarle y hay plazo | Al registrar el aviso |
| Puntito | Pasó algo posterior al último contacto registrado | Al registrar un contacto, o con "Ya lo vi" |

`hayNovedad` se calcula comparando la última actividad del proyecto (eventos
clasificados como novedad + comentarios) contra el último contacto registrado: es
"pasó algo y todavía no se lo dijimos". Se resuelve con dos agregaciones, no una
consulta por cliente.

**Las dos señales son globales, no por usuario.** Ni `hayNovedad` ni
`avisoHabilitacionPendiente` tienen estado por persona: `marcarNovedades()` y
`compararPrioridad()` no reciben usuario, y no existe tabla de "leído por". El
punto se apaga para **todos** cuando alguien registra la interacción, y el
triángulo cuando alguien tilda el paso (`avisoHabilitacionEn` está en `Project`).
Quién hizo qué se responde con el historial, no con las señales.

**Dos lecturas erradas que el nombre invita**, y conviene no repetirlas en la UI ni
en los manuales del equipo:

- **No es actividad del cliente.** Los eventos que lo prenden son casi todos
  internos (`stage_advanced`, `contract_version_published`, `file_uploaded`,
  comentarios del proyecto). Sólo un cliente con portal puede generar alguno.
- **No es un "no leído" con tracking.** No se registra quién abrió la ficha: abrir
  la ficha no lo apaga. Lo que lo apaga es **registrar una interacción en la
  bitácora** con fecha posterior al hecho, o marcar "Ya lo vi" (abajo). En la UI se
  describe como "hay algo que contarle".

**"Ya lo vi"** (`marcarNovedadVista()` + `POST /clientes/:projectId/novedad-vista`,
`EXPERIENCIA_CLIENTES:EDIT`). Apaga el punto sin registrar un contacto que no
existió. Existe porque el flujo real tiene un caso que antes no cerraba: se mira la
novedad, se decide que al cliente no le importa (un archivo interno, un movimiento
administrativo) y el punto quedaba encendido hasta el próximo contacto real — lo
que empujaba a registrar contactos falsos para limpiar la lista, que es
exactamente lo que vuelve inservible la bitácora.

- Escribe `Project.novedadVistaEn`. El corte de `hayNovedad` pasa a ser **el más
  reciente** entre `ultimoContactoEn` y `novedadVistaEn`, así que **cualquier
  actividad posterior vuelve a prender el punto**: no silencia al cliente.
- **No toca `diasSinContacto` ni la cadencia.** "Lo miré" no es "le hablé": el
  cliente sigue apareciendo en Fuera de cadencia si le corresponde.
- Es **global**, como el resto de las señales.
- Se audita como `updated` sobre `project`, **no** como novedad: si contara como
  novedad, apagar el punto lo volvería a prender en el mismo acto. Por eso tampoco
  aparece en el historial del cliente — no es algo que le pasó a él.
- `{ vista: false }` lo revierte (`novedadVistaEn` a null), para el clic por error.
- En la UI el botón está arriba del historial de la ficha y **sólo aparece con el
  punto encendido**: es una acción para un estado, no un toggle permanente.

**Lo que hacemos nosotros en masa no enciende el punto** (`ENTIDADES_SIN_LUZ` en
`services/clientes/index.ts`). Hoy hay una sola entidad ahí: el envío del reporte
fotovoltaico mensual (`reporte_fv_emision`). Toca a todos los generadores el mismo
día, así que prendía el punto en todos a la vez y el punto dejaba de señalar nada.
Medido en producción antes del cambio: en **43 de 104 proyectos** el evento de
novedad más reciente era ese envío. Sigue en el historial —importa saber que se
mandó y cuándo—, pero no pide atención.

**De dónde sale la etapa** (`buildEtapa`). En orden: el **override manual** de la
ficha (`recorridoManual`), la **etapa en curso del pipeline**, y —si no hay
ninguna— **E3 cuando el proyecto ya terminó** (habilitado o sin etapa en curso).
Ese último caso faltaba y dejaba fuera del recorrido a los clientes terminados:
`getCurrentStage` devuelve null con todas las etapas completas, y un cliente cuyo
proyecto terminó sigue siendo cliente.

Los **importados por planilla** nunca tuvieron pipeline, así que no había de dónde
derivarla: quedaban sin etapa y por lo tanto fuera del Recorrido, del agrupado y
de la cadencia — justo la cartera que hay que acompañar. Se resolvió escribiéndoles
el override manual con `prisma/scripts/backfill-recorrido-importados.ts` (41 en
desarrollo; idempotente y sólo toca los que no tienen etapa puesta a mano).

**Alta a mano de un cliente ya instalado** (desde el 18-dic-2026, pedido de
Nicolás). Botón **Nuevo cliente** del listado (`NuevoClienteModal`, `POST
/clientes/manual`, `EXPERIENCIA_CLIENTES:CREATE` como la importación) y la
herramienta `cargar_cliente_instalado` del conector. Lo arma
`services/clientes/alta-manual.service.ts` → `crearClienteManual()` (validación
pura en `normalizarAltaManual()`, `npm run test:alta-manual`):

- Es el mismo Project liviano que la planilla (`importedFromCsv`: sin etapas, sin
  obra, sin trámite UTE, fuera de la lista de Proyectos), y además
  **`excludedFromMetrics`**: no suma como obra realizada (los de planilla sí, en
  el año de su entrega) ni en ninguna métrica. No es una venta nueva.
- Pide lo que la posventa saca del proyecto: nombre, departamento y potencia
  (obligatorios), ciudad, dirección, celular, mail, asesor, **fecha de
  habilitación de UTE** (obligatoria, no futura; con "es aproximada" →
  `postHabilitacionFechaAproximada`) y fin de obra (por defecto, la habilitación).
- Con la habilitación se cargan `postHabilitacionInicioEn` y `actualUteEnd`:
  queda **E3 "Proyecto terminado"** (`buildEtapa()`), entra al vigía de Soporte
  (`proyectosHabilitados()`), a los mantenimientos, las encuestas de aniversario
  y el plan de granizo. `avisoHabilitacionEn` se pone en la misma fecha para que
  no salte la alarma de 24/48 h de la Regla de Oro (es un cliente que genera hace
  tiempo). `status` = COMPLETED, `saleDate` vacío.
- Avisa si ya hay un proyecto con el mismo nombre o los mismos últimos 8 dígitos
  de teléfono (`409 POSIBLE_DUPLICADO`); se crea igual con `confirmarDuplicado`.
- Usa el código `PRY-` correlativo, como la planilla.
- Como todo liviano, no recibe los avisos automáticos de obra
  (`emitir.ts` los omite: "generador cargado por planilla").

**De qué módulo es cada entrada del historial.** La etiqueta dice **de dónde
viene**, no qué tipo de cosa es (eso lo dice el ícono):

| Etiqueta | Qué trae |
|---|---|
| **Ventas** | Etapas del lead, comentarios en el lead, conversión a proyecto |
| **Ingeniería** | Comentarios dejados en etapas de ingeniería |
| **Operaciones** | Comentarios dejados en etapas de obra, compras y onboarding |
| **Proyecto** | El pipeline moviéndose: inicio y cierre de etapas, estado del proyecto |
| **Trámite UTE** | Los 11 hitos del trámite y su etapa |
| **Experiencia Solar** | La bitácora de interacciones y los correos al cliente |
| **Documentos** | Contrato, proforma y propuesta emitidos |
| **Cobros** | Los pagos que hizo el cliente |
| **Ticket** / **Encuesta** | Reclamos y respuestas del cliente |

Tres reglas que la gobiernan:

- **"Proyecto" es transversal a las áreas.** Completar la etapa de Ingeniería es
  un movimiento del pipeline, no una acción de Operaciones; mezclarlos hacía que
  el avance de cualquier área apareciera como si fuera de obra.
- **Un comentario pertenece a donde se escribió** (`MODULO_POR_ETAPA`), no al
  proyecto en bloque.
- **Lo que no firmó una persona se marca como automático** (`automatico`, derivado
  de que no haya autor), para no leer un avance del sistema como una decisión.

**Qué NO entra** (`ENTIDADES_DEL_CLIENTE`). El log agrupa por proyecto todo lo que
pasa alrededor, así que el historial filtra por entidad además de por acción. Sin
ese filtro entraban cambios de estado de **tickets** —que ya llegan por su propia
fuente— y de informes internos. Es una **allowlist** a propósito: el log crece con
cada módulo nuevo y una denylist dejaría entrar lo próximo sin que nadie lo note.

**Los cobros del cliente** se leen de `FinanceMovement`, **no del registro de
auditoría**, y por eso `finance_movement` sigue fuera de la allowlist. Los tres
recortes:

- **Se lee la tabla, no el log.** En los `status_changed` de finanzas `newValue`
  viene **vacío** (el estado está sólo dentro del texto de la descripción), y
  medido en producción **36 cobros nunca tuvieron un cambio de estado** porque se
  registraron ya cobrados. Contra la tabla el dato es exacto; contra el log habría
  que adivinarlo parseando descripciones.
- **Sólo `tipoMovimiento = INGRESO`.** Un gasto de materiales o la comisión del
  asesor no son del cliente. Quedan fuera 73 movimientos en producción.
- **Sólo `status = PAGADO`**, con la fecha del movimiento (no la del registro). Un
  cobro previsto es planificación nuestra, no algo que el cliente hizo, y el plan
  de pagos crea cuatro por proyecto: listarlos llenaría el historial. Se excluyen
  27 previstos.

Medido en producción: **100 cobros visibles en 47 clientes**. El texto se arma
desde el movimiento (`El cliente pagó: Seña — USD 500`), sacándole el prefijo
`[PLAN] ` que usa el plan de pagos.

**Un traspaso, una entrada.** El historial lo arma desde la tabla `Traspaso`, no
desde la auditoría: antes el mismo hecho salía dos veces —al generarse y al
confirmarse, con un minuto de diferencia— y la segunda traía el detalle interno de
a cuántos se notificó. Los `AuditAction.traspaso_confirmado` / `traspaso_escalado`
quedaron como `auditoria` en `eventos.ts`: siguen contando como actividad para la
lucecita de novedad, pero no se listan.

**Orden y agrupación del listado.** Por defecto se ordena por **prioridad de
contacto** (`compararPrioridad`, el mismo comparador que usa el Recorrido: avisos
clave pendientes arriba, después por días sin contacto, y "nunca contactado" antes
que "hace mucho") y se muestra **agrupado por etapa** en cuatro bloques plegables
—E1, E2, E3 y **Sin etapa**—. El cuarto bloque no es decorativo: en producción
buena parte de la cartera no tiene etapa, y sin él esos clientes desaparecían al
agrupar. Al ordenar por una columna, vuelve a ser una sola lista.

> El front tiene que mandar `sortBy: "prioridad"`, no dejarlo vacío: durante un
> tiempo inicializaba `"nombre"` y pisaba el default del backend, así que la lista
> salía alfabética aunque el backend ya ordenara bien.

**Avisos clave** (`marcarAvisosClave`). Tres del catálogo están marcados
`clave: true` —bienvenida, aviso de fecha de obra y aviso de habilitación— y son
los que pintan la fila de rojo. La regla no es la misma para los tres:

- La **bienvenida** no la dispara ningún hecho: se debe desde el inicio. Pero sólo
  cuenta **mientras el cliente sigue en E1**; después ya no se puede dar, y
  marcarla igual ponía **93 de 93 clientes en rojo** (medido), que es lo mismo que
  no marcar nada. Con el corte quedan ~37.
- Los otros dos **los dispara un hecho** (se confirmó la fecha, UTE habilitó), así
  que sólo cuentan cuando su reloj ya arrancó (`venceEn`). Pedir que se avise algo
  que todavía no ocurrió sería ruido.
- La Regla de Oro manda sobre su check: si `avisoHabilitacionPendiente` es true
  (mira la bitácora, no el check), el aviso entra igual.
- **Mantenimiento sin costo** (`alertasMantenimiento()` en
  `avisos/mantenimientos.ts`, sumado al final de `marcarAvisosClave`): el 1.º o
  el 2.º aniversario (ancla de `getAnclaAniversario()`, la misma del "Próximo
  mantenimiento") a 30 días o menos (`DIAS_AVISO_PROXIMO`) o ya pasado, sin los
  eventos MANTENIMIENTO de la agenda que le corresponden. Solo aniversarios desde
  `CORTE_ALERTAS` (15-11-2026): ningún mantenimiento anterior está cargado, y sin
  el corte salían 28 generadores de la planilla vencidos sin forma de saber si se
  hicieron. Un aniversario anterior al corte tampoco se exige al contar el
  siguiente.

**La ficha del cliente** (`ClienteFichaPage.tsx`) es **una sola pantalla**, no
cuatro pestañas: antes había Resumen / Pasos / Interacciones / Historial y para
saber cómo venía un cliente había que recorrer las cuatro recordando lo de la
anterior. Cómo está armada:

- **Encabezado**: nombre, estado editable, semáforo de días sin contacto, los
  avisos clave pendientes, **todos los datos del cliente** en una o dos filas
  chicas (estaban plegados al fondo, que es donde nadie los busca), la fila de
  enlaces a los otros módulos (`EnlacesModulos`) y, debajo, las acciones del
  portal (`AccesoPortalAcciones`): **Ver como el cliente** (abre `/portal`, el Inicio, con la cabecera `X-Portal-Preview`; hasta el 19-dic-2026 abría `/portal/:id`, la página del trámite, y un cliente habilitado se veía en el trámite aunque él entrara a su planta), **Reenviar acceso**,
  **Copiar enlace del portal** (copia `<origen>/portal`) y, sin usuario, **Crear
  acceso al portal**. Usan los mismos modales que el listado
  (`CrearUsuarioModal`, `ReenviarAccesoModal`), que terminan con "Copiar
  mensaje". Crear y reenviar piden `EXPERIENCIA_CLIENTES:CREATE`, igual que en el
  listado; ver como el cliente, solo entrar a la ficha. Con `OPERACIONES:VIEW` aparece **Ampliación**, que abre el `AmpliacionModal` de Proyectos (cap. 03, «Ampliaciones»). Crear y reenviar siguen
  estando también en el paso "Envío del acceso al portal" de la E1, donde además
  abren la plantilla con las credenciales recién generadas.
- **Mitad izquierda**: el recorrido (`RecorridoPipeline`, mismo lenguaje visual
  que el pipeline del proyecto), los pasos de la etapa elegida, y el trámite UTE
  desplegado con **el mismo timeline que ve el cliente en su portal**
  (`UteTimeline`, compartido con `PortalProjectUte`).
- **Mitad derecha**: el historial completo con el formulario de contacto arriba.
  Mitad y mitad a propósito: las dos columnas son el trabajo, no una principal y
  una barra lateral.
- **Sidebar**: la lista de Generadores (`ClientesSidebar`), plegable con la misma
  preferencia que los sidebars de Proyectos e Ingeniería
  (`useSidebarColapsado`, una sola para los tres módulos).

**Filtros accionables del listado.** Además de los filtros generales (texto,
estado, asesor, departamento, etapa) hay dos que marcan trabajo pendiente:
**"⚠ Aviso pendiente"** (habilitados sin aviso registrado — la misma condición que
usa el job de la Regla de Oro) y **"Fuera de cadencia"**. El primero se resuelve en
la consulta; el segundo en memoria, porque el umbral depende del recorrido, que es
derivado y no existe como columna.

**Resumen diario por correo.** Los avisos de la campana se agrupan y salen por
mail una vez al día. Es **opt-in por rol**: sin filas de configuración, un rol no
recibe nada. Los roles `EXPERIENCIA_SOLAR` y `POSTVENTA` están habilitados para
aviso de habilitación pendiente, traspasos (asignado / por confirmar / escalado),
tickets y encuestas — se cargan con
`prisma/scripts/seed-digest-experiencia-solar.ts`, que es idempotente. Se dejan
afuera los avisos de pipeline interno, que para estos roles son ruido.

**Resumen diario del recorrido** (`digest/experiencia-digest.service.ts`). Además
del anterior sale un **segundo correo, aparte**, a la misma hora. La diferencia no
es cosmética: el digest general resume **lo que pasó** (notificaciones de las
últimas 24 h) y este resume **lo que falta hacer**. Es la pantalla del Recorrido
empujada al mail, con su misma estructura y su mismo orden, para que el correo y
la app no cuenten dos historias distintas:

1. **Pendientes** — lo que tiene reloj y ya venció: avisos de habilitación
   pendientes ("UTE habilitó hace N días hábiles"), checks del recorrido con el
   plazo pasado y reclamos del cliente sin respuesta, en días hábiles. Ordenados
   por días vencidos, de más a menos. El check del aviso de habilitación no se
   repite si el cliente ya está como Regla de Oro.
2. **Novedades**, por etapa (E1 → E2 → E3) — clientes con algo nuevo que nadie
   miró.
3. **Fuera de cadencia**, por etapa — clientes sin novedad a los que les debemos
   el contacto del período.
4. **Para contactar hoy**, por etapa — clientes sin novedad a los que hoy se les
   cumple la cadencia (el día de tolerancia). No suman a "fuera de cadencia".

Las dos últimas usan el orden que ya resuelve `getRecorrido`; no se reordena en el
mail.

Decisiones que lo gobiernan:

- **Los tres números no se suman.** El asunto dice "2 pendientes · 12 novedades ·
  71 fuera de cadencia". Hasta el 24-sep-2026 sumaba todo en un total único y
  decía "85 pendientes": un número grande que asustaba y que **tapaba las pocas
  alertas con reloj**, que son las únicas que hay que accionar hoy.
- **Un cliente aparece una sola vez.** Si tiene novedad va en Novedades aunque
  también esté fuera de cadencia —contactarlo por la novedad cierra las dos
  cosas— y ahí mismo se le marcan los días sin contacto.

- **Los pendientes que se arrastran no tienen sección propia**: se marcan dentro
  de la alerta con los días que llevan vencidos. Una lista separada obligaría a
  leer el mismo cliente dos veces.
- **Si no hay nada pendiente, no se manda.** Un correo vacío todos los días enseña
  a ignorarlo.
- **Hay tope de renglones** (12 alertas, 8 clientes por etapa) y el resto queda
  como "y N más" con el link al Recorrido, que es donde se trabaja. Medido en
  desarrollo: sin tope el correo salía con 54 renglones.
- **Un reclamo cuenta como sin responder** cuando está `ABIERTO`, lo abrió el
  cliente desde el portal (`origenCliente`) y **no tiene ningún comentario de
  alguien de Voltia**. Es lo que mide el compromiso de responder el mismo día
  hábil.
- **Sin roles hardcodeados**: quién lo recibe es opt-in por rol, con la misma
  matriz de Administración, mediante el tipo `resumen_experiencia`. No es una
  notificación in-app: existe en el enum sólo para que la matriz pueda
  configurarlo.

**Acceso al portal sin mail** (`services/clientes/portal-user.service.ts` +
`utils/username.ts`). Hasta septiembre de 2026 crear el acceso exigía un mail, y
por eso **72 de 95 generadores no lo tenían**: sin acceso no pueden abrir tickets
ni responder encuestas, que es la mitad de lo que este módulo mide.

Ahora el identificador de ingreso sale de una cascada (`resolverIdentificador`):

1. **El mail**, si lo tenemos. Es el mejor: se lo sabe y le sirve para recuperar
   la contraseña.
2. **La cédula del proyecto** (`Project.ciCliente`), sin puntos ni guion. Va antes
   que el alias generado porque es un dato que el cliente ya conoce.
3. **Un alias derivado del nombre** (`maria.fernandez`), con sufijo numérico si ya
   está tomado.

**Alta masiva** (`server/scripts/alta-masiva-portal.ts`). Crea el usuario a los
proyectos no archivados que no lo tienen, sin escribirle a nadie. Por defecto
simula; escribe con `--aplicar --actor=<mail>` y se saltea códigos con
`--excluir=`. Se puede volver a correr. El mail sale del proyecto, del lead o del
destinatario del reporte. Con mail, la contraseña es al azar y **sin la marca de
temporal**, porque entra con el código por mail: con la marca, el portal lo obliga a
cambiarla y le pide la actual, que no conoce. Sin mail, queda con la marca y
necesita **Reenviar acceso** para entrar.

Detalles que importan:

- El campo `User.email` pasó a ser **opcional**, y se agregó `User.username`
  (único). El login busca por los dos: **el espacio de nombres es compartido**, así
  que un alias nunca puede ser el mail de otro — si no, el ingreso sería ambiguo.
- Los alias se guardan **normalizados**: minúsculas, sin tildes, sin espacios y sin
  `@`. "Nicolás" y "NICOLAS" resuelven al mismo usuario.
- Sirve igual para los **usuarios internos**: se asigna en Administración →
  Usuarios ("Usuario corto") y se puede entrar con el alias o con el mail,
  indistinto. Lo asigna quien administra usuarios, no cada uno para sí:
  `PATCH /users/me` no acepta el campo.
- **Un usuario sin mail no puede recuperar la contraseña por su cuenta.** Hay que
  resetearla desde la app (botón de reenviar acceso). Es el costo de poder crear el
  acceso sin mail, y es preferible a no tener acceso.

**Regla de Oro (hito 5).** El job `aviso-habilitacion.service.ts` corre cada 3
horas: a las 24 h le recuerda al rol Experiencia Solar que avise al cliente, y a
las 48 h escala a ADMIN. Por sí solo este job no le escribe al cliente: sólo
alerta internamente. Si hay un aviso automático activo con el disparador "UTE
habilitó la instalación" que deja hecho el paso `e2_habilitacion`, al salir
cierra el paso y apaga la alarma (ver `20-avisos-automaticos.md`). La alarma se apaga cuando alguien registra una interacción con
el paso **"Aviso de habilitación otorgada"** (`e2_habilitacion`) de la pestaña de
pasos: `completarCheck` escribe `avisoHabilitacionEn`, y destildarlo lo vuelve a
poner en null. Antes lo hacía un botón "Marcar avisado al Generador" dentro del
formulario de la bitácora; se sacó porque había **dos formas de marcar lo mismo** y
la obvia (tildar el paso) no apagaba nada.

**Qué llega al historial del cliente.** El registro de actividad se escribió para
desarrolladores, así que no todo sirve para mostrar. Cada acción está clasificada
en `services/clientes/eventos.ts` en uno de tres cajones — **novedad** (va al
historial), **auditoría** (se guarda, no se muestra) o **descartable** (ruido) — y
el historial filtra por `ACCIONES_NOVEDAD`.

Medido en producción sobre 180 días (~31.000 entradas), tres acciones son el ~80%
del total y ninguna aporta como historia:

| Acción | Veces | Por qué es ruido |
|---|---|---|
| `alert_triggered` | 13.693 | Es "etapa en riesgo por tiempo" reescribiéndose en cada corrida del job: **1.245 veces por proyecto**. El estado ya se ve en el semáforo |
| `updated` | 7.947 | Genérico, sin contexto de qué cambió |
| `proposal_v2_draft_updated` | 3.759 | Autoguardado del cotizador, cada pocos segundos |

**`comment_added` está como auditoría a propósito**: el comentario ya llega al
historial por su propia fuente, con su texto y su autor. Dejarlo como novedad
duplicaba cada comentario con un "Agregó un comentario en el proyecto X".

**Traspasos.** El motor de traspasos avisa a Experiencia Solar en los momentos que
le tocan: T1 (onboarding completado), T4 (fecha de obra), T7 (obra terminada), T8
(trámite finalizado → dispara la Regla de Oro y el recorrido E3), T10 (ticket
resuelto) y T11 (encuesta con nota baja).

**Encuestas.** Se generan solas: por hito al cerrar obra y trámite, y por
aniversario (cron diario, tope 2 años).

Cada encuesta tiene **tres preguntas de 1 a 5 estrellas más un comentario**, y las
preguntas **cambian según el tipo** (`services/encuestas/preguntas.ts`). El criterio
con que están escritas:

| | Qué mide |
|---|---|
| Pregunta 1 | El **resultado**: conformidad general con Voltia |
| Pregunta 2 | **Nuestro acompañamiento** — claridad, seguimiento, recomendación. Está en las tres, así que es la serie que se puede seguir en el tiempo para saber si el área mejora |
| Pregunta 3 | Lo **específico** de esa etapa |

**Solo la primera es obligatoria.** Las otras dos son opcionales a propósito: con
una tasa de respuesta del ~5%, sumar fricción sería contraproducente.

**El puntaje de la encuesta es el promedio** de las notas respondidas
(`promedioNotas`). Las tres se miden también por separado.

**Nota baja** = cualquiera de las tres notas en el umbral o por debajo
(`esNotaBaja`), y eso dispara el traspaso T11. El umbral se configura en
**Administración → Configuración → "Nota baja en las encuestas"**
(`SettingKey.ENCUESTA_NOTA_BAJA_MAX`, default 3), con cache de 5 minutos que se
invalida al guardarlo. Las opciones llegan hasta 4 a propósito: con 5 toda
respuesta sería nota baja y el aviso dejaría de significar algo.

> El criterio del promedio está implementado pero **nunca agrega casos**: si
> ninguna nota individual está en el umbral o por debajo, el promedio tampoco
> puede estarlo. Quien manda en la práctica es "cualquiera de las tres"; el
> promedio vale como indicador, no como disparador.

**Monitoreo diario de plantas.** Ver la sección propia más abajo: es lo que
permite prometerle al cliente que si su planta deja de generar nos enteramos
nosotros.

## Permisos

| Acción | Permiso | Quiénes (producción) |
|---|---|---|
| Ver y editar la ficha del cliente, registrar interacciones | `EXPERIENCIA_CLIENTES` | ADMIN, ASESOR_COMERCIAL, GERENTE_COMERCIAL, POSTVENTA, EXPERIENCIA_SOLAR |
| Ver el panel de clientes sin comunicación | `OPERACIONES:VIEW` | incluye a EXPERIENCIA_SOLAR |
| Tickets | `TICKETS` | VIEW / CREATE / EDIT para las áreas internas; DELETE sólo ADMIN |
| Comentar un ticket | `TICKETS:COMMENT` **o** `TICKETS:EDIT` | las áreas internas por su EDIT; los roles que sólo miran, con COMMENT |
| Encuestas | `ENCUESTAS:VIEW` | sólo lectura: las genera el sistema y las responde el cliente |
| Confirmar traspasos | `TRASPASOS:VIEW/CONFIRM` | EXPERIENCIA_SOLAR entre otros |
| Recibir el resumen diario del recorrido | ninguno — es opt-in por rol en **Administración → Resumen diario** | EXPERIENCIA_SOLAR, POSTVENTA (cargados por el seed) |

**Comentar un ticket no es editarlo.** `POST /tickets/:id/comentarios` acepta
`TICKETS:COMMENT` o `TICKETS:EDIT` (`authorizeAny`), así que a un rol que sólo
sigue los casos —Logística, por ejemplo— se le puede dar COMMENT para que se
sume a la conversación sin habilitarlo a derivar, poner en progreso, resolver ni
cerrar, que siguen pidiendo EDIT. Hasta el 21-sep-2026 la ruta pedía EDIT y el
tilde "Comentar" de la pantalla de permisos no hacía nada: el rol veía la caja de
comentarios y al enviar le volvía un 403. Para aplicarlo en un entorno:
`prisma/scripts/grant-tickets-comment.ts` (sin `--rol` sólo diagnostica).

**`OPERACIONES` e `INGENIERIA` no tienen `EXPERIENCIA_CLIENTES:CREATE`**, así que
no pueden cargar en la bitácora del cliente — pero **sí pueden comentar el
proyecto** (ese endpoint no exige permiso de módulo) y esos comentarios llegan al
historial de la ficha. Ver "historia clínica" arriba.

## Reglas y decisiones

- **Dueña del caso, no canal.** Se descartó la ventanilla única pura (que todo
  pase por Experiencia Solar) porque con una sola persona en el área se convierte
  en cuello de botella y agrega latencia a cada mensaje. Se descartó también el
  modelo de "cada área habla de lo suyo" sin dueño, porque es el que produjo la
  queja.
- **No se promete cadencia.** Se evaluó comprometer un contacto semanal y se
  decidió que no: una promesa incumplida daña más que el silencio explicado. El
  semáforo interno queda igual, pero como herramienta de gestión.
- **El trámite de UTE no tiene aviso de inicio propio.** Se cubre en la
  bienvenida. Es la etapa donde la demora no depende de Voltia, y por eso lo que
  importa es la expectativa fijada al principio.
- **Capacitación junto con el aviso de encender.** Se evaluó separarlas (avisar
  primero y capacitar unos días después con datos reales en la app) y se prefirió
  un solo contacto bien hecho.
- **El sistema le escribe al cliente solo con los avisos automáticos que se
  configuran en Administración** (desde el 29-10-2026, ver
  `20-avisos-automaticos.md`). Antes regía "el sistema no le escribe al cliente
  por su cuenta". Fuera de esos avisos (y del reporte mensual de generación),
  toda comunicación saliente la sigue haciendo una persona con los mensajes
  modelo; los guardrails de correo y WhatsApp (`01-fundamentos.md`) siguen
  bloqueando cualquier otro envío al cliente.
- **Si no está agendado, no vamos.** La visita que generó la queja falló primero
  como registro: no estaba en el calendario, y por eso nadie pudo avisar.

## Casos borde

- **La fecha de habilitación la escribe el hecho, no el seguimiento.** Se guarda
  en `Project.postHabilitacionInicioEn` cuando **Tramitación marca el trámite como
  terminado** (`advancePostventaOnUteFinalizado`, que cubre los dos caminos: el
  PATCH del trámite y el cierre manual desde la etapa). Se escribe **antes** del
  avance de etapa, para que quede registrada aunque ese avance se saltee, y es
  idempotente: si ya hay fecha, no se pisa. Usa `finalizedAt` —la fecha real en
  que UTE habilitó—, no la del día en que alguien la carga.
  **Con varios suministros** (una cuenta UTE por inversor) se escribe cuando
  termina **el último** trámite, con su fecha; al terminar uno antes, Experiencia
  Solar recibe solo un aviso in-app para decirle al cliente que encienda ese
  inversor (`ute-sync.service.ts` → `vistaDelProyecto()` y
  `avisarHabilitacionParcial()`; detalle en el capítulo 07).
  Antes se escribía en un solo lugar: al confirmar manualmente el traspaso T8. Si
  nadie lo confirmaba, no arrancaba la Regla de Oro, no había ancla de aniversario
  para encuestas ni mantenimientos, y el proyecto no pasaba a E3. En producción eso
  dejó ~20 clientes habilitados fuera de todo radar; se recuperaron con
  `prisma/scripts/backfill-fecha-habilitacion.ts` (simula por defecto, aplica con
  `--apply`).
- **Un traspaso lo puede confirmar cualquiera del área que lo originó**, o un
  ADMIN. Antes solo el originador, lo que hacía de cada traspaso un punto único de
  falla: con áreas de una sola persona, una licencia dejaba el traspaso trabado
  hasta la escalación a los 5 días hábiles.
- **Los traspasos ya no excluyen a quien los confirma.** Antes se lo sacaba de la
  lista para no notificarlo de algo que él mismo hizo. Pero en los traspasos que
  genera el sistema —el T11 por nota baja— el "actor" no hizo nada: lo elige el
  sistema, y es justamente quien tiene que enterarse. Con un área de una sola
  persona eso dejaba los destinatarios primarios en cero. Se prefiere un aviso
  redundante a ninguno.
- **La Regla de Oro avisa una vez y se calla.** Las notificaciones tienen dedupe
  de por vida: se emite el aviso de 24 h una vez y el de 48 h una vez, y después
  el sistema no vuelve a insistir nunca. Queda sólo el badge "⚠ Aviso pendiente"
  en el listado, que no filtra ni ordena.
- **Un reclamo abierto desde el portal avisa en el momento.** Desde el
  17-oct-2026 `crearTicket()` con `origenCliente` manda una notificación in-app
  (tipo `ticket_actualizado`, "Reclamo nuevo de …") a cada usuario del rol
  EXPERIENCIA_SOLAR, con enlace a Soporte → Tickets (antes del 17-nov-2026, Mis tareas → Tickets). Antes no avisaba a nadie y
  se enteraban recién en el resumen del día siguiente.
- **El correo enviado al cliente no cuenta como contacto.** Los envíos quedan en
  `EmailLog` pero no crean `ClientInteraction`, así que no mueven "Último
  contacto" ni aparecen en el historial de la ficha.
- **El panel "sin comunicación" de Operaciones muestra la misma cartera que
  Experiencia Solar**, importados por CSV y terminados incluidos (sale de
  `clientesFueraDeCadencia()`). Los clientes sin etapa de recorrido no se miden:
  sin etapa no hay cadencia contra la cual comparar.
- **El "seguimiento semanal" del pipeline es una casilla de una sola vez.** Se
  tilda y queda tildada para siempre: no es un contador recurrente ni vence.
- **Las encuestas se depositan en el portal sin avisar por correo**, y el 76 % de
  los generadores todavía no tiene el acceso creado. Medido en producción: 18
  encuestas pendientes contra 1 respondida. Desde septiembre de 2026 **la falta de
  mail ya no es el impedimento** (ver "Acceso al portal sin mail"), pero los
  accesos hay que crearlos: nadie los crea solo.
- **El mantenimiento anual está en el contrato pero no tiene maquinaria.** No
  existe una entidad de mantenimiento: sólo una columna calculada al vuelo
  ("Próximo mantenimiento") en el listado de generadores, desde la habilitación o,
  en los importados de planilla, desde la fecha de entrega (`getAnclaAniversario`,
  que también usa la encuesta de aniversario; el plan de granizo no). No hay alerta de
  próximo ni de vencido, y los traspasos T12/T13 están definidos pero no se
  disparan desde ningún lado.

---

# Reportes fotovoltaicos mensuales: período, día de corte y envío

## Para qué existe

Cada mes se le manda a cada generador un PDF con lo que generó, consumió y
ahorró. Esta sección cubre qué días cubre cada reporte, cuándo se puede generar
y cómo se envía. El cálculo y el panel todavía no están documentados acá.

## Cómo se usa

Experiencia Solar → **Reportes FV** (`/clientes/reportes`). El selector de mes
sirve para traer datos, generar PDF y consultar. El envío **no es por mes**:
**"Enviar pendientes"** abre `EnviarPendientesModal`, donde se elige una fecha de
corte (hoy por defecto) y se ve todo lo generado y no recibido cuyo período cerró
antes de esa fecha, de cualquier mes. Desde ahí se puede regenerar todo y, tras
una simulación con las direcciones, enviar. De a uno se sigue enviando desde el
detalle del generador.

Lo automático (`reportes-fv.job.ts`):

- **Mes anterior** (clientes sin corte, y los con corte cuyo ciclo del mes
  anterior quedó sin levantar): trae datos los días 2, 4 y 6, genera los PDF el 7
  y avisa al equipo.
- **Ciclos del medidor** (`ejecutarCiclosDelMedidor()`, diario 7:30 hora
  Uruguay): para cada cliente con corte toma su último ciclo cerrado; entre 2 y 6
  días después del cierre trae los datos (solo si están incompletos), entre 7 y 25
  genera el PDF si falta, y avisa al equipo con los nombres de lo generado.
- **Envío** (`startReportesFvEnvioJob()`): **automático, diario a las 10:00**
  hora Uruguay, después del proceso de ciclos. Llama a `enviarPendientes(hoy)`:
  manda todo lo pendiente con el mismo criterio que el panel. Prendido el
  16-oct-2026 por decisión de Nicolás ("no los voy a revisar, mandalos"); antes
  corría solo el día 9 y apagado. `REPORTES_FV_ENVIO_AUTO=false` lo apaga (la
  variable se forwardea en `docker-compose.prod.yml`). Solo salen los
  generadores habilitados y con destinatarios; los demás quedan OMITIDO.

**Traer datos de un solo generador.** En el detalle del generador
(`ReporteFvDetalle.tsx` → `TraerDatosButton`, pestaña PDF, al lado de "Generar
PDF") hay un botón **Traer datos** que llama a `POST /reportes-fv/ingesta` con
`projectIds: [projectId]` y `force: true`. Se agregó porque el "1. Traer datos"
del panel re-consulta todas las plantas con algún campo de la lectura en null, y
las plantas sin smart meter (o con el medidor sin reportar) quedan así para
siempre: con cada click pasaban de nuevo las mismas. Va con `force` porque sin él
la ingesta saltea una lectura completa y el botón no haría nada; el costo es que
pisa los valores MANUAL, y por eso se confirma antes. Requiere
`EXPERIENCIA_CLIENTES:CREATE` (el mismo permiso que el panel) y solo aparece si el
origen es GROWATT con planta vinculada o HUAWEI. En Growatt hace polling de la
corrida; si `plantasTotal` vuelve en 0 avisa que el período todavía no cerró para
ese cliente. Huawei no deja corrida que consultar (`ingerirPeriodoHuawei()` se
lanza sin await), así que el detalle se refresca a los 12 segundos, a ciegas.

## Cómo funciona

**Período.** Internamente un reporte es un mes `"YYYY-MM"`. Los días que cubre
salen de `rangoDelPeriodo()` (`periodo.ts`):

- Sin día de corte (`ReporteFvConfig.diaCorteMedidor` null) → mes calendario.
- Con día de corte D → del día D+1 del mes anterior al día D del mes. El
  período lleva el nombre del mes de **cierre**, como la factura de UTE: con
  corte 6, `2026-08` es del 7 de julio al 6 de agosto.

**Qué ve el cliente.** El PDF y el mail nunca muestran solo el nombre del mes:
muestran los días (`periodoTextoCorto()` / `periodoTextoLargo()` en
`format.ts`): "7 jul al 6 ago 2026", o "1 al 31 ago 2026" sin corte. Así
aparece en la fila "Período" de los datos generales, en los títulos de las
secciones y en el asunto del mail (sin corte el asunto sigue diciendo "agosto
2026").

**Período abierto.** `periodoCerrado()` dice si el último día del período ya
pasó (hora de Uruguay). Un período abierto no se ingiere (Growatt y Huawei lo
saltean, incluso con *force*) y no se emite (`generarEmision()` lo rechaza con
`REPORTE_FV_PERIODO_ABIERTO`). El panel ofrece el **mes en curso** en el
selector solo si algún generador habilitado con día de corte ya cerró su ciclo
(`periodosConDatos()`); en ese mes, solo esos generadores reciben datos y PDF.
El proceso diario de ciclos hace lo mismo solo, así que el selector con el mes
en curso queda para rehacer algo a mano.
El panel abre por defecto en el **mes anterior** (`ReportesFvPanel.tsx`), no en
el primero de la lista: si abriera en el mes en curso parecería que no hay
reportes.

**Envío.** `enviarEmision()` tiene guardas (habilitado, destinatarios, estado
LISTO, PDF de tamaño razonable, ahorro no disparatado frente al promedio) y un
claim transaccional sobre `enviadoEn` para que dos clicks no manden dos veces.
Al enviar, el reporte queda publicado en el portal. Si el cliente no tiene mail, el envío queda omitido pero el reporte se publica igual. Para un cliente puntual, `scripts/regenerar-reportes-cliente.ts` fija el día de corte y regenera y publica sus reportes.

**Alumbrado público** (`ReporteFvConfig.alumbradoPublicoUyu`). No todos los clientes lo pagan: lo cobra UTE por la intendencia. Se carga en la configuración del reporte, en pesos por mes como figura en la factura (null = no paga). Se suma a la factura estimada sin IVA ni IRPF, igual con y sin paneles: no se sabe todavía si depende del consumo, así que no se cuenta como ahorro.

**Pendientes** (`pendientes.service.ts`). `listarPendientes(hasta)`: de cada
generador y período, la **última versión**, solo si está LISTO, si **ninguna**
versión de ese período se envió, si el generador está habilitado y si el período
cerró antes de `hasta` (con el día de corte **actual** de la config).
`enviarPendientes()` pasa cada uno por `enviarEmision()`; un cliente con dos
pendientes recibe dos mails. El modal manda solo los `emisionIds` que se vieron en
la simulación. `regenerarPendientes()` genera una versión nueva de cada
pendiente; a los clientes con corte les re-ingiere antes el período de Growatt con
*force*, salvo que la lectura sea manual.

`enviarLote()` (por mes) sigue existiendo en el backend con la misma protección
de "ya se envió alguna versión", pero el panel ya no lo usa.

## Permisos

Todo va sobre el módulo `EXPERIENCIA_CLIENTES` (`reportes-fv.routes.ts`).
Enviar (individual y en lote) requiere `COMPLETE`: en producción lo tienen
`ADMIN` y `EXPERIENCIA_SOLAR` (verificado el 18 de septiembre de 2026). Generar
PDF en lote requiere `CREATE`, que tienen además asesor comercial, gerente
comercial y postventa.

## Reglas y decisiones

- **Tarifa General Simple** (`TarifaUte.GENERAL_SIMPLE`, clave
  `general_simple` del motor). Es la de comercios y empresas chicas: va por
  tramos de consumo como la simple residencial, con otros precios, y **el cargo
  fijo grava IVA** (`calcularFactura()` con `cargoFijoGravado`), cosa que en las
  residenciales no pasa. Es **opcional** en el cuadro tarifario: los cuadros
  viejos no la tienen, el motor la toma en cero y solo omite el mes de un cliente
  que la tenga contratada (`Faltan datos: la tarifa General Simple…`). Como el
  cuadro 2026 ya estaba publicado cuando entró, sus precios se cargaron por
  script (`scripts/reportes-fv/cargar-general-simple.ts`), tomados de la factura
  de UTE de Estilo SAS del ciclo 16-ago a 16-sep-2026; `generalSimple.test.ts`
  reproduce esa factura ($16.615). Solo se elige para clientes **empresa**, desde
  la configuración del reporte; el portal del cliente no la ofrece.
- **Regenerar crea una versión nueva y deja la anterior en LISTO.** Por eso el
  lote no puede confiar solo en "está LISTO y no se envió": en agosto de 2026
  José Percovich tenía v1 LISTO y v2 ENVIADO, y "Enviar todos" le iba a volver a
  mandar la v1. Reenviar una corrección se hace a propósito desde el detalle.
- **El envío arrancó con aprobación humana** (primer mail saliente a clientes
  del sistema, con datos económicos) y pasó a automático el 16-oct-2026. Las
  guardas de `enviarEmision()` (PDF de tamaño razonable, ahorro no disparatado
  frente al promedio, cobertura mínima al emitir) son ahora el único control
  antes de que un reporte llegue al cliente.

## Casos borde

- **Lectura tomada antes de cargar el corte.** Si un cliente cargó su día de
  corte después de que se trajeron los datos de un período, esa lectura cubre el
  mes calendario y no su ciclo, y se superpone con el ciclo siguiente.
  `regenerarPendientes()` la vuelve a traer con *force*. Con *force*, un dato que
  Growatt ya no devuelve **se borra** (salvo que sea manual): antes se conservaba y
  el 18 de septiembre de 2026 a Percovich le salió el reporte de julio con la
  generación del ciclo nuevo (7 jun–6 jul) y el consumo del mes calendario viejo,
  con 0 de 30 días medidos.
- **Cobertura mínima al emitir.** `generarEmision()` rechaza
  (`REPORTE_FV_COBERTURA_INSUFICIENTE`) si el consumo viene del medidor y cubre
  menos de `COBERTURA_MINIMA` (la mitad) de los días del período. La ingesta ya no
  guarda esos consumos, pero lecturas viejas sí los tienen: en julio de 2026
  quedaron seis así, y la de Wilfredo Gabitto (3 de 31 días) llegó a enviarse.
- **Clientes con corte y Huawei.** Desde el 15-oct-2026 la ingesta Huawei
  respeta el día de corte: `ingerirPeriodoHuawei()` pide la serie de los dos
  meses calendario que toca el ciclo (`serieDiariaDelMes()` por cada uno, con
  `huaweiPausa()` en el medio) y suma solo los días de `rangoDelPeriodo()`. Los
  días esperados salen de las fechas que lista FusionSolar dentro del ciclo
  (`fechasReportadas`). Verificado con Estilo, ciclo 17-ago a 16-sep-2026:
  472,08 kWh exportados contra 472 de la factura de UTE. Lo que **no** cambió: el
  proceso diario de ciclos sigue consultando solo Growatt, así que a un cliente
  Huawei con corte su ciclo se levanta con el proceso del mes anterior (días 2 a
  7) o a mano desde el panel. Las lecturas tomadas antes de cargar el corte
  quedan por mes calendario hasta que se vuelvan a ingerir.
- **Cambiar el día de corte** cambia qué días cubre cada período para la lista de
  pendientes, pero no regenera nada solo.
- **Snapshots viejos.** El PDF se puede regenerar desde el snapshot guardado en
  la emisión. Los anteriores al 18 de septiembre de 2026 no traen el texto corto
  del período y se ven con el nombre del mes, como se mandaron.
- **Script `reenviar-copia-interna.ts`** sigue armando el mail con el nombre
  del mes, no con los días.

---

# Monitoreo diario de plantas

## Para qué existe

Antes de esto, que la planta de un cliente dejara de generar se descubría de dos
maneras: el cliente llamaba, o al armar el reporte del mes siguiente aparecía un
mes en cero. Podía pasar un mes entero con la planta apagada y el cliente
perdiendo plata sin que nadie se enterara.

Cuando se prendió por primera vez sobre la flota real encontró, entre otras, dos
plantas que no reportaban desde el 13 de mayo y desde el 18 de julio.

## Cómo se usa

Pestaña **Monitoreo** en Experiencia Solar (`/clientes/monitoreo`), con tres vistas:

- **Estado de las plantas** — una fila por planta con su diagnóstico de ayer,
  cuántos días lleva sin generar y desde cuándo está abierta la incidencia.
  Filtros por texto, por diagnóstico (chips), por silenciadas y por "sin
  revisar". El botón **Revisar ahora** lanza una corrida manual.
- **Historial de incidencias** — todo lo que pasó, abierto y cerrado.
- **Revisiones** — las últimas corridas. Sirve sobre todo para confirmar que el
  cron está vivo.

Al hacer clic en una fila se abre el detalle: gráfico de los últimos 30 días,
historial de la planta y las acciones de gestión (marcar revisada, descartar,
silenciar).

Además, todos los días sale un **mail** con lo nuevo, a la casilla de
`FV_MONITOR_EMAIL` (hoy `nmachin@voltia.com.uy`, sólo Nicolás).

## Cómo funciona

Un cron diario a las **08:00 hora de Uruguay** (`monitor.job.ts`) evalúa **el día
anterior completo** de todas las plantas Growatt vinculadas a un proyecto y no
marcadas como ignoradas.

Por planta, `monitor.service.ts` pide:

1. `plant/energy` de los últimos 7 días — 1 request. Se piden 7 y no 1 porque
   cuesta lo mismo, da la racha sin generar gratis y rellena un día que haya
   fallado antes. La serie se persiste en `ReporteFvGeneracionDiaria`.
2. `device/list` — **sólo si la planta no generó**. Trae `lost`, `status` y
   `last_update_time` por equipo, que se guardan en `GrowattDevice`.
3. `device/tlx/tlx_last_data` — sólo si además el equipo está comunicando. Es el
   **único** endpoint de la Open API v1 con códigos de falla, y es POST estricto
   (por GET devuelve 405).

Con eso, `diagnostico.ts` (función pura, con tests) clasifica. Primer match gana:

| Orden | Condición | Diagnóstico | ¿Alerta? |
|---|---|---|---|
| 1 | silenciada a mano | `SILENCIADA` | no |
| 2 | sin fecha operativa conocida | `ESPERANDO_HABILITACION` | no |
| 3 | operativa hace menos de 3 días | `ESPERANDO_HABILITACION` | no |
| 4 | Growatt no contestó | `SIN_DATOS_API` | sólo si son ≥3 días seguidos |
| 5 | generó por encima del umbral | `OK` | no |
| 6 | el inversor reporta un código de falla | `ERROR_DISPOSITIVO` | sí |
| 7 | el equipo no reporta hace ≥36 h | `SIN_COMUNICACION` | sí |
| 8 | resto | `SIN_GENERACION` | sí |

Cuando hay alerta, `incidencias.service.ts` abre (o extiende) una `FvIncidencia`.
Cuando la planta vuelve a generar, la cierra. El mail sólo informa lo que
**empieza**: lo que sigue abierto no se repite todos los días.

### Chequeos de la medición (pisan el `OK`)

Una planta que genera normal sale `OK` en la tabla de arriba aunque su medidor
ande mal. Por eso, **sólo cuando el diagnóstico dio `OK`**, se corren dos
chequeos más sobre la serie diaria guardada (`leerHistorialConExportacion()`),
en este orden:

1. **`MEDIDOR_INVERTIDO`** — `monitor/medidor.ts` → `evaluarMedidor()` (pura,
   tests en `medidor.test.ts`, `npm run test:fv-medidor`). Un día cuenta si
   **exportó más de lo que generó** por al menos 2 kWh y 10 % de la generación
   (`exportaMasDeLoQueGenera()`); alerta si pasa en 2 de los últimos 3 días con
   dato del medidor **y** el día evaluado es uno de ellos (si ya se corrigió, se
   cierra sola). Es físicamente imposible: el medidor tiene los transformadores
   de corriente dados vuelta o en otra fase, y de noche cuenta la compra como
   exportación. Nació con Estilo (julio) y Rodolfo Sosa (octubre de 2026). Los
   días sin dato del medidor se saltean, no cortan.
2. **`SIN_EXPORTACION`** — `monitor/exportacion.ts` → `evaluarExportacion()`:
   dos días seguidos generando ≥ 5 kWh y exportando ≤ 0,5 kWh (umbrales en
   `FV_MONITOR_EXPORT_*`). Suele ser la inyección limitada en el inversor.

En **Huawei** el chequeo del medidor corre en `monitor-huawei.service.ts` con la
serie del mes que ya vino en la misma llamada. Si FusionSolar ya marcó otra
alerta (por ejemplo `ERROR_DISPOSITIVO`, que es justo lo que declara cuando el
medidor anda mal), **no se la pisa** —hay una incidencia abierta por planta y un
diagnóstico nuevo cerraría el anterior— pero el texto del medidor se **suma al
detalle** ("Además: exportó más de lo que generó…"). No corre si la planta no
generó o si la API no contestó. `SIN_EXPORTACION` no está implementado para
Huawei.

## Permisos

Todo el monitoreo usa `EXPERIENCIA_CLIENTES`: `VIEW` para las tres vistas y la
serie diaria, `CREATE` para "Revisar ahora", `EDIT` para revisar / descartar /
silenciar. Adentro quedan ADMIN, ASESOR_COMERCIAL, POSTVENTA y EXPERIENCIA_SOLAR;
afuera INGENIERIA, OPERACIONES, FINANZAS y CLIENT.

**No se usan las acciones `COMPLETE` ni `DELETE` a propósito**: no hay nada
irreversible ni nada que salga hacia el cliente. Como consecuencia, la
funcionalidad no necesitó un seed de permisos nuevo ni agrega pasos al deploy.

## Reglas y decisiones

- **Se evalúa siempre el día anterior, nunca el de hoy.** El datalogger se
  alimenta del inversor y sólo transmite con luz solar (~08:00–18:30), así que el
  día en curso está incompleto por definición hasta la tarde.
- **La falta de comunicación se mide en 36 h, no en 24.** Con el cron a las
  08:00, un equipo sano transmitió ayer 18:30 (13,5 h) y uno muerto anteayer
  lleva 37,5 h. Con 24 h, cualquier día nublado de arranque tardío daría falso
  positivo. Ese margen es lo que permite correr el cron temprano sin que las
  plantas sanas —que a esa hora todavía no transmitieron— aparezcan como caídas;
  lo que no conviene es correrlo de madrugada, donde la ventana se acorta de más.
- **El umbral de generación es 0,5 kWh y es intencionalmente bajísimo.** En
  Uruguay una planta sana da más que eso incluso el peor día nublado de junio;
  sólo da cero si algo está roto. Por eso el criterio funciona igual en invierno
  que en verano, sin comparar contra ningún histórico.
- **Alerta al primer día sin generar** (`FV_MONITOR_DIAS`, default 1). Es la
  configuración más sensible y fue una decisión explícita: se acepta algún falso
  positivo con tal de no perder días de generación.
- **"Ver la planta" y "estaba mal la alerta" son cosas distintas.** *Marcar
  revisada* no cierra la incidencia: sigue abierta hasta que la planta genere.
  *Descartar* sí la cierra y **exige un motivo**, porque sin él es indistinguible
  de esconder el problema.
- **Silenciar es siempre hasta una fecha, nunca para siempre.** Un silencio
  permanente se olvida y deja la planta sin vigilar sin que nadie se entere. Para
  "no mirarla nunca más" ya existe `ignorada` en la planta Growatt.
- **La API de Growatt no tiene endpoint de alarmas.** No existen
  `inverter/alarm` ni `device/fault` en la Open API v1. El detalle de la falla
  sale de `tlx_last_data`, y por eso se pide sólo para plantas sospechosas.

## Casos borde

- **Plantas sin fecha de habilitación.** 32 de las 44 plantas vinculadas (73%) no
  tienen ninguna de las cuatro señales canónicas de habilitación UTE: son clientes
  viejos, muchos cargados como generadores livianos por CSV, que nunca pasaron por
  el pipeline de etapas. Con sólo esa cascada, el monitoreo las daba a todas por
  "esperando habilitación" y no alertaba nunca. Por eso `resolverOperativaDesde()`
  agrega un último escalón: `ReporteFvConfig.mesInicio`, el mes desde el que se le
  manda el reporte. Si le reportamos desde tal mes, la planta genera desde tal mes.
- **Sin ninguna de las dos señales, la planta queda silenciada.** Es lo correcto
  para una instalación que todavía no arrancó, y es preferible a alertar mal.
- **Temporal o corte general.** Si el 40% o más de la flota aparece sin generar el
  mismo día (`FV_MONITOR_ALERTA_MASIVA_PCT`), se asume un evento general: **no se
  abren incidencias individuales** y el mail cambia de tono. Evita el peor modo de
  falla del sistema, que es mandar 60 alertas de pánico un día de tormenta.
- **Growatt caído o token vencido.** Si más del 30% de las plantas no se pudo
  consultar (`FV_MONITOR_ERROR_MASIVO_PCT`), la corrida queda en `ERROR`, **no se
  abre ni se cierra ninguna incidencia** y sale un único mail avisando. Las pocas
  plantas que sí respondieron no son muestra de nada.
- **Una incidencia sólo se cierra si esa planta se evaluó con éxito**, nunca por
  omisión. Si no, una caída de la API "arreglaría" todas las plantas rotas.
- **El rate limit de Growatt es mucho más duro de lo que dice su documentación.**
  Medido contra la API real: una corrida a ~1,4 req/s hizo que 40 de 44 plantas
  fallaran con `error_code 10012`. De ahí que la concurrencia por defecto sea 1 y
  que el backoff ante 10012 sea de segundos (4 s × intento, hasta 20 s) en vez de
  los milisegundos que se usan para el resto de los errores. Una corrida completa
  sobre 44 plantas tarda unos 2,5 minutos.
- **Si cambia el diagnóstico** (volvió el wifi pero el inversor sigue muerto) se
  cierra la incidencia anterior y se abre una nueva. Es información, no ruido.

### Plantas Huawei en el monitoreo

Desde el 8 de agosto de 2026 el monitoreo diario cubre también las plantas
Huawei. Corren en la misma corrida y alimentan **las mismas incidencias**, así
que el mail y el listado de incidencias muestran las dos marcas juntas.

- El diagnóstico vive aparte, en `monitor/diagnostico-huawei.ts`, porque las
  señales de entrada son distintas: en Growatt hay que **inferir** la falla
  ("comunica pero no genera"), mientras que FusionSolar la **declara** con
  `real_health_state`. Forzar las dos en una función obligaría a inventar campos
  vacíos de los dos lados.
- Traducción: `2` → `ERROR_DISPOSITIVO`, `1` → `SIN_COMUNICACION`, `3` + sin
  generar → `SIN_GENERACION`. **El `1` no es planta rota**: es el inversor sin
  llegar a internet, y el detalle del mail lo aclara.
- Cuesta **2 requests para toda la flota Huawei** (serie diaria del mes + estado
  actual), contra ~2 por planta en Growatt. Por eso no tiene corrida propia ni
  concurrencia.
- Corre **al final y aislado**: si FusionSolar está caído no arruina la corrida
  de las ~150 plantas Growatt. Y **no corre si la de Growatt se rompió**: en ese
  escenario no se toca ninguna incidencia de ninguna marca.
- De paso guarda la generación **y la exportación** diarias en
  `ReporteFvGeneracionDiaria` con fuente `HUAWEI`, que es lo que alimenta el
  gráfico día a día del portal. Sale gratis: la serie ya vino en la misma
  llamada (`ongrid_power`). La exportación se guarda con
  `guardarExportacionHuawei()` sólo si el medidor reportó algo ese día (consumo
  o exportación > 0): el cliente de Huawei convierte un campo ausente en 0, y
  sin ese filtro una planta sin medidor (Fiermarin) quedaría como "exporta 0"
  en vez de "no medimos". Hasta el 8-oct-2026 la exportación diaria no se
  guardaba (sí la mensual de la ingesta); los meses anteriores se rellenan con
  `scripts/reportes-fv/backfill-huawei-diaria.ts --desde YYYY-MM`, que también
  completa la generación de meses que el monitoreo nunca trajo (sólo pide el
  mes en curso). Verificado contra la factura UTE de Estilo (16/08–16/09):
  472 kWh de "Activa Saliente" en la factura, 472,45 kWh en la serie diaria.
- `FvIncidencia` tiene ahora **dos FK nullables** (`growattPlantId`,
  `huaweiPlantId`) con un CHECK que exige exactamente una, más un índice único
  parcial propio para Huawei — el gemelo del de Growatt, contra corridas
  concurrentes duplicadas.

**Vinculación:** el panel tiene el modal "Plantas Growatt" pero **no hay
equivalente para Huawei**: el catálogo se sincroniza y se vincula con
`scripts/reportes-fv/sync-huawei.ts`. En la práctica molesta poco, porque el
alcance es por empresa y las plantas nuevas entran solas — pero si aparece una
que el matcheo por nombre no resuelve (pasó en producción con Barenof, que tiene
el proyecto original y una ampliación `-A1`), hay que vincularla por script.

**Limitación conocida:** la tabla de plantas del panel de Monitoreo sigue
listando sólo las Growatt; las incidencias Huawei aparecen en la lista de
incidencias y en el mail, pero la planta no tiene fila propia. Silenciar una
planta Huawei tampoco tiene botón todavía (los campos existen en el modelo).


## Archivos

- Backend: `server/src/services/reportesFv/monitor/` — `diagnostico.ts` (puro),
  `habilitacion.ts` (puro), `monitor.service.ts`, `incidencias.service.ts`,
  `panel.service.ts`, `digest.email.ts`, `monitor.job.ts`, `config.ts`, `dias.ts`.
- Cliente Growatt: `growatt/client.ts` — `listarDispositivos()`, `estadoInversor()`.
- Endpoints: `server/src/routes/reportes-fv.routes.ts`, sección "Monitoreo diario".
- Frontend: `client/src/modules/clientes/pages/MonitoreoFvPanel.tsx`,
  `components/MonitorPlantaDrawer.tsx`, `client/src/api/monitorFv.api.ts`.
- Scripts: `scripts/reportes-fv/correr-monitor.ts` (corrida manual),
  `backfill-generacion-diaria.ts`, `spike-growatt-estado.ts` (one-off, descartable).
- Tests: `npm run test:fv-monitor`.

## Variables de entorno

| Variable | Default | Qué hace |
|---|---|---|
| `FV_MONITOR_ENABLED` | `true` | `false` no agenda el cron |
| `CRON_FV_MONITOR` | `0 8 * * *` | Expresión cron (timezone America/Montevideo) |
| `FV_MONITOR_EMAIL` | `nmachin@voltia.com.uy` | Destinatarios del digest, separados por coma. Tienen que ser usuarios internos vivos: el digest se manda como `internal` |
| `FV_MONITOR_EMAIL_ENABLED` | `true` | `false` corre pero no manda mail |
| `FV_MONITOR_CONCURRENCIA` | `1` | Plantas en paralelo |
| `FV_MONITOR_DIAS` | `1` | Días sin generar para alertar |
| `FV_MONITOR_KWH_MIN` | `0.5` | kWh por debajo de los cuales el día no cuenta |
| `FV_MONITOR_HORAS_SIN_COMS` | `36` | Horas sin dato para dar el equipo por caído |
| `FV_MONITOR_DIAS_GRACIA` | `3` | Gracia tras la habilitación |
| `FV_MONITOR_ALERTA_MASIVA_PCT` | `0.4` | Umbral de "esto es el clima" |
| `FV_MONITOR_ERROR_MASIVO_PCT` | `0.3` | Umbral de "la corrida no vale" |

---

---

# Vista de energía: generación y consumo (como la aplicación de Growatt)

## Para qué existe

Para que el equipo y el cliente vean la generación y el consumo de la planta sin
entrar a la aplicación del inversor. Replica la pantalla "Poder | Energía" de la
aplicación de Growatt: pestañas **Hora**, **Día**, **Mes** y **Año**, con el
resumen de autoconsumo, exportado e importado.

Nació el 13-oct-2026. Se verificó contra la aplicación de Growatt con Rafael
Ricca: el 12-oct dio producción 21,4, consumo 29,2, importado 15,9, exportado
8,1 y autoconsumo 13,3 kWh, igual que la aplicación, y el mes del 1 al 12
(394,7 kWh de producción y 303,7 de consumo) también.

## Cómo se usa

- **Ficha del cliente** (`ClienteFichaPage.tsx`): sección "Generación y consumo",
  a todo el ancho, entre las dos columnas y "Comentarios y archivos". Aparece
  solo si el proyecto tiene una planta Growatt o Huawei vinculada y no ignorada
  (`tienePlantaMonitoreo`, que arma `getClienteFicha()`).
- **Portal de Voltia**, en el **Inicio** una vez que el cliente está habilitado
  (`PortalInicio.tsx` → `PortalEnergiaPlantas.tsx`; ver capítulo 10, *El Inicio
  del portal*): una vista por planta del cliente, con el nombre si tiene más de
  una. Hasta el 28-oct-2026 estaba en *Mis reportes solares*.
- **Arriba de las pestañas, el flujo de "ahora"** (`FlujoEnergia.tsx`), como la
  pantalla principal de la aplicación de Growatt: paneles arriba, inversor al
  centro, la red de UTE a la izquierda y la casa a la derecha, cada uno con su
  potencia en kW. Cada línea es un "caño" que se ilumina con el color del flujo
  cuando pasa energía: adentro corre un punteado y viajan dos flechas con
  chispas (SVG `animateMotion`, con un filtro de brillo de id único por planta)
  en el sentido del flujo (paneles → casa, y hacia UTE al vender o desde UTE al
  comprar), más rápido cuanto más potencia (de 2,7 a 0,9 s por recorrido). Por
  debajo de 30 W la línea queda gris y quieta. La cantidad de flechas
  (`FLECHAS`) la eligió Nicolás mirándola: tres se amontonaban, una quedaba vacía. Debajo, lo producido y consumido en el día.
  Se ve en la ficha y en el portal, en cualquier pestaña.
- **Hora**: la curva del día (W cada 5 minutos, dibujada en kW). Producción como
  área, consumo, exportado e importado como líneas. Navegación por día; en el
  día de hoy, "Datos de Growatt hace X" y **Actualizar**.
- **Día / Mes / Año**: barras de producción, consumo y exportado (el importado
  está en el tooltip, la tabla y el resumen, como en la aplicación de Growatt).
- La leyenda apaga y prende series; **Ver tabla** muestra los números (en Hora,
  cada 30 minutos).
- Abajo, dos barras: producción repartida en autoconsumo y exportado, y consumo
  repartido en autoconsumo e importado.

## Cómo funciona

**El flujo de "ahora" no es un dato en vivo.** Es el último tramo de 5 minutos
de la curva de hoy: usa la misma consulta que la pestaña Hora (misma clave de
caché, así no se le pide dos veces a Growatt) y se refresca sola cada 5 minutos.
Muestra la hora del tramo; si tiene más de 20 minutos de atraso dice "Último
dato" y que el inversor no mandó datos después. Comprar o vender sale de
`deRed`/`aRed` del tramo (el mayor de los dos, si pasa de 30 W). Sin medición
de consumo (`origenMedicion` null) muestra solo los paneles y lo aclara; sin
curva (Huawei, por ahora) no se muestra. Paneles + compra no siempre da
exacto el consumo: son tres mediciones distintas del mismo tramo. La animación
se apaga si el sistema operativo pide "reducir movimiento".

**Una sola pieza, dos fuentes.** `components/energia/EnergiaPlanta.tsx` recibe
`fuentes: FuentesEnergia` (`api/energiaFv.api.ts`): `fuentesInternas(projectId)`
para la ficha y `fuentesPortal(projectId)` para el portal. El servicio es el
mismo: `services/reportesFv/energia/curva.service.ts`.

**Hora — de Growatt al abrir, y guardada.** `obtenerCurvaDia(projectId, dia)`:

1. Si ya hay `FvCurvaDia` del día y está `completo`, o es el día en curso y tiene
   menos de 5 minutos, devuelve eso.
2. Si no, la pide a Growatt (`pedirYGuardar`): por cada inversor de la planta,
   `muestrasInversorDelDia()` — `POST device/tlx/tlx_data` para los MIN (tipo 7)
   o `device/max/max_data` para los MAX (tipo 4) —, paginado de a 100 (más da
   error 10013), ~3 páginas por día. Todas las consultas de curva del proceso
   pasan por **una fila** (`enFila` en `growatt/client.ts`) con
   `GROWATT_PAUSA_CURVA_MS` (2 s) entre una y otra: la ficha, el portal y el
   guardado nocturno pueden pedir a la vez, y con ~1,3 s Growatt devuelve vacío
   o 10012. Si una página vuelve vacía a mitad del día (Growatt a veces corta
   así, sin error), `paginasDelDia` tira error en vez de devolver el día a
   medias, y los registros repetidos entre páginas se descartan.
3. Si el inversor no trae la medición (MAX, o MIN al que no le llega el medidor),
   pide el medidor aparte: `resolverMedidor()` (caché del monitoreo) y
   `muestrasMedidorCurva()` (`device/ammeter/meter_data`, paginado de a 100).
4. `armarCurva()` (`energia/curva.ts`, puro y con tests) junta todo en tramos de
   5 minutos y calcula los totales. Se guarda en `FvCurvaDia`. Si el día está
   cerrado, sus totales van además a `ReporteFvGeneracionDiaria`
   (`guardarTotalesDelDia`), que es de donde salen Día, Mes y Año.

**Hora en las plantas Huawei** (desde el 18-dic-2026, `pedirYGuardarHuawei`):

- Los equipos salen de `getDevList` (`equiposDePlanta()`, en memoria 24 h).
  Inversores = `devTypeId` 1 o **38** (los residenciales son 38, no 1); medidor
  = 47.
- La curva sale de `getDevFiveMinutes` (`muestrasInversoresHuawei()` y
  `muestrasMedidorHuawei()` en `huawei/client.ts`): trae el **día de Uruguay
  entero, noche incluida**, cada 5 minutos. Por eso no se completa la noche.
- Inversor: `active_power` en **kW** y `day_cap` (producción del día, se
  reinicia a la medianoche). Medidor: `active_power` en **W, positivo = exporta,
  negativo = compra** (verificado con Jorge Álvarez), y `active_cap`, contador
  acumulado de lo exportado: lo del día es cuánto subió.
- `armarCurvaHuawei()` (`curva.ts`, con tests): consumo = producción + compra −
  exportado, tramo a tramo. Totales: producción del `day_cap`, exportado del
  contador, compra integrando la curva. `origenMedicion` = `INVERSOR` (el
  medidor va al inversor).
- Sin medidor, o con un medidor que **todavía no comunica** (failCode 20046,
  Miguel González al agregarlo): queda solo la producción, sin la noche, y el
  día no se cierra, para que el consumo aparezca cuando Huawei lo dé.
- Las consultas de curva Huawei pasan de a una (`huaweiEnFila`): dos seguidas
  dan failCode 407.
- Los totales **no** van a `ReporteFvGeneracionDiaria`: la serie diaria la
  carga la ingesta con `getKpiStationDay`, que es el total oficial.
- `curva_horaria` del conector usa la misma curva para las dos marcas.
- **Qué tan al día está**: medido el 19-dic-2026 a las 21:24 con Jorge Álvarez, el
  último registro de 5 minutos era de las 21:20. El flujo animado ("Ahora") usa
  el último tramo de la curva, así que en Huawei también se ve casi en vivo; la
  curva de hoy se refresca si tiene más de 5 minutos, como en Growatt.
- **Respaldo por hora** (desde el 19-dic-2026): si `getDevFiveMinutes` falla o
  viene vacío, la curva se arma con `getKpiStationHour` (`horasDeEstacion()` y
  `armarCurvaHuaweiPorHora()`, con test): un punto por hora con la potencia media
  (kWh × 1000), la exportación solo en el total y sin consumo ni compra (esa
  consulta no los da), y el día queda sin cerrar para volver a probar.

Un mismo día de una planta no se pide dos veces en paralelo (`enCurso`). Los
equipos de la planta se leen del caché del monitoreo (`GrowattDevice`); si no
están, se piden una vez y se guardan (`guardarDispositivos`).

**Dos formas de medir el consumo** (`origenMedicion`):

- `INVERSOR` (MIN con el medidor conectado): cada registro trae `pacToLocalLoad`
  (consumo), `pacToUserTotal` (de la red) y `pacToGridTotal` (a la red). Curva
  completa de noche solo en los equipos que siguen prendidos; la mayoría se apaga
  sin sol (ver *La noche*).
- `MEDIDOR` (MAX, o MIN cuyo medidor no reporta): el medidor da `activePower`,
  que **es solo lo que se toma de la red: al exportar marca 0, no negativo**. Lo
  exportado se deduce de cuánto sube `reverseActiveTodayEnergy`, que avanza de a
  0,1 kWh (1,2 kW de salto en 5 minutos), así que se promedia en una ventana de
  30 minutos. Consumo = producción + red − exportado. La pantalla avisa que la
  curva es aproximada; los totales son exactos.
- `null`: sin medidor, o medidor que no le llega al inversor (todo en 0 en el
  día). Consumo, red y exportado quedan null y la pantalla lo dice. Caso real:
  Pablo Stratta.

**La noche** (`energia/noche.service.ts`, modelo `FvNoche`, `completarNoche()`
en `curva.ts`). El datalogger se alimenta del inversor: en la mayoría de las
plantas (55 de las 66 con medición, contadas el 3-nov-2026) deja
de mandar datos al atardecer y vuelve al amanecer. Los contadores del inversor
**no suman la noche**, ni los "de hoy" ni los totales (`elocalLoadTotal` queda
igual de 19:30 a 05:40). El medidor sí la cuenta, en `meter_data`, y la informa al
amanecer: **su primer `positiveActiveTodayEnergy` del día es todo lo comprado
desde su último dato de ayer**, no desde la medianoche. Se verificó de dos formas:

- Yamandú Ramos, 3 días seguidos: último − primero del medidor = lo que dice el
  inversor, exacto (por ejemplo 13,1 − 6,6 = 6,5).
- Yamandú Ramos, 3 noches, con el contador total del historial del medidor en la
  web (`/device/getMeterHistory`, `activeEnergy`): lo que sube durante la noche es
  igual al primer valor del día (6,6 / 11,0 / 6,0 kWh).
- Susana Guerrico, octubre: el medidor suma 380 kWh comprados, la factura de UTE
  383 y el inversor 144.

**El medidor no tiene registros de noche en ningún lado**: ni la Open API, ni el
gráfico ni el historial de la web traen filas entre el atardecer y el amanecer.
Sigue contando, pero se lee a través del datalogger, que está apagado. Por eso de
la noche hay un total y no una curva.

La corrida del monitoreo de las 8, después de las curvas de ayer, guarda en
`FvNoche` la noche que terminó hoy y la de ayer (`reconstruirNoches()`; se apaga
con `ENERGIA_NOCHE=false`). Se salta las plantas que reportan de noche, un primer
dato después de las 11 (estuvo sin comunicar) y huecos de menos de 2 o más de 20
horas. Son hasta 3 consultas por planta, con perpage=1.

La curva guardada **no cambia**: `obtenerCurvaDia()` agrega los tramos al leerla,
con la potencia promedio de la noche y `estimado: true`. **Es un promedio: se sabe
cuánto, no a qué hora.** Un termotanque de madrugada se ve como un consumo parejo.
Un día usa dos noches: la que termina ese día y la que termina el siguiente,
repartidas por horas (por eso lo de la tarde de hoy aparece recién mañana). El
flujo de energía usa el último dato real, nunca un tramo estimado.

Con medidor en el inversor, el kWh de la noche se suma al consumo y a la compra
del día (`actualizarTotalesConNoche()`, en `ReporteFvGeneracionDiaria`; se puede
repetir porque parte de los totales de la curva). Con medidor aparte no se suma:
ese contador ya la trae, aunque quede en el día en que amanece. **Limitación:** el
medidor marca más exportación que el inversor (Guerrico, octubre: 378 contra
331 kWh) y esto no lo corrige: la exportación sigue saliendo del inversor. Para ir
hacia atrás, `scripts/reportes-fv/backfill-noches.ts`.

**Los totales del día** (`totalDelContador`). Salen de los contadores "de hoy"
del equipo (`eacToday`, `elocalLoadToday`, `etoUserToday`, `etoGridToday`; en el
medidor, `positiveActiveTodayEnergy` y `reverseActiveTodayEnergy`), que es lo
que muestra Growatt. Tienen tres trampas:

- En los MIN **se reinician cuando el inversor arranca con el sol, no a la
  medianoche**: entre la medianoche y el amanecer arrastran el valor de ayer (y
  el de consumo sigue sumando la noche). A la 1 de la mañana el "hoy" de Belora
  decía 18,9 kWh de producción, con la curva en 0.
- **Si el equipo se reinicia a mitad del día**, el contador vuelve a cero y el
  último valor se queda corto. Ricca, 10-oct: el contador decía 7,6 kWh y la
  curva integraba 36.
- Bajas chicas por redondeo.

Por eso no se toma el último valor: se **suman los aumentos entre muestras
consecutivas**, y en un reinicio el valor nuevo cuenta entero
(`lecturasDelContador`). Lo único que no se sabe es si el primer valor del día
es de hoy (contador que arrancó a la medianoche) o arrastre de ayer: de las dos
lecturas (contándolo o no) se toma la más cercana a la curva integrada, y si
ninguna se le parece (más de 25 % y más de 1 kWh) se usa la curva. Así entra
también el consumo de la madrugada. Lo encontró la revisión del 13-oct.

Dos detalles que costaron:

- **La curva integrada se calcula por tramos de 5 minutos**, no sumando
  registros: algunos inversores mandan más de uno por tramo (Ricca, 194 en un
  día), y sumarlos crudos daba 48 kWh en vez de 36.
- **El medidor aparte (MAX) se toma tal cual, sin árbitro**: se reinicia a la
  medianoche, pero no reporta de noche. La primera muestra de Ricca es de las
  06:16 y ya trae 10,9 kWh importados desde la medianoche; compararla con la
  curva (que no tiene la noche) la descartaba como arrastre.

**Un día se da por cerrado** (`completo`) recién 2 horas después de terminar: el
datalogger a veces sube los últimos registros con atraso. Y **no se cierra**
—queda para volver a pedirse— si algún inversor falló o no devolvió registros,
o si la planta tiene medidor y no se pudo leer (o volvió vacío): quedaría
guardado incompleto para siempre. Un inversor que falla no tira abajo la curva
(se muestran los demás); solo si fallan todos se devuelve error.

**La generación de la serie diaria no se pisa.** La escribe el monitoreo con el
total de la planta, o alguien a mano; la curva solo la crea si falta y escribe
la medición (consumo, importación, exportación). Si el consumo sale del medidor
aparte, se recalcula con la generación guardada (generación + red − exportado)
para que el día cierre consigo mismo.

**Plantas sin medidor**: se recuerdan 24 horas en memoria (`sinMedidor`) para no
preguntar la lista de equipos en cada apertura.

**No se pide un día anterior al primer dato de la planta** (primera fila de la
serie diaria): cada pedido son 3 a 6 consultas y dejaría un día vacío.

**Día / Mes / Año — de lo guardado, sin llamar a Growatt.**
`obtenerDiasDelMes` lee `ReporteFvGeneracionDiaria`. `obtenerMesesDelAnio` y
`obtenerAnios` usan la lectura mensual (`ReporteFvLectura`, la de los reportes
FV) cuando existe y, si no (el mes en curso), la suma de los días. En las sumas,
**el consumo y la red solo se suman si todos los días con producción los
tienen**: un total con días faltantes subestimaría el consumo. El resumen trae
`cobertura` (días o meses con producción y cuántos con consumo), y la pantalla
distingue "esta planta no mide el consumo" (0 de N) de "el consumo está medido
en N de M días" (antes de esta función, o días en que falló el medidor). Ojo: en
Mes, un mes con lectura mensual oficial muestra esa, que puede no coincidir con
la suma de sus barras de Día.

**De noche, solo.** El cron del monitoreo (`monitor.job.ts`), después del
digest, corre `guardarCurvasDelDia(ayer)` para todas las plantas Growatt
vinculadas, de a una y con pausa (~4 consultas por planta). Así el historial se
arma sin que nadie abra la ficha. Se apaga con `ENERGIA_CURVA_NOCTURNA=false`.

**Huawei.** No hay curva por hora todavía (`obtenerCurvaDia` responde
`disponible: false` con el motivo). Día, Mes y Año sí: la serie diaria de
FusionSolar (`serieDiariaDelMes`) ya traía consumo e importación, y desde esta
versión `guardarExportacionHuawei()` los guarda además de la exportación.

**Relleno hacia atrás**: `server/prisma/scripts/backfill-curvas-energia.ts
--desde AAAA-MM-DD [--hasta] [--proyecto]`. Saltea los días ya cerrados, así que
se puede cortar y volver a correr. Todas las plantas por 30 días son unas 2.000
consultas: más de una hora.

**Colores**: producción ámbar y consumo azul (los del portal), exportado verde
agua e importado naranja. Son los pasos claros y oscuros de la paleta de
referencia de visualización, validados contra daltonismo y contraste sobre el
fondo de Voltia PM (`#0b1d33`). Se definen como variables en `.energia-viz` y
cambian solos con el tema claro (`:root.light`).

## Permisos

| Endpoint | Permiso |
|---|---|
| `GET /reportes-fv/generadores/:projectId/energia/{curva,dias,meses,anios}` | `EXPERIENCIA_CLIENTES:VIEW` |
| `GET /client/energia/plantas` y `/client/energia/:projectId/{curva,dias,meses,anios}` | `PORTAL_CLIENTE:VIEW` + que la planta sea del cliente (`plantaDelCliente`) |

El portal aplica la misma regla que el gráfico diario: planta Growatt o Huawei
no ignorada, y si se le apagó el reporte mensual (`reporteFvConfig.habilitado =
false`) no ve el detalle. Un cliente que pide la planta de otro recibe 404
("no existe o no es tuyo"). En el portal **no hay "Actualizar"** y el parámetro
`forzar` se ignora: un cliente no puede disparar consultas a Growatt a voluntad.

## Reglas y decisiones

- **No se consulta en segundo plano cada 5 minutos.** Con ~60 plantas sería una
  consulta cada 5 segundos, en el borde de lo que Growatt tolera, y la curva
  entera del día viene en una tanda. Se pide al abrir, como hace la aplicación
  de Growatt.
- **Los totales mandan sobre los puntos sueltos.** La curva del medidor aparte
  toma la muestra que cae en cada tramo; Growatt la promedia a su manera, así
  que un punto puede diferir (Ricca 12-oct 07:15: 1,42 kW importados contra
  0,93 en la aplicación). Los totales del día coinciden.
- **El dibujo se suaviza** (promedio móvil de 15 minutos, `suavizar()` en el
  componente); el tooltip muestra el valor real del tramo.
- El eje de Hora muestra solo las horas con datos, con un mínimo de 8 horas.

## Vinculación automática de plantas (cada 15 días)

Una planta que genera en Growatt o Huawei sin estar vinculada a un proyecto queda
fuera del monitoreo y de los reportes. Decisión de Nicolás (27-oct-2026): eso no
puede pasar; lo contrario (un proyecto todavía sin planta) sí.

`vinculacion-automatica.job.ts` → `startVinculacionPlantasJob()` corre los días
**1 y 16 a las 09:00** de Uruguay (`CRON_PLANTAS_VINCULACION`; se apaga con
`PLANTAS_VINCULACION_AUTO=false`):

1. Sincroniza los catálogos de Growatt (`sincronizarPlantas()`) y Huawei
   (`sincronizarPlantasHuawei()`). Si una API falla, sigue con lo que ya hay y lo
   dice en el mail.
2. Toma las plantas sin proyecto y no ignoradas, y las empareja con
   `emparejarPlantas()` (`vinculacion-automatica.ts`) contra **todos** los
   proyectos no borrados, no solo los habilitados: una obra en curso también
   puede tener planta.
3. Vincula sola con `vincularPlanta()` / `vincularPlantaHuawei()` (queda en la
   auditoría a nombre del primer ADMIN, porque no hay usuario de sistema) solo si
   se cumplen las tres condiciones: el nombre normalizado (sin tildes,
   mayúsculas ni espacios de más) es **igual** al del cliente, hay **un solo**
   proyecto con ese nombre y ese proyecto **no tiene ninguna planta**, de ninguna
   marca.
4. Manda un mail a `PLANTAS_VINCULACION_EMAIL` (por defecto
   `nicolas@voltia.com.uy`) con las que vinculó y las que quedaron sin proyecto,
   cada una con su motivo. Si no hay nada que contar, no sale mail.

**Por qué tan estricto:** vincular mal es peor que no vincular, porque la planta
equivocada alimenta los reportes de otro cliente. El caso que lo definió: hay una
planta Growatt llamada "Álvaro Garcia" que no es la suya (la de él está en
Huawei); con la regla "sin planta de la misma marca" se la habría vinculado. Un
nombre parecido pero no igual ("Coviteja 1 (mono)" contra "COVITEJA Mono") y el
segundo inversor de un mismo cliente ("Gastón de Leon 2") también van al mail:
`GrowattPlant.projectId` es único, así que un proyecto tiene una sola planta por
marca.

**Para que una planta deje de aparecer en el mail** hay que vincularla a mano o
marcarla como ignorada en el modal "Plantas Growatt". El mail se repite cada 15
días mientras siga sin resolver.

## Casos borde

- **Planta vinculada en Growatt pero sin proyecto**: no aparece en ninguna ficha.
  Al 13-oct, Rafael Ricca y Pablo Stratta estaban así en producción.
- **Un mismo equipo listado dos veces** con tipos distintos (Ricca: tipo 1 y 4
  con el mismo número de serie): al guardar los equipos se ordenan para que
  quede el de curva.
- **Inversores de otros tipos** (no 7 ni 4): "Growatt no da la curva de este
  modelo de inversor".
- **Varios MIN en la misma planta**: la producción se suma; la medición del
  medidor se toma del mayor (todos ven el mismo medidor).
- **Rate limit**: si Growatt corta, la pantalla dice que se pruebe en un minuto.
  El reintento del cliente HTTP espera hasta 20 s por intento, así que un
  pedido que falla puede tardar.
- **El script de relleno corre en otro proceso**: la fila de consultas no lo
  cubre. No largarlo cerca de las 8, cuando corre el monitoreo.
- **Huawei**: ver *Hora en las plantas Huawei* más abajo.
- **Pendiente, no resuelto**: `FvCurvaDia` no guarda de qué planta salió. Si una
  planta estuvo vinculada al proyecto equivocado y se corrige, las curvas ya
  cerradas quedan en el proyecto: hay que borrarlas a mano. Y un día que no se
  puede cerrar (medidor que falla siempre) se vuelve a pedir en cada apertura,
  sin tope.

## Archivos

| Qué | Dónde |
|---|---|
| Lógica pura y tests | `server/src/services/reportesFv/energia/curva.ts`, `curva.test.ts` |
| Servicio | `server/src/services/reportesFv/energia/curva.service.ts` |
| Consultas a Growatt | `growatt/client.ts` → `muestrasInversorDelDia()`, `muestrasMedidorCurva()` |
| Rutas | `routes/reportes-fv.routes.ts`, `routes/portal.routes.ts` |
| Pantalla | `client/src/components/energia/EnergiaPlanta.tsx`, `components/portal/PortalEnergiaPlantas.tsx` |
| Relleno | `server/prisma/scripts/backfill-curvas-energia.ts` |

## Variables de entorno

| Variable | Default | Para qué |
|---|---|---|
| `GROWATT_PAUSA_CURVA_MS` | 2000 | Pausa entre páginas y equipos al pedir una curva |
| `ENERGIA_CURVA_NOCTURNA` | (prendido) | `false` apaga el guardado de la curva de ayer en el cron del monitoreo |

---

# Ingesta de generadores Huawei (FusionSolar)

## Para qué existe

Seis clientes tienen inversor Huawei en vez de Growatt. Hasta agosto de 2026 sus
lecturas se cargaban a mano todos los meses, y en la práctica se atrasaban o se
copiaban de un mes al otro. Esta ingesta trae generación, consumo y exportación
de la Northbound API de FusionSolar y las escribe en la misma
`ReporteFvLectura` que usa Growatt, así que el cálculo, el PDF y el portal no se
enteran de la marca del inversor.

## Cómo se usa

Nada nuevo en la UI: el generador se marca con **Origen de datos = Huawei /
FusionSolar** y el resto del circuito (recalcular, emitir, enviar) es el de
siempre. El listado de Reportes FV filtra por ese origen.

La ingesta corre sola con el cron mensual de los días 2, 4 y 6, después de la de
Growatt. El botón "Traer todo de nuevo" del panel también la dispara.

Para el catálogo y la vinculación hay un script:

```bash
docker compose exec server npx tsx scripts/reportes-fv/sync-huawei.ts            # lista y sugiere
docker compose exec server npx tsx scripts/reportes-fv/sync-huawei.ts --vincular # aplica
docker compose exec server npx tsx scripts/reportes-fv/sync-huawei.ts --ingerir 2026-07
```

Sin `--vincular` sólo muestra qué haría: vincular la planta al proyecto
equivocado le manda a un cliente el consumo de otro, así que se confirma a mano.

## Cómo funciona

Autenticación por **sesión**, no por token fijo: `POST /thirdData/login` con el
usuario Northbound devuelve una cookie `XSRF-TOKEN` que dura unos 30 minutos y
viaja como header. `client.ts` la cachea 20 minutos y la renueva sola; los
errores llegan con **HTTP 200 y `failCode` en el body**, no con status HTTP.

El corazón es `getKpiStationDay`, que devuelve **el mes entero de hasta 100
plantas en una sola llamada**, y por cada día trae generación, consumo,
exportación e importación juntos. Es la diferencia grande con Growatt, donde
consumo y exportación salen del smart meter día por día y fallan seguido. La
ingesta suma los días y guarda los totales.

Se verificó que el `use_power` de Huawei cuadra exacto con la definición de
consumo del sistema (generación − exportación + importación): 7,46 − 0,85 +
30,09 = 36,7.

## Permisos

Ninguno nuevo. La ingesta se dispara desde `POST /reportes-fv/ingesta`
(`EXPERIENCIA_CLIENTES:CREATE`, igual que Growatt) o desde el cron. El catálogo y
la vinculación hoy sólo se tocan por script, no hay endpoint.

## Reglas y decisiones

- **La ingesta no pisa lo que cargó una persona.** A diferencia de Growatt, que
  sólo protege `MANUAL`, acá también se respeta `IMPORT_LEGACY`: son
  estimaciones hechas a mano para meses en que el medidor estaba mal conectado, y
  para esos meses la API tiene *menos* días que la estimación. Sólo `force` las
  reemplaza.
- **Cobertura mínima del 90%** (`HUAWEI_MIN_COVERAGE`). Por debajo se guarda la
  generación pero se descartan consumo y exportación: con días faltantes los
  totales salen incoherentes — mayo de Marianela Indart daba 141 kWh generados
  contra 874 exportados, que es imposible.
- **Sin medidor no es consumo cero.** FusionSolar devuelve `use_power` en 0 todo
  el mes cuando la planta no tiene smart meter (Alejandro Fiermarin). Guardar ese
  0 diría que el cliente no consumió nada y daría un ahorro equivocado; se guarda
  `null` con el motivo anotado.
- **Un mes sin ningún día con datos no genera lectura**, ni siquiera en cero: es
  "no sabemos", no "generó 0". De eso avisa el monitoreo diario.
- **Tabla propia (`huawei_plants`), no un campo `proveedor` en `growatt_plants`.**
  El identificador de Huawei es un string (`"NE=36611488"`) contra el BigInt de
  Growatt, y dispositivos, incidencias y monitoreo ya cuelgan de ese BigInt.
  Unificarlas sería un refactor grande de algo que funciona: los dos catálogos se
  cruzan por `projectId`, que es lo que importa.
- **Si FusionSolar falla, la ingesta de Growatt sigue.** Corre en su propio
  `try/catch` después, porque las ~150 plantas Growatt son el grueso.
- **Capacidad 0 se guarda como null.** FusionSolar deja la capacidad en 0 cuando
  no la cargaron (Estilo, Rodolfo Sosa); 0 no es un dato, es un campo vacío.

## Casos borde

- **`real_health_state = 1` NO significa planta rota**, significa sin
  comunicación. Verificado en campo: Rodolfo Sosa da 1 y la planta está sana — lo
  que falla es el wifi del inversor. Importa para cuando se enganche el
  monitoreo diario.
- **`getAlarmList` está sin verificar.** Era el motivo original de mirar Huawei
  (Growatt no tiene endpoint de alarmas), pero en la única prueba devolvió lista
  vacía, y no se puede distinguir "no hay alarmas" de "el endpoint necesita otros
  parámetros". Hay que reprobarlo con una planta en falla antes de apoyar
  cualquier diagnóstico ahí.
- **El rate limit real no es el documentado.** La doc habla de 1 llamada cada 5
  minutos por interfaz; medido, dos llamadas separadas 177 ms dan `failCode 407` y
  separadas ~2 s pasan siempre. `HUAWEI_PAUSA_MS` está en 2500 y hay backoff.
- **El dominio es regional** y la cuenta existe en uno solo: el nuestro es
  `la5.fusionsolar.huawei.com`. Con el dominio equivocado el login falla sin
  explicar por qué.
- **Plantas parciales por ser nuevas.** La API ya recorta los días a partir de la
  conexión a red (Fiermarin dio 20/20 en mayo, conectado el 12), así que un
  generador que arrancó a mitad de mes no figura como si le faltaran datos.
- **El monitoreo diario todavía no cubre estas plantas**: es sólo ingesta
  mensual. Una planta Huawei caída no dispara incidencia.

## Archivos

- Cliente: `reportesFv/huawei/client.ts` — `listarPlantas()`,
  `serieDiariaDelMes()`, `estadoActual()`.
- Catálogo: `reportesFv/huawei/plantas.service.ts` — `sincronizarPlantasHuawei()`,
  `vincularPlantaHuawei()`, `marcarOrigenHuawei()`.
- Ingesta: `reportesFv/huawei/ingesta.service.ts` — `ingerirPeriodoHuawei()`.
- Script: `scripts/reportes-fv/sync-huawei.ts`.
- Spike descartable con el que se decidió todo esto:
  `scripts/reportes-fv/spike-huawei-fusionsolar.ts`.

## Variables de entorno

| Variable | Default | Para qué |
|---|---|---|
| `HUAWEI_API_USER` | — | usuario Northbound (`voltia_api`) |
| `HUAWEI_API_PASSWORD` | — | su contraseña; sin esto la ingesta no corre |
| `HUAWEI_API_BASE` | `https://la5.fusionsolar.huawei.com` | dominio regional |
| `HUAWEI_PAUSA_MS` | 2500 | pausa entre llamadas |
| `HUAWEI_MIN_COVERAGE` | 0.9 | cobertura mínima del mes |

---

---

# Plan de Protección contra Granizo

## Para qué existe

Registrar y controlar a los clientes que tienen el **Plan de Protección contra
Granizo**: USD 12 por panel por año (IVA incluido) a cambio de que Voltia
reponga, con todo incluido, los paneles que rompa el granizo. Es un **servicio
de reposición de Voltia, no un seguro**. En todo lo que se muestra se dice
*plan*, *anualidad* y *daño por granizo*. En el código quedó el nombre interno
`SeguroGranizo*` / `seguro-granizo`, que no se muestra.

Las reglas salen de las **Condiciones generales del plan** (documento para el
cliente) y de la **guía interna del equipo**. Las dos las aprobó Nicolás el
28-09-2026 y están pendientes de revisión legal.

## Cómo se usa

- **Experiencia Solar → Plan granizo** (`PlanGranizoPage`): la lista de planes
  con indicadores, filtros por estado y los que requieren acción primero.
- **Ficha del cliente** → tarjeta `PlanGranizoCard`: sirve para dar de alta el
  plan y abrirlo (`PlanGranizoModal`). Desde el modal se hace todo:
  - activación: Anexo A firmado, fotos de inicio y número de serie del inversor;
  - anualidades y sus cobros;
  - ampliaciones;
  - daños por granizo;
  - baja.
- **Condiciones y Anexo A** (`PlanGranizoDocSection` →
  `PlanGranizoDocBuilderModal`): está en la tarjeta de la ficha y en la
  subetapa **Contrato** del Onboarding (`StageDrawer`).
- **Vandalismo opcional** (desde el 02-10-2026): casilla **Incluye vandalismo**
  en el generador → `plan.incluyeVandalismo` en el documento (`documento/schema.ts`,
  opcional y sin default: las versiones anteriores validan igual y salen sin
  vandalismo). Con `true`, `template.ts` cambia título ("…contra Granizo y
  Vandalismo", `tituloPlan()`), agrega la definición de vandalismo (terceros,
  sólo paneles, sin robo), lo saca de "Qué no cubre" (y suma ahí los daños del
  propio cliente), agrega la fila **Cobertura** al Anexo A y adapta el Anexo B.
  Mismo precio y mismo trámite, sin denuncia policial. El dato vive sólo en el
  snapshot de la versión del documento (`toLightDto` lo expone para la lista y el
  nombre del PDF); **la póliza no lo guarda**, así que el registro de un daño no
  distingue la causa.
- **Nombre en rojo** cuando el plan está por vencer (≤ 30 días y la anualidad
  siguiente sin pagar), en gracia, suspendido o vencido. Sale en:
  - `PlanGranizoPage`;
  - la lista de Generadores (`ClientesPage`);
  - la barra lateral (`ClientesSidebar`);
  - el encabezado de la ficha (`ClienteFichaPage`).

  El dato viene en `ClienteListItem.planGranizo`, que calcula
  `resumenPlanPorProyecto()`.

## Cómo funciona

**Modelo.**
- `SeguroGranizoPoliza`: uno por proyecto, `projectId @unique`.
- `SeguroGranizoPeriodo`: una anualidad. Tiene `@@unique([polizaId, numero])`
  y su cobro en `financeMovementId`.
- `SeguroGranizoSiniestro`: un daño por granizo, con su gasto de reposición en
  `financeMovementId`.
- `SeguroGranizoAmpliacion`: una ampliación sumada, con su cobro proporcional.
- `PlanGranizoDraft` / `PlanGranizoVersion`: el documento.
- Las fotos de inicio, las fotos de cada daño y el Anexo A firmado son
  `FileAttachment`, distinguidos por `toolSource`:
  `plan-granizo-fotos-inicio`, `seguro-granizo-siniestro` y
  `plan-granizo-anexo`.

**El estado no se guarda: se calcula.** `estado.ts` →
`calcularEstadoPoliza()` es una función pura y tiene tests. Recibe el plan y sus
anualidades, con el pago de cada una leído del `FinanceMovement` vinculado
(`status === PAGADO` y la `fecha` como fecha de pago). Si Finanzas marca cobrado
o borra el movimiento desde Movimientos, el plan lo refleja sin sincronizar nada.

- **Activación:** no cubre sin `anexoFirmadoEn` y sin la primera anualidad
  paga. En el primer año no hay gracia.
- **Carencia** (`coberturaDesdePeriodo()`):
  - Con `sinCarencia` (adhesión con la obra), la anualidad 1 cubre desde la
    puesta en marcha.
  - Con `inicioAlPagar` (cliente existente, o re-adhesión después de una baja),
    el inicio es provisorio hasta el pago y `aplicarPago()` lo fija en pago +
    30 días, con 12 meses desde ahí.
  - En una renovación, si pagó dentro de los 15 días del vencimiento no hay
    corte. Si pagó después, cubre desde pago + 30.
- **Estados visibles:** `PENDIENTE_INICIO`, `PENDIENTE_ACTIVACION`,
  `EN_CARENCIA`, `VIGENTE`, `POR_VENCER`, `EN_GRACIA`, `SUSPENDIDA`, `VENCIDA` y
  `CANCELADA`. `alerta` vale true para los cuatro que pintan en rojo.
- **Renovación** (`renovarPoliza()`): genera la anualidad siguiente **siempre
  desde el vencimiento de la anterior**, aunque ya haya pasado. El precio es el
  vigente en Admin (`precioSeguroGranizoUsdPorPanelAno` de `ProposalDefaults`,
  o 12 si no está cargado). Recuenta los paneles con `resolverCantidadPaneles()`
  (último unifilar de la obra y de sus ampliaciones, o la propuesta publicada),
  salvo que la cantidad se haya cargado a mano.
- **Baja:** anula los cobros pendientes que se pidan y borra las anualidades
  que todavía no arrancaron. Sigue cubriendo hasta el fin del período pago.
  `reactivarPoliza()` hace una re-adhesión si ya no le queda anualidad.
- **Ampliación** (`agregarAmpliacion()`): suma los paneles al plan y a la
  anualidad en curso, para que cuenten en el límite anual. Cobra
  `precio × paneles × meses / 12` hasta el fin de la anualidad en curso; un mes
  empezado cuenta entero (`mesesHasta()`). Si la ampliación es anterior al
  inicio del plan, los paneles entran en la primera anualidad sin cobro aparte.
- **Daños** (`siniestros.service.ts`):
  - Estados `REPORTADO` → `EVALUADO` → `REPUESTO` / `RECHAZADO`.
  - `REPUESTO` exige fecha, paneles repuestos y costo. Crea o actualiza un
    `FinanceMovement` GASTO / `SEGURO_GRANIZO` con `sincronizarGasto()`, y lo
    anula si el daño deja de estar repuesto o se borra.
  - Límite: lo repuesto en la anualidad del evento no puede superar los
    paneles de esa anualidad.
  - `RECHAZADO` exige una causal de `MOTIVOS_RECHAZO` (`plazos.ts`); cada una
    cita la sección de las condiciones.
  - `cubiertoAlEvento` se calcula al registrarlo con `cubiertoEn()` y no
    bloquea la carga.
- **Plazos de un daño** (`plazos.ts` → `calcularPlazosDanio()`):
  - aviso: ≤ 10 días hábiles desde el granizo;
  - inspección: ≤ 10 días hábiles desde el aviso;
  - reposición: ≤ 30 días corridos desde la inspección, 60 si es evento masivo.

  Los días hábiles salen de `utils/business-days.ts`, que todavía no descuenta
  feriados.
- **Documento** (`documento/`): mismo patrón que la proforma (borrador con
  autosave, vista previa y versiones con su PDF en
  `projects/{projectId}/plan-granizo/{versionId}/condiciones.pdf`).
  - La precarga (`buildPlanGranizoDocContext()`) toma los datos del cliente del
    proyecto, y los paneles, el precio, si es instalación nueva o existente,
    el número de serie y si hay fotos, del plan.
  - **Número de serie del inversor**: en una instalación **nueva** queda en
    blanco a propósito (el documento se genera en el onboarding y el inversor
    todavía no existe). En una **existente**, si el plan no lo tiene cargado, se
    toma de Growatt (`seriesInversorGrowatt()`: los equipos tipo inversor de
    `growatt_devices` de las plantas del proyecto, varios separados por " / ").
    Solo Growatt; las plantas Huawei no se consultan.
  - El texto de las condiciones es fijo en `template.ts`. Cada versión guarda
    `templateVersion` para saber qué texto firmó el cliente.
  - No se publica sin el RUT de Voltia.

**Job diario** (`plan-granizo.job.ts` → `chequearPlanesGranizo()`, cron
`CRON_PLAN_GRANIZO`, default `30 6 * * *`):

1. Pone en marcha los planes `PENDIENTE_INICIO` cuya obra ya tiene puesta en
   marcha (`getAnclaMantenimiento()`). Si la cantidad de paneles no era manual,
   la recuenta.
2. Renueva los planes `ACTIVA` a los que les faltan ≤ 30 días para el fin de su
   última anualidad.
3. Avisa a los usuarios de `EXPERIENCIA_SOLAR` (`usuariosPorRol()` en
   `services/usuarios-por-rol.ts`) con `createNotificationByUniqueKey()`, un
   aviso por hito y por usuario. Los hitos salen de `avisosPlanGranizo()`:
   - `seguro_granizo_por_vencer`: por vencer. Clave: la anualidad en curso.
   - `seguro_granizo_impago`: en gracia o suspendido. Clave: la anualidad
     impaga y el estado.
   - `seguro_granizo_danio_plazo`: daño con la inspección o la reposición
     vencida. Clave: el daño y la etapa.

Correrlo dos veces el mismo día no duplica nada; se probó con fechas simuladas.
El correo de la mañana de Experiencia Solar (`construirResumenExperiencia()`)
suma entre sus pendientes, con `tipo: "granizo"`, lo que devuelve
`alertasPlanGranizoResumen()`: planes en gracia o suspendidos y daños con el
plazo vencido. Los tres tipos de aviso están habilitados en el correo para
`EXPERIENCIA_SOLAR` y `POSTVENTA` (`seed-digest-experiencia-solar.ts`).

**Mensajes modelo del plan** (`components/planGranizo/mensajes.ts` +
`MensajesPlanModal`): son 8, los cuatro del plan y los cuatro de un daño.
- `mensajeSugerido()` preselecciona el que corresponde al estado.
- `renderMensaje()` completa fechas, montos, paneles, precio y causal. Si
  cambió el precio respecto de la anualidad anterior, agrega el cambio.
- Al copiar registran la interacción, como los mensajes del recorrido.

**Finanzas.** La categoría `SEGURO_GRANIZO` queda **afuera del saldo de la
obra**: se excluye en `listarCobrosPorProyecto()` y en
`/finance/cobros-by-project/:projectId`. Va en una línea propia en el Estado de
resultados (cap. 08).

## Permisos

- Todo el plan usa `EXPERIENCIA_CLIENTES` (VIEW / CREATE / EDIT / DELETE),
  menos dos endpoints: marcar cobrada una anualidad
  (`PATCH /seguro-granizo/periodos/:id/cobro`) y una ampliación
  (`PATCH /seguro-granizo/ampliaciones/:id/cobro`) aceptan también
  `FINANZAS:EDIT`.
- El documento (`/projects/:projectId/plan-granizo/*`) acepta
  `EXPERIENCIA_CLIENTES` **o** `ONBOARDING`, porque se genera desde los dos
  lugares.
- Las fotos y el Anexo A se sirven por `/seguro-granizo/archivos/:id`: la
  descarga genérica de archivos pide `OPERACIONES`, que Experiencia Solar no
  tiene.
- Con la matriz actual, `ASESOR_COMERCIAL` también tiene `EXPERIENCIA_CLIENTES`
  completo, así que puede crear planes y darlos de baja. Queda planteado si se
  restringe.

## Reglas y decisiones

- **Vocabulario:** nunca "seguro", "póliza", "prima", "siniestro" ni
  "asegurado" en nada visible. Es un requisito legal: cobrar por asumir un
  riesgo es actividad aseguradora. La propuesta comercial ya dice "Plan de
  Protección contra Granizo", y la nota de garantías dejó de decir que cubre
  rayos y vientos.
- **La anualidad es un ingreso aparte** en resultados, y el costo de las
  reposiciones es un gasto de la misma categoría. Cómo se registra
  contablemente (ingreso mes a mes o provisión) lo define el contador y puede
  cambiar.
- **Un plan por instalación**, identificada por el número de serie del
  inversor. Una ampliación de la misma obra no tiene plan propio (el alta lo
  rechaza con `AMPLIACION_SUMA_AL_PLAN`): se suma al plan de la obra original.
- **El aviso de vencimiento lo manda una persona** (no hay disparador de plan de granizo entre los avisos automáticos). Las
  condiciones prometen avisar el vencimiento y los cambios de precio con 30
  días. Ese aviso lo manda Experiencia Solar con el mensaje modelo "Aviso de
  vencimiento"; Voltia PM avisa al equipo y deja el mensaje listo. Lo decidió
  Nicolás el 28-09-2026.

## Casos borde

- **Cargar un cliente que ya pagaba** antes de que existiera esto: alta como
  instalación nueva (sin carencia) con la fecha de inicio real y "ya pagó la
  primera anualidad". Si no, arranca como existente con carencia.
- **El multipart del server acepta un archivo por pedido**
  (`limits.files: 1`). Las fotos se suben de a una: el cliente lo hace en
  secuencia.
- **Un plan vencido hace días y renovado tarde** sigue desde el vencimiento: si
  paga dentro de los 15 días no pierde cobertura. No es una re-adhesión.
- **Cambiar la cantidad de paneles** rige desde la próxima anualidad, salvo que
  se tilde "recalcular también las anualidades que falta cobrar".
- **Si Finanzas borra el cobro** de una anualidad, el plan la muestra "Sin
  cobro en Finanzas" y ofrece **Regenerar cobro**.

## Archivos

- Servicios: `services/seguro-granizo/`
  - `estado.ts`, `plazos.ts` y `fechas.ts`: puros, con tests
    (`npm run test:seguro-granizo`);
  - `polizas.service.ts`;
  - `siniestros.service.ts`;
  - `documento/` (`schema.ts`, `contexto.ts`, `template.ts`,
    `documento.service.ts`).
- Rutas: `routes/seguro-granizo.routes.ts` y
  `routes/plan-granizo-documento.routes.ts`.
- Cliente:
  - `api/planGranizo.api.ts`;
  - `components/planGranizo/`;
  - `modules/clientes/pages/PlanGranizoPage.tsx`;
  - `hooks/useDocumentoAutosave.ts`.
- Job: `services/seguro-granizo/plan-granizo.job.ts`.
- Migraciones: `seguro_granizo`, `plan_granizo_condiciones`,
  `plan_granizo_instalacion` y `plan_granizo_avisos`.
- Deploy: correr `prisma/scripts/seed-digest-experiencia-solar.ts` para que los
  avisos del plan entren al correo de Experiencia Solar y Postventa.
