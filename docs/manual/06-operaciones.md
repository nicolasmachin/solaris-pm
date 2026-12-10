# 06 · Operaciones

> **Capítulo pendiente de escribir.** La funcionalidad existe y está en
> producción; lo que falta es la documentación. Se completa cuando se trabaje
> sobre este módulo.

Ejecución de obra: fotos, videos, stock, logística y agenda de instalación.

---

## El calendario: obras y otros eventos

### Para qué existe

El calendario (`/calendario`) muestra qué tiene el equipo cada día. Hasta
septiembre de 2026 solo agendaba **obras**; ahora también **mantenimientos**,
**soportes/reclamos**, **visitas técnicas** y **otros**, que antes se coordinaban
fuera de la app y no se veían en ningún lado.

**"Otro"** es el comodín deliberado: una entrega, una reunión en obra, una
capacitación. Existe para que lo que no entra en las tres categorías igual quede
en el calendario, en vez de forzarlo dentro de una que no le corresponde.

### Cómo se usa

- **"+ Nueva instalación"** agenda una obra, como siempre.
- **"+ Agendar otra cosa"** abre el alta de los otros cuatro tipos: se elige tipo,
  equipo, día, y opcionalmente cliente, ticket (solo en soporte), título y notas.
  **"Agregar otro día"** suma días que no tienen por qué ser consecutivos.
- **Al tocar un evento se abre su ficha** (`EventoDetalleModal.tsx`): ahí se
  cambia tipo, días, equipo, cliente, ticket, título y notas; se **marca como
  hecho** (y se vuelve atrás); y se **elimina**, con una confirmación en dos
  pasos dentro del mismo botón. Las obras no usan esta ficha: siguen con su
  propio panel.
- **Suspender una obra** (panel de la obra, solo si la fecha está confirmada):
  **"Suspender obra (sin fecha nueva)"** pide el motivo y le saca la fecha. Es
  para cuando no hay fecha nueva todavía; si la hay, se usa **Reprogramar**. Ver
  *Obra suspendida* en Reglas y decisiones.
- La fila **"Mostrar"** filtra por tipo. **La combinación se guarda por usuario**
  y se recupera al volver a entrar.

### Cómo funciona

Dos modelos distintos que comparten pantalla:

| | Obras | Los otros tres |
|---|---|---|
| Modelo | `InstallationSchedule` + `InstallationSegment` | `AgendaEvento` + `AgendaEventoDia` |
| Duración | tramos de varios días | **un registro por día** |
| Atadura | una por proyecto (`projectId @unique`) | proyecto opcional, varios por proyecto |
| Endpoints | `/api/calendar…` | `/api/agenda-eventos…` |

**Por qué separados**: `InstallationSchedule` tiene `projectId @unique` y campos
que solo aplican a una obra (`confirmedAt`, `actualWorkEnd`, `teamType`). Un
proyecto puede tener varios mantenimientos, así que generalizarlo obligaba a
romper ese unique y tocar todo el flujo de obra, que ya estaba probado.

**Por qué un día por registro y no un rango**: es lo que pide el negocio —un día,
con la opción de sumar días sueltos—. Con rangos habría que modelar varios tramos
para expresar lo mismo.

Los eventos **no pasan por `computeWeekPlan`**, el algoritmo que resuelve tramos,
solapamientos y el "+N más" de las obras. Como duran un día, alcanza con
agruparlos por columna: se dibujan en carriles propios **debajo** de las obras,
dentro del mismo grid de la semana. Así el drag & drop y el resize de obras
quedan intactos.

**Alto de cada semana en la vista Mes** (`WeekRow` en `Calendar.tsx`): el mínimo
es `DAY_NUMBER_OFFSET` (26 px, el número del día) + carriles de obras + carriles
de eventos × `DAY_LANE_MIN_HEIGHT` (22 px). La grilla del mes usa
`minmax(auto, 1fr)` por semana: reparte el alto disponible, pero ninguna semana
queda más baja que ese mínimo; si no entra todo, el mes scrollea. Hasta el
23-oct-2026 el mínimo no sumaba los 26 px y la grilla usaba `minmax(80px, 1fr)`,
así que una semana con tres obras y un evento se comprimía y el evento invadía
la semana de abajo.

### Cómo se distingue cada tipo a simple vista

El calendario ya usaba dos señales y **ninguna se tocó**: el **color de fondo es
el equipo** y el **rayado a 45° son las fechas sin confirmar**. El tipo se marca
con una **barra vertical de 3 px a la izquierda** más un ícono.

Esa decisión salió de medir el espacio real: en la vista Mes cada carril mide
`DAY_LANE_MIN_HEIGHT` = **22 px** y cada día ronda los **48 px de ancho en
celular**. El ícono y el texto aparecen de forma escalonada según el ancho
disponible (`EventoBloque.tsx`), igual que ya hacía el nombre del cliente en las
obras:

Los cuatro colores de barra —verde mantenimiento, ámbar soporte, violeta visita,
rosa otros— se eligieron para no confundirse entre sí **ni con el gris de
"completado"** en una franja de 3 px.

| Ancho del día | Qué se ve |
|---|---|
| ≥ 56 px | barra + ícono + nombre |
| ≥ 26 px | barra + ícono |
| menos | solo la barra de color |

**La vista Año solo muestra obras.** Ahí los bloques miden entre 6 y 18 px
(`miniSlotHeight`) y sumar eventos no se leería. Es una decisión, no un olvido.

### Dónde más aparecen

- **Ficha del proyecto**: bloque "Agendado para esta obra" con los eventos de ese
  proyecto (`AgendaDelProyecto.tsx`).
- **Novedades del cliente**: cada alta, cancelación y marcado como hecho deja una
  entrada de auditoría con `projectId`, clasificada como **novedad** en
  `services/clientes/eventos.ts`. **Reprogramar no** es novedad: mover una fecha
  tres veces antes de que pase algo solo le llenaría el historial al cliente.

### Permisos

Los mismos que las obras, sobre `OPERACIONES`: `VIEW` para ver, `CREATE` para
agendar, `EDIT` para editar y mover días, `DELETE` para eliminar. No se creó un
módulo nuevo: es el mismo calendario y la misma gente.

En la ficha del evento los controles se gatean con `usePermission`: sin `EDIT` los
campos quedan deshabilitados y se muestra un aviso de solo lectura; sin `DELETE`
no aparece el botón de eliminar. **No hay ningún guard hardcodeado por rol** — todo
se resuelve contra la matriz.

### Reglas y decisiones

- **Obra suspendida, sin fecha nueva** (`POST /calendar/:id/suspender`,
  `OPERACIONES:EDIT`, pedido de Nicolás del 15-11-2026 para los avisos al
  cliente): solo con la fecha confirmada (`NO_CONFIRMADA`; una tentativa se
  mueve o se elimina). Da de baja la obra (`deletedAt`, como "Eliminar
  asignación", y se vuelve a agendar con "+ Nueva instalación", que la restaura),
  marca el proyecto con `esperandoFechaNuevaDesde`, crea el pendiente de aviso de
  Experiencia Solar (`crearCheckReagenda`, motivo "Obra suspendida, sin fecha
  nueva: …") y dispara el aviso automático `obra.suspendida` con la fecha que se
  canceló fijada en el mensaje. Al confirmar la próxima fecha,
  `avisarFechaConfirmada()` (`avisos/cambios-de-fecha.ts`) borra la marca y manda
  "Fecha nueva tras una suspensión" en lugar de "Fecha de obra confirmada" (ver
  el capítulo 20). "Eliminar asignación" no marca nada: es para una obra
  agendada por error.
- **El ticket solo se puede enganchar a un evento de SOPORTE**
  (`TICKET_SOLO_EN_SOPORTE`). Un reclamo colgando de un mantenimiento aparecería
  donde no corresponde.
- **Sin título se usa el nombre del cliente**; sin cliente, el nombre del tipo.
- **En "Otro" el título es obligatorio** (`OTRO_SIN_DESCRIPCION`), en el alta y en
  la edición. Sin él el bloque del calendario diría solo "Otro", que no le sirve a
  nadie; los otros tres tipos se explican por sí mismos.
- **Cambiar el tipo de un evento de soporte a otra cosa desengancha el ticket
  solo**, en vez de fallar: quien cambia el tipo no tiene por qué acordarse de
  limpiar el ticket a mano.
- **Los días de la ficha se sincronizan recién al guardar.** El backend tiene un
  endpoint por día (agregar / mover / quitar), pero dispararlos con cada tecla del
  input de fecha llenaría la auditoría de reprogramaciones fantasma:
  `EventoDetalleModal.tsx` calcula la diferencia contra lo guardado y manda solo
  los cambios reales, en orden bajas → movimientos → altas.
- **No se puede quitar el último día** (`ULTIMO_DIA`): un evento sin días no se
  vería en ningún lado. Para sacarlo del calendario se elimina el evento.
- **Agregar un día que ya existe no falla**: es idempotente.
- **La preferencia de filtros se guarda con debounce.** Cada cambio de preferencia
  deja una entrada de auditoría, y sin esperar un poco tildar tres filtros
  generaría tres entradas.
- **Destildar todos los filtros vuelve a mostrar todo.** Un calendario en blanco
  sin explicación se lee como que la app se rompió.

### Equipos dados de baja

Un equipo se da de baja en **suave** (`deletedAt`): desaparece del selector y de
los filtros, pero **las obras que hizo siguen mostrando su nombre**. El nombre y
el color están desnormalizados en cada `InstallationSchedule` (`teamName`,
`teamColor`) justamente para eso: el histórico tiene que seguir diciendo quién
hizo cada obra.

En la UI esas obras muestran **"<nombre> (ex equipo)"**. Antes decía
"(eliminado)", que se leía como si la obra fuera lo eliminado.

Caso hecho: el equipo **Leo** (septiembre de 2026), con
`scripts/baja-equipo-leo.ts`.

---

## Ejecución de Obra: subetapas (10-oct-2026)

Rediseñada por decisión de Nicolás. `PIPELINE_DEFINITIONS` (etapa
`EJECUCION_OBRA`) tiene cuatro subetapas: **Planificación y logística**,
**Realización de la obra** y **Retiro de sobrantes** (responsable: capataz) y
**Control de obra** (gerente de Operaciones). La etapa se completa sola cuando
las cuatro están resueltas, así que en la práctica la cierra el gerente al
completar el control. "Ensayo anti-isla realizado y grabado" y "Videos de
ensayos subidos" siguen con `evidenceKind: "ensayo-video"`. La planilla de
materiales usados es un ítem **no obligatorio**.

- **Solo proyectos nuevos.** Las obras existentes conservan su mezcla de
  subetapas viejas (O2P/O2T inactivas, Control de Costos, "Validación de Obra
  terminada", etc.); no se migraron. Ningún código depende de los nombres de
  estas subetapas (verificado con grep), salvo comentarios.
- **La plantilla guardada en settings le gana al código**: en prod hay que
  correr `prisma/scripts/sync-plantilla-ejecucion-obra.ts --apply`, que
  reemplaza las subetapas de Ejecución de Obra de `PIPELINE_TEMPLATE` por las
  del código.
- En Compras, "Logística de envío" se marca **No aplica** con cuadrilla propia
  (el estado `NO_APLICA` se ofrece en el cliente desde el mismo día).

## Vales de obra: salida, devolución y consumo (10-oct-2026)

Desarrollado pero **no exigido** ("lo que se viene"). En la pestaña
**Materiales** del proyecto (`MaterialesTab` en `ProjectDetail.tsx`) está
`ValesObraPanel`: una tabla por material con planificado (lista de materiales,
`ProjectMaterial.quantity > 0`), lo que salió, lo que volvió y el consumo
(salió − volvió), y los botones **Vale de salida** y **Vale de devolución**.

- Backend: `services/stock/vales-obra.service.ts` → `registrarValeObra()` y
  `consumoDeObra()`; rutas en `routes/vales-obra.routes.ts`:
  `POST /projects/:projectId/vales-obra` (**STOCK:CREATE**) y
  `GET /projects/:projectId/consumo-obra` (**STOCK:VIEW**).
- **Sin modelo nuevo**: cada renglón es un `StockMovement` con el `projectId`.
  Salida = EGRESO; devolución = INGRESO con `causaIngreso = OTRO`. Lo que los
  identifica es la `referencia`, que empieza con `VALE_SALIDA` o
  `VALE_DEVOLUCION` + fecha y hora de Uruguay (todos los renglones de un vale
  comparten la referencia). El consumo solo cuenta movimientos de vales, no los
  egresos sueltos de la pantalla Stock ni ingresos por factura imputados a la
  obra.
- **Diferencias deliberadas con `POST /stock/movements`**: acepta materiales con
  `gestionaStock=false` (registra el movimiento para el consumo pero no toca
  `stockActual`), acepta decimales y **no bloquea** si el stock no alcanza
  (puede quedar negativo). Hoy el stock del local no está al día y bloquear
  sería burocracia.
- **Limitación conocida:** el "real" de la pestaña Costos
  (`GET /projects/:id/cost-summary`) cuenta los EGRESO del proyecto y no resta
  las devoluciones. Si los vales se empiezan a usar en serio, hay que restar
  los INGRESO con referencia `VALE_DEVOLUCION`.

## Agenda de cargadores de autos eléctricos (27-nov-2026; aprobación y franjas desde el 8-dic-2026)

### Para qué existe

El cliente pide solo la instalación del cargador de su auto eléctrico, sin
llamar, como en Calendly. Es un **piloto**: lo instala la **misma cuadrilla
solar**, y si escala se amplía. En la zona metropolitana el cliente elige día y
franja. Más lejos, deja el pedido y se le coordina la fecha.

Desde el 8-dic-2026 el pedido **no queda confirmado solo**: el cliente sube un
**video del recorrido** (del tablero a donde quiere el cargador) y alguien de
Voltia lo **aprueba o lo rechaza**. Recién al aprobarlo se le confirma por mail
y la instalación entra al **Calendario de obras**.

La agenda **no lee** el Calendario de obras: las obras no le sacan lugares. Lo
único que escribe ahí son las instalaciones **aprobadas** (decidido por Nicolás
el 8-dic-2026; antes, desde el 27-nov, era una agenda totalmente aparte).

Tiene además **su propio calendario de Google** ("Cargadores Voltia", en la
cuenta de Workspace de nicolas@voltia.com.uy): cada instalación aprobada se
anota ahí, y lo que el equipo agenda a mano en ese calendario le saca lugares a
la página pública (decidido el 28-nov-2026).

### Cómo se usa

- **Página pública** `/carga` (en producción, `app.voltia.com.uy/carga`) (`pages/AgendarCargador.tsx`), sin login.
  1. El cliente indica el departamento y el barrio o la localidad.
  2. En zona, elige el día en un calendario mensual (`CalendarioMes`, semana de
     lunes a domingo): en verde los días con lugar, en rojo los demás de hoy en
     adelante, apagados los pasados; se navega del mes actual al del último día
     con lugar. Al tocar un día verde aparecen las franjas que le quedan ese día,
     con su nombre y su horario.
  3. Sube el **video del recorrido** (obligatorio, `accept="video/*"`: en el
     celular deja grabarlo en el momento). El tope es `MAX_VIDEO_SIZE_MB`, que
     la página conoce por la config pública y controla antes de subir.
  4. Deja sus datos: nombre, celular, mail, dirección, si ya tiene el cargador y
     cuál, el auto, notas y cómo nos conoció.
  5. Al enviar, el botón muestra el porcentaje de subida del video. Al terminar
     ve "¡Recibimos tu solicitud!", con el aviso de que **todavía no está
     confirmada**.
- La página pública **no tiene botón ni entrada de menú** en Voltia PM: se llega
  solo por el enlace.
- **Gestión interna** en **Admin → Agenda de cargadores** (`/admin?tab=cargadores`,
  grupo "Configuración del negocio" de `AdminSidebar`; el componente es
  `pages/AgendaCargadores.tsx`). No tiene entrada propia en el menú.
  Tiene dos partes:
  - La **lista de pedidos**: los abiertos por defecto (para aprobar,
    confirmados y fuera de zona), con un tilde para ver también los rechazados
    y cancelados. Cada uno tiene el enlace a su lead, el botón **Ver video**
    (o "Procesando video…" mientras ffmpeg lo comprime) y, según el estado:
    - **Para aprobar** (`PENDIENTE`): **Aprobar** y **Rechazar**.
    - **Fuera de zona** (`A_CONFIRMAR`): **Rechazar**. No se aprueba desde acá:
      no tiene fecha.
    - **Confirmada**: **Cancelar**.
    Rechazar pide un motivo opcional, que va en el mail al cliente.
  - La **configuración** de lo que se ofrece:
    - Las **franjas**: una lista libre, cada una con horario (texto, ej. "17 a
      20 h"), días de la semana y cupo. No tienen nombre: el cliente ve solo el
      horario. Se agregan con "+ Agregar franja" y se quitan con "Quitar". Por
      ejemplo, 9 a 13 h y 14 a 18 h sábados y domingos, y 17 a 20 h de lunes a
      viernes.
    - Los **días bloqueados**: fechas sueltas, escritas como `12/12` o
      `12/12/2026` y separadas por coma. Sin año, se toma la próxima vez que
      llega esa fecha.
    - Si el **calendario de Google** está conectado, sin conectar o configurado
      pero sin contestar.
- **Bloquear desde Google Calendar**: en el calendario "Cargadores Voltia" se
  crea un evento cualquiera. Uno **de día entero** saca ese día de la página;
  uno **con hora** saca las franjas con las que se superpone (por ejemplo, un
  evento de 15 a 16 h un sábado saca la tarde de ese sábado), aunque les quedara
  cupo. Tarda hasta un minuto y medio en verse (cache).
- La web de Voltia (WordPress) todavía **no enlaza** a la página: queda pendiente
  armar esa landing.

### Cómo funciona

- **Modelo** `ReservaCargador` (`reservas_cargador`), con estado:
  - `PENDIENTE`: en zona, con día y franja, esperando aprobación. **Ocupa lugar.**
  - `CONFIRMADA`: aprobada. Ocupa lugar.
  - `A_CONFIRMAR`: sin día (fuera de zona, o en zona sin lugares libres).
  - `RECHAZADA` y `CANCELADA`: cerradas, no ocupan lugar.
  - `fecha`, `franjaId` y `horario` van solo en las que tienen día. `horario` es
    una **copia del texto** de la franja al momento de pedir: si después se
    edita o se borra la franja, la reserva conserva lo que se le prometió.
  - `leadId` y `videoId` son ids sueltos, sin relación Prisma, para que borrar
    el lead o el video no arrastre la reserva.
  - `agendaEventoId`: el evento del Calendario de obras (solo las aprobadas).
  - `googleEventId`: el evento del calendario de Google (solo las aprobadas, si
    está conectado).
  - `aprobadaEn` / `aprobadaPorId`, `rechazadaEn` / `motivoRechazo`,
    `canceladaEn`, y la IP de quien pidió.
  - La migración `20261208120000_reserva_cargadores_aprobacion` pasó `RESERVADA`
    a `CONFIRMADA` y la franja vieja (`MANANA` / `TARDE`, enum) a `franjaId`
    `manana` / `tarde` con su horario.
- **Configuración**: `Setting` `AGENDA_CARGADORES`, leída con `leerConfig()`, que
  completa con `CONFIG_DEFAULT` lo que falte y convierte el formato viejo
  (`convertirFormatoViejo()`: días globales + franjas fijas → lista de franjas).
  Campos:
  - si está activa;
  - `franjas`: lista de `{ id, dias, horario, cupo }` (hasta 20, ids
    únicos; `dias` 0 = domingo … 6 = sábado; cupo 0 = no se ofrece). El `id` lo
    genera la pantalla y no cambia, porque es lo que guardan las reservas. Hasta
    el 8-dic-2026 llevaban también un `nombre` ("Mañana", "Tarde"); se sacó
    porque repetía el horario. Las guardadas con nombre siguen andando: el
    schema zod lo descarta al leer;
  - anticipación mínima y horizonte, en días;
  - días bloqueados (`diasBloqueados`, fechas `YYYY-MM-DD`, hasta 200);
  - departamentos enteros en zona y localidades sueltas en zona;
  - mails a los que se avisa.
- **Configuración por defecto**:
  - franjas de 9 a 13 h y de 14 a 18 h, sábado y domingo, un lugar en cada
    una;
  - 3 días de anticipación y 45 de horizonte;
  - sin días bloqueados;
  - en zona entran Montevideo entero y las localidades de Canelones y San José
    del área metropolitana.
- **Zona** (`estaEnZona()`): compara sin tildes ni mayúsculas. Montevideo entra
  entero. Fuera de los departamentos enteros, solo entran las localidades de la
  lista.
- **Días libres** (`calcularDisponibilidad()`):
  1. Recorre los días entre hoy + anticipación y hoy + horizonte, con la fecha
     de Uruguay, y en cada uno ofrece las franjas que tienen ese día de la
     semana.
  2. Saca los días bloqueados.
  3. A cada franja le descuenta las reservas `PENDIENTE` y `CONFIRMADA` de ese
     día con su `franjaId`.
  4. Saca las franjas que se superponen con algún evento del calendario de
     Google (`tramosOcupados()` en `google-calendar.service.ts`), salvo los que
     creó Voltia PM para sus reservas: esos llevan la propiedad privada
     `voltiaReservaCargador` y se ignoran, porque la reserva ya descontó cupo.
  5. Ordena las franjas del día por hora de inicio.
  No mira obras, tramos de obra ni eventos del Calendario de obras.
- **Horas de una franja** (`horasDeFranja()`): salen del texto del horario
  ("9 a 13 h", "14:30 a 18"). Si el texto no se entiende, la franja se toma como
  el día entero: cualquier evento ese día la saca, y el evento de Google se
  crea de día entero. Uruguay no tiene horario de verano, así que se usa el
  offset fijo `-03:00`.
- **Calendario de Google** (`google-calendar.service.ts`), sin librerías de
  Google: arma el JWT de la cuenta de servicio con `crypto` y llama a la API
  REST de Calendar con el alcance `calendar.events`.
  - Variables del server: `GOOGLE_CARGADORES_CALENDAR_ID` y
    `GOOGLE_CARGADORES_CREDENTIALS` (el JSON de la clave de la cuenta de
    servicio, en base64; también acepta el JSON tal cual). Están en los dos
    compose. Sin las dos, todo lo de Google no hace nada.
  - La lectura de eventos se guarda 90 segundos por rango de fechas. Al
    grabar un pedido se consulta sin cache (`fresco`).
  - Si Google falla o no contesta (8 s), la agenda sigue **sin** sus bloqueos
    (solo log). Se prefirió eso a dejar la página sin días.
- **Pedido** (`POST /api/publico/cargadores/reservas`, multipart):
  - Primero el campo `datos` (el JSON del formulario) y después el archivo
    `video`. En ese orden el server valida los datos **antes** de recibir el
    video; si no sirven, descarta el stream sin guardarlo.
  - El video se guarda con `saveProjectVideoUpload()` en
    `storage/cargadores/videos/.tmp/` con el límite `MAX_VIDEO_SIZE_MB` por
    ruta (no el global). Si se pasa del límite, se borra y se devuelve 400.
  - `crearReserva()`:
    - **En zona, con día y franja**: abre una transacción con
      `pg_advisory_xact_lock` por fecha, recalcula la disponibilidad y graba
      `PENDIENTE` con el `franjaId` y la copia del horario. Si la franja ya no
      está libre, devuelve 409 `FRANJA_OCUPADA`, se borra el video y la página
      vuelve a cargar los días. La transacción tiene 20 s de tope porque adentro
      se consulta Google.
    - **En los demás casos** queda `A_CONFIRMAR`.
    - Después de grabar:
      1. Crea el **lead** con `crearLead()`, firmado por el primer ADMIN (el
         mismo criterio que los avisos automáticos). Va con origen `OTRO` y el
         detalle "Agenda web de cargadores", salvo que el cliente haya elegido
         otro origen, y con los datos del pedido en las notas.
      2. Mueve el video a la carpeta del lead (`leads/<leadId>/videos/.tmp/`),
         crea el `ProjectVideo` (tipo `VISITA`, "Recorrido del cargador (agenda
         web)", colgado del lead) y lo encola para comprimir con ffmpeg. Queda
         visible también en los videos del lead en Ventas.
      3. Manda el mail al cliente ("Recibimos tu solicitud…", o el de "a
         confirmar") y el aviso interno ("Cargador para aprobar: …") a los mails
         configurados.
    - Si falla alguno de esos pasos, el pedido **igual queda grabado** y el
      error va al log. Si lo que falla es el lead, el video queda huérfano en
      `storage/cargadores/videos/.tmp/`.
    - **No se crea** evento en Google ni en el Calendario de obras al pedir.
- **Aprobar** (`aprobarReserva()`, solo `PENDIENTE`):
  1. Crea el evento del **Calendario de obras** con `crearAgendaEvento()`, tipo
     `CARGADOR_EV` (🔌 "Cargador eléctrico"), título "Cargador: nombre ·
     localidad (horario)", la fecha del pedido y los datos del cliente y el
     código del lead en las notas.
  2. Pasa a `CONFIRMADA` con `aprobadaEn`, `aprobadaPorId` y `agendaEventoId`.
  3. Crea el evento en **Google** (`anotarEnGoogle()`), si está conectado.
  4. Manda el mail de **confirmación** al cliente ("Confirmamos la instalación
     de tu cargador", con día y horario).
  5. Manda el aviso interno **"Cargador aprobado: nombre · día"**
     (`avisarAprobacion()`) a los mismos mails de `avisarA` que reciben el de
     "para aprobar", con el nombre de quien aprobó, el día, el horario, la
     dirección y el celular del cliente. Existe porque varias personas pueden
     aprobar: sin él, los demás no se enteraban de que ya estaba resuelta. Le
     llega también a quien aprobó.
  6. Deja una entrada de auditoría en el lead.
- **Rechazar** (`rechazarReserva()`, `PENDIENTE` o `A_CONFIRMAR`): pasa a
  `RECHAZADA` con el motivo, lo que libera el lugar, manda el mail al cliente
  (con el motivo si hay) y audita en el lead. El lead no se toca.
- **Cancelar** (`cancelarReserva()`): marca `CANCELADA`, lo que libera el lugar,
  borra el evento del Calendario de obras (`eliminarAgendaEvento()`) y el de
  Google, y audita en el lead. **No le manda mail al cliente**: la cancelación se
  habla con él. El lead no se toca.
- Los mails al cliente salen de `mailCliente()`, que arma el texto según el
  estado, y van como `client_facing`.
- Los dos avisos internos ("para aprobar" y "aprobado") van sin
  `client_facing`, así que `sendEmail()` **solo los entrega a usuarios de
  Voltia PM**: un mail de `avisarA` que no sea de un usuario se bloquea y queda
  en el log. Rechazar y cancelar **no** mandan aviso interno.
- `GET /api/cargadores/config` devuelve además `google` (`estadoGoogle()`):
  `NO_CONFIGURADO`, `CONECTADO` o `ERROR` con el detalle.

### Permisos

| Endpoint | Permiso |
|---|---|
| `GET /api/publico/cargadores/config` | público (sin mails internos ni días bloqueados) |
| `GET /api/publico/cargadores/disponibilidad` | público |
| `POST /api/publico/cargadores/reservas` | público, con límite por IP (10 cada 10 minutos, `cargadores:<ip>`) y campo trampa `web` para bots |
| `GET /api/cargadores/config`, `GET /api/cargadores/reservas` (`?cerradas=1` suma rechazadas y canceladas) | OPERACIONES · VIEW |
| `PUT /api/cargadores/config`, `POST /api/cargadores/reservas/:id/aprobar`, `…/rechazar`, `…/cancelar` | OPERACIONES · EDIT |
| `GET /api/cargadores/reservas/del-lead/:leadId` (caja del panel del lead, cap. 02) | VENTAS · VIEW |
| Ver el video (`POST /api/videos/:id/stream-token`) | OPERACIONES · VIEW o VENTAS · VIEW (la regla general de videos) |

La pantalla interna vive en Admin, así que en la práctica solo la ven los
administradores completos (`AdminRoute`: USUARIOS · VIEW). Los endpoints
siguen pidiendo OPERACIONES (VIEW para leer, EDIT para el resto), que los
administradores tienen; un gerente de Operaciones sin Admin tendría permiso en
el backend pero no tiene pantalla. Sin EDIT, la configuración se ve en solo
lectura y no aparecen los botones.

### Reglas y decisiones

- **Nada queda confirmado sin que alguien de Voltia mire el video** (decidido
  el 8-dic-2026). El pedido en zona **guarda el lugar** mientras espera, para
  que no se lo pise otro cliente, pero el mail le dice al cliente que todavía no
  está confirmado.
- **El video es obligatorio**, también fuera de zona: sin el recorrido no se
  puede presupuestar la instalación.
- **Al Calendario de obras va solo lo aprobado.** Lo pendiente no se ve ahí para
  no llenar el calendario de pedidos que pueden rechazarse.
- **Las franjas son libres** (8-dic-2026): cada una con sus días. Así se puede
  ofrecer, por ejemplo, de lunes a viernes de tarde sin abrir el fin de semana
  entero en el mismo horario.
- **La agenda no lee el Calendario de obras**: las obras no le sacan lugares. El
  cruce con las obras solares se controla a mano: si la cuadrilla no puede un
  día, se bloquea en el calendario de Google o en la configuración, o se
  rechaza el pedido.
- **Google manda en una sola dirección para bloquear.** Voltia PM escribe sus
  instalaciones en Google y lee de Google lo que se cargó a mano; no al revés.
- **Las rutas públicas nunca devuelven datos de otras reservas.** Solo devuelven
  los días con lugar y cuántos quedan por franja.
- **La IP sale de `X-Forwarded-For`**, que pone Caddy. Sin eso, todos los
  pedidos compartirían la IP del proxy y el límite frenaría a todo el mundo.
- **El campo trampa contesta "OK"** sin grabar nada, para no darle pistas al bot.

### Casos borde

- **Los pedidos pendientes no vencen**: si nadie los aprueba ni los rechaza,
  el lugar queda tomado aunque la fecha pase. Hay que revisar la lista.
- Si se agenda una obra solar el mismo día que un pedido de cargador,
  **nadie avisa**: la agenda no lee las obras. Una vez aprobado, el cargador se
  ve en el Calendario de obras, pero el conflicto se detecta a ojo.
- Bloquear una fecha **no cancela** los pedidos que ya tenía; solo deja de
  ofrecerla. Lo mismo al bajar el cupo, quitar una franja o sacarle un día, o
  al crear un evento en Google encima de un pedido.
- **Borrar o mover en Google** (o en el Calendario de obras) el evento de una
  instalación **no la cancela** ni libera el lugar. Se cancela desde Admin, y
  eso borra los dos eventos.
- Los pedidos `A_CONFIRMAR` no tienen botón para aprobarlos (no tienen día): se
  coordinan con el cliente desde el lead y, si se hacen, se agendan a mano en el
  calendario. Solo se pueden rechazar desde la pantalla.
- Si se cambia el texto de una franja, los pedidos ya hechos y sus eventos
  quedan con el horario viejo.
- **Cancelar no manda mail**; rechazar sí. Quien cancela una confirmada tiene
  que avisarle al cliente.
- Las instalaciones aprobadas **antes de conectar** Google no tienen evento allí:
  no se crean hacia atrás.

## Qué tiene que cubrir este capítulo

- Fotos de obra y el checklist de 23 fotos obligatorias
- Videos de ensayos: compresión, streaming por token y borrado
- Stock: productos, movimientos y su relación con la obra
- Agenda de instalación y equipos
- Los checklists de obra y qué se marca solo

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
