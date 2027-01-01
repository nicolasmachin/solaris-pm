# 13 · Conector MCP

## Para qué existe

Permite usar Voltia PM **desde el chat de Claude**, en la web y en el celular.
El caso que lo motiva es el trabajo comercial: antes de una visita, consultar la
ficha del cliente potencial y su propuesta; después, dictar el comentario y los
pendientes que salieron, sin abrir la aplicación.

El objetivo de fondo es bajar la fricción de registrar. Lo que cuesta anotar no
se anota, y termina viviendo en la cabeza de una persona.

Es una **fachada sobre la aplicación**, no una vía paralela: usa la misma base,
la misma matriz de permisos y la misma auditoría. Nada que no se pueda hacer
desde la app se puede hacer desde el chat.

## Cómo se usa

Se agrega una sola vez desde la configuración de Claude, en la web, pegando la
dirección del conector. Se abre una pantalla de Voltia PM que pide email y
contraseña, se autoriza, y queda conectado. Desde el celular no se puede
*agregar*, pero sí *usar* una vez agregado.

La conexión dura mientras no se revoque: el permiso se renueva solo.

**Solo pueden conectarse los usuarios habilitados en una lista explícita**
(`MCP_ALLOWED_EMAILS`). Tener usuario en la aplicación no alcanza: exponer los
datos por fuera de ella es una decisión aparte.

## Cómo funciona

Vive dentro del mismo servidor, en `server/src/routes/mcp/`, montado **sin el
prefijo `/api` y sin el hook global de autenticación**, porque los documentos
de descubrimiento tienen que colgar de la raíz del dominio y la pantalla de
autorización tiene que abrirse sin sesión previa. Sigue el patrón de
`videos.routes.ts`: `preHandler` explícito por ruta.

### Las rutas

| Ruta | Qué hace |
|---|---|
| `GET /.well-known/oauth-protected-resource` | Dice qué recurso se protege y quién lo autoriza |
| `GET /.well-known/oauth-authorization-server` | Capacidades del servidor de autorización |
| `GET /oauth/authorize` | Sirve la pantalla de autorización (HTML propio) |
| `POST /oauth/authorize` | Valida credenciales, emite el código y redirige |
| `POST /oauth/token` | Canjea el código o renueva con el refresh |
| `POST /mcp` | El endpoint del protocolo |
| `GET`/`DELETE /mcp` | 405: sin sesión no hay stream que abrir ni cerrar |

### Autorización

Un OAuth 2.1 mínimo sobre el login que ya existe. **No hay registro dinámico de
clientes**: el `redirect_uri` se valida contra una allowlist —el callback de
Claude y los puertos locales de Claude Code—, que es más estricto que confiar en
lo que declare el cliente. El `redirect_uri` es a dónde viaja el código de
autorización: aceptar uno arbitrario es entregarle el acceso a quien lo pida.

**PKCE con S256 es obligatorio** y se verifica en el canje.

Se persisten solo las dos piezas que no pueden ser sin estado:

- **`McpAuthCode`** — código de autorización, hasheado, **un solo uso**, 60
  segundos de vida.
- **`McpRefreshToken`** — hasheado, 30 días, **se rota en cada uso**: el viejo
  queda revocado y apuntando al nuevo, así queda la cadena para auditar.

El **access token es un JWT** con `typ: "mcp-access"`, una hora de vida y `aud`
igual a la URL del conector. No necesita tabla.

### La separación de tokens

Es lo que evita que el conector sea una puerta trasera:

- Un token del conector **no sirve contra `/api/*`**: `authenticate` rechaza
  cualquier token con `typ` (ver [01 · Fundamentos](01-fundamentos.md)).
- Un token de sesión normal **no sirve contra `/mcp`**: el verificador exige
  `typ: "mcp-access"`.

Ambas direcciones están verificadas.

### Permisos

Cada herramienta resuelve el usuario del token y chequea con
**`hasPermission()`**, la misma función que usan las rutas HTTP, con su cache de
5 minutos. No hay lógica de permisos duplicada.

El usuario **se revalida contra la base en cada llamada**: si se lo da de baja o
se lo saca de la allowlist, deja de funcionar en el acto y no cuando venza el
token.

Un fallo de permisos no es una excepción sino un resultado de error legible, que
nombra el permiso faltante y dice dónde se administra. El chat puede explicarlo
en vez de mostrar un error opaco.

### Sin estado

Cada llamada arma un servidor MCP y un transporte, responde y los cierra. No hay
sesiones que expirar ni memoria que se acumule, y reiniciar el servidor no le
corta la conexión a nadie.

### Defensas

- **Límite de intentos** en el `POST /oauth/authorize` (10 cada 10 minutos por
  IP y email). Es el único endpoint de la aplicación que valida contraseñas
  contra pedidos de internet. Es en memoria y por proceso: con varias instancias
  habría que moverlo a la base.
- **Mismo mensaje** para usuario inexistente y contraseña incorrecta.
- **La allowlist se chequea después de validar la contraseña**, para que la
  pantalla no revele quién está habilitado sin credenciales.
- **No se autoriza con contraseña temporal**: el conector quedaría atado a una
  credencial que la app está obligando a cambiar.

## Herramientas

Cincuenta y tres. Cada una chequea su permiso antes de tocar nada, y toda escritura queda
auditada con `metadata.source = "mcp"` y el nombre de la herramienta.

### Diagnóstico

| Herramienta | Permiso | Qué hace |
|---|---|---|
| `estado_conexion` | ninguno | Confirma que la conexión anda y muestra usuario, rol y permisos de ventas, obra, experiencia del cliente, métricas y finanzas. Es lo primero que hay que pedir cuando algo falla. |

### Ventas

| Herramienta | Permiso | Qué hace |
|---|---|---|
| `buscar_lead` | `VENTAS:VIEW` | Busca por nombre, teléfono, email, dirección o código. Excluye los cerrados salvo que se pidan. Devuelve hasta 15, con cómo nos conoció. |
| `ficha_lead` | `VENTAS:VIEW` | Contacto, etapa, cómo nos conoció, **relevamiento técnico**, fechas, propuestas, pendientes y últimos 8 comentarios. Avisa si hay minuta cargada. Muestra la **ubicación GPS** con los links de Google Maps y Waze. |
| `ver_propuesta` | `VENTAS:VIEW` | Números comerciales de una propuesta + enlace al PDF. |
| `crear_lead` | `VENTAS:CREATE` | Alta. Se asigna al usuario que la crea, salvo que venga `asesor` (nombre o mail): `resolverAsesor()` busca entre los usuarios activos, no `CLIENT`, con `VENTAS:VIEW`, y `elegirAsesor()` (`asesor.logic.ts`, con pruebas `npm run test:mcp-asesor`) prueba mail exacto, nombre exacto y nombre que contenga todas las palabras, sin tildes. Si no hay ninguno o hay más de uno, no crea nada y devuelve la lista de válidos. Existe porque los leads de prospección que cargaba Venancio con el conector de Nicolás quedaban a nombre de Nicolás. Acepta `origen` y `origen_detalle` (cómo nos conoció), opcionales acá; si no vienen, avisa que quedó sin cargar (cap. 02, Origen del lead). |
| `editar_lead` | `VENTAS:EDIT` | Datos de contacto y relevamiento, con lista blanca, `origen` y `origen_detalle`, y las cinco fechas del proceso (alta, propuesta enviada, visita agendada, visita realizada, cierre) como día `AAAA-MM-DD` o `"borrar"`. Las fechas se guardan a las 00:00 de Uruguay, como en la app (cap. 02, Fechas del proceso). Con `ubicacion` (coordenadas, link largo de Google Maps o `"borrar"`) carga la ubicación GPS por `guardarUbicacionLead()`, con origen `MANUAL`; si el lead ya es proyecto, también en él (cap. 02, Ubicación GPS). Con `asesor` lo reasigna, con la misma búsqueda que `crear_lead`; el historial del lead dice «Actualizó el asesor … de X a Y» con los nombres (`editarLead()` los busca para la auditoría, también cuando se reasigna desde la app). El nombre del cliente sigue fuera de la lista blanca. |
| `mover_etapa` | `VENTAS:EDIT` | Cambia la etapa del pipeline. |
| `convertir_lead_en_proyecto` | `VENTAS:CREATE` | Convierte un lead ganado en proyecto, como «Crear proyecto desde lead». Pide `ciudad`, `departamento` y `facturacion` (`{normal}` o `{normal:false, monto_sin_iva_usd, motivo}`); potencia y monto salen de la última propuesta publicada (o del estimado del lead) salvo que se pasen. Con `ampliacion_de` (id del proyecto original) nace como su ampliación, vinculado, y toma de ahí la ubicación; un lead de ampliación ya lo trae y no hace falta pasarlo. Sin `confirmar: true` devuelve una vista previa con el origen de cada dato y avisa si queda sin monto. Usa `convertirLeadAProyecto()` de `services/proyecto-alta.service.ts`, el mismo que `POST /leads/:id/convert`. |
| `crear_lead_ampliacion` | `VENTAS:CREATE` | Lead para cotizar la ampliación de una obra: `crearLeadDeAmpliacion()` (cap. 02, «Lead de ampliación»). Copia los datos del cliente, dice qué tiene instalado y el borrador arranca sin inversor. Si ya hay uno abierto para esa obra, devuelve ese. |
| `crear_ampliacion` | `OPERACIONES:VIEW` (el mismo de `POST /projects/:id/ampliaciones`) | Ampliación directa, sin cotizador: `crearAmpliacionCompleta()`. Vista previa y `confirmar: true`. |
| `comentar_lead` | `VENTAS:COMMENT` | Deja un comentario en el historial. |

### Minutas y adjuntos del cliente potencial

| Herramienta | Permiso | Qué hace |
|---|---|---|
| `minuta_lead` | `VENTAS:VIEW` | Devuelve el **texto completo** de la minuta de la visita, extraído del PDF. |
| `documentos_lead` | `VENTAS:VIEW` | Lista adjuntos, fotos y videos, y extrae el texto de los PDF. |

**Por qué texto y no un enlace.** El asistente no puede abrir enlaces. Un enlace
de descarga sirve para que una persona lo toque en el celular, pero es inútil
cuando alguien va manejando y pregunta qué decía la minuta. **Todo lo que haya
que leer viaja en el cuerpo de la respuesta**; el enlace acompaña, nunca
reemplaza.

La extracción reusa `extractTextFromPdf()` de `minutaExtraction/`, el mismo
servicio que ya alimenta la precarga de pre-ingeniería. Una minuta de 13 páginas
son unos 7.000 caracteres, muy por debajo del tope de la respuesta.

**Si el PDF es un escaneado sin reconocimiento de texto**, se dice explícitamente
y ahí sí se ofrece el enlace: es el único caso en que no hay texto que entregar.

### Propuestas

Con los **dos cotizadores**: residencial y empresa (B2B), cada uno con su
borrador. Las dos herramientas reciben `tipo` (`residencial` | `empresa`); si no
viene, se usa el `tipoCliente` del lead (`elegirVariante()` en
`tools/propuesta.logic.ts`, con tests: `npm run test:mcp-propuesta`), así un lead
de empresa no termina con una propuesta residencial porque nadie aclaró el tipo.

En **empresa**, `preparar_propuesta` recibe además `razon_social`, `rut`,
`contacto_nombre` y `contacto_cargo`. Razón social y RUT son obligatorios para
emitir (los exige el refinamiento del esquema, igual que el formulario); el
contacto arma el saludo de la carta (`aplicarEmpresa()` →
`saludoDePropuesta()`). El resumen suma el bloque **"Comisión del asesor"**
(`computeDraftComision()`, lo mismo que el panel del cotizador: base, excedente
sobre el markup de referencia, total y cuánto sería al markup de referencia),
con el mismo permiso que el panel (`VENTAS:EDIT`).

También en empresa: `regimen` (`microgeneracion` | `suscriptor` | `automatico`),
`tarifa_ute` (obligatoria para emitir), `tension_kv`, `consumo_anual_kwh`,
`autoconsumo_porcentaje`, `precio_inyeccion_pesos`, `pagina_baterias` y
`mostrar_financiacion_bbva` (`aplicarSuministroEmpresa()`). En los supuestos, `null` vuelve al valor de
fábrica. El resumen y `ver_propuesta` muestran el precio sin IVA y el detalle del
ahorro (`detalleAhorroEmpresa()`), y las cuotas del BBVA solo si se pidió mostrarlas. Los costos fijados
a mano salen en un bloque propio, separado de las notas.

Si en una residencial se
mandan datos de empresa, se ignoran y la respuesta lo avisa. `ver_propuesta`
dice si la versión es residencial o de empresa y, en empresa, la razón social,
el RUT y el contacto.

| Herramienta | Permiso | Qué hace |
|---|---|---|
| `preparar_propuesta` | `VENTAS:EDIT` | Consulta o corrige el borrador. Muestra siempre **qué hay cargado** y qué falta. No emite nada. |
| `publicar_propuesta` | `VENTAS:CREATE` | Emite el PDF definitivo. Exige `confirmar: true`. |

**Qué hay que dictar y qué sale solo.** De los veinte campos obligatorios, los
valores por defecto del cotizador y los datos del cliente cubren casi todos. En
la práctica se piden cinco: **ciudad, cuánto paga de UTE por mes, cantidad de
paneles, metros cuadrados de techo y potencia del inversor**. Los tres últimos
de esa lista los pide el conector aunque el esquema los acepte en cero — ver
"Reglas y decisiones".

**Inversores.** Hay dos formas, las mismas del formulario (capítulo 02, "Varios
inversores en una misma propuesta"):

- **Iguales**: `potencia_inversor_kw` (de UN inversor), `cantidad_inversores` y
  `marca_inversor`. Son los argumentos de siempre y no cambiaron.
- **Distintos**: `inversores`, una lista de `{ marca, potencia_kw, paneles? }`.
  Con dos o más, la propuesta pasa a inversores distintos: cada uno se cotiza por
  separado y, si no se pasan `paneles`, se reparten solos por potencia. Una
  lista de uno vuelve a inversores iguales con sus datos y cantidad 1, salvo que
  venga `cantidad_inversores`. Una lista vacía no toca nada si ya eran iguales; si
  eran distintos, parte del primero y conserva la cantidad (`aplicarInversores()`).
- Si el borrador está en modo distintos y llegan `potencia_inversor_kw`,
  `cantidad_inversores` o `marca_inversor` **sin** `inversores`, se sale del
  modo distintos: esos argumentos describen inversores todos iguales, y
  mezclarlos con la lista daría una propuesta ambigua.
- Cantidad / potencia / marca clásicas se derivan de la lista antes de guardar
  (`sincronizarSistemaInversores()`), igual que en el formulario.

En `preparar_propuesta` (bloque "Cargado en el borrador" y el resumen) y en
`ver_propuesta` (filas "Inversor" y "Potencia del inversor"), con inversores
distintos se muestra la descripción: "1 Growatt de 8 kW + 1 Huawei de 6 kW".
Los faltantes de un inversor puntual (`sistema.inversores.1.marca`) se traducen
a un único "los inversores: marca y potencia de cada uno, y que los paneles
asignados sumen los del sistema".

**Costeo y comisiones.** Lo mismo que el panel "Costeo" del cotizador, en
residencial y en empresa. Todo escribe los ajustes del borrador (`costos`), así
que lo que se pisa por el conector se ve pisado en la aplicación y al revés:

- `costeo` es un objeto con `paneles_`, `estructura_`, `electrica_`,
  `inversor_` y `meter_` `costo_unitario_usd` / `cantidad`, más
  `costos_fijos_usd`, `costos_variables_usd` y `mano_de_obra_usd` (los tres en
  total, no por unidad). Todo en USD sin IVA. El mapeo a las claves del
  borrador está en `CAMPOS_COSTEO` (`propuesta.logic.ts`).
- `comision_vendedor_usd` y `comision_bbva_usd` siguen afuera de `costeo`, como
  estaban: `0` saca la comisión.
- En cualquiera, `null` borra el ajuste y vuelve al valor de fábrica; si no
  queda ningún ajuste, el borrador se queda sin `costos`
  (`aplicarAjustesCosteo()`).
- `restablecer_costeo: true` borra todos los ajustes, comisiones incluidas,
  antes de aplicar lo que venga en la misma llamada. Es el "Volver todo a los
  valores originales" del panel.
- Con el borrador completo, la respuesta suma el bloque **"Costeo en USD sin
  IVA"** (`computeDraftCosteo()`, el mismo cálculo que el panel): cada ítem con
  cantidad × costo, el equipamiento, fijos, variables, mano de obra y
  comisiones; en lo pisado dice cuánto valía de fábrica, salvo en las
  comisiones, que solo dicen "fijada a mano" (dependen de los demás costos,
  por lo mismo que en el panel su placeholder no es el de fábrica). Sale si se pide
  (`ver_costeo`), si se tocó el costeo en esa llamada o si hay algún ajuste
  cargado. Con el borrador incompleto no se puede calcular, y los ajustes se
  ven solo en "Cargado en el borrador", como "(fijado a mano)".

Mismo permiso que el resto de la herramienta y que el panel en la aplicación:
`VENTAS:EDIT`. Eso significa que quien cotiza ve el costo real por el
conector, igual que ya lo ve en el panel (decisión tomada al construir el
costeo, no un descuido). Con inversores distintos, pisar el costo del inversor
o de la eléctrica pone el mismo costo a todos, como en el panel.

**Los demás campos del formulario** (`aplicarDatosGenerales()`), en los dos
cotizadores. Con esto, todo lo que se carga en la pantalla se puede pedir por el
conector:

- `nombre_cliente`: el nombre en la propuesta; no cambia el del lead.
- `fecha` (AAAA-MM-DD): si ya pasó, se guarda y se avisa que al emitir sale con
  la del día (`fechaVigente()`).
- `items_adicionales`: `{ nombre, precio_usd_sin_iva, descripcion?, potencia_w? }`.
  Es la lista **completa**: reemplaza a la cargada y vacía los saca todos. El que
  se repite por nombre conserva su descripción y su potencia si no se pasan.
- `cotizacion_dolar`: pesos por dólar de esa propuesta. Hasta la v16.5 no se
  exponía; ahora sigue el **mismo candado que el formulario**: si en los valores
  por defecto está marcada como fijada por administración, no se cambia y la
  respuesta lo avisa (`fijadoPorAdministracion()`).

El candado se mira **solo para el dólar**. El markup, la distancia, la potencia
del panel y las marcas se aceptan aunque administración los haya fijado: en esos
el bloqueo es solo de la pantalla.

### El markup y la ganancia

Dos datos distintos con dos tratamientos distintos:

| Dato | Quién lo ve | Por qué |
|---|---|---|
| **Markup aplicado** (el porcentaje) | Todos | Lo elige el propio asesor. Se podía escribir pero no consultar, así que para saber con qué markup había quedado una propuesta había que abrir la aplicación. |
| **Ganancia de la empresa** y margen | Solo con `VENTAS:DEBUG_CALCULADORA` | Es lo que gana Voltia con esa venta. Va bajo el título "INTERNO — no mostrar al cliente". |

El permiso es el mismo que ya abre el desglose de cálculo en la aplicación, y hoy
lo tiene solo Administrador. Para dárselo a alguien más se marca la casilla en
Administración → Permisos, sin tocar código.

**El markup en dólares es la ganancia.** La calculadora mantiene la identidad
`gananciaFinal ≡ markupUsdSinIva`: lo que se agrega sobre el costo es
exactamente lo que queda al final del flujo de caja. Por eso el porcentaje va
suelto y los dólares van gateados.

El valor se normaliza antes de mostrarlo: el campo acepta `0.2` o `20` y la
calculadora lo desambigua por magnitud, así que sin normalizar la misma
propuesta se leería "0,2%" o "20%" según cómo se hubiera cargado.

Los dos datos aparecen tanto en `preparar_propuesta` (el borrador) como en
`ver_propuesta` (las ya emitidas).

**Publicar mueve el cliente.** Al emitir la primera propuesta, el lead pasa solo
a Cotizado y se sella la fecha de envío. La herramienta lo avisa en la respuesta.

**Llamarla solo con el `lead_id` no escribe nada.** Devuelve el estado del
borrador y lo dice: "no cambié nada". Antes guardaba siempre y respondía "guardé
lo que me pasaste" aunque no hubiera venido ningún dato, lo que sugería una
escritura que no había ocurrido.

### Dónde vive cada dato del relevamiento

Reparto que sorprende y explica por qué `ficha_lead` lee de dos lados:

| Dato | Dónde está |
|---|---|
| Tipo de techo | `SalesLead.roofType` **y** `draft.techo.descripcion` |
| Superficie de techo, suministro, potencia contratada, tarifa, factura mensual | **solo en el borrador de la propuesta** |
| Teléfono, email, dirección | `SalesLead` |
| Medidas exactas, bajada eléctrica, sombras, observaciones | **solo en el PDF de la minuta** |

Los campos vacíos se devuelven con una raya (`—`) en vez de omitirse. Sin eso no
hay forma de distinguir "el dato no está cargado" de "el conector no lo expone",
y esa duda obliga a abrir la aplicación igual.

### El día del asesor

| Herramienta | Permiso | Qué hace |
|---|---|---|
| `mi_dia` | `VENTAS:VIEW` | Embudo propio, visitas de hoy y mañana, visitas que ya pasaron y siguen sin registrar, quiénes reclamaron, trabados hace 14 días o más, y pendientes que vencen. |

Es la única herramienta que responde sin que haya que nombrar un cliente. Con
`de_todo_el_equipo` muestra el pipeline completo en vez de solo el propio.

### Pendientes

| Herramienta | Permiso | Qué hace |
|---|---|---|
| `listar_pendientes` | autenticado | Los del usuario: pendientes, en espera o completados. Hasta 40. |
| `crear_pendiente` | autenticado | Crea uno **atado a un cliente o proyecto**, con `origin: MCP`. |
| `completar_pendiente` | dueño o asignado | Lo marca hecho. |
| `poner_en_espera` | dueño o asignado | Lo pasa a espera con motivo y fecha de recontacto. |

### Proyectos y obra

| Herramienta | Permiso | Qué hace |
|---|---|---|
| `buscar_proyecto` | `OPERACIONES:VIEW` | Por nombre de cliente o código. **Excluye los importados por planilla** — esos van por `buscar_generador`. |
| `ficha_proyecto` | `OPERACIONES:VIEW` | Estado, etapa actual con el semáforo de plazo, avance, atraso, potencia, fechas, cuadrilla y resumen del trámite UTE. Muestra la **ubicación GPS** con los links de Google Maps y Waze. |
| `detalle_etapas` | `OPERACIONES:VIEW` | Etapas y subetapas con responsable y estado. Con `solo_pendientes` muestra únicamente lo que falta. |
| `tramite_ute` | `TRAMITES_UTE:VIEW` | Los once hitos con fecha, los días de Voltia y de UTE, quién lo tiene ahora y cada uno de los 9 tramos (capítulo 07). |
| `obra_y_materiales` | `OPERACIONES:VIEW` | Materiales con su estado de compra, fotos y videos. |
| `documentos_proyecto` | `OPERACIONES:VIEW` | Los adjuntos de la obra con su **id** y, si son pocos, el enlace de descarga. Se filtra por nombre con `busqueda`; las fotos de obra quedan afuera salvo `incluir_fotos`. Para leerlos, `leer_documentos`. |
| `historial_proyecto` | `OPERACIONES:VIEW` | El timeline unificado: etapas, comentarios, interacciones, traspasos, tickets y encuestas. Los comentarios salen **enteros** (`getClienteTimeline()` no los recorta; verificado el 21/10/2026): lo que limita es la cantidad de eventos, 20 por defecto y hasta 50 con `limite`. |
| `pendientes_proyecto` | `OPERACIONES:VIEW` | Los pendientes de la obra **de todo el equipo**, no solo los propios. |
| `comentar_proyecto` | `OPERACIONES:COMMENT` | Deja un comentario en el historial de la obra. |
| `cargar_cliente_instalado` | `EXPERIENCIA_CLIENTES:CREATE` | Carga un cliente ya instalado y habilitado en Experiencia Solar, como «Nuevo cliente» (cap. 09): sin etapas ni trámite, fuera de las métricas, en E3. Obligatorios: nombre, departamento, kWp y `fecha_habilitacion` (con `habilitacion_aproximada` si no se sabe el día); opcionales contacto, `fecha_fin_obra` y `asesor` (`resolverAsesor()` de `ventas.ts`). Sin `confirmar: true`, vista previa; con un parecido por nombre o teléfono no crea salvo `no_es_duplicado: true`. Usa `crearClienteManual()`. La descripción de `crear_proyecto` deriva acá cuando el cliente ya está instalado. |
| `crear_proyecto` | `OPERACIONES:VIEW` | Proyecto desde cero, como «Nuevo proyecto» (mismo permiso que esa ruta). Obligatorios: nombre, kWp, ciudad y departamento; opcionales monto, contacto, `asesor` (nombre o mail, tiene que dar un único usuario), fechas, modalidad de pago y `facturacion` (si no viene, queda a definir). Antes busca proyectos y leads sin convertir con un nombre parecido (`mismoCliente()` de `alta-proyecto.logic.ts`: todas las palabras de 3+ letras del nombre más corto, sin tildes) y, si hay, no crea salvo `no_es_duplicado: true`. Sin `confirmar: true`, vista previa. Usa `crearProyectoDesdeCero()` de `proyecto-alta.service.ts`, el mismo que `POST /projects`. |
| `editar_ticket` | `TICKETS:EDIT` | Cambia prioridad, título, descripción, estado (en progreso, resuelto, cerrado), área (`EXPERIENCIA_SOLAR`, `INGENIERIA`, `OPERACIONES`) y persona a cargo (`asignar_a`: nombre o mail entre quienes pueden tener tickets, con `elegirAsesor()`; `"nadie"` = toda el área). Usa `actualizarTicket()` y `asignarTicket()` (cap. 04); directo, sin vista previa: todo queda en el historial y se puede volver atrás. |
| `responder_ticket` | `TICKETS:COMMENT` o `TICKETS:EDIT` | Comenta un ticket abierto. Interno por defecto; con `para_el_cliente` lo ve el cliente. Sin `confirmar`, solo vista previa. |

Se leen los modelos con los mismos servicios que usa la aplicación
(`getDisplayStage`, `countdownForStage`, `serializeUteProcess`,
`getClienteTimeline`) y no las rutas HTTP: dos de ellas piden `OPERACIONES:EDIT`
para leer, y una consulta no debería exigir permiso de escritura.

**El pipeline se toca desde el chat solo con `marcar_subetapa`** (ver "Obra
para Operaciones"), que cambia el estado de una subetapa por el mismo camino que
la pantalla y exige confirmar. Los checklists no se tildan desde el chat.

### Experiencia Solar

| Herramienta | Permiso | Qué hace |
|---|---|---|
| `buscar_generador` | `EXPERIENCIA_CLIENTES:VIEW` | La cartera completa, **incluidos los cargados por planilla**. |
| `ficha_generador` | `EXPERIENCIA_CLIENTES:VIEW` | Ficha 360: recorrido, trámite, último contacto, próximo mantenimiento por aniversario y el aviso de habilitación pendiente. |
| `reporte_fv` | `EXPERIENCIA_CLIENTES:VIEW` | Último reporte mensual con autoconsumo, ahorro y retorno, más el PDF. |
| `registrar_interaccion` | `EXPERIENCIA_CLIENTES:CREATE` | Anota una llamada, un WhatsApp, un mail o una visita. |

**Por qué hay dos búsquedas de cliente instalado.** Los generadores livianos
—los que se cargaron por planilla y no tienen obra en el sistema— están
excluidos de la lista de proyectos. Buscar uno con `buscar_proyecto` no lo
encuentra; `buscar_generador` sí. Las descripciones de las dos herramientas se
apuntan mutuamente para que el modelo elija bien.

### Análisis de plantas

Para que el equipo (Operaciones, Experiencia Solar) diagnostique una planta
desde el chat sin consultar el servidor a mano. Todas de lectura, en
`tools/plantas.ts`. El análisis lo hace el modelo; las herramientas le dan los
datos y **marcan lo físicamente imposible**, que es lo que delata un error de
conexión.

| Herramienta | Permiso | Qué hace |
|---|---|---|
| `generacion_planta` | `EXPERIENCIA_CLIENTES:VIEW` | Día por día (30 por defecto, hasta 120): generación, exportación, consumo y compra de `ReporteFvGeneracionDiaria`, kWh/kWp contra la **mediana de la cartera** ese día (SQL `percentile_cont` sobre las demás plantas con potencia cargada; se compara solo si hay ≥ 5). Marca días que exportan más de lo que generan y días que rinden < 70 % de la cartera (con cartera > 1,5 kWh/kWp, para no marcar días nublados). |
| `curva_horaria` | `EXPERIENCIA_CLIENTES:VIEW` | Un día hora por hora. **Growatt y Huawei** (Huawei desde el 18-dic-2026): sale de `obtenerCurvaDia()` (la misma de la vista de energía, así que guarda el día en `FvCurvaDia` si no estaba), con pico y mínimo de cada hora y, con `detalle_5_min`, todos los puntos. Marca exportación sin sol y consumo cero sin sol. En Huawei, si el medidor todavía no comunica, solo generación. |
| `estado_en_vivo` | `EXPERIENCIA_CLIENTES:VIEW` | El momento actual. **Huawei**: `getDevList` + `getDevRealKpi` de los inversores (tipo 1, el de strings, y tipo 38, el residencial monofásico tipo SUN2000 L1, un pedido por tipo; potencia, voltaje y corriente por fase, cada `pvN`, temperatura; hasta el 16-dic-2026 solo se aceptaba el tipo 1 y las plantas residenciales daban «no lista inversores». Si no encuentra ninguno, dice qué tipos devolvió) y del medidor (tipo 47: potencia por fase, convención **positivo = exporta**). Compara fase por fase: si el medidor exporta por una fase más que lo que el inversor le manda (+10 % y 300 W), avisa transformador dado vuelta o en otra fase; sin sol, cualquier fase exportando también. **Growatt**: MIN/TLX (tipo 7) con `tlx_last_data` crudo (`growattPostCrudo()`): strings, fases, y medidor en total (Growatt no lo da por fase). MAX (tipo 4): la Open API no tiene lectura en vivo, así que se toma el **último registro del historial de hoy** de la web (`historialInversor()`, de hace hasta ~5 minutos): estado, entradas, strings, aislamiento y fuga, sin medidor; si está en falla con tensión en las entradas, lo avisa. Muestra además lo que dice el último unifilar (paneles, strings, inversor) para comparar con lo que se ve. |
| `incidencias_plantas` | `EXPERIENCIA_CLIENTES:VIEW` | `listarIncidencias()`: por defecto las abiertas de toda la cartera; con `project_id`, el historial de la planta. |

Además, en `tools/plantas-gestion.ts`:

| Herramienta | Permiso | Qué hace |
|---|---|---|
| `historial_inversor` | `EXPERIENCIA_CLIENTES:VIEW` | El "History Data" del inversor Growatt cada ~5 minutos (hasta 14 días), MIN/TLX (tipo 7) y MAX/MID/MAC (tipo 4), que son todos los Growatt de la cartera: estado, tensión y corriente de cada entrada (PV1…PV4 en los MIN, hasta 16 en los MAX), corriente de cada string (MAX), aislamiento `pvIso` (kΩ) y fuga `gfci` (mA), potencia, red, temperatura, códigos; y además el registro de alarmas de esas fechas (`alarmasPlanta()`). Sale de la **web** de Growatt, no de la Open API (ver abajo). Analiza con `analizarHistorial()` (`growatt/historial-analisis.ts`, pura, `npm run test:growatt-historial`): horas **en falla con sol** (status 3 con alguna entrada > 150 V, por día), **aislamiento bajo** (si el `pvIso` en falla queda todo por debajo del mínimo con que generó; caso Martín González, Error 203 al amanecer), string sin corriente mientras los demás pasan de 3 A (MAX), entrada sin tensión mientras otra produce (si no tuvo tensión en todo el período dice "no se usa o se cortó antes", no "cortada"; caso Alberto Mora), advertencias sostenidas (401: perdió el medidor) y generación plana (menos del 3 % del kWp con tensión en los paneles), corriente clavada en el máximo (con otra entrada vacía = dos strings en paralelo), huecos y corte de comunicación al final, recortes, fallas, red ≥ 250 V, pico bajo contra los kWp. Con `excel: true` arma un `.xlsx` con exceljs, lo guarda como archivo del proyecto (`toolSource: "growatt-historial"`) y devuelve un enlace de descarga. |
| `alarmas_planta` | `EXPERIENCIA_CLIENTES:VIEW` | El "Registro de fallos de la planta" de la web de Growatt (`alarmasPlanta()`), hasta 12 meses: agrupado por código (ej. `Error 203(00) — PV Isolation Low`) con cuántas veces, qué días, el equipo y la solución que sugiere Growatt; con el detalle si son ≤ 200. Vale para cualquier equipo de la planta. |
| `plantas_sin_vincular` | `EXPERIENCIA_CLIENTES:VIEW` (`EDIT` con `sincronizar`) | Plantas Growatt y Huawei sin proyecto, con el proyecto más parecido por nombre buscando entre **todos** los proyectos (la sugerencia del panel, `listarPlantasConSugerencias()`, solo mira los ya habilitados y se perdía las obras nuevas). `sincronizar: true` llama antes a `sincronizarPlantas()` y `sincronizarPlantasHuawei()`. |
| `vincular_planta` | `EXPERIENCIA_CLIENTES:EDIT` | Vincula con `vincularPlanta()` / `vincularPlantaHuawei()`, las mismas funciones que el panel. Sin `confirmar: true` es vista previa. Si el proyecto ya tiene otra planta de esa marca, no la pisa salvo `reemplazar: true` (y entonces desvincula la anterior). |

**El permiso es el del panel de Monitoreo**, no `OPERACIONES:VIEW`: ese lo
tienen también el instalador tercerizado, el capataz y los asesores, y estas
herramientas muestran datos de todos los clientes. Al 21-oct-2026 el rol
`OPERACIONES` **no** tiene `EXPERIENCIA_CLIENTES:VIEW` en producción: para que
el equipo de Operaciones las use hay que dárselo desde Admin → Roles (abre
también las pantallas de Experiencia Solar en lectura). El rol **`CAPATAZ`** sí lo tiene
desde el 12-nov-2026, para que el capataz diagnostique cualquier planta desde
el conector, y también `EDIT` (vincular plantas y lo demás que pide edición
de Experiencia del cliente).

**La web de Growatt sin navegador** (`growatt/web.client.ts`). La web no tiene API documentada, pero sus páginas llaman endpoints simples: `POST /login` con `account` y `passwordCrc` (MD5 con los `0` de las posiciones pares cambiados por `c`, `hashPasswordGrowatt()`), que deja la sesión en cookies, `POST /device/getTLXHistory` (`tlxSn`, `startDate`, `endDate`, `start` = número de página; 80 registros por página, del más nuevo al más viejo, `haveNext`), `POST /device/getMAXHistory` (igual con `maxSn`; trae además `vacr/s/t` y `vacRs/St/Tr`, `currentString1..32`, `pvIso`, `gfci`) y `POST /log/getNewPlantFaultLog` (`plantId`, `date` = AAAA-MM con `type` 2, `toPageNum` desde 1, `deviceSn` vacío, `deviceFlag` 0; 10 por página). En los MAX la "tensión de red" es la de fase si pasa de 180 V, y si no la de línea: en las redes de 230 V sin neutro la de fase da ~133 V. Se descubrió mirando qué hace la página con Playwright (skill `historico` en la VPS de desarrollo). Necesita `GROWATT_WEB_USER` y `GROWATT_WEB_PASS`; la sesión se renueva cada 30 min y, si una página vuelve rechazada, se reintenta una vez con login nuevo. En la cartera solo hay Growatt tipo 4 y 7 (más medidores, tipo 3); los SPH/híbridos (tipo 5) tendrían su propio endpoint, no explorado. Si Growatt cambia la página, esto se rompe.

**Crear tickets desde el chat** (`tools/soporte.ts`, `crear_ticket_soporte`): `TICKETS:CREATE`; la nota interna pide `TICKETS:COMMENT` o `EDIT`, y derivar pide `TICKETS:EDIT`, igual que las rutas. Usa `crearTicket()`, `agregarComentario(esInterno)` y `derivarTicket()`. **El cliente ve en el portal el título y la descripción de todos los tickets de su proyecto** (`GET /client/tickets`), por eso la descripción de la herramienta le pide al modelo dejar lo técnico en la nota interna. Muestra los tickets ya abiertos del proyecto en la vista previa para no duplicar.

**Registro de casos técnicos** (`tools/casos-tecnicos.ts`, tabla `casos_tecnicos`, modelo `CasoTecnico`). Problemas técnicos de obra y de planta **ya resueltos**: equipos (marca, modelo exacto, serie, tipo de red), síntoma, qué se descartó, causa, solución, lección, etiquetas para buscar (marcas, modelos, códigos de error) y, opcional, el proyecto. Nació el 12-nov-2026 con Diego González (un Eastron SDM630 en 3P4 en red sin neutro daba el Warning 401 de Growatt) para que lo aprendido en una conversación lo tengan las demás.

| Herramienta | Permiso | Qué hace |
|---|---|---|
| `buscar_casos_tecnicos` | ninguno | Busca por palabras (cada una tiene que aparecer en algún campo, en las etiquetas o en el nombre del cliente del proyecto, sin distinguir mayúsculas salvo en las etiquetas); sin búsqueda, los 15 más recientes. `readOnlyHint`, así que también la usa el asistente del equipo |
| `registrar_caso_tecnico` | ninguno | Carga un caso a nombre del usuario. Si ya hay uno del mismo proyecto ese día, no carga y pide `es_otro_caso: true` o corregir el existente |
| `corregir_caso_tecnico` | ninguno | Reemplaza los campos que se pasan (texto entero, no se agrega al final) o, con `eliminar: true`, lo da de baja (`deletedAt`). Cada campo cambiado queda en la auditoría con el valor viejo y el nuevo |

- **Sin permiso de la matriz, a propósito**: es conocimiento técnico común, no datos de un módulo. Lo usa cualquiera que pase la allowlist del conector (`MCP_ALLOWED_EMAILS`); en el asistente, cualquier usuario interno (solo para buscar).
- **Lo cargan las conversaciones solas.** La regla está en las instrucciones del servidor (`instructions()` de `server.ts`) y en la descripción de las herramientas: buscar antes de diagnosticar; registrar apenas un problema queda resuelto, sin esperar a que lo pidan, y avisar en una línea. Depende de que el modelo lo cumpla: no hay nada que lo obligue.
- **Auditoría**: `AuditEntityType.caso_tecnico` (`created`, `updated` por campo, `deleted`).
- **Carga inicial** (migración `casos_tecnicos_carga_inicial`): el caso de Diego González, vinculado por código `PRY-2026-116` (en una base sin ese proyecto queda sin vínculo, con el nombre en `cliente`), y los 9 casos que había en `enciclopedia-tecnica.md` §14.3, que ahora apunta acá. **Esos 9 tienen fecha 27-oct-2026, que es cuando se compiló la enciclopedia, no cuando pasaron**: la fecha real no estaba registrada.
- **No hay pantalla en Voltia PM** para verlos ni editarlos: solo por el conector y el asistente (o la base de datos).

**Limitaciones que sorprenden:**

- Huawei no da historial del inversor ni del medidor: `getDevHistoryKpi`
  devuelve `failCode 401` (no habilitado para nuestro usuario Northbound). Por
  eso `estado_en_vivo` es solo el momento, y la descripción le pide al modelo
  repetirla o hacerla de noche para confirmar.
- Huawei informa el **voltaje por MPPT**: dos entradas del mismo MPPT muestran el
  mismo voltaje. Una entrada en 0 A con el voltaje de otra que sí produce suele
  ser una entrada sin usar, no un string caído; el aviso lo distingue (caso
  Rodolfo: PV1 en 0 A comparte MPPT con PV2).
- Un inversor que se cambió de dongle aparece dos veces en `getDevList`; la
  entrada vieja viene toda en `null` y se descarta.
- FusionSolar no siempre contesta (`HUAWEI_API_UNREACHABLE` tras los
  reintentos): la herramienta lo dice en texto, no falla.
- El rendimiento contra la cartera depende de la potencia cargada
  (`ReporteFvConfig.potenciaInstaladaKwp` ?? `Project.capacityKwp`). Si está
  mal (Rodolfo figuraba con 23 kWp teniendo 16,4), sale mal.

### Finanzas

Todas de lectura salvo las dos de facturación. Cada número sale del **mismo servicio que usa la pantalla**:
si el chat y la aplicación dieran cifras distintas para la misma pregunta, el
error estaría en el servicio y se vería en los dos lados.

| Herramienta | Permiso | Qué hace |
|---|---|---|
| `estado_resultados` | `FINANZAS:VIEW` | Estado de resultados de un mes, trimestre, año o cualquier rango (`desde`/`hasta`). Totales por rubro, salidas por obra y los cobros del período; con `detalle` lista cada movimiento. Sin período, el mes en curso. |
| `facturas_proveedores` | `FINANZAS:VIEW` o `FACTURAS_PROVEEDORES:VIEW` | Las facturas que los proveedores le emitieron a Voltia (`FacturaRecibida`, de Biller), las más nuevas primero, filtradas por proveedor (nombre o RUT) y fechas. Con `buscar` busca un texto en las **líneas** (concepto o código, sin tildes) y devuelve esas líneas con cantidad y precio unitario: "¿a cuánto compramos los MC4?". `solo_con_detalle` deja las que tienen desglose. |
| `factura_proveedor` | ídem | Una factura entera por `id` o por proveedor + número: cada línea (cantidad, precio unitario sin IVA, descuento, IVA, subtotal), ajustes, adenda, totales, vencimiento, estado en Voltia PM y el proyecto del gasto si ya se confirmó. Si el detalle no se bajó todavía, lo baja de Biller en el momento (`guardarDetalle()`). Las que solo están en DGI no tienen líneas: lo dice. El módulo `FACTURAS_PROVEEDORES` (solo VIEW) existe para dárselo a Compras y Logística sin abrirles Finanzas; la migración `20261217150100_facturas_proveedores_permisos` se lo dio a ellos y a todo rol con `FINANZAS:VIEW` (17-dic-2026). |
| `cobros_clientes` | `FINANZAS:VIEW` o `EXPERIENCIA_CLIENTES:VIEW` | Presupuesto, cobrado y saldo por obra, y si tiene plan de pagos (próxima cuota, vencidas). Por defecto solo las que deben. Filtra por estado, `con_plan`/`sin_plan` o nombre; con 3 obras o menos muestra cada cuota. |
| `cobros_pendientes` | ídem | Cuotas de los planes vencidas sin cobrar (con días de atraso) y las que vencen en un rango (por defecto, los próximos 30 días). Avisa cuánto deben las obras sin plan, que no aparecen como cuotas. |
| `comisiones` | `COMISIONES:VIEW` | Comisiones pendientes (o pagadas, o todas) con vencimiento, más lo pendiente total y lo pagado en el año. Filtra por asesor y año de venta. |
| `pagos_instaladores` | `PAGOS_INSTALADOR:VIEW` | Mano de obra tercerizada: total, pagado y saldo por obra e instalador, vencidos y trabajos sin instalador asignado. |
| `facturar_proyecto` | `FINANZAS:EDIT` | **Escribe (documento fiscal).** Emite la factura del proyecto por Biller. Sin `confirmar` devuelve la vista previa con todos los datos y una `huella`; emite solo con `confirmar: true` + esa `huella`. Ver abajo. |
| `enviar_factura_whatsapp` | `FINANZAS:VIEW` | **Escribe.** Manda el PDF de la factura vigente del proyecto por WhatsApp (a pedido). Vista previa sin `confirmar`. |

**Facturar desde el chat** (`tools/facturacion.ts`, lógica pura en
`tools/facturacion.logic.ts` con su test `npm run test:mcp-facturacion`). Usa
el mismo servicio que la pantalla (`services/biller/cfe-emitidos.service.ts`):
`armarBorradorFactura()` arma el borrador con lo que falta facturar,
`aplicarCambios()` le pone lo dictado (un documento de 12 dígitos es RUT →
e-Factura; si no, cédula → e-Ticket; con `fecha_vencimiento` pasa a crédito),
`validarBorrador()` lo valida y `emitirCfe()` emite. Después `guardarPdf()`
guarda el PDF oficial (si falla no rompe: lo reintenta la pantalla).

- **La `huella`** son 8 caracteres del sha256 del borrador exacto que se
  mostró (`huellaBorrador()`). Al confirmar se vuelve a armar el borrador; si la
  huella no coincide (alguien tocó la ficha, cambió la fecha, otro cobro), no
  emite y devuelve la vista previa nueva. Es la garantía de que lo emitido es lo
  que la persona vio.
- **Con RUT** trae la razón social de DGI (`datosRutDgi()`); con `tercero`,
  también el domicilio fiscal.
- **No emite si el proyecto ya tiene factura** (`facturaVigente`): las notas de
  crédito quedan solo en la pantalla, a propósito (anular es más delicado).
- **No emite con problemas**: además de los de `validarBorrador()`, exige
  cédula/RUT y domicilio, y avisa si no hay monto o si el proyecto está
  «A definir».
- **El mail** lo manda Biller (`emailCliente` del borrador) y solo en el
  ambiente productivo; en el de pruebas la vista previa dice que no se manda.
  `sin_mail` lo saca.

`enviar_factura_whatsapp` busca la factura vigente (ESPERANDO_DGI o ACEPTADO,
sin referencia) y su PDF, elige la bandeja y el teléfono (por defecto el
primero del proyecto) y antes de mandar mira `ventanaAbierta()`: la API de
WhatsApp solo deja mandar un documento libre dentro de las 24 horas del último
mensaje del cliente. Fuera de la ventana no manda y lo dice. Manda con
`mandarArchivo()` de `bandejas.service.ts`, así que queda en el chat de la
bandeja como cualquier envío.

**Los períodos** se resuelven en `routes/mcp/periodo.ts` → `resolverPeriodo()`:
`semana` (`en_curso` o `anterior`, de lunes a domingo), `mes` + `anio`,
`trimestre` + `anio`, solo `anio`, o `desde`/`hasta` (AAAA-MM-DD, `hasta`
inclusive). Sin nada, el mes en curso en hora de Uruguay. Un rango al revés
devuelve un error legible, no un resultado vacío. El rango sale en días
calendario; cada servicio corta sus columnas según el tipo de fecha
(`utils/uruguay.ts`, ver cap. 11).

**Ver todo o solo lo propio.** `comisiones` y `pagos_instaladores` replican la
regla de sus pantallas: quien tiene `FINANZAS:VIEW` o el `EDIT` del módulo ve
las de todos; el resto, solo las suyas, y el filtro por nombre se ignora.

**Cobros con el permiso de Experiencia del cliente.** Igual que la pantalla de
Cobros (`authorizeAny`), alcanza con `EXPERIENCIA_CLIENTES:VIEW`. En la matriz
actual eso incluye a los asesores comerciales: ven los saldos de todas las
obras, desde la app y desde el chat.

**Cuotas atadas a un momento de la obra.** Las cuotas del plan sin fecha
(seña, previo a la obra, obra finalizada, habilitación; ver cap. 08, "Cobros a
clientes") llegan desde `cuotasPrevistasPorProyecto()` con el momento escrito en
la descripción: "(se cobra con: obra finalizada; todavía no llegó)" mientras no
llegó, sin vencimiento (caen en "sin fecha"), o "(lista para cobrar desde el …)"
cuando llegó, con vencimiento 10 días después. Así `cobros_clientes` y
`cobros_pendientes` las cuentan vencidas o por vencer igual que las de fecha
fija.

**Pesos y dólares.** Los totales de `cobros_pendientes` suman solo cuotas en
dólares; una cuota en pesos se muestra con su monto pero no entra al total. El
estado de resultados convierte con la última cotización (ver cap. 08, Estado de
resultados), y lo dice al pie de la respuesta.

### Métricas

| Herramienta | Permiso | Qué hace |
|---|---|---|
| `indicadores` | `METRICAS:VIEW` | Los indicadores del mail de los lunes para cualquier período: leads, propuestas, visitas, ventas con monto, perdidas, conversión, tiempos del embudo, obras realizadas y kWp. `comparar` agrega el período anterior equivalente (`periodoAnterior()`), `por_asesor` el desglose por vendedor, `detalle` la lista de visitas y obras (las ventas se listan siempre). |
| `leads_por_origen` | `METRICAS:VIEW` | Por cada respuesta a "¿Cómo nos conoció?": leads, propuestas, ventas ganadas y monto vendido del período, con su porcentaje. Mismas definiciones que `indicadores`, así que los totales coinciden. Los leads sin el dato salen como "Sin dato", al final. |
| `metas` | `METRICAS:VIEW` | Avance de las metas trimestrales y anuales: objetivo, logrado, % y "en ritmo" / "atrasada"; si el período ya cerró, "cumplida" / "no cumplida". |
| `tiempos_etapas` | `METRICAS:VIEW` | Duración real de cada etapa de obra y cumplimiento del plazo. Sin período, todo el histórico. |
| `peso_obras` | `METRICAS:VIEW` | Cuánto vale cada obra (`Project.pesoObra`) en las obras ponderadas: reparto (cuántas valen 1, 2…) y lista de las que valen distinto de 1. `buscar` (cliente o código) o `todas` listan también las de peso 1; `anio` filtra a las obras realizadas ese año con la misma definición que las métricas (`listarObrasRealizadas()`). Los proyectos excluidos de métricas se listan pero no suman. |
| `cambiar_peso_obra` | `METRICAS:VIEW` + rol `ADMIN` | Cambia el peso (entero 1–999). Vista previa sin `confirmar: true`. Deja una entrada de auditoría "peso de la obra" con el valor viejo, el nuevo y el motivo. |

**El peso de la obra lo cambia solo un ADMIN**, igual que en la ficha del
proyecto (`PATCH /projects/:id`): es una regla por rol, no de la matriz de
permisos, y la herramienta la copia tal cual (`tools/peso-obras.ts`).

Las de indicadores llaman a los servicios de `services/metricas/`, los mismos del
dashboard y del mail (cap. 11, "Definiciones compartidas"). Se verificó contra
la pantalla para el año 2026 y el 2.º trimestre: leads, propuestas, ventas,
obras, kWp, tiempos del embudo y tiempos por etapa coinciden.

**Hora de corte.** Igual que el dashboard y el mail: lo que tiene hora se corta
a medianoche de Uruguay y las fechas de solo día se comparan por día (cap. 11).

**Quién puede.** El permiso es el de la pantalla de Métricas. En producción lo
tienen ADMIN, EXPERIENCIA_SOLAR, GERENTE_INGENIERIA, GERENTE_OPERACIONES,
INGENIERIA, POSTVENTA y TRAMITACION_UTE; **no** lo tienen ASESOR_COMERCIAL,
GERENTE_COMERCIAL, FINANZAS ni GERENTE_FINANZAS (consultado el 19/9/2026). Los
que lo tienen ven los montos vendidos y el desglose por asesor, igual que en la
pestaña "Reporte semanal" de Métricas.

### Marketing (Instagram)

Solo lectura, con `MARKETING:VIEW` (capítulo 20). Las usa Tabaré, el asesor de
Marketing, para la revisión diaria.

- `instagram_resumen`: si el asistente está contestando, en sombra o apagado,
  el gasto del mes y las consultas por día (personas, nuevas, anuncio u
  orgánico, speech, derivadas, leads, lead magnets, comentarios contestados).
- `instagram_conversaciones`: las de los últimos días con lo último que decidió
  el asistente; con `usuario`, la conversación entera con cada decisión
  intercalada (y en sombra, lo que habría contestado).
- `instagram_automatizaciones`: cuáles están prendidas, su actividad, los
  últimos comentarios atendidos; con `ver_flujo`, el texto de cada una.
- `instagram_contactos`: cuántos hay por etiqueta y la lista filtrada.

### Control de etapas y operaciones

Estado de hoy, no de un período. Todo sale de `services/ops-panel.service.ts`,
las mismas funciones que responden los endpoints `/ops/*` del panel de
operaciones del dashboard (cap. 11).

| Herramienta | Permiso | Qué hace |
|---|---|---|
| `control_etapas` | `OPERACIONES:VIEW` | Obras activas con la etapa actual vencida o por vencer (≤ 2 días hábiles), de la más atrasada a la menos, con responsable. Resumen por etapa. Filtro por área (ventas, ingeniería, operaciones, UTE, Experiencia Solar) y `estado` (`vencidas`, `vencidas_y_por_vencer` por defecto, `todas`). |
| `sin_comunicacion` | `OPERACIONES:VIEW` | Clientes fuera de la cadencia de contacto de su recorrido, en **días hábiles**, o sin ningún contacto registrado. Hoy solo E1 y E2: **E3 no tiene cadencia** y sus clientes no salen acá. Incluye obras terminadas. |
| `obras_sin_fecha` | `OPERACIONES:VIEW` | Obras vendidas sin instalación agendada, por días desde la venta. |
| `panel_ute` | `OPERACIONES:VIEW` | Trámites sin habilitar: días desde la venta, sub-etapa, quién lo tiene (Voltia, UTE u obra, filtrable); cuántos esperan a cada uno, tiempo acumulado promedio y promedio de cada tramo. |

**Áreas.** El filtro de `control_etapas` usa el mismo mapeo etapa → área que
las tarjetas del dashboard. Ese mapeo está en el cliente
(`client/src/constants/stages.ts` → `STAGE_AREA`) y copiado en
`tools/operaciones.ts` → `AREA_POR_ETAPA`: si cambia uno, hay que cambiar el
otro.

**Experiencia Solar.** Sus etapas no llevan plazo (ver cap. 11), así que
`control_etapas` con el área Experiencia Solar no puede dar vencidas: la
respuesta lo dice y deriva a `sin_comunicacion`, que es su control.

**`ficha_proyecto` usa el mismo vencimiento.** Antes contaba el plazo de la
etapa desde la fecha de inicio del proyecto, y podía decir un atraso distinto
al del listado. Ahora usa `vencimientoEtapaActual()`; se verificó en tres obras
que dé lo mismo que el listado.

**Quién puede.** `OPERACIONES:VIEW`, el permiso del panel. En producción lo
tienen casi todos los roles internos, incluidos asesores comerciales,
Experiencia Solar y los instaladores tercerizados (consultado el 19/9/2026).

### Obra para Operaciones

Lo que el gerente de Operaciones necesita para planificar y controlar una obra
sin abrir la pantalla. Herramientas en `tools/obra.ts`; la lógica pura
(huecos del calendario, búsqueda de subetapa por nombre) en `tools/obra.logic.ts`,
con tests (`npm run test:mcp-obra`). **No hay nada de stock ni de compras de
materiales**: lo excluyó el dueño a propósito.

| Herramienta | Permiso | Qué hace |
|---|---|---|
| `calendario_obras` | `OPERACIONES:VIEW` | El calendario por equipo entre `desde` y `hasta` (por defecto hoy en Uruguay y 20 días más; máximo tres meses), filtrable por `equipo`. Cada obra con cliente, código, ubicación, kWp, sus tramos (`InstallationSegment`) y si está **CONFIRMADA** (`confirmedAt`), **TENTATIVA** o **TERMINADA** (`actualWorkEnd`); los demás eventos de la agenda (`listAgendaEventos()`: mantenimientos, soportes, visitas, otros); los **huecos libres** de cada equipo en días hábiles; y las vendidas sin fecha (`obrasSinFechaInstalacion()`, las 10 más viejas). |
| `entregables_obra` | `OPERACIONES:VIEW` | El control de entregables de una obra, con un resumen arriba (completo o qué falta): fotos de obra contra el checklist de 23, videos de ensayo de encendido y anti-isla y video de recorrido final, documentos de UTE firmados por suministro, menciones a precinto y puesta a tierra, y las subetapas de Ejecución de Obra con lo que falta tildar. |
| `tickets_y_mantenimientos` | cada parte con su permiso: tickets `TICKETS:VIEW`; aniversarios `EXPERIENCIA_CLIENTES:VIEW`; mantenimientos agendados `OPERACIONES:VIEW` (alcanza con uno) | Tickets abiertos (no resueltos ni cerrados) del más viejo al más nuevo, con estado, prioridad, antigüedad en días corridos, área derivada, asignado, quién lo abrió, último comentario y si tiene un soporte agendado. Mantenimientos por aniversario de los próximos `dias` (60 por defecto) con si ya están agendados, y los mantenimientos del calendario. Filtro `project_id`. |
| `informe_capataz` | `OPERACIONES:VIEW` | Las visitas técnicas de la obra (`TechnicalVisit`) con el **informe vivo completo** (las 7 secciones del `VisitReport` de versión más alta, con los títulos del PDF), las notas y transcripciones de audio enteras, cuántas fotos, audios y videos, y las subetapas "Informe del capataz" (Validación de Operaciones) y "Revisar informe del capataz" (Ingeniería Final) con su checklist. |
| `datos_tecnicos_obra` | `OPERACIONES:VIEW`; el presupuesto de mano de obra, además, la regla de la pantalla | Lo mismo que `GET /projects/:id/datos-tecnicos` (`getDatosTecnicosObra()`: pre-ingeniería, unifilar, sistema, propuesta y lo que no coincide), los suministros (`listSuministros()`: cuenta UTE, dirección, titular propio, inversor y paneles) y el **presupuesto al instalador tercerizado** (`presupuestoManoDeObra()`) con el estado de su subetapa. |
| `marcar_subetapa` | `EDIT` del módulo de la etapa (`STAGE_TYPE_TO_MODULE`: Operaciones para Validación, Compras y Ejecución de Obra); para `COMPLETADO`, además `COMPLETE` | Cambia el estado de una subetapa (`PENDIENTE`, `EN_PROGRESO`, `BLOQUEADO`, `COMPLETADO`, `NO_APLICA`) con una `nota` opcional. Sin `confirmar: true` **no escribe**: muestra el cambio y sus consecuencias. |

**`calendario_obras`: los huecos.** Se cuentan lunes a viernes sin feriados
(`esFeriado()` de `business-days.ts`, el mismo calendario de los plazos). Un día
con cualquier tramo de obra o evento de agenda del equipo cuenta como ocupado
entero, aunque sea medio día. El fin de semana no corta un hueco: libre de
viernes a lunes es un solo hueco de dos días hábiles. Las obras de un equipo
borrado salen como "(ex equipo)" y sin huecos; los eventos sin equipo, aparte.
La consulta es la misma del calendario (`GET /calendar`: tramos que tocan el
rango, schedule sin borrar).

**`entregables_obra`: lo que la aplicación no sabe.**

- **Qué foto falta.** Las fotos de obra (`toolSource: "obra-fotos"`) no se
  etiquetan con su ítem del checklist: se puede contar, no saber cuál falta. La
  herramienta da la cantidad, la compara contra 23 y lista los 23 ítems. El
  checklist está **copiado** en `tools/obra.ts` → `CHECKLIST_FOTOS` desde
  `client/src/components/obra/checklistFotosData.ts`: si cambia uno, hay que
  cambiar el otro (y el PDF).
- **Número de precinto y valor de puesta a tierra.** No hay campos: van en el
  papel firmado y en las fotos 11, 12 y 23. Se buscan menciones ("precinto",
  "tierra", "telur", "ohm", "Ω") en comentarios del proyecto y notas de
  checklist, y se citan si aparecen.
- **El video de recorrido final** no tiene tipo propio: se sube como `OTRO`, y
  cualquier video `OTRO` listo cuenta como tal. Un video cuenta solo si terminó
  de procesarse (`READY`).
- La etapa que mira es `EJECUCION_OBRA`, o `OPERACIONES` en las obras con el
  pipeline viejo.

**`tickets_y_mantenimientos`: de dónde sale cada parte.** Los tickets, de la
misma consulta que `GET /tickets` (estado distinto de `RESUELTO` y `CERRADO`).
Los aniversarios, de `listClientesForExport()` con el mismo cálculo de la
columna "Próximo mantenimiento" del listado de Experiencia Solar
(`proximoMantenimiento()`, ancla = inicio de post-habilitación o habilitación de
UTE); los mantenimientos **no se agendan solos**, por eso se cruza cada
aniversario con los eventos `MANTENIMIENTO` del calendario y se marca "SIN
agendar". Una parte sin permiso no falla la llamada: se omite con una línea que
dice qué permiso falta.

**`datos_tecnicos_obra`: el presupuesto de mano de obra** sigue la regla de
`GET /projects/:id/mano-de-obra` (`installer-payment.routes.ts`): hace falta
`PAGOS_INSTALADOR:VIEW` **y** además ver los pagos de todos (`FINANZAS:VIEW` o
`PAGOS_INSTALADOR:EDIT`) o ser el instalador de ese pago. Si no, se omite con
una línea. En la base de desarrollo, al 21/10/2026, `GERENTE_OPERACIONES` tiene
`PAGOS_INSTALADOR:EDIT` pero no `VIEW`, así que no lo ve (igual que en la
pantalla); en producción no se verificó.

**`marcar_subetapa`: el mismo camino que la pantalla.** La lógica del `PATCH
/projects/:p/stages/:s/substages/:id` se sacó de la ruta a
`services/substage-update.service.ts` → `actualizarSubetapa()`, y la usan las
dos. Eso garantiza las mismas reglas (`validarCambioSubetapa()`: subetapas de
UTE bloqueadas, Onboarding con modalidad de pago definida, Pre-Ingeniería con
datos técnicos, obra con Operaciones en curso), la misma auditoría (campo por
campo, con `metadata: { source: "mcp", tool: "marcar_subetapa" }`), el aviso al
responsable de la subetapa siguiente y el recálculo que completa la etapa y
dispara el traspaso (`syncStageProgress` con el usuario como actor). La vista
previa ya corre las reglas: si el cambio no se puede, lo dice antes de pedir
confirmación. Avisa además si es la última subetapa abierta de la etapa (la
cierra y dispara el traspaso) o si reabrir vuelve la etapa atrás.

- La subetapa se busca por id, por nombre exacto sin tildes ni mayúsculas, o
  por parte del nombre; si coincide con varias, lista las candidatas con su id
  y no adivina.
- **El checklist no se exige**, igual que en la pantalla: el `PATCH` de estado
  no mira los ítems obligatorios (lo hace `PATCH /substages/:id/complete`, que
  la pantalla no usa). La vista previa los lista como advertencia.
- La `nota` no pisa las notas de la subetapa: queda como **comentario** en esa
  subetapa (con `stageId` y `substageId`), con su auditoría `comment_added`.

### Leer documentos

| Herramienta | Permiso | Qué hace |
|---|---|---|
| `leer_documentos` | el del dueño del archivo: `OPERACIONES:VIEW` si es de un proyecto, `VENTAS:VIEW` si es de un cliente potencial | Trae el **contenido** de hasta 10 adjuntos a la vez, por id. |

Para qué existe: la ingeniería de una obra vive en los adjuntos (memoria,
planos, listas de materiales, proyecto final). Con esto se traen al chat y se
vuelven a analizar sin descargar nada.

Qué devuelve según el archivo (`services/documentos/lectura.service.ts` →
`leerContenidoAdjunto()`):

| Archivo | Qué devuelve |
|---|---|
| PDF con texto (memorias, informes, propuestas, listas, reportes FV) | El texto. |
| **Unifilar** nuestro | El plano **vuelto a dibujar** como imagen. |
| **Lámina de gabinete** nuestra | Las hojas vueltas a dibujar, una imagen cada una. |
| Planilla `.xlsx` | Las filas, hoja por hoja. |
| Imagen (foto de obra, documento fotografiado) | La imagen reducida a 1400 px. |
| PDF escaneado, ZIP, video, Word | No se lee: dice por qué y deja el enlace. |

**Por qué los planos se vuelven a dibujar.** El unifilar y la lámina del
gabinete se generan desde un SVG y en el PDF los rótulos quedan como trazos:
extraerles texto devuelve doce caracteres. Como los datos de cada versión están
guardados (`UnifilarVersion`, el `snapshot` de `CabinetDesignVersion`), se
vuelve a generar el SVG y se rasteriza con sharp. **El dibujo sale del generador
de hoy sobre los datos de esa versión**: si el generador cambió desde que se
emitió el PDF, puede no ser idéntico al archivo. La respuesta lo aclara.

**Topes.** 30.000 caracteres por documento cuando se piden varios, 120.000 en
toda la respuesta (el resultado de una herramienta se corta cerca de los
150.000) y 4 imágenes por llamada. Un documento largo se corta en partes y la
respuesta dice cómo pedir la siguiente (`parte`).

**Lo que no hace.** No renderiza un PDF escaneado: no hay un renderer de PDF en
el servidor. Tampoco lee Word ni abre los ZIP de documentación de UTE.

### Lo que las herramientas NO hacen

- **`editar_lead` no toca el nombre ni el asesor.** Renombrar por dictado es
  como se terminan duplicando clientes, y reasignar dueño merece la pantalla.
- **`mover_etapa` a "cerrado ganado" no crea el proyecto**, y lo dice en la
  respuesta: la conversión es un paso aparte (`convertir_lead_en_proyecto`)
  porque pide ciudad, departamento y qué se le factura, que el lead no tiene y
  hay que confirmar con el usuario.
- **No hace notas de crédito.** `facturar_proyecto` emite solo la primera
  factura; si ya hay una, manda a la pantalla.
- **Las dos altas de proyecto no se ejecutan solas.** `convertir_lead_en_proyecto`
  y `crear_proyecto` tienen `confirmar` literal `true`; sin él solo muestran la
  vista previa. Las auditorías llevan `source: "mcp"` y el nombre de la tool.
- **`ver_propuesta` no devuelve margen, costos ni comisiones.** Del snapshot se
  toman solo los campos comerciales, armados a mano.
- **`crear_pendiente` no crea huérfanos.** Sin cliente ni proyecto, pide
  precisión en vez de adivinar.
- **`publicar_propuesta` no se llama sola.** El parámetro `confirmar` es un
  literal `true`: sin él la llamada ni siquiera llega al servidor. La
  descripción dice que solo se pasa después de que la persona haya visto los
  números y los haya aprobado.
- **`marcar_subetapa` no escribe sin `confirmar: true`.** Sin él devuelve la
  vista previa; la descripción le pide al modelo que confirme solo después de
  que la persona vio el resumen y dijo que sí. No tilda checklists.
- **Ninguna manda correos** a clientes.

### La propuesta exige más que el formulario

`draftDataPublishSchema` acepta `0` en la factura mensual, en los metros
cuadrados de techo y en la potencia del inversor, porque hay borradores
legítimos a medio llenar. Pero publicar con esos ceros produce una propuesta sin
sentido: con la factura en cero, el ahorro calculado da infinito.

Quien cotiza mirando el formulario ve el disparate; quien dicta por chat, no.
Por eso `draftQualityIssues()` (en `draft.service.ts`) agrega esos tres
chequeos, y las dos herramientas los aplican. Se evalúan sobre el objeto crudo y
no después de que el esquema valide, para poder pedir todo lo que falta de una
sola vez en lugar de en dos rondas.

### Propuestas del generador anterior

La mayoría de los clientes históricos tienen sus propuestas en el generador
viejo (Excel + script), que no guarda los números desglosados. Cuando un cliente
solo tiene de esas, `ver_propuesta` lo dice explícitamente y ofrece el PDF, en
vez de responder que no hay ninguna propuesta —que es lo que parecería si solo
mirara las nuevas.

### WhatsApp: el secretario (desde v15.0)

`tools/whatsapp.ts` sobre `services/whatsapp-cloud/secretario.service.ts`.
Pedido de Nicolás del 17-nov-2026: leer su número de trabajo (uso `DIRECCION`,
sin bandeja en Voltia PM) para ponerse al día y contestar más rápido.

- **Qué números**: `numerosDe()` → los que tienen a quien pregunta de
  responsable; el ADMIN, todos. Sin `numero`, `elegirNumero()` toma el de
  Dirección propio, si no el primero propio. `numero` acepta el teléfono o el
  nombre del responsable.
- **`whatsapp_pendientes`**: chats cuyo último mensaje (sin reacciones ni
  ediciones) es del otro y no se marcó resuelto (`estaSinContestar()`), del más
  viejo al más nuevo, con quién es (`reconocedor()` de `bandejas.service.ts`:
  contacto, lead, cliente, equipo o nombre de WhatsApp) y lo que mandó desde la
  última respuesta nuestra (hasta 8 mensajes, con audios transcriptos).
- **`whatsapp_chat`**: `buscarChat()` encuentra el teléfono por dígitos o por
  nombre (contacto, lead, proyecto, usuario, nombre de perfil) entre los que
  tienen conversación en ese número; `leerChat()` devuelve los últimos N.
- **`whatsapp_buscar`**: texto en `texto` y `transcripcion` de los números que
  puede leer, hasta 40 resultados.
- **`whatsapp_enviar`** (no es de solo lectura): `mandar()` con la bandeja del
  número (`bandejaDeNumero()`), como texto libre: solo con la ventana de 24 h
  abierta. La descripción le pide al modelo confirmar destinatario y texto.
- **Límites**: solo lo que llegó desde que el número se conectó (el historial
  depende de que Meta lo mande); los grupos no entran; el primer mensaje de cada
  chat que ya existía aparece como «MENSAJE NO DISPONIBLE» (error 131060).

## Enlaces de descarga

Las herramientas que devuelven documentos generan una URL con un token de **15
minutos** atado al documento concreto:

```
/mcp/descargas/proposal-version/<id>/<nombre>?t=<token>      propuestas nuevas
/mcp/descargas/proposal-generation/<id>/<nombre>?t=<token>   propuestas del generador viejo
/mcp/descargas/project-file/<id>/<nombre>?t=<token>          documentos de proyecto y reportes
/mcp/descargas/lead-file/<id>/<nombre>?t=<token>             adjuntos del cliente potencial
```

**El nombre del archivo va al final de la ruta** (`buildDownloadUrl()`, cuarto
parámetro). Los navegadores, y sobre todo el iPhone al compartir o guardar un
PDF abierto en pantalla, ignoran el `filename` del `Content-Disposition` y
nombran el archivo con el último tramo de la URL: sin el nombre, el PDF se
guardaba como el id (`47b5effe-….pdf`). El servidor no lee ese tramo (el archivo
sale del id y el token) y es opcional, así que los enlaces sin nombre siguen
sirviendo. Las propuestas se nombran igual que en la app,
`Propuesta Comercial Voltia - {cliente} - V{n}.pdf` (`nombrePdfPropuesta()`,
`nombrePdfPropuestaVieja()`), y todos los encabezados usan `contentDisposition()`,
que tolera tildes en el nombre.

El token lleva `typ: "mcp-download"` y el identificador del recurso. Sin ese
segundo dato, el token de un PDF serviría para bajar cualquier otro conociendo
su id. El usuario se revalida al descargar, y una versión descartada no se sirve.

## Producción y desarrollo

Son **dos instalaciones separadas con dos bases separadas**, y cada conector
apunta a una URL fija: el de producción a `https://app.voltia.com.uy/mcp`, el de
desarrollo a `http://localhost:4000/mcp`. No hay una que "cambie de entorno".

El problema es que **las herramientas se llaman igual en las dos**. Con los dos
conectores agregados, nada en la respuesta diría en cuál se está escribiendo. Por
eso el entorno viaja en tres lugares, derivado de `NODE_ENV`:

| Dónde | En producción | En desarrollo |
|---|---|---|
| Nombre del servidor (visible en la lista de conectores) | `voltia-pm` | `voltia-pm (desarrollo)` |
| Instrucciones que lee el modelo | "apunta a PRODUCCIÓN: todo lo que se cree es real" | "⚠️ NO es producción, los datos son una copia" |
| `estado_conexion` | "PRODUCCIÓN" + la URL | "DESARROLLO" + la URL + "no lo ve el equipo" |

Ante la duda, `estado_conexion` responde en una línea contra qué base se está
trabajando.

## Configuración

| Variable | Qué es |
|---|---|
| `MCP_PUBLIC_URL` | La URL pública del servidor, **exacta**. Si no coincide con la que se tipea al agregar el conector, la conexión no se completa. |
| `MCP_ALLOWED_EMAILS` | Emails habilitados, separados por coma. **Vacío deshabilita el conector entero.** |

En producción hay que sumarlas a `docker-compose.prod.yml`, que solo reenvía un
subconjunto de las variables al servidor.

## Reglas y decisiones

**Una sola implementación de las reglas de negocio.** Las escrituras sobre
clientes potenciales pasan por `server/src/services/sales/leads.service.ts`, que
usan **también** las rutas HTTP. Así el auto-completado de fechas al cambiar de
etapa, el motivo de pérdida obligatorio y la traza en el historial son idénticos
se entre por el chat o por la pantalla. Antes esa lógica vivía suelta dentro de
los handlers; se extrajo al construir el conector.

**Por qué no se devuelven archivos al chat.** El protocolo no manda un PDF como
adjunto de una conversación. Las herramientas que producen documentos devuelven
un **enlace de descarga** con token de vida corta, que se abre de un toque desde
el celular.

**Por qué texto y no datos estructurados.** Los resultados salen como texto
legible: es lo que el modelo lee mejor para responderle a una persona, y ocupa
bastante menos que el equivalente estructurado, lo que importa con un tope de
150.000 caracteres por resultado.

**Por qué la pantalla de autorización es HTML del backend y no una vista de la
aplicación.** Es la única pantalla que se abre desde fuera, se ve una vez cada
varias semanas, y hacerla en el frontend obligaría a abrirle CORS al origen de
Claude y a manejar el intercambio del código desde el navegador.

**Por qué allowlist en vez de un permiso de la matriz.** Mientras el conector es
nuevo, la superficie se mantiene mínima y explícita. Migrarlo a un módulo de la
matriz es el paso natural cuando lo use más de una persona.

## Casos borde

- **La URL tiene que coincidir carácter por carácter.** Una barra final de más
  en `MCP_PUBLIC_URL` rompe la conexión sin un error que lo explique.
- **Si `/oauth/token` devuelve 415**, falta el parser de formularios: ese
  endpoint recibe `application/x-www-form-urlencoded` y Fastify solo parsea JSON
  por defecto.
- **Un resultado de herramienta se corta cerca de los 150.000 caracteres.** Las
  listas tienen que venir acotadas y resumidas.
- **Cambiar `MCP_ALLOWED_EMAILS` exige recrear el contenedor**, no solo
  reiniciarlo.
- **Los códigos vencen en 60 segundos**: al probar a mano hay que pedir uno
  nuevo para cada canje.
