# Novedades

## v16.8

### 1 de enero de 2027

#### Más velocidad

- Voltia PM y el portal cargan más rápido, sobre todo en el celular: la aplicación se baja en pocos archivos comprimidos en vez de cientos.
- La curva del día (pestaña Hora, en la ficha y en el portal) se muestra enseguida con lo último guardado y se pone al día por detrás, en vez de dejar la pantalla esperando unos segundos.

#### Soporte: reclamos ligados al caso y avisos en el celular

- Cuando alguien del equipo le abre un ticket a un cliente, Voltia PM le puede mandar un mail con el link para seguirlo en el portal, si tiene mail cargado. Se configura y se activa en Administración → Avisos automáticos (grupo Soporte, «Se le abrió un ticket de soporte»). Si el ticket lo abrió el cliente, no sale.
- En la mesa de Soporte, el reclamo creado desde un caso queda ligado a ese caso, y el reclamo muestra de qué caso nació.
- La mesa de Soporte ofrece activar los avisos en el celular o la computadora, si no están prendidos: los casos nuevos avisan por ahí.
- Las plantas Huawei también marcan «Se repite» cuando se cayeron otra vez en la semana.

#### Arreglos

- En el celular, si se estaba en «Ver como el cliente» y la aplicación se cerraba sola, al volver a abrirla quedaba en el portal sin el cartel para salir y con «No pudimos cargar el proyecto». Ahora vuelve al panel de Voltia PM.
- Un análisis con IA de un caso que quedaba «Mirando la planta…» para siempre, porque el servidor se reinició a mitad, vuelve a ofrecer «Analizar».

### 31 de diciembre de 2026

#### Ampliaciones con el cotizador solar

- En «Crear ampliación» (en la ficha del proyecto y en la de Experiencia Solar), «Con el cotizador solar» abre un lead de ampliación con los datos del cliente. El cotizador muestra arriba lo que ya tiene instalado y arranca sin inversor en el costeo, porque se usa el que ya tiene.
- La propuesta en PDF de una ampliación dice «ampliación» y muestra que se usa el inversor instalado. Al ganar el lead, el proyecto nace como ampliación de la obra original, sin tener que marcarlo.
- Los leads de ampliación no cuentan como clientes nuevos en los indicadores, las métricas ni las metas.
- Desde el chat de Claude se puede crear el lead de ampliación y también una ampliación directa, sin cotizar.

#### Arreglos

- La mesa de Soporte ya no abre «Genera casi nada, y parejo» cuando una planta genera poco por sombra o poco sol: mira la tensión de los paneles y, si cayó, no es un límite del inversor. El aviso con el inversor limitado sigue igual.
- Cuando una planta genera poco y parejo, el caso dice la última hora en que generó bien, y ya no «generó por última vez a las 07:30» en una planta que generó todo el día.

## v16.7

### 27 de diciembre de 2026

#### Trámites UTE: tiempos de Voltia y de UTE por tramo

- Los tiempos del trámite se reparten en tramos. Voltia tiene cuatro: desde que la obra se marca como terminada hasta mandar la solicitud, y lo que se tarda en mandar los documentos 1, los ensayos y los documentos finales después de cada aprobación. UTE tiene cinco: de cada envío hasta su aprobación, y de los documentos finales a la habilitación.
- La espera entre la consulta aprobada y la obra terminada ya no se le cuenta a Voltia: es la agenda de la obra. Por eso los días de Voltia bajan en los trámites que esperaban su fecha de obra.
- En Métricas se ven los nueve tramos, cada uno con su promedio, y la suma de los de Voltia y la de los de UTE.
- En el Dashboard, cada trámite sin habilitar dice si lo tiene Voltia, UTE o si espera la obra, y se ve el promedio de cada tramo.
- En Trámites UTE, al abrir un trámite se ven sus tramos y quién lo tiene ahora. Arriba de la lista hay un enlace a los promedios en Métricas.
- El portal del cliente sigue mostrando solo las fechas de cada etapa del trámite.

#### Métricas: evolución de los tiempos de UTE

- En Métricas, la evolución de los tiempos de UTE pasa a ser un gráfico por trimestre con tres líneas: Voltia, UTE y el total. Cada tramo cuenta en el trimestre en que se cerró.
- El gráfico marca con una línea punteada cuándo Luna se hizo cargo de la tramitación, para ver cómo cambiaron los tiempos desde entonces. La misma marca aparece en los gráficos de cada tramo.

#### Arreglos

- En el Dashboard, «Trámites UTE sin avance» ya no muestra trámites habilitados ni de proyectos archivados, ni los que solo esperan la obra. Dice si lo tiene Voltia o UTE con el mismo cálculo de Métricas, y en el celular la etiqueta ya no se sale de la tarjeta.

## v16.6

### 26 de diciembre de 2026

#### Arreglos

- Al archivar, restaurar o eliminar un proyecto, el Dashboard y el resto de las pantallas se actualizan en el momento. Antes el proyecto archivado podía seguir en «Sin fecha de instalación» hasta recargar la página.
- El cuadro de trámites UTE del Dashboard ya no cuenta los proyectos archivados.

## v16.5

### 24 de diciembre de 2026

#### Propuestas residenciales: ahorro más cercano al real

- El ahorro estimado baja un poco en tarifa Simple y más en Doble y Triple, según lo que miden las plantas instaladas. El retorno sale más largo. Las propuestas ya publicadas no cambian; los borradores sí.

#### Cotizador: balance de energía

- En el cotizador residencial se puede cargar el consumo anual del cliente. Arriba se ve qué parte de ese consumo genera el sistema y si se le vendería a UTE más energía de la que se le compra. Es un dato para el asesor: no impide publicar ni sale en la propuesta. En las empresas con microgeneración también se ve, y se puede pedir desde el chat de Claude.
- Sirve sobre todo en Triple Horario: con mucho consumo de noche, el ahorro puede llegar al 100 % o más sin pasarse del límite de UTE.

#### Empresas: contrato y cobros con las condiciones de la propuesta

- El contrato de una empresa ya sale con 5 % al firmar, 45 % un mes antes de la obra, 30 % al terminarla y 20 % con la habilitación de UTE. En el formulario del contrato se puede cambiar, en «Condiciones de pago».
- El plan de pagos de una empresa ya viene sugerido con esos porcentajes, sin corregirlo a mano.
- La cuota del 45 % aparece como lista para cobrar 40 días antes de la obra y vence un mes antes.
- Los contratos ya emitidos no cambian.

#### Propuestas a empresas: financiación del BBVA opcional

- En el Cotizador B2B se elige si la propuesta muestra o no la financiación del BBVA en 24, 36 y 60 cuotas. Viene sin mostrar. También se puede pedir desde el chat de Claude.

#### Propuestas desde el chat de Claude

- Desde el chat de Claude ya se puede pedir todo lo que tiene el cotizador, en residencial y en empresa: se suman los ítems adicionales, la fecha, el nombre del cliente en la propuesta y la cotización del dólar.
- Si administración fijó la cotización del dólar, el chat no la cambia y lo avisa.

#### Arreglos

- En las propuestas con ítems adicionales, el retorno, el gráfico de los 15 años y las cuotas del BBVA se calculan todos sobre el sistema base. Antes el gráfico y las cuotas sumaban los adicionales y el retorno no.
- En el resumen de la propuesta a empresas, la inversión también es la del sistema base; los adicionales se aclaran aparte. Las propuestas ya publicadas no cambian sus números de retorno ni sus cuotas.

## v16.4

### 23 de diciembre de 2026

#### Propuestas a empresas: microgeneración o suscriptor con generación

- En el Cotizador B2B se elige el régimen de conexión: microgeneración o suscriptor con generación. Viene sugerido por la tarifa y la potencia, y se puede cambiar.
- Con suscriptor, la propuesta explica la autorización ante el MIEM y el convenio con UTE, y el plazo de entrega queda a coordinar según esa autorización.
- El régimen, la tarifa y los demás datos nuevos también se pueden cargar desde el chat de Claude.

#### Propuestas a empresas: ahorro con la tarifa real

- Se elige la tarifa de UTE que tiene la empresa (General, Medianos o Grandes Consumidores) en lugar de las residenciales. Hace falta para publicar.
- El ahorro se calcula por la energía que genera el sistema: la que la empresa usa en el momento vale el precio de su tarifa, y la que sobra, el precio al que se inyecta a la red. La propuesta muestra esos supuestos.
- Si se carga el consumo anual, la propuesta dice qué parte cubre el sistema.

#### Propuestas a empresas: precio, pagos y presentación

- El precio se destaca sin IVA.
- Los pagos pasan a ser 5 % al firmar, 45 % un mes antes de la obra, 30 % al terminarla y 20 % con la habilitación de UTE. Ya no se ofrece la financiación del BBVA.
- Se puede sumar una página opcional de baterías.
- Sin un contacto cargado, la carta saluda al directorio de la empresa.

#### Arreglos

- Los costos ajustados a mano en una propuesta ya no se pierden al corregir otro dato.
- Desde el chat de Claude, corregir una propuesta ya no vuelve a uno la cantidad de inversores.

## v16.3

### 21 de diciembre de 2026

#### Ampliaciones: cotizar primero y crear después

- En «Crear ampliación» hay un botón nuevo, «Cotizar primero»: abre una cotización con el proyecto del cliente ya elegido.
- Cuando el cliente acepta y la cotización pasa a «Aceptada», desde ahí mismo se crea la ampliación, vinculada al proyecto original, con el monto de la cotización, sus etapas y su trámite UTE.
- Si la ampliación ya está vendida, se sigue creando directo, sin cotizar.

#### Ampliaciones siempre vinculadas a la obra original

- La ficha del cliente en Experiencia Solar tiene el botón «Ampliación», también para los clientes cargados a mano o importados de la planilla.
- Al pasar un lead ganado a proyecto se puede marcar «Es una ampliación de una obra que ya existe» y elegir la obra: queda vinculado en vez de quedar como un proyecto nuevo. También desde el chat de Claude.
- Si el lead no tiene propuesta pero sí una cotización a medida en dólares, el presupuesto del proyecto sale de esa cotización.

## v16.2

### 20 de diciembre de 2026

#### Tickets: área y persona a cargo

- Cada ticket está en un área (Experiencia Solar, Ingeniería u Operaciones) y, si se quiere, a cargo de una persona de esa área. Si se elige a alguien de otra área, el ticket pasa solo a su área. Sin persona, lo ve toda el área.
- En el ticket, **Área** y **A cargo** con el botón **Asignar** reemplazan a «Derivar». A quien se lo asignan le llega un aviso.
- En la lista de tickets se ve el área y quién lo tiene, y hay un filtro nuevo: **Asignados a mí** («Míos» pasa a llamarse **Creados por mí**).
- Desde el chat de Claude se puede editar un ticket: la prioridad, el título, la descripción, el estado, el área y la persona a cargo.

## v16.1

### 19 de diciembre de 2026

#### Plantas Huawei: curva del día y flujo de energía

- Las plantas Huawei ya muestran la pestaña Hora, cada 5 minutos, con la producción, el consumo y lo que se compra y se vende a UTE (si la planta tiene medidor). Antes solo tenían días, meses y años.
- El flujo de energía (de dónde viene y a dónde va la energía ahora) también aparece en las plantas Huawei, en la ficha del cliente y en su portal.
- Si un día Huawei no entrega los datos cada 5 minutos, la curva se arma hora por hora con la producción, para que no quede vacía.

#### Arreglos

- «Ver como el cliente» (el ojito de Experiencia Solar y el botón de la ficha) abría la página del trámite de UTE, aunque el cliente estuviera habilitado. Ahora abre el Inicio, igual que cuando entra el cliente: su planta, si está habilitado.

## v16.0

### 18 de diciembre de 2026

#### Experiencia Solar: cargar un cliente ya instalado

- En Experiencia Solar hay un botón nuevo, **Nuevo cliente**, para cargar a mano un cliente cuya planta ya está terminada y habilitada por UTE, sin pasar por la planilla.
- No es una venta nueva: no arma las etapas de la obra ni el trámite de UTE, no aparece en Proyectos y no cuenta en las métricas ni en los indicadores. Entra directo a la Post-Habilitación.
- Pide la fecha de habilitación (se puede marcar como aproximada): de ahí salen los mantenimientos, las encuestas de aniversario, el plan de granizo y la vigilancia de Soporte. Si ya hay un cliente con el mismo nombre o celular, avisa antes.
- También se puede hacer desde el chat de Claude: «cargá a tal cliente, instalado y habilitado en tal fecha».

## v15.9

### 17 de diciembre de 2026

#### Pagos a instaladores: aviso cuando el pago queda en cero

- Si una obra se agenda con un instalador tercerizado y su pago queda en cero, porque la cotización no tiene la mano de obra (pasa con las cotizadas con el sistema viejo), les llega un aviso y un mail a Finanzas y al gerente de Operaciones para que carguen el monto.

#### Instagram: se canaliza por dentro

- El asistente de Instagram ya no le dice a la persona que le escriba a Martín por WhatsApp: le pide el celular y le dice que Martín le escribe.
- Cuando la persona deja el celular, o manda la factura y se sabe su nombre, el lead se crea solo a nombre de Martín, con la factura y las fotos en los adjuntos y la conversación como comentario. Si ya había un lead con ese celular, se comenta ese. El mail a Martín dice qué lead quedó.

#### Facturas de proveedores, con su detalle, desde Claude

- Desde el chat de Claude se pueden leer las facturas de los proveedores con todo su detalle: cada artículo con la cantidad, el precio unitario, el descuento y el IVA. También se puede buscar un artículo en todas las facturas, por ejemplo «¿a cuánto compramos los conectores MC4?».
- Las ven Finanzas, Compras y Logística. Para Compras y Logística hay un permiso nuevo, «Facturas de proveedores», que no les abre el resto de Finanzas.
- El detalle está en las facturas que el proveedor mandó a la casilla de facturas; las que solo están registradas en DGI tienen los totales.

#### Soporte: el vigía ve antes y ve más

- Una planta con el inversor en falla se detecta en la primera revisión, sin esperar una hora, si el inversor muestra que hay luz en los paneles. La revisión arranca a las 6 en vez de a las 7.
- Una planta que genera casi nada y parejo durante dos horas, con buen sol en las demás, abre un caso. Si el inversor perdió el medidor, el caso lo dice: «El inversor perdió el medidor», con qué revisar.
- Un caso de planta caída ya no se cierra solo porque la planta vuelve a comunicar: tiene que volver a generar de verdad.
- Cuando el vigía abre un caso de planta que no genera o está en falla, además de la notificación sale un mail a la guardia de Soporte, con el cliente, qué pasa y el enlace a la Mesa.
- Al mirar un día de generación baja, el caso ya no culpa a una entrada de paneles que nunca se usó: solo nombra un string cortado si esa entrada producía los días anteriores, y dice desde cuándo.
- Ese análisis ahora también ve la advertencia del medidor y la generación plana, y no le echa la culpa a la sombra.

## v15.8

### 16 de diciembre de 2026

#### Modo claro con colores nuevos

- El modo claro (el del sol, arriba a la derecha) cambió de colores en todo Voltia PM: fondo gris azulado, tarjetas blancas, y botones, pestañas y encabezados de tabla en azul marino, como en el Control de stock. El modo oscuro queda igual.

#### Ventas: origen «Prospección»

- En «¿Cómo nos conoció?» hay una respuesta nueva: **Prospección (salimos a buscarlo)**, para los clientes que Voltia sale a buscar, como los mails a empresas.
- Los leads de prospección que estaban cargados como «Otro» pasaron a esta respuesta, y el reporte por origen los cuenta aparte.

#### Soporte: aviso automático al cliente

- Voltia PM le puede avisar solo al cliente cuando su planta lleva **2 horas parada por la llave** o **24 horas sin comunicar**. Se arma y se activa en Administración → Avisos automáticos, en el grupo nuevo **Soporte**, por mail o por WhatsApp.
- Sale solo de 8 a 20 y una vez por caso. No sale si la planta volvió antes, si alguien ya le avisó, si está en obra o silenciada, si ya recibió uno igual en la última semana, o si varias plantas quedaron sin red a la vez (un corte de UTE).
- Mientras no está activado, el equipo recibe «Ensayo: a tal cliente se le habría avisado», para controlarlo antes de prenderlo. La Mesa muestra en cada caso si se le avisó solo o por qué no.

#### Ventas: el asesor desde Claude

- Al crear un lead desde el chat de Claude se puede decir de qué asesor es (por ejemplo, «este es de Martín»); antes quedaba siempre a nombre de quien lo cargaba. También se puede reasignar un lead que ya existe.
- En el historial del lead, el cambio de asesor ahora dice el nombre de quién lo tenía y de quién pasa a ser.

#### Arreglos

- En las conversaciones de WhatsApp anteriores a conectar el número, los mensajes que mandó Voltia aparecían como si los hubiera mandado el cliente. Ahora cada uno está de su lado.
- Las fotos y archivos de esas conversaciones viejas, que WhatsApp no deja recuperar, dicen «Foto o archivo anterior a la conexión, no disponible».
- La lectura en vivo de los inversores Huawei residenciales (los monofásicos) decía que la planta no tenía inversor. Ahora los lee.

## v15.7

### 14 de diciembre de 2026

#### Arreglos

- Los proyectos sin presupuesto cargado daban «Error interno del servidor» al guardar cualquier cambio (por ejemplo, el mail del cliente). Ya se guardan bien.

## v15.6

### 10 de diciembre de 2026

#### Cargadores: aprobar desde el lead

- El lead de un pedido de cargador muestra arriba la caja **«Pedido de instalación de cargador»**, con el día, el horario, la dirección y el estado del pedido.
- Desde ahí mismo se **aprueba** o se **rechaza**, sin ir a Admin. Los botones los ve quien puede aprobar pedidos de cargadores.

#### Portal del cliente: el Inicio mientras sigue el trámite

- Antes de que UTE habilite la planta, el **Inicio** del portal ahora se presenta como Inicio: saluda al cliente, lleva el título **Tu instalación** y le avisa que, cuando UTE habilite su planta, en esa misma pantalla va a ver lo que genera. Debajo sigue el avance del trámite.
- Antes se veía igual que la sección *Trámite UTE*, y había clientes que creían estar en otra pantalla y no volvían a Inicio a ver su generación.

### 9 de diciembre de 2026

#### Agenda de cargadores: aviso al aprobar

- Cuando alguien **aprueba** un pedido de cargador, a todos los que reciben el aviso de pedidos nuevos les llega un mail **«Cargador aprobado»** con quién lo aprobó, el día, el horario y el celular del cliente. Así, si hay varias personas mirando la agenda, saben que ese pedido ya está resuelto.

#### Ventas: los cargadores aparte de lo fotovoltaico

- Cada lead tiene una **línea de negocio**: fotovoltaica o **movilidad eléctrica** (cargadores de autos). Los que llegan desde la agenda de cargadores ya vienen marcados.
- Los de movilidad eléctrica llevan la etiqueta **⚡ Cargador** en el tablero y en la lista, y arriba hay un selector para ver **todas las líneas, solo fotovoltaica o solo cargadores**.
- **No cuentan** en indicadores, métricas, el panel de tiempos de Ventas, metas ni reportes semanales y mensuales: esos números son solo de lo fotovoltaico.
- La línea se elige al crear el lead y se puede cambiar desde el panel del lead.

## v15.5

### 8 de diciembre de 2026

#### Agenda de cargadores: franjas a medida, video y aprobación

- Los horarios de la agenda se arman como **franjas**, cada una con su horario, sus días y su cupo. Por ejemplo, de 9 a 13 h los sábados y domingos, y de **17 a 20 h de lunes a viernes**. El cliente ve solo el horario. Se agregan y se quitan desde Admin → Agenda de cargadores.
- Al pedir la instalación, el cliente tiene que **subir un video** del recorrido, desde el tablero hasta donde quiere el cargador. Sin video no se puede enviar el pedido.
- El pedido ya **no queda confirmado solo**: entra como **"Para aprobar"**, el lugar queda guardado y al cliente le llega un mail diciendo que **recibimos la solicitud**.
- En Admin → Agenda de cargadores se mira el video y se **aprueba** o se **rechaza**:
  - Al **aprobar**, al cliente le llega el mail de **confirmación** con el día y el horario, y la instalación aparece en el **Calendario de obras** (🔌 Cargador eléctrico).
  - Al **rechazar**, le llega un mail avisando, con el motivo si se escribió uno, y el lugar se libera.
- Los pedidos de fuera de la zona también traen su video. Se coordinan por fuera y, si no se pueden hacer, se rechazan desde la misma pantalla.

### 6 de diciembre de 2026

#### Soporte: la Mesa solo vigila plantas habilitadas

- La revisión automática de la **Mesa de Soporte** mira solo las plantas **ya habilitadas por UTE**. Las que están en trámite tienen la llave baja a propósito y aparecían como "falla del inversor": ya no abren casos, no entran al aviso de "genera menos" y no se ven en el tablero.
- Los casos que ya estaban abiertos sobre plantas en trámite se **descartan solos**, con el motivo "todavía no está habilitada por UTE".
- Cuando UTE habilita la planta, la Mesa empieza a vigilarla sola.

#### Soporte: la Mesa más fácil de leer

- **"No genera" y "No comunica" van en una sola columna**: las dos son una planta caída o que no se sabe si genera, y se atienden igual. Las que no comunican llevan el ícono del wifi tachado.
- Si la planta tiene un **reclamo abierto**, su tarjeta lo muestra con un ícono celeste; al tocarlo se abre el reclamo directo.
- El detalle de una alerta con mucho texto ahora **baja con scroll** y se llega a ver todo, con los botones del final.

### 2 de diciembre de 2026

#### Ventas en el celular

- En el celular, el lead se abre a **pantalla completa** y se maneja con cuatro pestañas arriba: **Datos**, **Propuestas**, **Archivos** y **Seguimiento**. Ya no queda nada corrido para el costado.
- En **Propuestas**, cada propuesta trae botones grandes con nombre: **Ver**, descargar el PDF, compartir y los demás.
- En **Archivos**, cada adjunto es una tarjeta con su nombre entero y un botón **Descargar** bien a mano.
- Al tocar un campo para escribir, la pantalla **ya no se agranda** sola.

## v15.4

### 28 de noviembre de 2026

#### Agenda de cargadores: Google Calendar

- La agenda de cargadores tiene su **propio calendario de Google**, "Cargadores Voltia". Cada reserva aparece ahí con el nombre, celular, dirección y datos del cliente, y si se cancela en Voltia PM desaparece sola.
- Para **bloquear** basta con crear un evento en ese calendario: uno **de día entero** saca ese día de la página pública; uno **con hora** saca el horario que pisa (por ejemplo, algo de 15 a 16 h un sábado saca la tarde de ese sábado).
- Borrar o mover en Google el evento de una reserva **no la cancela**: las reservas se cancelan desde Admin → Agenda de cargadores.
- En esa pantalla se ve si el calendario está conectado.

### 27 de noviembre de 2026

#### Agenda de cargadores de autos eléctricos

- Hay una **página pública para agendar la instalación del cargador** del auto eléctrico, sin llamar ni escribir: el cliente elige el día en un **calendario** (en verde los días con lugar, en rojo los que no) y después el horario (**mañana** o **tarde**), deja sus datos y le llega un mail con la reserva. Se le puede pasar el enlace por WhatsApp o desde la web de Voltia.
- En **Montevideo y la zona metropolitana** el cliente reserva directo. Si está **más lejos**, o ya no quedan lugares, deja su pedido y se le confirma la fecha después.
- Por ahora se ofrecen **sábados y domingos**, con un lugar por la mañana y uno por la tarde.
- Cada reserva crea el **lead en Ventas** con todo lo que contó el cliente.
- En **Admin → Agenda de cargadores** se ven todas las reservas y los pedidos a confirmar, se puede **cancelar** una (libera el lugar), y se configura qué días y horarios se ofrecen, con cuántos días de anticipación, qué **fechas puntuales se bloquean**, qué localidades entran en la zona y a qué mails avisar de cada reserva nueva.
- Es una agenda **aparte del Calendario de obras**: las reservas no aparecen ahí y las obras no le sacan lugares. Si la cuadrilla no puede un fin de semana, se bloquea esa fecha en la configuración.

## v15.3

### 23 de noviembre de 2026

#### Finanzas

- En **Finanzas → Facturación** aparecen ahora **todos los proyectos que se vendan desde hoy**, aunque al venderlos no se haya marcado que requieren factura: se los puede facturar igual. Los que sí lo tienen marcado van **primero**, y los otros llevan debajo del nombre la leyenda **«Sin pedido de factura»**.
- Los proyectos vendidos antes de hoy siguen apareciendo solo si tienen marcado que llevan factura.

#### WhatsApp en la ficha del cliente

- Cada día que hay conversación por WhatsApp con un cliente queda **una sola entrada en sus Novedades** con todo lo que se habló ese día: lo que escribió el cliente y lo que le contestamos, **también lo que se contesta desde el celular**. Antes solo quedaba registrado lo que se mandaba desde Voltia PM, y si se contestaba desde el teléfono el cliente figuraba como "sin contacto".
- La entrada se va completando sola a medida que llegan mensajes en el día. Los audios aparecen con lo que dicen, y las fotos y documentos, indicados.
- Lo mismo en **Ventas**: la conversación del día con el lead queda en su actividad.
- Las conversaciones largas se ven recortadas, con **Ver todo** para abrirlas enteras.
- Cuando la conversación del día parece cumplir un paso del recorrido (por ejemplo, se le mandó al cliente el material de capacitación), el paso muestra **"Parece hecho por WhatsApp"** con lo que se le dijo, y se confirma con **Confirmar** o se descarta con **No es**. Nunca se tilda solo. El bloque de la etapa muestra cuántos hay para confirmar.

### 21 de noviembre de 2026

#### Arreglos

- El asistente que contesta el primer mensaje en el WhatsApp de Ventas ahora manda **siempre el speech completo**, con el **precio estimado** ("para una casa normal, desde 8.500 dólares"), también cuando el cliente escribe solo "quiero cotizar". Antes, a veces le pedía la factura sin decirle cuánto sale más o menos.
- El asistente ya **no le ofrece al cliente hablar con otro asesor** ni le pasa otro número: quien lo atiende es el dueño de ese WhatsApp.
- Si el asistente no logra armar el speech completo, no manda nada y le pasa el chat al asesor con un aviso.

## v15.2

### 20 de noviembre de 2026

#### Trámites UTE

- En **Trámites UTE → Comercial** hay un botón nuevo, **Pedir trámite a UTE**, para mandar el pedido de aumento de potencia o de suministro nuevo sin pasar por Onboarding. Primero pregunta **para quién**: un **proyecto** (se busca escribiendo y lleva al formulario de siempre) o un **cliente sin proyecto**.
- **Clientes sin proyecto**: se busca el contacto o se lo da de alta en el momento con **Cliente nuevo** (nombre, teléfono, email y cédula o RUT). El formulario arranca con sus datos, se le puede subir la **factura de UTE** para que la IA complete el resto, y se revisa y se manda igual que con un proyecto.
- La lista de Comercial ahora se divide en dos bloques, **Con proyecto** y **Sin proyecto**. El estado, el número de caso y las notas se editan igual en los dos.
- Desde la fila de cada trámite se pueden **bajar el formulario enviado y la factura de UTE**; también desde la ficha del trámite.
- El botón para cargar un trámite pedido por fuera (en la oficina, por teléfono) ahora se llama **Anotar trámite ya pedido**, para no confundirlo con **Pedir trámite a UTE**. Busca el proyecto escribiendo, en vez de una lista larga, y acepta también un cliente sin proyecto.
- Cada trámite comercial tiene ahora una fecha más, **DAR enviado**, entre **Pedido** y **Resuelto**: se ve como columna en la lista y se carga al abrir el trámite. Los días se siguen contando desde el pedido.

#### Buscador de proyectos

- Al crear un **trámite de habilitación UTE** y al **agendar una instalación** en el Calendario, el proyecto ahora se elige **escribiendo** el nombre del cliente o el código, en vez de buscarlo a ojo en una lista larga.

#### Arreglos

- La **factura de UTE** y la **cédula** del cliente, cuando se suben en **Documentos del cliente** para que la IA lea los datos, ahora quedan en los **Documentos del proyecto** para descargarlas, con el rótulo *Factura UTE* o *Cédula*. Antes se guardaban pero no había dónde bajarlas. Las que ya estaban subidas también aparecen.

### 19 de noviembre de 2026

#### Cotizaciones a medida

- En el menú de Ventas hay una sección nueva, **Cotizaciones**, para cotizar lo que no sale del cotizador solar: una **ampliación de paneles**, un **cargador de auto eléctrico** o cualquier trabajo que se arme a mano.
- Cada cotización es **para alguien**: un lead, un contacto, una empresa o un proyecto. Si es para un proyecto, los datos del cliente salen del proyecto. Si el cliente todavía no está cargado, se marca **Cliente nuevo** y se escribe ahí mismo el nombre (lo único obligatorio), el teléfono y el mail: al guardar queda como contacto.
- Los ítems se agregan, se quitan y se ordenan. Se pueden escribir a mano o elegir de la lista de **Artículos de venta**, y se pueden agrupar con títulos de sección.
- Lleva alcance, forma de pago, plazo, qué incluye, qué no incluye y observaciones, con el IVA al 22 % (se puede cambiar).
- Mientras se arma se ve **cómo va a salir el PDF**. El PDF busca entrar **en una sola hoja**.
- Cada cotización tiene número (sigue después de la 2026-005), estado (borrador, enviada, aceptada o rechazada) y se puede **duplicar** para hacer otra parecida. Si está enviada y pasó la fecha de validez, aparece como **Vencida**.
- En **Artículos de venta** se cargan los ítems que se cotizan seguido, con su unidad y su precio de venta.

#### Propuestas desde el chat de Claude

- Desde el chat de Claude conectado a Voltia PM ahora se pueden **cambiar los costos de una propuesta**, residencial o de empresa, igual que en el panel **Costeo** del cotizador: el costo por unidad y la cantidad de **paneles**, **estructuras**, **eléctrica**, **inversor** y **meter**, los **costos fijos**, los **costos variables** y la **mano de obra**.
- El cambio vale solo para esa propuesta: no toca los valores por defecto ni otras propuestas. Se puede volver al valor original de un ítem o de todos de una vez.
- Se le puede pedir que **muestre el costeo**: la tabla con cada ítem y, en los que se cambiaron a mano, cuánto valían originalmente. Sale sola cuando hay algún costo cambiado.

#### Proyectos desde el chat de Claude

- Desde el chat de Claude conectado a Voltia PM ahora se puede **convertir en proyecto un lead ganado**, igual que con **Crear proyecto desde lead**: pide la ciudad, el departamento y **qué se le factura**, y toma la potencia y el monto de la última propuesta publicada (se pueden corregir).
- También se puede **crear un proyecto desde cero**, como con **Nuevo proyecto**. Antes de crearlo se fija si ya hay un proyecto o un lead con ese nombre y, si lo hay, avisa y no lo crea.
- En los dos casos Claude primero muestra qué va a crear y de dónde sale cada dato, y lo crea solo cuando se le confirma.

#### Facturación desde el chat de Claude

- Desde el chat de Claude conectado a Voltia PM ahora se puede **emitir la factura de un proyecto**, igual que con **Emitir factura** en Finanzas → Facturación.
- Antes de emitir, Claude muestra **todos los datos que van a salir en la factura**: tipo de comprobante, a nombre de quién, documento, domicilio, renglones, neto, IVA, total y a qué mail se manda. Si falta algo (la cédula, el domicilio, el monto) lo dice y no deja emitir. La factura sale solo cuando se le confirma.
- Si entre que se mostraron los datos y la confirmación cambió algo, no emite y vuelve a mostrar los datos nuevos.
- Si el cliente tiene mail, el sistema de facturación electrónica le manda el PDF solo.
- **A pedido**, Claude también le manda la factura en PDF al cliente por WhatsApp. Se puede solo si el cliente escribió en las últimas 24 horas; si no, avisa.
- Las notas de crédito se siguen haciendo desde la pantalla.

#### Ubicación GPS del cliente

- El lead y el proyecto ahora guardan la **ubicación GPS** del domicilio de la obra. Con un toque se abre en **Google Maps** o en **Waze**, lista para salir.
- Se ve en el panel del lead (Ventas) y en la cabecera del proyecto, debajo de la dirección.
- **Llega sola** cuando el cliente manda su ubicación por WhatsApp a una de las bandejas de Voltia PM.
- También llega desde el **bot de minutas de Telegram**: mientras se arma la minuta se manda la ubicación del cliente (📎 → Ubicación) y se carga en el lead al subir la minuta con /ok.
- Se puede cargar a mano: con el lápiz se pegan las coordenadas o el link de Google Maps. Los links cortos (los de "Compartir") no traen las coordenadas: en ese caso hay que abrir el link y copiar el de la barra del navegador.
- Al convertir el lead en proyecto, la ubicación pasa al proyecto. Si el lead ya era proyecto, se carga en los dos.
- Desde el chat de Claude se puede cargar o borrar la ubicación de un lead, y la ficha del lead y la del proyecto la muestran con los dos links.

#### Arreglos

- En Finanzas → Facturación, los botones de ver y descargar la factura daban un error de "Token Bearer requerido" en lugar de abrir el PDF. Ahora abren y descargan bien, tanto la factura emitida por Biller como la que se adjuntó a mano.

## v15.1

### 18 de noviembre de 2026

#### Trámites UTE — Comercial

- **Trámites UTE** tiene dos secciones: **Habilitación** (la de siempre) y **Comercial**, en violeta, con la cantidad de trámites abiertos al lado.
- En **Comercial** se siguen los trámites que se le piden a UTE Comercial y no son la habilitación: **aumento de potencia**, **nuevo servicio**, **reducción**, **rehabilitación**, **instalación de enlace**, **provisorio general**, **provisorio de obra** u **otro**. No todos los proyectos tienen uno, y un proyecto puede tener varios.
- Los que se mandan con el **formulario de UTE desde Onboarding** aparecen solos, con la potencia pedida. Si se vuelve a mandar el mismo trámite (porque UTE lo observó, por ejemplo), se actualiza el que ya estaba en vez de abrir otro.
- Los que se pidieron por otro lado se cargan con **Nuevo trámite comercial**.
- Cada trámite tiene **estado** (a pedir, pedido, observado, resuelto o cancelado), fecha de pedido y de resolución, **número de caso**, notas y **cuántos días lleva** con UTE. Por defecto se ven solo los abiertos.
- Los aumentos de potencia que ya se habían mandado desde Voltia PM quedan cargados en la sección.
- En la subetapa **Consulta inicial UTE** de Onboarding se ven los trámites comerciales del proyecto con su estado, y el botón deja pedir otro.

## v15.0

### 17 de noviembre de 2026

#### WhatsApp

- Nueva bandeja **Dirección** para un número de WhatsApp: no se ve en Voltia PM, se lee desde el chat de Claude conectado a Voltia PM.
- Desde el chat de Claude se puede preguntar **a quién no le contestaste** (con lo que te mandó y desde cuándo espera, sea cliente, lead, alguien del equipo o un desconocido), **leer un chat** («¿qué me pidió fulano?», con los audios escritos), **buscar** en todas las conversaciones y **mandar un mensaje** desde tu número cuando se lo pedís.
- En Administración → WhatsApp, cuando Meta corta el alta de un número de Voltia en el último paso, se termina desde la misma pantalla: se pega la cuenta de mensajes de Meta, se elige la bandeja y el responsable, y queda dado de alta.

#### Soporte

- **Soporte** tiene tres pestañas: **Mesa** (la de siempre), **Tickets** y **Evolución**.
- Los **tickets** se mudaron de **Mis tareas** a **Soporte → Tickets**. Los enlaces viejos y los avisos de la campanita llevan a la pestaña nueva. Quien antes veía los tickets en Mis tareas ahora ve **Soporte** en el menú, aunque no vea la mesa.
- Nueva pestaña **Evolución** con dos gráficas día por día: **cuántos tickets había abiertos** y **cuántas plantas tenían un problema**, separadas por tipo (falla del inversor, no genera, no comunica, genera menos, medidor mal conectado, no exporta, sin datos de la plataforma). Se puede mirar el último mes, 3 meses, 6 meses o el año.
- Nueva columna **Se arreglaron solas** en la Mesa: las plantas que tuvieron un problema y volvieron a andar sin que nadie hiciera nada, con cuánto duró y cuántas veces pasó. Con **Visto** salen de ahí.
- Las **fallas del inversor** y las plantas que **no generan** llegan a la Mesa **ya analizadas con IA**: al detectarlas, se miran solos los días anteriores, las alarmas, el historial del inversor si hace falta y los casos parecidos de otras obras, y el detalle de la alerta muestra **qué pasa, la causa probable, qué hacer y cuánta energía se perdió**. Con **Analizar** (o **Analizar de nuevo**) se pide para cualquier alerta.
- Un problema que se repite ahora **cambia de tipo** si cambia lo que le pasa a la planta (por ejemplo, de falla del inversor a «no comunica»), y **se cierra solo** cuando la planta vuelve a generar; queda en «Se arreglaron solas» para que alguien lo mire.

#### Arreglos

- En la mesa de Soporte, «reclamos abiertos» contaba también los tickets borrados.
- En la mesa de Soporte, algunas plantas que no comunicaban figuraban como **falla del inversor** porque antes habían tenido una falla que se repetía.

#### Ventas

- Las secciones de Ventas (**Pipeline**, **Contactos**, **Empresas**, **WhatsApp** e **Instagram**) pasan a un **menú a la izquierda**, igual al de Administración. En el celular se abre con el botón de arriba a la izquierda.

## v14.9

### 16 de noviembre de 2026

#### Contactos y empresas

- **Ventas** tiene un submenú: **Pipeline**, **Contactos**, **Empresas** y **WhatsApp**.
- Nueva sección **Contactos**: cada persona con su teléfono, mail y cédula, con un buscador por nombre, teléfono, mail o empresa. La ficha muestra sus empresas, sus leads y sus proyectos.
- Nueva sección **Empresas**: razón social, nombre de fantasía, RUT y datos de contacto. La ficha muestra sus contactos (con cargo y cuál es el principal), sus leads y sus proyectos.
- Un contacto se puede vincular a una o más empresas, desde la ficha de cualquiera de los dos.
- **Un teléfono es de un solo contacto**: si se carga uno que ya tiene otro, avisa de quién es.
- Los contactos y empresas se arman a partir de los leads y proyectos que ya existían: cada lead y cada proyecto queda apuntando a su persona y, si es una empresa, a la empresa. El lead conserva su propio nombre, que es el de la obra.
- En el panel del lead y en el proyecto hay una tarjeta **Cliente** con el contacto y la empresa, que llevan a su ficha. Con **Cambiar** se elige otro contacto u otra empresa, se quita la empresa (si es una persona) o se crea el contacto con los datos del lead.
- Un **lead nuevo** queda vinculado solo: si el teléfono ya es de un contacto, a ese; si no, se crea. Si el nombre es de una empresa («X S.A. — Juan Pérez») o el lead es de empresa, también se crea o se reconoce la empresa. Lo mismo un proyecto cargado a mano.
- Al **ganar el lead**, el proyecto queda con el mismo contacto y la misma empresa, y las **ampliaciones** heredan los del proyecto original.

#### WhatsApp

- Cada chat se reconoce por el **contacto**: aparece con el nombre de la persona (y su empresa) y lleva a su lead o cliente; si todavía no tiene, a su ficha de contacto.
- Los números del **equipo de Voltia** (el teléfono de su usuario) aparecen con su nombre y su rol, por ejemplo «Equipo Voltia · Operaciones», y no cuentan como sin contestar.
- Si el número no es de nadie, se ve el **nombre que la persona tiene en su WhatsApp**, con un «~» adelante.
- Al **asociar** un chat se busca entre leads o clientes, contactos y personas del equipo, y con **+ Crear contacto con este número** se lo da de alta desde el chat.
- El WhatsApp del panel del lead y de la ficha del cliente también reconoce el teléfono de su contacto.
- **Fotos, audios, videos y documentos** se ven dentro del chat: la foto se abre en grande, el audio se escucha y abajo aparece **lo que dice, escrito**, el video se reproduce y el documento se abre o se baja.
- **Mandar archivos**: con el **clip** se manda una foto, un video, un audio o un documento (lo escrito va como texto de la foto), y con el **micrófono** se graba una nota de voz.
- Las fotos y los videos se achican al guardarlos y al mandarlos, para que no ocupen de más.
- **Asistente del primer mensaje** en el WhatsApp de Ventas: a un cliente nuevo le contesta el speech en nombre del asesor, adaptado a lo que preguntó, a los pocos minutos y en varios mensajes, como una persona. De noche espera a las 8. Si el asesor contesta antes, no hace nada.
- En la lista de chats, **punto verde** cuando el asistente mandó el speech y **etiqueta roja con el motivo** cuando necesita al asesor (por ejemplo, «Mandó la factura: para cotizar», que además crea el lead). Al asesor le llega una notificación.
- El asistente se prende por número en Administración → WhatsApp, con un modo **en prueba** que muestra lo que habría mandado sin mandar nada.
- Quien no tiene un número propio (la administración) entra directo a la bandeja del primer asesor, sin el aviso de "no tenés número". La opción "Mi número" aparece solo para quien tiene uno.

#### Arreglos

- En WhatsApp, un mensaje que Meta no deja ver desde Voltia PM (pasa con el primer mensaje de alguien que nunca escribió, o si se usa WhatsApp para Windows) ahora dice «Mensaje no disponible acá: miralo en el celular», en vez de «[unsupported]».

## v14.8

### 15 de noviembre de 2026

#### WhatsApp en Ventas

- Nueva pantalla **Ventas → WhatsApp**: cada asesor que tiene un número de WhatsApp a su nombre ve ahí las conversaciones de su número y las contesta desde Voltia PM, con la misma apariencia de WhatsApp Web que Experiencia Solar. La bandeja es del asesor: escribe solo él.
- Se entra desde la franja **WhatsApp** del tablero de Ventas, que se pone en ámbar y dice quiénes esperan respuesta cuando un cliente escribió y nadie le contestó.
- Cada conversación se reconoce sola con el lead por el teléfono cargado. Si el cliente escribe desde otro número, se asocia a mano al lead desde el chat.
- En el panel del lead aparece su **WhatsApp**: los últimos mensajes, la alerta si escribió y nadie le contestó, y el botón para abrir la conversación (o escribirle por primera vez).
- El primer mensaje del día a un lead queda anotado en su **historial de actividad**.
- **Cada número lo ve y lo usa solo su responsable**: el de cada asesor, él solo (tampoco la gerencia comercial). La administración puede elegir arriba de la pantalla a cualquier asesor y ver y usar su número; abrir un chat no se lo marca como leído al asesor.

#### Avisos automáticos

- Al armar un aviso automático se puede elegir que salga **después de un tiempo**: N horas o días después del hecho.
- Nueva opción **"Solo si Experiencia Solar no le escribió al cliente desde el hecho"**: si alguien del equipo ya le escribió por WhatsApp (desde Voltia PM o desde el celular) o anotó un contacto, el aviso no sale.
- **Ningún aviso sale antes de la bienvenida** de Experiencia Solar: lo que pasa antes queda esperando y sale cuando se hace la bienvenida.
- Nuevo disparador **"Bienvenida hecha"**.
- En el registro de envíos aparecen los **programados**, con cuándo salen o si esperan la bienvenida.
- Nuevos disparadores: **encuesta creada** (de la instalación, de la habilitación y de aniversario), **reporte del mes publicado** y **primer reporte publicado** (una sola vez por cliente).
- Para el aviso de acceso al portal, dos condiciones nuevas: **clientes con mail** y **clientes sin mail**. Si el cliente no tiene usuario del portal, se le crea, y a cada uno le sale solo el aviso de su caso.
- Datos nuevos para los mensajes: el **usuario del portal** del cliente y un **link para entrar con el usuario ya escrito**.

#### Calendario de obras

- Nuevo **Suspender obra (sin fecha nueva)** en el panel de una obra confirmada: pide el motivo, le saca la fecha y el cliente queda esperando la fecha nueva. A Experiencia Solar le llega el aviso con el motivo, como en una reprogramación.
- Avisos automáticos nuevos para eso: **obra suspendida, sin fecha nueva** y **fecha nueva tras una suspensión**, que reemplaza al de fecha confirmada para ese cliente. Si al confirmar la fecha nueva el aviso de la suspensión todavía no había salido, se cancela y le sale el de obra reprogramada.

#### Mantenimientos

- En la lista de Experiencia Solar, **alerta de mantenimiento sin costo** próximo (faltan 30 días o menos para el 1.º o el 2.º aniversario) o vencido sin agendar. Se apaga al agendarlo en el calendario. Cuenta desde hoy: los aniversarios anteriores no se marcan.
- Para los avisos automáticos: la condición **"solo los dos mantenimientos sin costo"** y el disparador **"un año desde el último mantenimiento"**, para ofrecer el mantenimiento pago a quien ya usó los dos sin costo.

#### Avisos con video o foto

- Un aviso de WhatsApp puede llevar **un video o una foto** con su texto, que sale en un segundo mensaje un par de minutos después. Se sube desde el mismo aviso (video MP4 de hasta 16 MB o foto JPG o PNG de hasta 5 MB).
- Opción **"solo la primera vez por cliente"**, para el video del primer reporte.
- El video o la foto es otra plantilla que Meta revisa aparte: el aviso se activa cuando las dos están aprobadas.

#### Portal del cliente

- Al convertir la venta en proyecto, Voltia PM le **crea solo el usuario del portal** al cliente. Con mail, el usuario es su mail y entra con el código por mail. Sin mail, el usuario es su nombre y apellido (*maria.perez*) con la contraseña inicial de siempre, que el portal le pide cambiar. El paso de mandarle el acceso sigue pendiente hasta que se le manda.
- El link de acceso puede llevar el usuario: la pantalla de ingreso lo muestra ya escrito.
- En la pantalla de ingreso, **"¿No podés entrar? Pedinos ayuda"**: el cliente deja su nombre y su celular, y a Experiencia Solar le llega como pendiente urgente con plazo de un día hábil. Si el celular es de un cliente, su fila se pone en rojo hasta resolverlo.
- En la ficha del cliente, **Agregar otro acceso** al portal, para otra persona de la familia o de la empresa.

#### WhatsApp de Experiencia Solar

- La pestaña **WhatsApp** de Experiencia Solar y la tarjeta de WhatsApp de la ficha del cliente las ve solo el responsable del número general (y la administración). Antes las veía cualquiera del área.

#### Arreglos

- **Conectar un número de WhatsApp** vuelve a ofrecer la opción de conectar el WhatsApp Business que ya se usa en el celular, para que el número siga andando ahí. Desde un cambio de Meta solo ofrecía registrar el número como nuevo, lo que lo sacaba del celular.

## v14.7

### 14 de noviembre de 2026

#### WhatsApp con la apariencia de WhatsApp Web

- La bandeja de **Experiencia Solar → WhatsApp** ahora se ve y se usa como WhatsApp Web: la lista de chats a la izquierda, con la foto de iniciales del cliente, la hora o el día del último mensaje y la cantidad de mensajes sin leer en un círculo verde; el chat abierto a la derecha, con su fondo, las burbujas verdes para lo que manda Voltia y blancas para lo del cliente, la hora y los tildes adentro de cada burbuja, y los separadores *Hoy*, *Ayer* o la fecha.
- Arriba de la lista, los filtros **Todos**, **No leídos** y **Sin contestar**, con cuántos hay de cada uno.
- La caja para escribir es la de WhatsApp: **Enter manda** y Shift+Enter baja de línea. Las plantillas se abren con el botón de la izquierda y muestran cómo va a quedar el mensaje antes de mandarlo.
- Si pasaron más de 24 horas desde el último mensaje del cliente, la caja lo avisa y ofrece directamente las plantillas.
- Las fotos, audios y documentos que manda el cliente aparecen como «Foto», «Audio» o «Documento» con su ícono (todavía no se pueden ver desde Voltia PM).
- En el celular funciona como WhatsApp: primero la lista, y al tocar un chat se abre a pantalla completa, con la flecha para volver.
- Respeta el modo oscuro de Voltia PM con los colores del modo oscuro de WhatsApp.
- La tarjeta de WhatsApp de la ficha del cliente muestra los últimos mensajes con el mismo estilo.

## v14.6

### 13 de noviembre de 2026

#### Propuestas de empresa desde el chat

- Desde una conversación con Claude conectada a Voltia PM ahora se pueden **armar y emitir propuestas de empresa (B2B)**, no solo residenciales. Si no se aclara el tipo, se usa el que tiene el cliente en Voltia PM.
- Para la de empresa se pasan la **razón social y el RUT** (necesarios para emitir) y, si se quiere, el **contacto y su cargo**, que arman el saludo de la carta.
- Antes de emitir, el resumen muestra también la **comisión del asesor**, igual que en el cotizador B2B.
- Al pedir ver una propuesta, ahora dice si es residencial o de empresa.

## v14.5

### 12 de noviembre de 2026

#### Registro de problemas técnicos resueltos

- Las conversaciones con Claude conectadas a Voltia PM ahora comparten un **registro de problemas técnicos ya resueltos**, de obra y de planta: qué equipos había (marca, modelo y número de serie), qué se vio, qué se descartó, qué era, cómo se arregló y qué conviene hacer la próxima vez.
- **Antes de diagnosticar**, Claude busca si el problema ya pasó. **Cuando uno se resuelve** en la conversación, lo anota solo y avisa en una línea. Si después se confirma algo distinto, lo corrige.
- Lo ve todo el equipo desde cualquier conversación conectada, y también el asistente de Voltia PM. Arranca con diez casos: los que ya estaban anotados y el del smart meter de esta semana.

## v14.4

### 11 de noviembre de 2026

#### Arreglos

- **Propuestas B2B:** el saludo de la carta ahora va dirigido al contacto de la empresa (por ejemplo, «Estimada Rossina,»). Antes tomaba la primera palabra del nombre del cliente y salía «Estimado/a Estación,». Si no se cargó contacto, la carta empieza con «Estimados,».
- **Cotizadores de propuestas:** al cerrar el cotizador y volver a abrirlo aparecen los últimos valores cargados. Antes mostraba lo de la primera vez que se había abierto y, al seguir editando, lo volvía a guardar encima. Lo escrito justo antes de cerrar también se guarda.

## v14.3

### 10 de noviembre de 2026

#### Facturación: detalle de una facturación parcial

- En **«¿Qué se le factura?»**, cuando se factura solo una parte, hay un desplegable **«Ver detalle»** con la cuenta completa: la parte con factura y su IVA, el restante sin IVA, el **total** que paga el cliente y el **descuento de IVA**. Con **«Copiar para WhatsApp»** se copia para mandársela al cliente. Está al ganar el lead, en la ficha del proyecto y en Finanzas → Facturación.
- El porcentaje y ese detalle ahora parten del **precio de la propuesta**, no del presupuesto de la obra: así el presupuesto puede quedar como lo que paga el cliente sin que la cuenta salga mal.

#### Arreglos

- **Aviso de obra terminada:** ahora también le llega a Ingeniería, que es quien hace el trámite ante UTE. Antes no le llegaba y se enteraba días después.

## v14.2

### 7 de noviembre de 2026

#### Reportes: alumbrado público

- En la configuración del reporte de cada cliente hay una casilla **"Paga alumbrado público"** con el monto mensual de su factura. Si está marcada, la factura estimada del reporte lo suma, así coincide con lo que cobra UTE.

#### Reportes para clientes sin mail

- Los clientes que no tienen mail cargado ahora ven su **reporte mensual en el portal**. Antes el reporte se generaba pero solo se publicaba cuando salía por mail, así que nunca les aparecía.
- Cambiar el día de corte de un cliente que ya tenía reportes emitidos ya no da error al regenerarlos.

### 6 de noviembre de 2026

#### Clientes importados de la planilla: aniversario y mantenimiento

- Los clientes que vinieron de la planilla ahora muestran su **próximo mantenimiento** y reciben la encuesta de aniversario, contando desde la fecha de entrega.


#### Arreglos

- **Pagos a instaladores:** una obra que tuvo un pago de la regla vieja, borrado en la limpieza de octubre, ahora recupera su pago cuando se agenda con un equipo tercerizado. Antes quedaba sin pago y no aparecía en la pantalla.
## v14.1

### 5 de noviembre de 2026

#### Portal: más fácil entrar sin acordarse de nada

- Si un cliente escribe un mail que no reconocemos, la pantalla le ofrece buscar por **su nombre y apellido** y le muestra el comienzo de su mail, para que se dé cuenta cuál es.
- Quien entra con el **código por mail** ya no queda trabado pidiéndole la contraseña temporal.

#### Asesores

- Se puede responder dentro de un ticket desde el chat conectado a Voltia PM, con nota interna o visible para el cliente.

#### Generación y consumo: ahora se ve la noche

- En los inversores que se apagan sin sol, la curva del día cortaba al atardecer y volvía al amanecer. Ahora, en **Generación y consumo → Hora**, también en el portal, se ve el consumo de la noche en una **línea punteada**: el medidor lo cuenta aunque el inversor esté apagado. Se sabe cuánto se consumió, no a qué hora, así que se dibuja el promedio de esas horas.
- El consumo y la compra a UTE de cada día **ahora incluyen la noche**: antes quedaban muy por debajo de la factura. Se actualiza solo todas las mañanas, para todas las plantas Growatt.

## v14.0

### 3 de noviembre de 2026

#### Instagram: más potenciales clientes para Ventas, y el celular siempre

- El asistente de Instagram **pide el celular siempre y apenas la persona muestra interés**, sin esperar a que mande la factura. Instagram solo deja escribirle hasta 24 horas después de su último mensaje: con el celular, el asesor le puede seguir escribiendo por WhatsApp.
- En **Ventas → Instagram** aparecen todos los potenciales clientes: los que el asistente ve interesados en instalar (preguntaron el precio, cómo funciona para su casa, contaron su consumo o su techo), además de los que mandaron la factura, dejaron el celular o fueron derivados. Quedan afuera los curiosos, los que buscan trabajo, los proveedores y los clientes con un problema.
- Eso se marca también mientras el asistente está en modo sombra (sin contestar), así Ventas los ve desde ahora.

#### Onboarding: plazos de garantía en el contrato

- En el formulario del contrato hay una sección nueva, **Garantías (años)**, con los plazos de paneles, inversor, componentes eléctricos y mano de obra. Vienen con los vigentes (10, 5, 3 y 3 años) y se cambian solo si se acordó otra cosa con el cliente; **Volver a los plazos vigentes** los restablece.

#### Arreglos

- **Instagram: las fotos y los archivos que manda el cliente se ven en el chat.** Los que llegaron antes del 1 de noviembre no se habían guardado y solo decían «[Mandó: image]»; se pueden recuperar mientras Instagram los siga teniendo. También se guardan los que manda Voltia desde ManyChat o el celular.

## v13.9

### 2 de noviembre de 2026

#### Peso de las obras desde el chat

- Desde el chat de Claude conectado a Voltia PM se puede preguntar **cuánto vale cada obra** en las obras ponderadas: cuántas valen 1, 2, 3…, cuáles valen más de 1, o solo las obras realizadas en un año con su total ponderado.
- Un **administrador** también puede cambiar el peso de una obra desde el chat. Primero muestra el cambio y lo aplica solo cuando se confirma; queda en el historial del proyecto con el motivo.

## v13.8

### 1 de noviembre de 2026

#### Experiencia Solar: el WhatsApp general dentro de Voltia PM

- Pestaña nueva **WhatsApp** en Experiencia Solar, con todas las conversaciones del número general de Voltia. La puede usar cualquiera del área: se lee y se contesta desde ahí, y lo que se escribe en el celular también aparece.
- Cada conversación muestra el **nombre del cliente** cuando su celular está cargado en la ficha. Las no leídas van en negrita y las que tienen un mensaje del cliente sin respuesta, con la marca roja **Sin contestar**. La pestaña dice cuántas son.
- Si el cliente escribe desde otro número, **Asociar a un cliente** lo une a su ficha. Para un "gracias" o un "ok", **No hace falta contestar** saca la marca.
- En la **ficha del cliente**: un botón **WhatsApp** al lado del teléfono que abre su conversación, una tarjeta con los últimos mensajes y, si escribió y nadie le contestó, una alerta en rojo con su mensaje.
- El primer mensaje del día que se le manda al cliente desde Voltia PM queda en su historial como contacto.
- **Administración → WhatsApp** queda solo para configurar: ahí se elige qué número es el general y cuál es de cada asesor. Los avisos automáticos salen por el número general.

#### Marketing: el asistente de Instagram ya no manda a la gente a otro lado

- Cuando alguien manda la factura (o pasa a Ventas por otro motivo), el asistente **le pide su celular** para que Martín le escriba por WhatsApp, y le ofrece escribirle directo a Martín **solo como opción**, para ir más rápido. Antes le decía «te paso con Martín por WhatsApp al…», y eso obligaba a la persona a ir a otra app.
- Si la persona deja su número después, el asistente le confirma que Martín le escribe y a Martín le llega un mail con el número. El celular se ve también en la conversación, en Marketing → Instagram.
- En el mail a Martín dice si dejó el celular o, si no, hasta cuándo Instagram deja contestarle por ahí.
- Los textos del asistente que nadie editó desde la pantalla se actualizan solos con cada versión nueva.
- Si el asistente pasó a alguien a Ventas por una duda (por ejemplo, la zona) y después la persona manda la factura o una foto, ahora igual le contesta. Antes se quedaba callado y la factura quedaba sin respuesta.

#### Ventas: Instagram sin usar Instagram

- Nueva pantalla **Ventas → Instagram**: las conversaciones de Instagram de potenciales clientes (las que el asistente pasó a Ventas, con lead o con celular), para contestarlas desde Voltia PM. Las demás no aparecen.
- Arriba de Ventas, una franja avisa cuántas personas esperan respuesta y cuánto falta para que Instagram no deje contestarles (24 horas desde su último mensaje).
- Al contestar, la conversación pasa a ser tuya y el asistente no le escribe más. **Crear lead** lo deja a tu nombre, con el celular si lo dejó.
- El mail de cada derivación trae el link a esta pantalla.

#### Instagram: la factura que mandan llega a Ventas

- Las fotos y los PDF que manda la persona por Instagram (la factura de UTE, el techo) se guardan en Voltia PM apenas llegan.
- Van **adjuntos en el mail** que le llega a Martín cuando el asistente se la pasa.
- Se ven en la conversación: la foto en miniatura (tocándola se abre grande) y el PDF para abrir.
- Al crear el lead desde la conversación, quedan en los **adjuntos del lead**.

## v13.7

### 30 de octubre de 2026

#### Marketing: el asistente de Instagram pasa a Voltia PM

- El asistente que contesta los privados de @voltia_uy ahora vive en Voltia PM: espera un rato, contesta en varios mensajes cortos con el nombre de la persona, cuenta el speech adaptado a lo que preguntó, da el rango de precio y pide la factura de UTE y el techo. Cuando la persona los manda, la deriva a Ventas y a Martín le llega un mail con la conversación.
- También contesta los **comentarios** y hace los **lead magnets**: quien comenta «AHORRO» recibe por privado los números de la obra y una respuesta pública distinta cada vez. Al día siguiente del speech, si la persona no contestó, le escribe un mensaje corto para retomar.
- Arriba de Marketing se ve si el asistente está **contestando**, **en sombra** (arma las respuestas sin mandarlas, para comparar) o **apagado**, y cuánto se gastó en el mes.
- Pestaña **Automatizaciones**: cada rutina con su flujo escrito en palabras, **PRENDIDA** o **APAGADA** bien a la vista, lo que hizo en la semana, y para prenderla, apagarla o editarla.
- Pestaña **Contactos**: todas las personas que escribieron o comentaron, con etiquetas de lo que hicieron (escribió, recibió el speech, lead, derivado, comentó AHORRO…). Lo que viene de ManyChat se marca como historial.
- Pestaña **Consultas por día**: cuántos escribieron (por anuncio u orgánico), a cuántos se les contó el speech, derivados, leads y lead magnets. Se cuenta desde que Voltia PM atiende Instagram.
- En cada conversación se ve, entre los mensajes, por qué el asistente no contestó cuando no lo hizo.
- Lo que se contesta a mano desde la bandeja sale directo por Instagram.
- Todavía no está prendido: primero corre unos días en sombra al lado del contestador anterior.

#### Ventas: leads sin tomar

- Los leads que entran sin vendedor (hoy, los que crea Marketing desde una conversación de Instagram) aparecen arriba de todo en Ventas, en una franja violeta: **«Leads sin tomar»**, con el que más espera primero. En el tablero y en la lista también se ven en violeta, con la etiqueta «Sin tomar».
- Los ve todo el que entra a Ventas. Con **Tomar**, el primero que lo toca se lo queda; si otro lo tomó un segundo antes, avisa quién.
- Cuando entra uno, a los comerciales les llega un aviso en la campanita y en el celular.
- Permiso nuevo en la matriz, **«Tomar leads sin asignar»**: arranca con los asesores comerciales, el gerente comercial y Administración.

#### Arreglos

- El mensaje modelo «Alta en los reportes mensuales» de Experiencia Solar ya no le dice al cliente que es el único correo automático que va a recibir: con los avisos automáticos dejó de ser cierto.

## v13.6

### 29 de octubre de 2026

#### Marketing: los privados de Instagram dentro de Voltia PM

- Menú nuevo **Marketing**, con la bandeja de mensajes privados de @voltia_uy: a la izquierda las conversaciones (con los sin leer, las derivadas y las que vinieron por un anuncio) y a la derecha el chat, con lo que escribió el cliente y lo que contestó el asistente o una persona de Voltia.
- Se puede **contestar desde ahí**, mientras Instagram lo permita (24 horas desde el último mensaje del cliente, o 7 días si escribió por un anuncio).
- **Tomo yo**: el asistente deja de contestar en esa conversación hasta que se la devuelvan.
- **Crear lead**: pasa la conversación a Ventas con el origen ya puesto (anuncio o redes sin anuncio).
- Rol nuevo **Marketing**, que junto con Administración ve y usa el módulo. WhatsApp de los anuncios aparece como «próximamente».

#### Los movimientos del BROU entran solos

- El lector del banco lee las dos cuentas del BROU de lunes a viernes a las 8:00 y a las 18:00, con un usuario del banco que solo puede consultar. En Finanzas → Banco se ve el saldo que dice el banco y qué movimientos faltan cargar en Voltia PM.
- Trae también el **asunto** de cada movimiento (a quién se le pagó o quién transfirió, y el concepto), que es lo que se ve primero en la lista.

#### Qué es cada movimiento del banco: sugerencias, IA y «Es este»

- Debajo de cada movimiento del banco que falta cargar, Voltia PM sugiere qué es: un gasto o cobro cargado sin cuenta (o en la cuenta equivocada), la factura de un proveedor que sigue a pagar, el costo fijo del mes, el cobro previsto de un cliente o una factura recibida por revisar. Compara monto, fecha y el asunto (tolera nombres mal escritos y entiende el mes: «Sueldo Emir Septiembre»).
- Con **«Es este»** se registra lo que falta y queda emparejado con el banco: se le pone la cuenta, se registra el pago al proveedor, se marca pagado el costo fijo o cobrado el cobro (si entró menos, el resto queda previsto).
- **La IA** lee los que no tienen sugerencia y dice qué cree que es («pago a Dibaril por cañería para G. Suárez, no está cargado»); si elige una opción, se confirma con el mismo «Es este».
- Las comisiones e IVA del banco se cargan todas juntas con un botón.

#### Avisos automáticos al cliente

- Nueva sección en Administración → **Avisos automáticos**: se elige **cuándo sale** el aviso (venta cerrada, fecha de obra confirmada, obra reprogramada, faltan unos días para la obra, obra terminada, cada etapa completada, cada paso del trámite UTE, UTE habilitó, visita técnica o mantenimiento agendado) y **qué le dice al cliente**, por **WhatsApp** o por **mail**.
- El mensaje se escribe con los datos del cliente (nombre, fecha de obra, fecha del paso de UTE, link al portal) y se ve cómo le llega antes de guardarlo.
- En WhatsApp, el mensaje se manda a **Meta para que lo apruebe**; cuando lo aprueba, se activa. En mail se activa directo.
- Solo cuentan los hechos que pasan **después de activar** el aviso, y cada hecho lo manda **una sola vez**.
- Cada envío queda registrado: a quién, cuándo, el texto y si llegó, falló o no se mandó (y por qué). Lo enviado aparece también en la bitácora del cliente y puede dejar tildado el paso de Experiencia Solar que corresponde, para que nadie le mande lo mismo a mano.

#### Costos fijos: lo que falta pagar en el mes

- En Finanzas → Costos fijos, arriba, la lista de lo que falta pagar del mes (con mes anterior y siguiente). Cada uno tiene **Pagar**: se elige la cuenta, la fecha y el monto, y sale de la lista.

#### Cobros: cuánto hay que cobrar ahora

- En Cobros, la columna «A cobrar ahora» muestra el monto de las cuotas listas y cuáles son; abajo, el total listo para cobrar y cuánto de eso está vencido.
- Con **financiación bancaria**, al elegir esa modalidad de pago (en el onboarding o al ganar la venta) queda prevista en Cobros una sola cuota, «Financiación bancaria», por lo que falta cobrar; si la seña todavía no se cobró, sigue aparte. Cuando entra la plata del banco, se marca pagada ahí. Antes esos clientes quedaban sin cobro previsto, o con las cuotas del pago directo.
- Experiencia Solar, que es quien cobra, ve lo mismo en su pestaña Cobros: el aviso de clientes listos para cobrar, el filtro «Listos para cobrar», la columna «A cobrar ahora», la etiqueta de cuota lista o vencida y los totales. Arranca mostrando solo lo que falta cobrar.

## v13.5

### 28 de octubre de 2026

#### Portal: el Inicio pasa a ser la planta del cliente
- Mientras el cliente espera la habilitación, el Inicio del portal sigue siendo el avance del trámite UTE.
- **Una vez habilitado, el Inicio muestra su planta**: lo que generó, lo que consumió y lo que vendió o compró a UTE. El trámite queda en el menú, en **Trámite UTE**, por si lo quiere volver a ver.
- Arriba de los gráficos hay un **dibujo del flujo de energía de ahora**: cuánto sale de los paneles, cuánto consume la casa y cuánto se le vende o se le compra a UTE. Cada línea es un caño que se ilumina cuando pasa energía, con flechas y chispas que viajan en el sentido en que va, más rápido cuanta más potencia. Se actualiza cada 5 minutos.
- El mismo dibujo aparece en la ficha del cliente, en **Generación y consumo**.
- Los gráficos de generación salieron de **Reportes**, que queda para los reportes mensuales.
- Los clientes de antes de Voltia PM (los que se cargaron sin el trámite paso a paso) también entran directo a su planta, y en **Trámite UTE** ven que están habilitados en vez de once pasos pendientes.

#### Soporte: la mesa que vigila las plantas
- Nuevo menú **Soporte**. Cada media hora con sol, Voltia PM mira todas las plantas y **abre un caso cuando una lleva una hora sin generar o sin comunicar mientras el resto de la cartera sí genera**. Antes de abrirlo le pregunta al inversor qué le pasa, y lo explica en criollo: "dejó de mandar datos a las 16:23, y en ese momento generaba 3,5 kW", "el inversor no ve la red de UTE: casi siempre es la llave de microgeneración", "no le llega tensión de los paneles".
- Una vez por día detecta **las plantas que generan menos de lo normal para ellas**: compara a cada una con el resto de la cartera los mismos días (si está nublado baja todo el mundo) y con lo que genera normalmente en esa época del año (cada techo tiene su orientación y sus sombras, y rinde distinto en invierno que en verano).
- La mesa muestra los casos abiertos y todas las plantas con lo que generan ahora y sus últimos días comparados con lo normal. Los casos se cierran solos cuando la planta vuelve a generar.
- **Avisar al cliente**: un toque, con el mensaje listo para revisar. Le llega al portal y al celular, y lo ve arriba de todo en el Inicio mientras el caso esté abierto. Nunca le escribe el sistema solo.
- También vigila las **plantas Huawei**: avisa si FusionSolar las marca sin comunicación o con falla, o si las ve sanas pero no suman energía.
- **Todos los problemas en un solo lugar, agrupados y a la vista**: la mesa junta lo que detecta la revisión automática con lo que ya marcaba el monitoreo diario (medidor mal conectado, no exporta…), agrupado por tipo de problema, con la cantidad de cada uno en grande y una tarjeta por planta que muestra cuántos días lleva, sus últimos días en barras y qué hacer. Los códigos de falla se explican en criollo ("el inversor no ve la red de UTE", "falla del relé").
- De noche la mesa ya no muestra a todas las plantas como desconectadas: dice "sin sol".
- **"Genera menos" salta con un solo día malo y va a mirar solo**: si un día una planta genera menos del 60 % de lo normal para ella (el día de lluvia ya está descontado, porque se compara con el resto de la cartera ese mismo día), Voltia PM revisa el inversor ese día y escribe en el caso qué encontró: una falla con su explicación, aislamiento bajo, cortes de comunicación, o nada (y queda en observación). Si vuelve a pasar, el caso dice "Se repite".
- **Fallas que se repiten**: cuando una planta cae por una falla, Voltia PM mira las alarmas del inversor del último mes. Si la misma falla vino varios días (como la aislación baja de cada mañana), el caso dice "Se repite", con las fechas, y no se cierra solo cuando la planta vuelve a generar a la tarde.
- Desde el detalle de cada alerta se puede **crear un reclamo** con lo detectado ya cargado; si la planta ya tiene uno abierto, se muestra ese.
- Los días de cada alerta del monitoreo diario se cuentan desde que la planta dejó de andar, no desde que se reabrió el aviso.
- **Las plantas en obra no avisan**: si la planta, o una ampliación suya, tiene obra agendada en el calendario, no se abre caso aunque esté desconectada, y la mesa la muestra "En obra hasta el…". Lo mismo con las que se silenciaron desde el Monitoreo.
- Las alertas le llegan por ahora a Administración; después habrá un rol de Soporte.

#### Voltia en el celular, con avisos
- Voltia PM y el portal se pueden **instalar como aplicación** en el celular o la computadora, sin pasar por ninguna tienda: queda el ícono en la pantalla y se abre sin la barra del navegador. El cliente instala "Voltia", que abre directo en su portal.
- **Avisos en el celular**: el cliente los activa desde la tarjeta del Inicio del portal o desde el menú de su cuenta, y le llegan aunque tenga el portal cerrado (cuando le respondemos un reclamo, cuando tiene una encuesta). Al equipo le llega lo mismo que a la campanita; se activa en el menú de la cuenta → **Avisos en este dispositivo**.
- En iPhone hay que agregar Voltia a la pantalla de inicio primero; la tarjeta explica cómo, en tres pasos.

#### Portal: Mis documentos
- Sección nueva **Documentos** en el portal: el **contrato con Voltia** y los **papeles de UTE** que firmó el cliente, para verlos o bajarlos cuando quiera.
- Si tiene el **Plan de Protección contra Granizo**, ahí mismo ve en qué estado está (vigente, en período de espera, vence pronto…), desde y hasta cuándo está protegido, cuántos paneles cubre, cuánto sale por año y cuándo es el próximo pago, con la solicitud de adhesión firmada y las condiciones del plan.
- Lo que el cliente ve es lo que el equipo ya sube: el contrato firmado, los papeles de UTE firmados y el Anexo A del plan. Si falta alguno, el portal le dice que todavía no está cargado.

#### Ya no se le da al cliente el acceso a la aplicación del inversor
- El portal de Voltia ya muestra todo lo que se veía en la aplicación del inversor, así que se deja de mandar al cliente a la aplicación de otra marca. Sale el paso **"Entrega del acceso a la plataforma del inversor"** del recorrido de Experiencia Solar, y su mensaje modelo.
- El mensaje de **Material de capacitación** ahora le cuenta que en el portal ve su planta en vivo.

#### Portal: aprovecha toda la pantalla en la computadora
- En la computadora el portal ya no se ve angosto, como pensado solo para el celular: usa el ancho de la pantalla. En el Inicio, el dibujo del flujo de energía queda a la izquierda y el gráfico del día a la derecha; en el trámite UTE, los pasos a la izquierda y los contactos de UTE a la derecha.

#### Portal: "Tickets" pasa a llamarse "Reclamos"
- La sección del portal ahora es **Mis reclamos**, con el botón **Abrir un reclamo**. Los avisos que le llegan al cliente también dicen "reclamo".

#### WhatsApp: conectar los números del equipo
- En **Administración → WhatsApp** hay una sección nueva, **Números conectados**, para sumar los WhatsApp del equipo a Voltia PM sin sacarlos del celular: el dueño escanea un código QR con WhatsApp Business y listo.
- Cada número lleva para qué se usa (Ventas, Experiencia Solar…) y su responsable, y muestra cómo va la carga de sus chats de los últimos 6 meses.
- Lo que se escribe desde el celular también queda registrado en Voltia PM.
- Todavía no se puede usar: falta que Meta habilite a Voltia como proveedor tecnológico.

## v13.4

### 27 de octubre de 2026

#### Asistente Voltia: preguntale lo que necesites, sin salir de Voltia PM
- Nuevo **botón violeta abajo a la derecha**, en todas las pantallas, para todo el equipo. Abre un chat que sabe cómo trabaja Voltia (UTE, ahorro, equipos, techos, garantías, pagos, criterios) y que **consulta los datos reales**: leads, propuestas, minutas, proyectos, obras y plantas.
- Si tenés un lead o un proyecto abierto, el asistente ya sabe de quién hablás: "resumime en qué está este cliente" alcanza.
- Pegale las preguntas que te mandó un cliente y te arma el borrador de la respuesta, con los datos de su propuesta. Marca qué es dato (✅), qué es deducción suya y hay que revisar (⚠️) y qué tiene que decidir otra persona (❓).
- Elegís el modelo: **Automático** (recomendado: usa uno más potente cuando el pedido es grande), o uno fijo. Cada respuesta se puede copiar con un clic.
- Podés **adjuntar fotos, PDF, Excel y Word**: con el clip, arrastrándolos al chat o pegando una captura. Sirve para que analice una factura, el display de un inversor o el listado de preguntas de un cliente.
- **Micrófono**: le hablás, se pasa a texto y lo mandás. Y cada respuesta tiene un botón para **escucharla en voz alta**.
- El chat **queda abierto mientras navegás** por Voltia PM (y aunque recargues la página), así seguís la conversación mirando un lead o un proyecto.
- El chat se parece al de Claude, y se puede agrandar a pantalla completa con la lista de conversaciones al costado.
- **Tus conversaciones quedan guardadas**: desde el reloj del panel retomás o borrás las anteriores. Solo las ves vos.
- El asistente te habla por tu nombre y **va aprendiendo cómo te gusta trabajar** (respuestas cortas o largas, qué temas y clientes seguís) a medida que lo usás.
- Por ahora solo consulta: no crea leads, no mueve etapas ni publica propuestas.

#### Gasto de IA por persona
- En **Administración → Gasto de IA**, nueva tabla con lo que usó cada persona en el mes.

#### Diagnosticar una planta desde el chat, a fondo
- Desde el chat de Claude conectado a Voltia PM se puede pedir **el detalle del inversor cada 5 minutos** de un día o de varios: cuánto da cada entrada de paneles, la tensión de la red, la temperatura y los códigos de falla. Con un Excel para bajar, que además queda en los documentos de la obra.
- Avisa solo lo que se ve raro: horas en que el inversor estuvo en falla habiendo sol, **aislamiento bajo** de los paneles (el caso típico del que "arranca tarde a la mañana"), una entrada del inversor sin nada conectado, dos grupos de paneles enchufados en la misma entrada (el inversor recorta y se pierde generación), un grupo de paneles caído, cortes de comunicación con la hora exacta y tensión de red alta.
- También trae **el registro de alarmas** del inversor de los últimos meses: qué fallas tuvo, cuántas veces, qué días y qué recomienda el fabricante.
- Sirve para **todos los inversores Growatt**, los chicos (línea MIN) y los grandes (línea MAX), y lo usa también el **Asistente Voltia**: ante una consulta técnica de un cliente, revisa solo la generación, las alarmas y el detalle antes de contestar.

#### Las plantas nuevas se asocian solas a su cliente
- Cada 15 días Voltia PM revisa las plantas de Growatt y Huawei, y las que se llaman igual que un cliente quedan asociadas solas: entran al monitoreo diario y a los reportes sin que nadie tenga que hacerlo a mano.
- Las que no puede asociar con seguridad (el nombre no coincide exacto, hay dos clientes con ese nombre o el cliente ya tiene otra planta) llegan por mail para revisarlas.

#### Plantas sin vincular y tickets desde el chat
- El chat muestra las **plantas de monitoreo que no están asociadas a ningún cliente**, sugiere a cuál corresponden por el nombre y, con tu confirmación, las vincula. Una planta sin vincular no entra en el monitoreo diario ni en los reportes.
- También puede **abrir un ticket de soporte** con una nota interna para el equipo (que el cliente no ve) y pasárselo a Operaciones o a Ingeniería.

#### Arreglos
- **Onboarding con financiación:** si la proforma se hizo por fuera de Voltia PM, ahora se puede **subir** (PDF o foto) y vale para cerrar el onboarding, sin tener que generar otra. Si ya estaba en el lead, se reconoce sola.

## v13.3

### 26 de octubre de 2026

#### Documentación: los manuales del equipo, siempre en su última versión

- Nueva sección **Documentación**, en el menú de tu usuario. Ahí están el Procedimiento General de Trabajo y los manuales de trabajo de cada área, en PDF, para leer en pantalla o descargar.
- Cada persona ve los documentos de su área. El Procedimiento General lo ven todos.
- Siempre se muestra la **versión vigente**, con desde cuándo rige y qué cambió. Las versiones anteriores quedan en el historial.
- Los manuales se actualizan solos: cada versión nueva aparece en Documentación sin cargar nada a mano. No se manda ningún aviso: los manuales cambian seguido y cada uno los consulta ahí cuando los necesita.
- Administración puede subir otros documentos (reglamentos, formularios) y elegir qué roles los ven. Si un documento lo amerita (un reglamento, por ejemplo), puede pedir que cada uno confirme que lo leyó y ver quién lo hizo.

#### Mi legajo y Recursos Humanos

- Nueva sección **Mi legajo**, en el menú de tu usuario: tus datos (contacto, a quién avisar en una emergencia, mutualista, cuenta para el sueldo, talles de ropa y calzado), tus recibos de sueldo para descargar y tus documentos.
- Podés cargar vos mismo el carné de salud, la licencia de conducir, la cédula, cursos y constancias, también con una foto desde el celular. Si el documento vence, poné la fecha: Voltia PM te avisa 30 días antes y el día que vence.
- Lo que cargás queda **pendiente** hasta que administración lo revisa. Si hay que volver a subirlo, te llega el motivo.
- Arriba ves qué te falta cargar y qué está por vencer.
- Los instaladores tercerizados tienen su legajo reducido: sin recibos, y con lo que se les pide antes de subir a un techo (BPS y BSE al día, carné de salud y curso de trabajo en altura).
- Para gerencia y finanzas, la sección **Recursos Humanos**: el legajo completo de cada persona (ingreso, cargo, contrato, sueldo, notas internas), validar lo que carga cada uno, el tablero de vencimientos y la **carga de recibos en lote** (se eligen todos los recibos del mes y a cada uno le llega el suyo, con aviso).
- Los datos de salud y de sueldo los ve solo la persona y quien gestiona Recursos Humanos. Cada vez que alguien abre un documento de otra persona, queda registrado.

#### Licencias

- En **Mi legajo** se ven los días de licencia: los que te corresponden, los que ya tomaste, los pedidos y los **disponibles**.
- Desde ahí se **pide licencia**: tipo (anual, enfermedad, estudio, paternidad, duelo…), desde y hasta. Los días se cuentan solos, de lunes a viernes sin feriados, y administración los confirma al aprobar. Mientras no se responde, el pedido se puede retirar.
- Lo pedido ya se descuenta de los disponibles, para que no se pida dos veces lo mismo. Solo la licencia anual descuenta; las demás quedan registradas.
- En **Recursos Humanos**, la pestaña **Licencias** muestra los pedidos para responder, quién está de licencia o sale en los próximos 30 días y el saldo de cada persona.
- En el legajo de cada persona se cargan los días que le corresponden por año (con una sugerencia según su antigüedad), se aprueban o rechazan los pedidos y se registran licencias ya acordadas.

#### Entrega de materiales con firma

- Al entregarle a alguien ropa de trabajo, equipos de protección o herramientas, se registra en su legajo qué se le dio.
- La persona lo **firma en la pantalla** de su celular desde Mi legajo, o en persona en el dispositivo de quien entrega.
- Al firmar se arma sola la **constancia en PDF** (qué se entregó, cuándo, quién entregó y la firma), y queda guardada en el legajo.

#### Movimientos más claros

- En **Finanzas → Movimientos**, una factura de proveedor que ya está pagada se ve dentro de su pago, en un solo renglón: el proveedor arriba, y debajo qué se compró y para qué cliente. Antes aparecían dos renglones por cada compra.

## v13.2

### 23 de octubre de 2026

#### Arreglos

- **Calendario:** en las semanas con varias obras y además un mantenimiento, soporte o visita, el último bloque se cortaba y se metía en la semana de abajo. Ahora cada semana toma el alto que necesita y, si no entra todo en pantalla, el mes se desplaza hacia abajo.

## v13.1

### 22 de octubre de 2026

#### Finanzas con menú lateral

- El menú de Finanzas pasa a la izquierda, ordenado en grupos (Ventas, Compras, Bancos, Informes) con un ícono por pantalla, en lugar de la fila larga de pestañas. Junto a Inicio se ve cuántas cosas hay para hacer hoy.
- En el celular, el menú es un desplegable.
- **Comisiones** se suma al menú de Finanzas, dentro de Compras.

#### Ventas: cómo nos conoció cada cliente

- Al crear un lead hay que contestar **¿Cómo nos conoció?**: anuncio en Instagram o Facebook, redes sin anuncio, recomendación, Google o la web, LinkedIn, inteligencia artificial, ya es cliente, marca aliada u otro. Al lado se puede aclarar quién lo recomendó, qué marca o qué anuncio; con «Otro», la aclaración es obligatoria.
- Se puede completar o corregir desde el panel del lead. Los leads cargados antes quedan sin dato, para completarlos si el cliente lo cuenta.
- Desde el chat de Claude se puede cargar al crear o editar un lead, y pedir cuántos leads, propuestas y ventas trajo cada canal en un período, con el monto vendido.

#### Cobros que avisan solos cuándo cobrar

- Las cuotas del plan de pagos ya no tienen fecha: se cobran cuando llega su momento de la obra. El plan de siempre queda en **Seña**, **Cuota 1 · previo a la obra**, **Cuota 2 · obra finalizada** y **Cuota 3 · habilitación finalizada**, y la fecha se completa al cobrar.
- Cada cuota queda **lista para cobrar** sola: la seña desde que se arma el plan, la cuota 1 diez días antes del primer día de obra agendado (si la obra se reagenda, se corre), la 2 cuando se da por terminada la obra y la 3 cuando se finaliza la habilitación de UTE. Si pasan diez días sin cobrarla, queda **vencida**.
- Para lo que se acuerda distinto con el cliente, cada cuota se puede poner **en una fecha fija**, como antes.
- En **Cobros**, un aviso arriba dice cuántos clientes están listos para cobrar, con el botón «Ver solo esos», y en la lista llevan la marca «Listo para cobrar» o «Cuota vencida». Al entrar ya no aparecen los clientes que pagaron todo: se ven eligiendo «Todos, también los completos».
- Los clientes listos para cobrar aparecen también en «Para hacer hoy» y en el mail de cada mañana de Finanzas.
- En el flujo de fondos, las cuotas de obras todavía sin agendar van en un cuadro aparte, «Cobros sin fecha».

#### Qué se le factura a cada cliente

- Al ganar un lead y crear el proyecto, el asesor tiene que decir **qué se le factura**: tilda **«Facturación normal»** (se factura todo el presupuesto) o carga el monto a facturar y el motivo (un descuento, una parte que financia el banco, a nombre de su empresa…). Sin eso no se crea el proyecto.
- El monto se puede escribir **sin IVA, con IVA o como porcentaje del presupuesto** (por ejemplo 50): al llenar uno, los otros dos se calculan solos. Con monto 0, el proyecto queda como que no lleva factura.
- Lo mismo se puede corregir desde la ficha del proyecto, donde reemplaza a «Lleva factura».
- En **Facturación** cada obra muestra por separado el **presupuesto** (lo que paga el cliente, con IVA), lo **que hay que facturarle** (con IVA y, abajo, sin IVA), lo **ya facturado** y lo que **falta facturar**. Las obras de antes que tenían una nota de facturación quedan «A definir», con un botón para cargar el monto.
- Al emitir la factura, el monto que se propone es **lo que falta facturar de lo acordado**, y se muestra lo acordado y lo ya facturado.

#### Facturas que no van como deuda: «Ya está registrada»

- En las facturas por revisar, un botón nuevo para las que no van como deuda: elegir a mano el gasto ya cargado al que corresponde, crear desde ahí el gasto ya pagado (compra de contado que nadie cargó) o marcarla «ya contemplada» con el motivo. A diferencia de descartar, las tres siguen en el archivo de compras para la contadora.

#### Ver qué movimientos tienen factura

- En Finanzas → Movimientos, una columna nueva dice si cada gasto tiene factura: electrónica, adjunta, solo el número o sin factura. Un filtro deja ver solo los gastos sin factura.
- Un pago hecho desde una cuenta de otra moneda se muestra con lo que salió de la cuenta.
- Las facturas de proveedor que se pagaron con «Registrar pago» se marcan «Factura a pagar», con el monto en gris: son la deuda, no una salida de plata (esa es la fila del pago).

#### Las facturas recibidas sugieren el gasto ya cargado

- En las facturas por revisar, Voltia PM muestra los gastos ya cargados que más se parecen a cada factura —también los cargados sin proveedor, como el combustible—, del más probable al menos y con el porqué (mismo monto, a 2 días, la descripción nombra al proveedor…). Un toque y quedan vinculados. Si no sugiere ninguno, esa compra no se cargó.

#### Pagar a un proveedor desde una cuenta de otra moneda

- Una deuda en pesos se puede pagar desde una cuenta en dólares, y al revés. Se elige la cuenta, se confirma la cotización (viene la del día) y se ve cuánto sale de la cuenta. La deuda baja en su moneda y el saldo de la cuenta baja en la suya.

#### Filtros en las facturas recibidas

- En Finanzas → Facturas, la lista de facturas recibidas se puede filtrar por proveedor (también los que todavía no están dados de alta), por tipo (facturas o notas de crédito), por fecha y buscando por número, RUT o razón social.

#### Arreglos

- «Arrancar cuenta» con un proveedor ahora deja también en cero lo que había quedado a favor por pagos viejos; antes quedaba y se iba a descontar de la próxima factura. Para un proveedor ya arrancado, volver a arrancar la cuenta lo corrige.

- En «Para hacer hoy», los avisos de comisiones sin pagar y de costos fijos vencidos llevaban al mismo Inicio y no pasaba nada: ahora abren Comisiones y Costos fijos. Los que se resuelven en el Inicio bajan hasta «Por conciliar».
- Al emitir una factura con un porcentaje, el monto sin IVA con decimales se leía mal y la factura salía 100 veces más grande (50 % daba 5.000 en vez de 50). Ahora se lee bien. No llegó a emitirse ninguna factura con el error.

## v13.0

### 21 de octubre de 2026

#### Finanzas, ordenada como un programa de contabilidad

- El menú de Finanzas queda en cinco grupos: **Inicio**, **Ventas** (Cobros, Facturación), **Compras** (Facturas, Proveedores, Instaladores, Costos fijos), **Bancos** (Banco, Tarjetas, Movimientos, Cuentas) e **Informes** (Flujo, Resultados, Cierre, Historial).
- **Inicio** junta lo que hay, lo que nos deben y lo que debemos, lo que falta conciliar y los pendientes de pagar y cobrar.
- **Proveedores** muestra arriba lo que se le debe a cada uno, por vencimiento. **Facturas** muestra arriba las que llegaron y hay que revisar.

#### Para hacer hoy: nada de Finanzas queda olvidado

- Arriba del Inicio de Finanzas, una sola lista con todo lo pendiente de todas las pantallas: facturas por revisar, deudas que vencen, lo del banco sin cargar, cobros atrasados, obras cobradas sin facturar, tarjetas, cierre del mes y más. Cada cosa lleva a donde se resuelve y desaparece sola cuando se resuelve.
- La misma lista llega cada mañana por mail a quien trabaja en Finanzas. A Gerencia le llega solo lo vencido.
- Junto a **Finanzas** en el menú aparece cuántas cosas hay para hoy, en rojo si hay algo vencido.

#### Por conciliar: que las facturas, los movimientos y el banco se encuentren

- En el Inicio, una sola lista con todo lo que falta: lo que el banco muestra y no está cargado, **lo cargado en Voltia PM que el banco no muestra**, las facturas por revisar y los **posibles gastos cargados dos veces**.
- Nueva pantalla **Banco**: todo lo que leyó el banco, con su pareja en Voltia PM. Lo que coincide se confirma con un clic y queda fijo.

#### Proveedores: la cuenta, al día con su estado de cuenta

- **Arrancar cuenta**: en la ficha del proveedor (o desde la conciliación con su estado de cuenta) se deja lo que se le debe igual a lo que dice el proveedor. Las deudas que ya no van se cierran con un **ajuste**, y lo que el proveedor dice que se le debía de antes entra como saldo anterior.
- **Ajustar**: baja lo que se le debe a un proveedor por una diferencia que no tiene explicación. Un ajuste no es plata: no sale de ninguna cuenta ni cuenta como gasto.
- Los proveedores con **cuenta corriente** (casilla en su ficha) tienen sus facturas electrónicas cargadas solas como deuda, salvo que ya haya un gasto igual cargado. Quedan marcadas "entró sola" para revisarlas.
- Las **notas de crédito** de un proveedor se descuentan de la deuda con un botón.
- La factura de un proveedor se carga siempre por el mismo formulario, que controla que no esté repetida. Si al cargar un gasto se elige un proveedor al que se le debe, Voltia PM avisa que el pago va por **Registrar pago**.
- Las facturas electrónicas guardan el neto y el IVA.
- Las facturas de los proveedores se traen cada media hora.

#### Tarjetas de crédito, cuenta del socio y adelantos

- Nueva pantalla **Tarjetas**: cada gasto de la tarjeta se marca de Voltia o personal, según quién la usó (titular o adicional, cada uno con su regla). Si después del pago la tarjeta queda en cero, cierra.
- Lo personal del socio queda en la **cuenta del socio**; lo personal de un empleado, autorizado, queda **a descontar del sueldo** hasta que se marca descontado. Nada de eso cuenta como gasto de Voltia.

#### Cierre de mes

- Nueva pantalla **Cierre**: lista de control del mes (lo que se puede saber solo y lo que tilda una persona), **archivo en Excel para la contadora** (compras, ventas, ajustes y movimientos) y el cierre. Un mes cerrado no se puede cambiar; reabrirlo queda registrado con su motivo.

#### Facturación al cliente

- Si una obra cobró más de lo que se le facturó, la lista de Facturación lo avisa.

#### Analizar una planta desde el chat de Claude
- Desde el chat conectado a Voltia PM ahora se puede preguntar **"¿cómo viene funcionando la planta de tal cliente?"** y obtener el análisis con datos reales: generación, exportación, consumo y compra día por día, comparados con el resto de las plantas ese mismo día.
- También se puede ver **la forma de un día, hora por hora** (para detectar sombras o cortes), y **el inversor y el medidor en este momento**: cada string, cada fase, y lo que marca el medidor.
- Avisa solo lo imposible, que es lo que delata un error de conexión: un medidor que exporta más de lo que genera la planta, o que exporta de noche.
- Lo pueden usar quienes ven Experiencia Solar.

#### Monitoreo: medidor midiendo al revés
- El monitoreo diario avisa cuando una planta **exporta más de lo que genera** dos de los últimos tres días: el medidor quedó al revés o mal conectado. Antes se veía como una planta sana y los reportes al cliente salían mal.

#### Operaciones desde el chat de Claude
- **Calendario de obras**: se le pide al chat qué tiene cada cuadrilla en las próximas semanas (propias y tercerizadas), con cada obra, si la fecha está confirmada o es tentativa, los mantenimientos y visitas agendados, **los días libres de cada equipo** y las obras vendidas que siguen sin fecha.
- **Entregables de una obra**: el chat dice si la obra está completa o qué falta: fotos contra el checklist de 23, videos de ensayo de encendido y anti-isla, video del recorrido final, documentos de UTE firmados y las subetapas de Ejecución de Obra sin cerrar. Avisa lo que Voltia PM no registra (qué foto puntual falta, el número de precinto, el valor de puesta a tierra).
- **Tickets y mantenimientos**: los tickets abiertos con su antigüedad y a quién están asignados, y los mantenimientos por aniversario que vienen, marcando los que todavía no se agendaron.
- **Informe del capataz**: el informe completo de la visita técnica, las notas y los audios transcriptos, y cómo está la subetapa del informe.
- **Datos técnicos de la obra**: paneles, inversor, red, techo y montaje, los suministros y, para quien puede verlo, el presupuesto al instalador tercerizado.
- **Cambiar el estado de una subetapa** desde el chat (pendiente, en progreso, bloqueado, completado, no aplica), con una nota opcional. Primero muestra qué va a cambiar y qué dispara (por ejemplo, si cierra la etapa y avisa al área siguiente), y solo lo hace cuando se le confirma. Sigue las mismas reglas que la pantalla.

#### Arreglos

- Las transferencias entre cuentas propias ya no suman como ingreso y como gasto en el estado de resultados. El resultado del mes no cambia, pero los totales de ingresos y egresos quedan bien.
- Conciliar una cuenta con el banco con diferencia ahora pide escribir el motivo.

### 20 de octubre de 2026

#### Facturas de proveedores: el proveedor se elige una sola vez

- En la bandeja de facturas recibidas, al elegir de qué proveedor es una factura, se asigna a todas las que tienen el mismo RUT.
- El proveedor queda con ese RUT guardado, así las facturas que lleguen después entran ya con su proveedor.

## v12.9

### 19 de octubre de 2026

#### Al entrar, el aviso dice qué está mal

- Si alguien escribe un usuario o un email que no existe, el aviso se lo dice y le recuerda que va el email completo (por ejemplo nombre@voltia.com.uy) o su usuario.
- Si el usuario existe pero la contraseña no es la correcta, el aviso dice eso. Si el usuario está dado de baja, también.
- Cada intento de entrar queda registrado, con el usuario que se escribió y por qué falló, para poder ayudar a quien no puede entrar.

#### Entrar con un código por mail, sin contraseña

- En la pantalla de entrada hay una opción nueva: **Entrar con un código por mail**. Se escribe el usuario o el mail, llega un código de 6 números y se entra con él. Sirve para el equipo y para los clientes del portal.
- El código vence a los 10 minutos, sirve una sola vez y se anula si se erra cinco veces. Si no llega, se puede pedir otro.
- No crea usuarios: funciona solo con los que ya dio de alta el administrador, y solo si tienen el mail cargado.

#### La sesión ya no se cierra a la semana

- Antes, la sesión se cerraba a los 7 días de haber entrado, aunque se estuviera usando. Ahora **se renueva sola con el uso**: solo pide entrar de nuevo si pasan **10 días sin abrir Voltia PM**.
- Cuando una sesión se cierra, queda anotado por qué, para poder explicarlo.

#### Pre-ingeniería: la minuta, sin copias repetidas

- Al completar la pre-ingeniería desde la minuta, se ofrecen **las minutas que ya están en el proyecto** (la que subió el asesor y el resumen de la visita, que vienen del lead) con el botón **Usar esta**: no hace falta volver a subirla.
- Si igual se sube un PDF que el proyecto ya tiene, se usa ese y **no se guarda otra copia**.

#### Arreglos

- Al cambiar la contraseña, errar la contraseña actual ya no cierra la sesión: avisa que no es la correcta y deja intentar de nuevo.

## v12.8

### 17 de octubre de 2026

#### Experiencia Solar: los pasos se dan por hechos solos

- Al mandar un mensaje modelo y registrar el contacto, el paso que ese mensaje resuelve **queda hecho**: no hace falta tildarlo aparte. Vale también para el aviso de habilitación: el cliente deja de figurar en rojo apenas se registra que se le avisó.
- También se dan por hechos solos, sin que nadie los tilde: el **acceso al portal**, cuando se le crea el usuario al cliente; el **contrato firmado**, cuando se sube; y el **alta en los reportes mensuales**, cuando el reporte queda habilitado y con alguien a quien mandarlo.
- En el historial de la ficha queda anotado que el paso se completó solo y por qué.
- El mensaje de bienvenida ya no da por hecha también la conversación de expectativa: son dos pasos distintos.

#### Abrir en WhatsApp

- En los mensajes modelo hay un botón nuevo, **Abrir en WhatsApp**: abre el chat del cliente con el mensaje ya escrito, en el celular o en la computadora, y registra el contacto en el mismo clic. Copiar el mensaje sigue estando.

#### Todos los pasos del recorrido tienen plazo

- Cada paso tiene su plazo, que arranca cuando pasa lo que lo dispara:
  - cuando el asesor cierra el onboarding: bienvenida (1 día hábil), conversación de expectativa (3), acceso al portal (2) y contrato firmado (5);
  - cuando se confirma la fecha de obra: aviso de la fecha y presentación del capataz (2);
  - cuando se termina la obra: aviso de obra terminada (1);
  - cuando se genera una encuesta: su aviso (2).
- El **aviso de habilitación** se mide en horas: 48 horas desde que UTE habilitó, fines de semana incluidos.
- La bienvenida la manda Experiencia Solar, después de que el asesor le presentó al cliente su referente.

#### Cadencia de contacto: un día de margen

- El día en que se le cumple la cadencia, el cliente aparece como **"toca hoy"**, en amarillo, y no en rojo. Recién al día siguiente cuenta como fuera de cadencia.
- "Sin comunicación" del panel de Operaciones y "fuera de cadencia" de Experiencia Solar ahora salen de la misma cuenta y dan lo mismo.

#### Resumen diario de Experiencia Solar

- Nueva sección **"Para contactar hoy"**, con los clientes a los que hoy se les cumple la cadencia.
- Los días de atraso se cuentan en días hábiles.
- El aviso de habilitación dice cuánto hace que UTE habilitó, y ya no aparece dos veces para el mismo cliente.

#### Reclamos del portal

- Cuando un cliente abre un reclamo desde el portal, a Experiencia Solar le llega el aviso **en el momento**, en la campanita, y no recién en el resumen del día siguiente.

#### WhatsApp: primera conexión con Meta (en prueba)

- En **Administración → WhatsApp** hay una pantalla nueva para la conexión de Voltia PM con WhatsApp: mandar un mensaje (una plantilla aprobada, o texto libre si la persona escribió en las últimas 24 horas), ver la conversación con las tildes de enviado, entregado y leído, y crear plantillas y mandarlas a aprobar a Meta.
- Por ahora es solo para probar la conexión con el número de prueba de Meta: todavía no hay ningún número de Voltia conectado.

#### Feriados

- Los plazos en días hábiles ya no cuentan los feriados no laborables (1 de enero, 1 de mayo, 18 de julio, 25 de agosto y 25 de diciembre), ni el Carnaval ni la Semana de Turismo, que Voltia no trabaja.

## v12.7

### 16 de octubre de 2026

#### Cotizador: comisiones que se pueden cambiar

- En el costeo de la propuesta (el **ícono de calculadora** del cotizador), en el bloque **Pricing**, ahora se pueden cambiar la **comisión del vendedor** y la **comisión del BBVA**, igual que la mano de obra. Poniendo **0** se saca: sirve para una venta sin asesor o para un cliente que no paga con el BBVA. El precio final baja en lo mismo.
- Como el resto del costeo, el cambio vale **solo para esa cotización**. Dejando el campo en blanco, o con la flechita, vuelve al cálculo de siempre.
- También se puede pedir desde el chat con Claude, al preparar la propuesta.
- Si la propuesta ganadora va sin comisión del vendedor, al ganar la venta no se le carga a Finanzas un pago de US$ 0.

#### Traer los datos de un solo generador

- En el reporte de cada generador (Experiencia Solar → Reportes FV, al abrir un cliente) hay un botón nuevo, **Traer datos**, al lado de **Generar PDF**. Pide a Growatt o a Huawei los datos del período **solo de ese cliente**, sin pasar por todas las plantas.
- Sirve para levantar a un cliente puntual. El botón **Traer datos** del panel sigue consultando todas las plantas que tengan algún dato vacío, y por eso vuelve a pasar por las que no tienen el medidor reportando.
- Trae el período entero de nuevo aunque ya estuviera completo, y **reemplaza lo que se haya cargado a mano**: por eso pide confirmación antes.

#### Reportes mensuales: salen solos

- Los reportes mensuales de generación ahora se mandan **solos, todos los días a las 10 de la mañana**: cada cliente lo recibe el día después de que su reporte quedó listo, sin que nadie tenga que apretar **Enviar pendientes**. El botón sigue estando para mandar uno en el momento.

#### Pagos a instaladores: solo las obras agendadas

- En **Finanzas → Instaladores** (y en **Mis cobros** del instalador) ahora solo aparecen las obras **agendadas en el calendario con un equipo tercerizado**: el instalador toma el cargo desde ahí. Las ventas ganadas que todavía no se agendaron, o que van con equipo propio, ya no figuran "sin asignar".
- Lo mismo vale para lo que se le debe a los instaladores en la posición de Finanzas.
- Si una obra se saca del calendario o pasa a equipo propio, su pago deja de verse, salvo que ya tenga algo pagado. Los cargados a mano para trabajos fuera de una obra se siguen viendo.

#### Comentarios de Gerencia

- Lo que comenta un usuario de **Gerencia** (rol Administrador), desde cualquier pantalla, ya no aparece con el área de esa pantalla: lleva destacado el rótulo **GERENCIA** y, al lado, el nombre de quien lo escribió. Se ve igual en el proyecto, en las pantallas de cada área, en el lead y en el historial de la ficha del cliente.
- Lo mismo con los **contactos con el cliente** que registra Gerencia (llamadas, WhatsApp, mails): en el historial de la ficha y en la pestaña Contacto con el cliente del proyecto salen como **GERENCIA**, no como Experiencia Solar.

#### Arreglos

- En el **resumen de WhatsApp** al instalador, los **últimos trabajos saldados** ahora son los que se terminaron de pagar más recientemente, con la fecha de ese pago. Antes se elegían por fecha de obra, y una obra vieja pagada hoy no aparecía.

## v12.6

### 15 de octubre de 2026

#### Reportes de generación para comercios y empresas

- Voltia PM ahora tiene la **tarifa General Simple** de UTE, la de comercios y empresas. En **Administración → Tarifas UTE** se ven sus tramos de consumo, el cargo fijo y el cargo por potencia, y en un cuadro nuevo se pueden cargar.
- En el reporte de un generador marcado como **empresa** se puede elegir **General Simple** como tarifa contratada. El reporte calcula la factura con esos precios, incluido el IVA sobre el cargo fijo, que en esa tarifa también se cobra.
- Las plantas con inversor **Huawei** que tienen cargado su **día de corte** ahora traen los datos de su ciclo de lectura de UTE (por ejemplo, del 17 de agosto al 16 de septiembre) y no los del mes calendario, así que los kWh del reporte coinciden con los de su factura.

### 14 de octubre de 2026

#### Paneles, red y montaje a la vista para agendar

- En la pantalla de cada proyecto, en **Datos técnicos**, arriba de todo se ve cuántos **paneles** lleva la obra, si es **mono o trifásica**, el **tipo de techo** y si los paneles van **coplanares o inclinados**. Lo mismo aparece arriba de todo en el espacio de Ingeniería del proyecto.
- Esos datos salen del **formulario de pre-ingeniería**, que suma dos cosas: la opción **Suelo** en el tipo de techo y la pregunta **coplanar o inclinado**, aparte del techo (cualquier techo puede ir de las dos formas).
- Se comparan con el **unifilar** y con los **datos del sistema del proyecto** (los que se ven en la ficha y en la lista). Si los paneles, la potencia del panel, la del inversor o la red no coinciden, aparece un aviso con cada diferencia.
- **Los datos del sistema los carga solo Ingeniería**: en la pantalla del proyecto ya no hay "Editar sistema" ni "Agregar suministro". Un suministro nuevo se agrega desde el unifilar, con **+ Agregar suministro**, y queda creado (con su trámite de UTE) al guardar su primer unifilar.
- La **Pre-Ingeniería no se puede cerrar** sin la pre-ingeniería completa (paneles, inversor con su potencia, red, techo y coplanar o inclinado), sin el unifilar de cada suministro y con la pre-ingeniería, el unifilar y los datos del sistema diciendo lo mismo. Si se intenta cerrar con algo pendiente, se avisa qué falta y se ofrece ir a Ingeniería.
- Al guardar un unifilar, los paneles, el inversor y la red pasan solos a los datos del sistema del proyecto: no se cargan dos veces.
- En la **lista de proyectos**, debajo de los paneles aparecen el techo y si es coplanar o inclinado, y cuando la obra tiene varios suministros, el total de paneles.

#### Facturas al cliente con Biller

- En **Finanzas → Facturación**, cada proyecto pendiente tiene el botón **Emitir factura**: Voltia PM arma la factura con los datos del proyecto y se puede corregir todo antes de mandarla.
- El monto parte del **total sin IVA de la cotización** y se elige **qué porcentaje facturar** (el 100 % o menos). El IVA se suma encima.
- Siempre se pregunta **a nombre de quién va la factura**: del cliente del proyecto o de otra persona o empresa (por ejemplo, la empresa del cliente). Con un RUT, el botón **Traer de DGI** completa la razón social y la dirección fiscal.
- Antes de emitir hay un segundo paso, **Confirmar**, que muestra exactamente lo que se va a mandar. Nada sale hacia DGI sin ese OK.
- A una persona se le hace un **e-Ticket** con su cédula; a una empresa, una **e-Factura** con su RUT. Si el RUT está registrado, se ofrece la razón social que figura en DGI.
- Se puede elegir si Biller le manda el PDF al cliente por mail.
- En la lista se ve el número de la factura y su estado: **Esperando DGI**, **Aceptada DGI** o **Rechazada DGI**. El estado se actualiza solo cada pocos minutos, y con el botón de refrescar se consulta en el momento. El PDF oficial queda guardado en el proyecto.
- Lo emitido no se edita: se corrige con una **Nota de crédito**, total (anula la factura y el proyecto vuelve a quedar pendiente de facturar) o parcial (por un monto, con su motivo).
- **Marcar emitida** sigue estando para las facturas que se hacen por fuera de Voltia PM.

## v12.5

### 13 de octubre de 2026

#### Generación y consumo, como en la aplicación de Growatt

- En la **ficha del cliente** hay una sección nueva, **Generación y consumo**, con las mismas pestañas que la aplicación de Growatt: **Hora** (la curva del día cada 5 minutos: producción solar, consumo, lo exportado y lo importado de la red), **Día** (las barras del mes), **Mes** (las del año) y **Año**.
- Abajo, el resumen del período: cuánto de lo producido se usó en la casa (**autoconsumo**) y cuánto se exportó, y cuánto del consumo salió de los paneles y cuánto de la red.
- La misma vista está en el **portal de Voltia**, en *Mis reportes solares*: el cliente ve su generación y su consumo sin tener que entrar a la aplicación del inversor. La tarjeta vieja **Generación día a día** se saca, porque la pestaña Día muestra lo mismo y además el consumo.
- Los datos salen de Growatt. El día de hoy se actualiza cada 5 minutos (con el botón **Actualizar** se pide al momento), y los días pasados quedan guardados.
- Si la planta no mide el consumo (no tiene medidor, o el medidor no le llega al inversor), se muestra solo la producción y se avisa.
- En las plantas Huawei están Día, Mes y Año; la pestaña Hora todavía no.

## v12.4

### 12 de octubre de 2026

#### Cada área comenta y adjunta desde su pantalla

- **Ingeniería** (en el espacio de cada proyecto), **Tramitación UTE** (en el detalle del trámite), **Experiencia Solar** (en la ficha del cliente) y **Finanzas** (en el cobro de cada cliente) tienen ahora su bloque **Comentarios y archivos**: se escribe un comentario o se sube un archivo sin tener que ir a la pantalla del proyecto.
- Todo queda en el mismo proyecto: lo ven las demás áreas y aparece en la ficha del cliente **marcado con el área que lo hizo** (antes un comentario general salía siempre como "Operaciones").
- Los archivos se pueden ver solo los del área o todos los del proyecto, y se abren ahí mismo. Cada área borra lo que subió; Operaciones, como siempre, puede borrar cualquiera.
- Tramitación UTE ya puede subir y abrir los archivos del proyecto (antes no tenía permiso).
- En la pantalla del proyecto hay una pestaña nueva, **Contacto con el cliente**: lo que Experiencia Solar habló con el cliente (llamadas, WhatsApp, mails), que antes solo se veía en la ficha.
- Lo que se adjunta en un lead **después de ganado** ahora pasa también al proyecto. Antes quedaba solo en el lead.
- En la ficha del cliente, los archivos que se subieron **se pueden abrir** desde el historial, no solo leer que se subió uno.

#### Videos para clientes en el portal

- El portal de Voltia tiene una pestaña nueva, **Videos**: el cliente encuentra ahí los videos que le vamos mandando durante el proceso, para volver a verlos cuando quiera, con su material de apoyo. Puede marcarlos como vistos y, al terminar uno, pasa solo al siguiente.
- Se cargan desde **Capacitación → Gestionar**, igual que los del equipo: se crea un área y se le tilda **Clientes (portal de Voltia)**. Los clientes ven solo esas áreas, nunca las del equipo.
- En el reproductor de Capacitación, los videos de esas áreas tienen un botón nuevo, **Enlace para el cliente**: copia un enlace que abre el video en su portal, para mandárselo por WhatsApp (la tarjeta muestra el título y la miniatura).
- En **Seguimiento** se ve qué clientes vieron cada video.
- Al **ver el portal como lo ve el cliente**, la pestaña también aparece y los videos se reproducen, pero no se le marca nada como visto.

#### El acceso al portal, también en la ficha del cliente

- En la ficha de cada cliente de Experiencia Solar, arriba a la derecha, debajo de los enlaces a los otros módulos, están ahora las acciones del portal que antes había que ir a buscar al listado: **Ver como el cliente** (el ojito), **Reenviar acceso**, **Copiar enlace del portal** y, si todavía no tiene usuario, **Crear acceso al portal**.

#### El menú del portal, abajo en el celular

- En el celular, las secciones del portal ya no quedan cortadas arriba: pasaron a una **barra fija abajo**, con ícono y nombre (Inicio, Reportes, Tickets, Encuestas, Videos), como en las aplicaciones del teléfono. En la computadora siguen las pestañas de arriba.

## v12.3

### 11 de octubre de 2026

#### La seña, más clara en el contrato

- Los contratos nuevos dicen que la seña **no se devuelve si el cliente desiste por decisión propia** (compensa el trabajo de ingeniería y la reserva de fecha), y que **sí se devuelve** si el banco no aprueba el crédito o si UTE no aprueba la instalación. Los contratos ya generados no cambian.

#### Contrato, proforma y Plan de Protección en Documentos del proyecto

- Al generar el **contrato**, la **proforma** o las condiciones del **Plan de Protección contra Granizo**, el PDF aparece también en **Documentos** del proyecto, rotulado "Contrato v2", "Proforma v1" o "Plan de Protección v1". Así lo encuentra cualquiera que vea el proyecto, sin entrar a la herramienta.
- Queda a la vista la versión vigente: si se genera una nueva, reemplaza a la anterior; si se descarta, vuelve a mostrarse la anterior.
- En Documentos hay un filtro nuevo, **Comercial**, que junta estos documentos y el contrato firmado.

#### Contrato firmado, a la vista en el proyecto

- En la ficha del proyecto hay un bloque nuevo, **Contrato firmado**, que dice si ya está cargado o si falta. Desde ahí se ve, se sube (PDF o foto, también las del iPhone) y se reemplaza.
- No frena ninguna etapa. En cambio, el **resumen diario por mail** le suma a cada asesor la sección **Contratos pendientes de firma**: sus clientes con contrato generado y sin el firmado cargado, con cuántos días hace que se mandó el contrato y el link al proyecto. Cuando se sube, el cliente sale de la lista.

#### Presentación de Experiencia Solar

- En el panel del lead ganado hay un mensaje listo para copiar con el que el asesor le presenta al cliente a la persona de **Experiencia Solar**, que desde ahí es su contacto. Ya sale con el nombre del cliente y el de la responsable de Experiencia Solar, y se puede retocar antes de copiar.

#### Arreglos

- En el panel del lead se sacó el botón viejo **Generar propuesta comercial**. Las propuestas se arman con **Armar propuesta** (casas) o **Cotizador B2B** (empresas).

## v12.2

### 10 de octubre de 2026

#### Cargar a mano las facturas que te emiten, sin duplicar

- En **Cuentas por pagar → Facturas recibidas** y en **Facturas de proveedores** está **Cargar a mano**: proveedor (o su RUT si no está dado de alta), tipo, serie, número, fecha, total con IVA y, si se quiere, vencimiento, obra y el PDF.
- Antes de cargarla se fija si **esa misma factura ya está** en Voltia PM, por la facturación electrónica o cargada antes. Si está, no la carga y avisa por dónde llegó. Si después la trae la facturación electrónica, la reconoce como la misma.
- Si parece igual a una deuda que ya se había cargado en la ficha del proveedor, queda en la bandeja para **vincularla**, sin crear deuda nueva.

#### El PDF de cada factura recibida

- Cada factura recibida tiene **Ver PDF**: si llegó por mail se pide a la facturación electrónica; si no, se puede **Subir PDF**.

#### Historial de Finanzas

- Nueva pestaña **Historial** en Finanzas: todo lo que se cargó, cambió o borró (movimientos, cobros, pagos, proveedores, cuentas, comisiones, instaladores, facturas recibidas), **quién** lo hizo y **cuándo**.
- Cuando algo se edita, queda escrito **qué cambió, el valor de antes y el de después** (por ejemplo, el monto de una factura de 1.220 a 1.250). Se filtra por fechas, persona, tipo y con un buscador.

#### Costos fijos dentro de Finanzas

- Los **costos fijos** (alquiler, contador, servicios) se configuran ahora desde **Finanzas → Costos fijos**, sin entrar a Administración. Los botones que llevaban a Administración llevan ahí.

#### Cobros y facturas

- En **Experiencia Solar → Cobros**, **Marcar pagado** pide confirmar **la fecha en que entró la plata y el monto**: propone hoy y el monto previsto, y se corrigen si el cliente pagó otro día u otro monto.
- Al cargar una factura de proveedor, el monto dice **con IVA incluido**.

#### Conciliar con el estado de cuenta del proveedor

- En la ficha de cada proveedor hay una pestaña nueva, **Conciliación**: se sube el estado de cuenta que mandó el proveedor (PDF, Excel o una foto) y Voltia PM lo lee y lo compara con lo que tiene cargado.
- Muestra el **saldo según el proveedor**, el **saldo según Voltia PM** y la diferencia, y separa lo que **coincide**, lo que tiene **montos distintos**, lo que **falta cargar** en Voltia PM y lo que **el proveedor no tiene**.
- Después de cargar lo que faltaba, **Volver a comparar** repite la comparación con el mismo estado de cuenta. Cada conciliación queda guardada, con el archivo original.

#### Posición: lo que nos deben y lo que debemos

- Arriba de **Flujo de fondos** y de **Estado de resultados** aparece la **posición** de Voltia: lo que hay **en cuentas**, lo que **nos deben** los clientes, lo que **debemos**, y cuánto quedaría si hoy se cobrara y pagara todo. Todo en dólares.
- **Ver por vencimiento** abre el detalle: vencido, próximos 7 días, 8 a 30, más de 30 y sin fecha. Lo que debemos se separa en proveedores, comisiones de asesores, instaladores y otros compromisos.
- "Sin fecha" es lo que una obra debe y no tiene una cuota prevista en su plan de pagos.

#### El pago al instalador se genera al agendar la obra

- El pago de la mano de obra a un **instalador tercerizado** ahora lo genera el **calendario**: la primera vez que una obra se agenda con un equipo tercerizado, aparece solo en **Pagos a instaladores**, a nombre de quien cobra por ese equipo y con la fecha de la obra. Ya no hay que asignarlo a mano.
- Las obras de **equipos propios** ya no quedan como pagos pendientes de asignar: no se pagan aparte.
- Después el pago **ya no cambia solo**: si la obra se reagenda, cambia de equipo o se saca del calendario, queda como estaba. Si hay que corregirlo, se corrige a mano en Pagos a instaladores.
- En **Admin → Equipos**, cada equipo tercerizado tiene ahora **quién cobra** la mano de obra.
- Rige para las obras **de ahora en adelante**: a las obras tercerizadas anteriores que no tenían pago no se les crea, porque se pagaron por fuera. Si hace falta alguna, se carga a mano.

#### Presupuesto de mano de obra para el instalador tercerizado

- En **Validación de Operaciones** hay una subetapa nueva, **Presupuesto al instalador tercerizado**, entre el informe del capataz y la fecha de obra confirmada.
- Muestra el **monto de mano de obra** de la propuesta ganadora, con IVA, que es lo que el gerente de Operaciones le ofrece al instalador antes de agendar la obra. Si la obra ya se agendó con un tercerizado, muestra el monto del pago que se generó.
- El gerente lo tilda cuando se lo informó y cuando el instalador aceptó. Si la obra va con el equipo propio, la subetapa se marca **No aplica**, una opción nueva en el estado de las subetapas.

#### Ejecución de Obra, en cuatro pasos

- Las **obras nuevas** tienen cuatro subetapas en Ejecución de Obra: **Planificación y logística**, **Realización de la obra** y **Retiro de sobrantes**, a cargo del capataz, y **Control de obra**, a cargo del gerente de Operaciones, que revisa los entregables sin haber ido a la obra y con eso cierra la etapa.
- La obra no se cierra con materiales olvidados en la casa del cliente: el retiro de sobrantes tiene que estar hecho o coordinado.
- Sale **Control de costos** de la etapa. Las obras que ya estaban en curso siguen como estaban.
- En Compras, **Logística de envío** se marca **No aplica** cuando la obra la hace la cuadrilla propia.

#### Vales de salida y de devolución de materiales

- En la pestaña **Materiales** del proyecto se puede registrar un **vale de salida** (lo que se carga en el local para la obra; viene propuesto lo que falta según la lista) y un **vale de devolución** (lo que vuelve sobrante).
- Una tabla muestra por material lo **planificado**, lo que **salió**, lo que **volvió** y el **consumo**, y marca en naranja lo que se aparta de la lista.
- Por ahora es **opcional**: ninguna etapa lo exige.

## v12.1

### 9 de octubre de 2026

#### El Onboarding no se cierra sin saber cómo paga el cliente

- Para cerrar el **Onboarding** hay que dejar definida la **modalidad de pago** y lo que pide: con **pago directo**, el plan de pagos con sus fechas; con **financiación bancaria**, la proforma; con **Otro**, la explicación de lo acordado.
- Los atajos siguen estando (**Completar todo**, marcar la subetapa como completa desde la etapa o desde **Mis tareas**), pero si falta algo se abre una ventana que lo pide ahí mismo. Al terminar, **Listo, continuar** sigue con lo que se estaba haciendo.
- Vale también para los proyectos que ya estaban en Onboarding.

#### Cuentas por pagar: cuánto se le debe a cada proveedor y para cuándo

- Nueva pestaña **Cuentas por pagar** en Finanzas: lo que se le debe a cada proveedor, separado en **vencido**, **vence en 7 días**, **8 a 30 días** y **más de 30**, con el saldo a favor y el total. Al tocar un proveedor se ven sus facturas una por una, con cuántos días faltan para cada vencimiento.
- Cada proveedor tiene ahora su **plazo de crédito en días** (30 por defecto; EFERGIA, 10) y, si corresponde, su **límite de crédito**. Se cargan al editar el proveedor.
- Al cargar una factura a pagar, si no se pone vencimiento, **vence sola** a los días de plazo del proveedor.
- Cuando la deuda con un proveedor pasa su límite de crédito, se marca en rojo arriba de todo.

#### Las facturas de los proveedores llegan solas

- Voltia PM consulta la **facturación electrónica** cada hora y trae las facturas que los proveedores le emiten a Voltia: **todas las que registra DGI** y las que llegaron por mail. Aparecen en **Cuentas por pagar → Facturas recibidas**.
- Ninguna suma a la deuda hasta que alguien la revisa: **Cargar como deuda**, **Ya cargada** (si se había cargado a mano, se vincula sin duplicar) o **Descartar** con el motivo.
- El proveedor se reconoce por su **RUT**. Si la factura es de una empresa que todavía no está dada de alta, se puede **dar de alta** ahí mismo con el nombre que figura en DGI.
- Las **notas de crédito** llegan, pero por ahora se registran a mano.

#### Registro de todas las facturas de proveedores

- Nueva pestaña **Facturas de proveedores**: todas juntas, las electrónicas (en cualquier estado, también las de empresas sin dar de alta) y las cargadas a mano.
- Se filtra por **proveedor**, por **"sin proveedor en el sistema"**, por fechas, por origen y con un buscador. Cada una muestra neto, IVA, total, vencimiento y si está por revisar, a pagar o pagada.

#### Las compras de materiales ya no se proyectan en Finanzas

- En la lista de materiales del proyecto se saca el botón **Generar previstos**.
- En **Pendientes** y en **Flujo de fondos** ya no aparecen los «Materiales proyectados». Lo que se le debe a un proveedor entra con su factura.

#### Los proyectos archivados salen del listado

- En **Proyectos**, los archivados (por ejemplo, un cliente que no siguió con la obra) **ya no aparecen en el listado**. Archivar pasa a ser sacarlo de la vista.
- Para verlos o recuperarlos está el botón **Archivados (N)**, al lado de los filtros: muestra solo esos, y desde ahí se restauran. **Volver a los activos** deja el listado como estaba.

#### Cobros muestra a todos los clientes

- En **Cobros**, tanto en Finanzas como en Experiencia Solar, se saca el filtro **Activos / Todos**. Venía en *Activos* y dejaba afuera a los clientes con la **obra ya habilitada**, aunque debieran plata.
- Ahora aparecen todos los proyectos vendidos. Para acotar está el filtro por **estado del pago** (pendientes, parciales, completos…), que queda igual.

## v12.0

### 8 de octubre de 2026

#### El inversor entra en la plantilla de materiales

- La plantilla **Base** ahora trae el **inversor Growatt de 6 kW**, en cero como el resto. Si la obra lleva otro, se cambia con **⇄**.
- Al cargar cantidades, **Enter** guarda y pasa directo a la cantidad siguiente (**Shift + Enter**, a la anterior): la lista se completa de corrido, sin el mouse.
- En el catálogo, inversores, medidores, dongles y el Shine pasan a un rubro nuevo, **Inversor y monitoreo**, con dos grupos: **Inversores** (monofásicos y trifásicos juntos, para poder pasar de uno a otro con ⇄) y **Monitoreo y medición**.

#### Arreglos

- En los generadores con inversor **Huawei** ahora se guarda también **cuánto se exportó a UTE cada día**, no solo lo generado. Antes ese dato estaba únicamente por mes. Los meses anteriores, desde julio, también se completan.
- El **teléfono del cliente** ya no exige el formato de celular uruguayo (09 y 7 números). Ahora se puede cargar un número de **Argentina** u otro país, un fijo, o escribirlo con **+**, espacios, guiones o paréntesis, en el proyecto, en la ficha del cliente y al pasar un lead a proyecto.
- En la **justificación de potencia ante UTE**, el consumo del último año ya no hace falta cargarlo (la factura no lo trae): si se anotó cuánto dijo UTE que da, el informe **deduce el consumo de esa potencia** y lo muestra como aproximado; si es una **cuenta nueva**, el balance se arma solo con las cargas que se vienen.
- El PDF de la justificación se descarga con **el nombre del cliente** ("Justificacion de potencia - Juan Pérez.pdf") en lugar del número de versión, listo para adjuntar en el mail a UTE.

## v11.9

### 7 de octubre de 2026

#### Justificación de potencia ante UTE

- Nueva herramienta en **Ingeniería**, al lado de Pre-ingeniería, para cuando UTE contesta la consulta con **menos potencia que la pedida** porque el consumo del último año no alcanza.
- Se cargan el consumo del último año y las **cargas que se vienen**: hay sugerencias listas para sumar con un toque (auto eléctrico, piscina, climatización, cabañas, oficinas, taller, riego y más) con valores típicos que se ajustan, cargas libres y **cuentas UTE que se unifican**.
- El **balance anual** se calcula mientras se completa: avisa si la potencia pedida da y, si no, hasta cuántos kW justifica el consumo proyectado.
- Los textos del informe se completan solos con el estilo de los informes que ya se mandaban a UTE, o se pueden **redactar con IA**; siempre se pueden corregir a mano.
- Sale un **PDF con el logo de Voltia y la línea de firma**, que queda en los Documentos del proyecto para firmarlo y contestar el mail de UTE. Cada informe queda como versión y las anteriores se pueden volver a ver.

#### El catálogo de materiales se ordena en subgrupos

- **Eléctrica** tenía adentro 175 de los 307 ítems del catálogo: cables, caños, codos, bandejas, térmicas, diferenciales, tableros, terminales y jabalinas, todo junto. Por eso buscar un cable obligaba a recorrer el rubro entero.
- Ahora el catálogo tiene **dos niveles**: los rubros de siempre y, adentro, subgrupos. Eléctrica quedó abierta en **Cables · Canalización · Protecciones · Terminales y conexionado · Tableros y gabinetes · Puesta a tierra · Fijación y varios**.
- Al **agregar un ítem a la lista de un proyecto**, los grupos ahora se abren por subgrupo y muestran de qué rubro son ("Eléctrica › Cables"), así se llega al cable sin pasar por las térmicas.
- En **Administración → Materiales** las subcategorías se ven indentadas debajo de su rubro, y al crear una categoría se elige de qué rubro cuelga. Un ítem nuevo se carga siempre en el subgrupo, no en el rubro.

#### Las plantillas de materiales las configura Ingeniería

- Administrar las **plantillas de lista de materiales** ya no es solo del administrador: también lo puede hacer **Ingeniería**, que es quien las usa. Crear, editar y borrar plantillas, y entrar a esa sección de Administración aunque no tenga el resto del panel.
- Las **categorías del catálogo** siguen siendo del administrador: definen la estructura del catálogo y de los PDF.

#### Una sola plantilla de materiales: la lista se arma completando cantidades

- Las tres plantillas por tipo de conexión (Monofásico, Trifásico 230 y Trifásico 400) se reemplazan por **una sola plantilla "Base"** con todo lo que va en casi todas las obras, **con la cantidad en cero**. Armar la lista pasa a ser completar números, no sacar y agregar.
- Lo que cambia según la obra se resuelve en el mismo renglón con el botón **⇄**, que lo **cambia por otro del mismo grupo**: diferencial de 2 o 4 polos, caño de 1" o 1¼", medidor monofásico o trifásico.
- La lista ahora se ve **por secciones** (Cables, Canalización, Protecciones…), cada una con su **+ Agregar**, que abre el catálogo directo en esa sección.
- Los materiales en cero se ven resaltados, y arriba de la lista aparece cuántos faltan completar, con un botón para **quitar los que quedaron en cero** (los que no van en esa obra).
- Mientras un material está en cero **no sale en el PDF ni en el consolidado de compras**. Al exportar, avisa cuántos quedan afuera.
- La **jabalina** pasa a **Puesta a tierra** en el catálogo.

### 5 de octubre de 2026

#### Reprogramar una obra confirmada pide el motivo

- Al mover en el calendario una obra que **ya tenía la fecha confirmada**, ahora hay que escribir **por qué** se mueve. Vale para el botón **Reprogramar** y también para cuando se arrastra la obra a otro día o se estira.
- Con ese motivo, **Experiencia Solar recibe el aviso** para contárselo al cliente el mismo día. Antes, al reprogramar desde el calendario, no le llegaba nada.
- Si la obra todavía era tentativa, o se la lleva a una fecha que ya pasó (para dejar anotado cuándo se hizo de verdad), no se pide motivo.

#### Un trámite de UTE no se cierra con un clic

- Para dar un trámite por **finalizado** ahora tienen que estar cargados **todos sus pasos**. Si falta alguno, la app no deja cerrarlo y dice cuáles son.
- Si el trámite realmente se terminó sin esos pasos —UTE salteó uno, el cliente no siguió adelante— se puede **cerrar igual**, pero hay que tildarlo y **escribir por qué**. El motivo queda guardado y se ve en el trámite.
- **Lo que le avisa al cliente que ya puede encender es la fecha de habilitación**, no el selector de etapa. Antes alcanzaba con elegir "Finalizado" en la lista para que saliera el aviso, aunque no hubiera una sola fecha cargada.
- Un cliente que **no había hecho la obra** había quedado marcado como finalizado y el sistema le avisó que encendiera su planta. Ya no puede volver a pasar, y se corrigieron los casos que habían quedado así.

#### El historial ahora dice quién completó cada etapa y quién la volvió para atrás

- Cuando una etapa pasa a **en curso** o se **completa**, queda registrado en el historial del proyecto con el nombre de quien lo hizo y la hora.
- Y si alguien **reabre una subetapa** y la etapa vuelve para atrás, también queda anotado, con el detalle de adónde volvió: *"La etapa Ingeniería Final volvió a en curso (estaba completada)"*.
- Antes esto no se guardaba en ningún lado. Las etapas se mueven solas cuando se completan sus subetapas, y ese movimiento no dejaba rastro: se podía ver quién tildó cada subetapa, pero no quién hizo avanzar o retroceder la etapa.
- Lo mismo si se cambia el estado **a mano** desde la pantalla de la etapa.
- Al cliente **no** se le muestra el retroceso en sus novedades: es una corrección interna nuestra. El avance sí lo sigue viendo, como siempre.

#### Los documentos del proyecto se pueden leer desde el chat de Claude

- **Claude ya puede leer los adjuntos de una obra**: memorias, informes, listas de materiales, propuestas, reportes y planillas. Se le pide "traeme los documentos de tal cliente" y después "leé la memoria y el unifilar", y los analiza sin que haya que descargar ni adjuntar nada a mano.
- **Los planos se ven**: el unifilar y la lámina del gabinete metálico se vuelven a dibujar y se le muestran como imagen, porque en PDF los rótulos están dibujados y no se pueden leer como texto.
- **Las fotos también**: una foto de obra, de un tablero o de un documento sacada con el teléfono se le muestra como imagen.
- **Las planillas de Excel** (formularios de UTE, listas) se leen fila por fila.
- Un PDF escaneado sin reconocimiento de texto no se puede leer: ahí avisa y deja el enlace para abrirlo.
- La lista de documentos del proyecto **ya no se corta en 25**, se puede buscar por nombre ("memoria", "unifilar") y, si se piden, incluye las fotos de obra.

## v11.7

### 2 de octubre de 2026

#### Plan de Protección: vandalismo opcional

- En el generador de **Condiciones y Anexo A** del plan hay una casilla nueva, **Incluye vandalismo**. Marcada, el plan también repone los **paneles dañados a propósito por terceros** (piedras, objetos arrojados, golpes), **al mismo precio** (USD 12 por panel por año) y con el mismo trámite que el granizo: aviso, fotos e inspección de Voltia, sin denuncia policial.
- El documento pasa a llamarse **Plan de Protección contra Granizo y Vandalismo**: lo dice en el título, en lo que cubre y no cubre, en el Anexo A (con una línea nueva, **Cobertura**) y en el reporte de daño, que ahora pregunta qué pasó.
- **Siguen sin cubrirse** el robo, el resto de los equipos (inversor, estructura, cableado) y los daños causados por el propio cliente.
- Sin la casilla, el documento sale exactamente igual que antes. En la lista de versiones se ve cuáles incluyen vandalismo.

## v11.6

### 1 de octubre de 2026

#### Administración: cuánto se gasta en inteligencia artificial

- Nueva pestaña **Gasto de IA** en Administración (sección Sistema): muestra lo que gasta Voltia PM en inteligencia artificial este mes, el mes anterior y los últimos seis, con un gráfico por mes.
- El gasto se ve **por función** (asistente de preguntas, Proyecto Final, informes y audios de visitas técnicas, lectura de minutas, de cédulas y de facturas, mail de novedades) y **por modelo**, en dólares.
- Se empieza a medir desde hoy: lo anterior no quedó registrado. El bot de Telegram no está incluido.

#### Reporte mensual de indicadores por correo

- Además del reporte de los lunes, ahora llega por correo un **reporte mensual de indicadores** el día 1 de cada mes a las 00:01, con el mes que terminó: leads, propuestas, ventas con su monto, facturación, visitas, gastos, instalaciones, kWp y avance de metas.
- Debajo de cada número aparece el del **mes anterior**, para comparar de un vistazo.
- Las metas muestran cómo cerró el trimestre al que pertenece ese mes.

## v11.5

### 30 de septiembre de 2026

#### Ventas con más de un inversor: un suministro por inversor, y una consulta a UTE por cada cuenta

- Cuando una venta lleva **más de un inversor** (dos casas, dos padrones, dos medidores), cada inversor pasa a ser un **suministro**: una cuenta UTE aparte, con su consulta y su trámite, que puede estar a nombre de otro titular.
- Al convertir el lead, **el proyecto nace con un sistema por inversor**, con su marca, su potencia y los paneles que le tocaron en la propuesta. Con un solo inversor todo sigue igual que siempre.
- En Onboarding, el botón de la consulta dice **«Enviar consultas a UTE (2 suministros)»** y cuántas faltan. Adentro hay **una pestaña por suministro**, cada una con su factura, su cuenta, su titular y la potencia de **su** inversor; al mandar una, pasa sola a la siguiente.
- Si el segundo suministro es de **otro titular**, se carga su factura (y su cédula) en su pestaña: la lectura automática completa los datos de ese suministro sin tocar los del proyecto. Lo que sale en la consulta queda guardado para ese suministro.
- En los datos técnicos del proyecto, con más de un sistema cada uno se muestra como **Suministro 1, Suministro 2…**, y el botón pasa a ser **Agregar suministro**.
- **El contrato y la proforma siguen siendo uno solo** y ahora nombran todos los inversores del proyecto, con los paneles sumados.
- **Documentos UTE** tiene una pestaña por suministro: cada uno arma su propio juego de papeles, con su inversor, sus paneles, su cuenta y su titular (lo que se deja vacío toma los datos del proyecto). En los documentos del proyecto se ven los generados y los firmados de cada uno.
- **Trámites UTE** muestra **una tarjeta por suministro** («Cliente · Suministro 2»), cada una con sus propias fechas. En la pestaña UTE del proyecto hay una pestaña por trámite.
- **La obra queda habilitada cuando UTE habilita todas las cuentas.** Si sale una antes, a Experiencia Solar le llega un aviso para decirle al cliente que ya puede encender **ese** inversor; el aviso formal, la Regla de Oro y el paso a Post-Habilitación arrancan con la última.
- En la ficha del cliente (Experiencia Solar) y en su portal, el trámite figura finalizado recién cuando terminaron todos; la ficha además muestra en qué anda cada suministro.
- **Unifilar**: una pestaña por suministro, cada una con sus versiones. El primero de cada suministro viene precargado con su inversor y sus paneles, y el plano lleva «Suministro 2» en el rótulo (con el titular y la localidad de ese suministro, si son otros).
- **Proyecto Final de Ingeniería**: sigue siendo uno solo, y el borrador que arma la IA describe cada suministro por separado en vez de sumar los inversores.
- El **Plan de Protección contra Granizo** cuenta los paneles de todos los suministros.

#### Contrato con VOLTIA SAS

- El contrato con el cliente ahora sale a nombre de **VOLTIA SAS** (RUT 221075240012) en lugar de la empresa unipersonal. Los documentos de UTE siguen como estaban, hasta que VOLTIA SAS quede registrada como firma instaladora.

#### Plan de Protección contra Granizo

- En las **Condiciones y Anexo A** de un cliente con la instalación **ya funcionando**, el **número de serie del inversor** se completa solo desde Growatt. En una instalación nueva queda en blanco, porque cuando se genera el documento el inversor todavía no está instalado.

#### Arreglos

- El contrato de una obra con **inversores distintos** decía «Potencia nominal del inversor: 14 kW» cuando eran dos inversores de 8 y 6 kW: mostraba la suma como si fuera de uno. Ahora dice **«Potencia nominal total de los inversores»** y la fila siguiente, **«Inversores: 1 Growatt de 8 kW + 1 Huawei de 6 kW»**. Con varios inversores iguales dice **«de cada inversor»**. En el formulario del contrato hay una casilla para indicarlo; viene marcada sola cuando corresponde.

## v11.4

### 29 de septiembre de 2026

#### Cotizador: varios inversores en una misma propuesta, también de distinta marca o potencia

- En **Datos técnicos del sistema** se sigue viendo **un solo inversor** (marca y potencia), como casi siempre. Debajo hay un botón chico, **+ Agregar inversor**: al tocarlo aparece **una fila por inversor**, cada una con **su marca, su potencia y sus paneles**. Así se puede cotizar, por ejemplo, **un Growatt de 8 kW y un Huawei de 6 kW** para el mismo cliente. Dos inversores iguales se cotizan igual: agregando otro con los mismos datos.
- **Los paneles se reparten solos** entre los inversores, en proporción a la potencia de cada uno (con 24 paneles, 14 van al de 8 kW y 10 al de 6 kW). Si hace falta otro reparto, se escribe a mano cuántos lleva cada uno; borrando el número vuelve al automático. Si lo cargado a mano no suma los paneles del sistema, aparece un aviso en rojo y la propuesta no se puede publicar hasta corregirlo.
- **Cada inversor se cotiza por separado**: su precio sale de su potencia, y la instalación eléctrica de cada uno se calcula con los paneles que lleva ese inversor. En el **Costeo**, debajo de las líneas de Inversor y Eléctrica, se ve lo que cuesta cada uno.
- Se pueden agregar tantos inversores como haga falta y quitar cualquiera. Si se quitan hasta quedar uno, se vuelve a la vista de un solo inversor.
- Las propuestas en borrador que ya tenían **varios inversores iguales** se siguen viendo como antes, con su campo **Cantidad de inversores**, y no cambian de precio. Recién al tocar **+ Agregar inversor** pasan a la vista de una fila por inversor.
- En la propuesta que recibe el cliente los inversores se describen uno por uno: **"1 Growatt de 8 kW + 1 Huawei de 6 kW"**, y si hay iguales se agrupan (**"2 Growatt de 6 kW + 1 Huawei de 8 kW"**).
- Las propuestas ya emitidas no cambian en nada, ni el precio ni el documento. Las de un solo inversor salen igual que siempre.
- Desde el chat también se puede cotizar así, pasándole la lista de inversores con su marca y su potencia.
- Cuando la obra todavía no tiene el sistema cargado, **el contrato y la proforma** toman los inversores de la propuesta: la proforma los describe uno por uno y el contrato los pone en el campo de marca. Conviene revisarlos antes de generar, como siempre con lo precargado.

#### Arreglos

- La proforma de una obra cotizada con **varios inversores iguales** decía "1 inversor" cuando el proyecto todavía no tenía el sistema cargado. Ahora dice cuántos son ("2 inversores monofásicos de 6 kW cada uno"). El contrato, en el mismo caso, ahora precarga la cantidad de inversores.

### 28 de septiembre de 2026

#### Cadencia de contacto: una semana hábil, y los habilitados salen del semáforo

- La cadencia pasa a contarse en **días hábiles**: no cuentan sábados ni domingos, así que a quien se le escribió el viernes no aparece marcado el lunes. Los días que muestra la columna **Último contacto** también son hábiles, para que el número que ves sea el mismo que decide el color.
- **E1 y E2 quedan en 5 días hábiles** —una semana de trabajo—. Antes E1 estaba en 3.
- **La etapa 3 deja de tener cadencia.** Un cliente ya habilitado no tiene de qué hablar cada diez días: sus pasos de E3 se cierran en las primeras semanas y después el contacto lo dan el reporte mensual, la encuesta de aniversario y el mantenimiento. Con la regla anterior, casi todos los habilitados figuraban en rojo sin tener nada pendiente, y la lista solo podía crecer porque esa etapa no termina nunca.
- Los habilitados **siguen apareciendo cuando pasa algo** —una encuesta con nota baja, un reclamo, una novedad del proyecto—: por el hecho, no por el calendario.
- En **Administración → Cadencia de contacto** ahora se aclara que los días son hábiles, y que una etapa desactivada no marca a nadie.

#### Gabinete metálico: el plano para el fabricante se arma solo

- Herramienta nueva en **Ingeniería → Gabinete metálico**, dentro del proyecto. Se cargan las medidas y la app arma **la lámina que se le manda al fabricante**: una hoja con las vistas acotadas, las especificaciones, las notas y una **tabla con todas las medidas escritas**.
- Está hecha para el gabinete que pedimos siempre: **todo en chapa plegada**, **sin herrajes** y **sin perforar**. La tapa va suelta —sin bisagras ni cierre—, y los agujeros de amure los hace el instalador en obra. La lámina lo dice con todas las letras, así el fabricante no cotiza ni hace cosas que no le pedimos.
- **Ninguna medida queda librada al criterio del taller, y todas van acotadas sobre el dibujo**, en la vista donde esa parte se ve: ancho y alto en la frontal; profundidad, reborde de la tapa, reborde del frente, solape y holgura entre ambos y pestaña de amure en la lateral; la unión de las dos piezas en L en la posterior; y las medidas de la tapa en su propio plano. Todos los valores **vienen cargados por defecto** y se pueden cambiar.
- Las vistas: frontal con la tapa puesta, lateral, posterior, **el plano de la tapa** (de frente y de canto, con su reborde plegado acotado) e isométrica.
- **La vista previa se actualiza mientras cargás las medidas**, así ves el plano antes de emitirlo. El formulario ocupa menos lugar que el dibujo, y con **Ampliar** se ve la lámina a pantalla completa sin descargar el PDF.
- La lámina sale con **de qué obra es, cuántas unidades hay que fabricar y a quién responderle**, y un campo de notas libres.
- **Un proyecto puede tener varios gabinetes** (el del medidor, el de protecciones), cada uno con su lámina.
- **Emitir lámina** genera el PDF y lo guarda en los documentos del proyecto como **v1, v2, v3…**: las anteriores no se pisan, porque cada una puede haber salido en un pedido distinto.
- Si el fabricante pide un dato que todavía no tiene casillero, se agrega en **Especificaciones adicionales** y sale impreso igual.

#### Plan de Protección contra Granizo

- Nueva pestaña **Plan granizo** en **Experiencia Solar**: todos los clientes con el plan, con su estado, cuándo vence, el próximo cobro y qué les falta. Arriba, cuántos planes cubren hoy, cuánto se cobró en el año, cuánto se gastó en reposiciones y cuánto queda por cobrar.
- **El nombre del cliente sale en rojo** cuando falta un mes o menos para que venza el plan, cuando venció sin pago (15 días de gracia) o cuando quedó suspendido. Se ve en esa pestaña, en la lista de Generadores, en la barra lateral y en la ficha del cliente.
- En la **ficha del cliente** hay una tarjeta del plan: se da de alta (con la obra o como instalación existente) y se abre para cargar el **Anexo A firmado**, las **fotos de inicio** de los paneles, el **número de serie del inversor**, registrar el **cobro de cada anualidad** con la fecha real del pago y sumar **ampliaciones** con su cobro proporcional.
- Se aplican solas las reglas de las condiciones: sin Anexo A firmado y sin la primera anualidad paga el plan no cubre, las instalaciones existentes tienen 30 días de carencia, y si no paga dentro de los 15 días del vencimiento queda suspendido.
- **Daños por granizo**: se registra el aviso con fotos y se sigue hasta la inspección y la reposición, con el plazo que corre en cada paso. Si no se repone, se elige la causal de las condiciones que hay que citarle al cliente. No deja reponer un panel más de una vez por año.
- **Condiciones y Anexo A**: desde la ficha del cliente o desde la subetapa **Contrato** del Onboarding se genera el documento para mandarle al cliente, con el Anexo A ya completo con sus datos (se pueden corregir antes de generarlo).
- En **Finanzas**, las anualidades y el costo de las reposiciones van en una línea propia, **Plan granizo**, en el Estado de resultados. No suman al saldo de la obra.
- La propuesta comercial ahora dice **"Plan de Protección contra Granizo"** y ya no dice que cubre rayos ni vientos.
- **Avisos del plan:** todos los días Voltia PM pone en marcha los planes que esperaban la habilitación, genera la anualidad siguiente 30 días antes del vencimiento y avisa a Experiencia Solar por la campana cuando un plan está por vencer, venció sin pago o quedó suspendido, y cuando un daño se pasó del plazo. Los vencidos aparecen también en los pendientes del correo de la mañana.
- **Mensajes modelo del plan:** ocho mensajes listos para copiar (plan activo, aviso de vencimiento, vencido sin pago, suspendido y los cuatro de un daño), con fechas, montos y paneles ya puestos. En la ficha, si el plan está en rojo, aparece **Avisar al cliente**. Al copiar queda registrado el contacto. Voltia PM no le escribe al cliente por su cuenta.

#### "La aplicación de tu inversor", no "la app"

- El mensaje modelo **"Ya podés encender + capacitación"** ahora dice *"la aplicación de tu inversor"* en vez de *"la app"*. Hay dos cosas distintas —el portal de Voltia y la aplicación del inversor— y "la app" no dejaba claro de cuál se hablaba.
- El paso de la etapa 3 **"Capacitación: material y videos de la app"** pasa a llamarse **"Capacitación: material y videos"**.

## v11.3

### 25 de septiembre de 2026

#### La factura del cliente se puede adjuntar

- En **Finanzas → Facturación al cliente** hay una columna nueva, **Factura**, con un ícono por fila.
- Si el proyecto **no tiene la factura adjunta**, aparece el ícono de **subir**: se elige el archivo (PDF o imagen) y queda guardado ahí.
- Si **ya la tiene**, aparecen dos íconos: **ver** (la abre en una pestaña) y **descargar**.
- **Hay una sola factura por proyecto**: si se sube otra, reemplaza a la anterior. Queda registrado en el historial quién la subió y cuándo.

#### La modalidad de pago se elige, y lo que exige se hace

- La subetapa **"Modalidad de pago definida"** del onboarding ahora pregunta primero **cómo paga el cliente**, con tres opciones: **Financiación bancaria**, **Pago directo** y **Otro**.
- Cada una pide lo suyo, ahí mismo: financiación pide la **proforma**, pago directo pide el **plan de pagos**, y "Otro" pide **explicar qué se acordó**.
- **El plan de pagos ahora lo crea el asesor**, desde esa misma subetapa. Antes la herramienta vivía solo en Finanzas: el asesor no la veía, Experiencia Solar no la podía crear, y el proyecto llegaba a la etapa de cobrar sin que nadie supiera qué cobrar. Se puede crear y también editar.
- **La subetapa no se puede completar sin elegir la modalidad.** Antes se podía dar por cerrada sin elegirla, y en ese caso ni siquiera se exigían la proforma ni el resto.
- Y los ítems nuevos **no se pueden tildar "de palabra"**: hace falta que el documento exista. Cuando se genera la proforma, se crea el plan o se escribe la explicación, el ítem **se marca solo**. Si la explicación se borra, vuelve a quedar pendiente.

#### Contrato firmado por las dos partes

- El recorrido de Experiencia Solar tiene un paso nuevo en la etapa 1: **"Contrato firmado por las dos partes, recabado y archivado"**.
- Hoy el contrato se manda pero nadie lo recaba firmado, así que no queda en ningún lado. Coordinarlo pasa a ser de Experiencia Solar: si el cliente está en Montevideo, que pase a firmarlo; si es del interior, por correo (va el nuestro firmado y vuelve con su firma).
- Aparece solo en los clientes que ya existen, sin necesidad de hacer nada.

## v11.2

### 24 de septiembre de 2026

#### El resumen diario de Experiencia Solar, en tres secciones

- El correo del recorrido ahora separa lo que antes venía mezclado en un solo número: **Pendientes** (tienen plazo y ya venció), **Novedades** (pasó algo en el proyecto después de la última vez que le hablamos) y **Fuera de cadencia** (les debemos el contacto del período).
- El asunto lo dice de entrada: *"2 pendientes · 12 novedades · 85 fuera de cadencia"*. Antes sumaba todo en un solo número y decía "85 pendientes", que asustaba y tapaba las pocas cosas con plazo vencido.
- **Novedades y fuera de cadencia se solapan, y cada número cuenta a todos los suyos**: un cliente puede tener las dos cosas. Lo que no se repite es el renglón — si tiene novedad se lista arriba, con los días sin contacto marcados ahí mismo, y la sección de abajo aclara cuántos de su cuenta ya están listados arriba.

#### Botón "Ya lo vi" para apagar el punto de novedad

- En la ficha del cliente, arriba del historial, aparece **"Ya lo vi"** cuando el cliente tiene el punto amarillo encendido. Lo apaga **sin registrar un contacto** que no existió.
- Es para el caso de todos los días: mirás la novedad, es algo interno que al cliente no le importa, y antes el punto quedaba encendido hasta el próximo contacto real — lo que empujaba a anotar contactos falsos para limpiar la lista.
- **Apaga el punto para todos**, igual que el resto de las señales del recorrido. Y **no lo silencia para siempre**: si después pasa algo nuevo, el punto vuelve.
- **No cuenta como contacto**: los días sin contacto siguen corriendo y el cliente sigue apareciendo en Fuera de cadencia si le toca. "Lo miré" no es "le hablé".
- Queda registrado quién lo apretó y cuándo. Si fue por error, el botón vuelve a aparecer y se revierte.

#### Los manuales dicen qué hacer, no solo dónde mirar

- El **Manual de Posventa** tiene una sección nueva, **"La media hora de la mañana"**: la rutina diaria en cinco pasos, desde abrir el correo hasta registrar el último contacto. Antes el capítulo describía las tres pantallas pero no decía qué hacer con ellas.
- Cada herramienta ganó su **"Qué hacés acá"**: el Recorrido es para elegir a quién le toca, la ficha es donde se trabaja, y el orden dentro de la ficha es leer → escribir → registrar → tildar.
- Queda dicho por qué **no se registra un contacto que no existió** para limpiar la lista, y que **"Completar los N" es para ponerse al día con lo que realmente se hizo**: un paso tildado dice "esto se hizo" a todos los que miren ese cliente después.
- La versión corta quedó también en el **Manual de Trabajo**, para el resto del equipo.

#### Se saca el paso "Repaso de garantías" de Post-habilitación

- La etapa 3 del recorrido del cliente pasa de **cinco pasos a cuatro**: capacitación, acceso al inversor, alta en reportes y recorrido por el portal. El **Repaso de garantías** se retiró porque no se hacía: la garantía ya está en el contrato firmado y el paso no producía ningún documento nuevo, así que sumaba un renglón a la lista sin sumar trabajo.
- También se retiró la plantilla de mensaje **"Garantías y cierre"**, que se ofrecía desde ese paso. Las plantillas del recorrido pasan de 15 a 14.
- El paso desaparece de los clientes que ya lo tenían. **Nada más cambia**: la etapa de cierre del proyecto sigue con su "Garantías y documentación final", que es del pipeline de obra y no del recorrido del cliente.

#### El reporte mensual ya no enciende la luz de novedad

- El envío del reporte fotovoltaico mensual toca a todos los generadores el mismo día y prendía el **punto amarillo de novedad** en todos a la vez, con lo cual el punto dejaba de servir para señalar lo que hay que mirar.
- Ahora el envío **sigue quedando en el historial del cliente** (importa saber que se mandó y cuándo), pero no prende el punto.

## v11.1

### 23 de septiembre de 2026

#### Cotizar varias instalaciones en una sola propuesta

- El cotizador tiene un campo nuevo, **Cantidad de inversores**. Poniendo más de uno se cotizan **varias instalaciones juntas** en una sola propuesta: dos techos, dos padrones, dos casas del mismo cliente.
- La potencia que se carga es la de **un** inversor, y los paneles van **sumados** entre todas las instalaciones.
- El costo del inversor y el de la instalación eléctrica se multiplican por la cantidad. El resto —paneles, estructura, medidor, costos fijos y variables— no.
- La instalación eléctrica se calcula **por instalación**: dos de 12 paneles cuestan como dos de 12, no como una de 24. Sin esto, cotizar dos juntas salía bastante más caro que cotizarlas por separado.
- La propuesta lo muestra: "2 unidades de 6 kW cada una" en las especificaciones y "2 inversores" en la línea de cotización. Con un solo inversor el documento queda exactamente como antes.
- También se puede cotizar así **desde el chat de Claude**.

#### Arreglos

- **El generador de contrato aparece también en proyectos viejos.** Los proyectos creados antes de que existiera el generador tienen la subetapa de onboarding con el nombre anterior ("Contrato completo enviado") y no mostraban el botón "Generar contrato". Ahora aparece igual, así se puede generar el contrato de esos proyectos. La cláusula particular (por ejemplo, que la mano de obra incluye la instalación de un cargador de auto eléctrico) se escribe en el campo "Observaciones" y sale en el PDF.
- **Cobros ya no muestra proyectos archivados.** Los clientes cuya venta se cayó y se archivaron seguían apareciendo en el listado de Cobros e inflaban el total pendiente de cobrar. Ahora Cobros muestra solo ventas reales (activas, en pausa o completadas): archivar un proyecto lo saca del listado y del total. Lo mismo al consultar cobros desde el chat de Claude, y en el **Flujo de fondos** (ya no proyecta los cobros de proyectos archivados).

## v11.0

### 21 de septiembre de 2026

#### Los pagos del cliente ahora aparecen en su historial

- Cuando un cliente paga —la seña, una cuota, el saldo—, **queda registrado en el historial de su ficha** con la etiqueta **Cobros**: qué pagó, cuánto y cuándo. Antes no se veía por ningún lado y había que ir a Finanzas a buscarlo.
- Se muestran **solo los cobros efectivos**, no los previstos: un cobro planificado es trabajo nuestro, no algo que el cliente hizo, y el plan de pagos crea cuatro por proyecto.
- **Los gastos de la obra no aparecen.** Los costos de materiales y las comisiones no son del cliente y no van en su ficha.

#### Arreglos

- **Se puede habilitar a un rol a comentar tickets de soporte sin darle el manejo del ticket.** El tilde **Comentar** de la pantalla de permisos no tenía efecto en los tickets: quien lo tenía veía la caja de comentarios, escribía, y al enviar le aparecía que no tenía permiso. Ahora funciona, y quien comenta no queda habilitado a derivar, poner en progreso, resolver ni cerrar.
- A quien no puede comentar un ticket **ya no se le muestra la caja de comentarios**, en lugar de avisarle recién cuando aprieta Comentar.

## v10.9

### 19 de septiembre de 2026

#### Indicadores y metas desde el chat de Claude

- **Los indicadores del mail de los lunes se pueden pedir en el chat, para cualquier período**, sin esperar al mail: una semana, un mes, un trimestre, un año o un rango de fechas. Leads nuevos, propuestas enviadas, visitas, ventas cerradas con su monto, ventas perdidas, conversión, cuánto tarda cada paso del embudo, obras realizadas y kWp instalados.
- Se puede **comparar contra el período anterior** ("junio contra mayo"), ver el **desglose por vendedor** y pedir la lista de cada venta, visita y obra.
- **Avance de las metas**: cuánto se lleva de cada meta del trimestre y del año, y si va al ritmo del tiempo transcurrido. Las de un período ya cerrado dicen si se cumplieron o no.
- **Tiempos por etapa de obra**: cuánto duran en la realidad onboarding, ingeniería, compras, obra y trámite UTE, y qué porcentaje terminó dentro del plazo.

#### Control de etapas y operaciones desde el chat de Claude

- **Se puede preguntar qué obras tienen la etapa vencida o por vencer**, igual que el panel de operaciones del dashboard: de la más atrasada a la menos, con el responsable de cada etapa y un resumen de en qué etapas se acumulan. Se puede filtrar por área (ingeniería, operaciones, UTE, etc.).
- **Clientes sin comunicación**: los que pasaron la cadencia de contacto de su recorrido, o nunca tuvieron un contacto registrado. Es el control de Experiencia Solar, cuyas etapas no llevan plazo.
- **Obras vendidas sin fecha de instalación** y el **panel de trámites UTE**: cuántos días llevan, en qué paso están, si le toca a Voltia o a UTE y cuánto tarda UTE en responder cada paso.
- La ficha de un proyecto en el chat ahora dice el mismo atraso de etapa que la app.

#### Fechas del lead desde el chat de Claude

- **Las fechas del proceso de un cliente potencial se pueden corregir desde el chat**: alta, propuesta enviada, visita agendada, visita realizada y cierre, o dejarlas vacías. Siguen completándose solas como hasta ahora; esto es para los casos en que hay que corregir una o cargar una que faltó.
- Todo cambio de fecha, desde la app o desde el chat, queda registrado en el historial con la fecha anterior y la nueva.

#### Finanzas desde el chat de Claude

- **Se puede pedir el estado de resultados en el chat**: de un mes, un trimestre, un año o cualquier rango de fechas ("del 10 al 20 de junio"). Da ingresos, egresos por rubro, resultado y rentabilidad, y en qué obras se fue la plata; si se pide el detalle, lista cada cobro y cada pago. Los números son los mismos que la pestaña Estado de resultados.
- **Cobros a clientes**: cuánto debe cada obra, si tiene plan de pagos o no, la próxima cuota y las vencidas. Se puede pedir solo las que tienen plan, solo las que no, o un cliente puntual con todas sus cuotas.
- **Cuotas por cobrar**: las vencidas sin cobrar, con los días de atraso, y las que vencen en los próximos días; avisa además cuánto deben las obras que no tienen plan.
- **Comisiones pendientes** de los asesores, con su vencimiento, y **pagos pendientes a los instaladores tercerizados** por obra.
- Cada consulta respeta los permisos de la app: quien no ve Finanzas no ve el estado de resultados, y quien solo ve sus comisiones ve solo las suyas.

#### Arreglos

- **Las métricas cortan los días a la medianoche de Uruguay en todos lados.** El dashboard cerraba cada día a las 21:00 (la medianoche de otro huso horario): un lead cargado el 31 de marzo a las 22:00 contaba en abril. Ahora el dashboard, el mail de los lunes y el chat cuentan igual.
- **El PDF de una propuesta bajado desde el chat se guardaba con un código como nombre.** Ahora se guarda como "Propuesta Comercial Voltia - Cliente - V1.pdf", igual que desde la app. Lo mismo con los demás documentos que se abren desde el chat.
- **Una fecha del lead cargada a mano se veía un día antes en el listado de leads** (por ejemplo, una propuesta cargada el 15/6 aparecía como 14/6). Ahora se ve el mismo día en el panel, el listado y las métricas, también para las fechas que ya estaban cargadas.
- **El mail de los lunes podía anotar una obra en la semana equivocada**: una obra terminada un lunes quedaba en la semana anterior. Lo mismo con los gastos cargados un lunes.

## v10.8

### 18 de septiembre de 2026

#### Reportes fotovoltaicos: el reporte dice qué días cubre

- **El reporte ya no dice solo el mes: muestra el período medido, de qué día a qué día.** Sin día de corte cargado, es el mes completo ("1 al 31 ago 2026"); con día de corte, es el ciclo del medidor de UTE ("7 jul al 6 ago 2026"). Antes un cliente con corte el día 6 recibía un reporte que decía "agosto" pero tenía casi todo julio, y una página lo contradecía diciendo que era el mes calendario completo.
- El **asunto y el texto del mail** al cliente dicen el mismo período que el PDF.
- **Para los clientes con día de corte, el reporte se puede generar apenas cierra su ciclo**, sin esperar al mes siguiente: en el selector de Reportes FV aparece el mes en curso y, ahí, solo se traen datos y se generan PDF de los que ya cerraron. Los demás siguen esperando a fin de mes.

#### Reportes fotovoltaicos: el envío deja de ser por mes

- **"Enviar pendientes" reemplaza a "Enviar todos".** Se elige una fecha de corte (hoy, por defecto) y se manda todo reporte generado cuyo período terminó antes de esa fecha y que el cliente todavía no recibió, **sea del mes que sea**. Antes había que elegir un mes, y dentro de "agosto" quedaban mezclados ciclos que empezaban en julio.
- Si a un cliente le quedó un mes sin mandar, **recibe los dos**, cada uno en su mail.
- Desde la misma pantalla se pueden **regenerar todos los PDF pendientes** con los datos actuales antes de enviar, y se avisa cuáles tienen el formato anterior.
- **Los clientes con día de corte tienen su reporte listo solos**: todos los días se revisa quién cerró su ciclo, se traen sus datos y a los 7 días se arma el PDF, con un aviso por mail al equipo. Antes esperaban al mes siguiente.

#### Arreglos

- **Un reporte podía salir con el consumo de otros días.** Al volver a traer los datos de un período que había cambiado de fechas (por cargar el día de corte), si el medidor no tenía datos del período nuevo se conservaba el consumo del anterior, y el reporte mezclaba la generación de unos días con el consumo de otros. Ahora esos datos se borran, y **no se genera ningún reporte con menos de la mitad de los días medidos por el medidor**.
- **La pantalla de Reportes FV abre siempre en el mes anterior**, que es el que se reporta. Al aparecer el mes en curso en el selector (por los clientes con día de corte), la pantalla abría en ese mes, donde casi nadie tiene reporte todavía, y parecía que faltaban los del mes.
- **"Enviar todos" podía volver a mandarle el reporte del mes a un cliente que ya lo había recibido**, si ese reporte se había regenerado antes de enviarse (quedaba la versión vieja pendiente). Ahora el envío en lote saltea a quien ya recibió alguna versión del mes; para reenviar una corrección se hace desde el detalle del cliente.

## v10.7

### 17 de septiembre de 2026

#### La comisión se registra sola al ganar la venta

- **Al marcar un lead como ganado, la comisión queda registrada sin confirmar nada**, tomando el precio de la última propuesta publicada. Antes solo existía si alguien confirmaba el modal; si se cerraba sin confirmar, esa venta quedaba sin monto para siempre.
- El modal sigue apareciendo, pero ahora es para **cambiar la propuesta elegida** si el cliente aceptó otra versión: muestra cuál quedó tomada y, al elegir otra, se recalcula la comisión y el pendiente en Finanzas.
- Si la venta no tiene ninguna propuesta cargada, sigue haciendo falta cargar el monto a mano.
- **En los informes, el monto de cada venta sale de la propuesta**, no de la comisión: aunque una venta vieja no tenga comisión registrada, se muestra el precio de su última propuesta.

#### El reporte semanal de indicadores llega al correo de la empresa

- El mail de indicadores que sale los lunes a la madrugada **pasa a llegar a la casilla de Voltia**, la misma donde llegan el resto de los avisos del sistema. Antes iba a una casilla personal.

## v10.6

### 16 de septiembre de 2026

#### Arreglos

- **El editor de etapas del pipeline no dejaba guardar nada.** Cualquier cambio —agregar una subetapa a Onboarding, tocar un checklist, mover un peso— fallaba con un error que hablaba de una etapa distinta a la que se estaba editando. La pantalla cargaba dos etapas de Experiencia Solar que se habían retirado en septiembre y que ya no se podían guardar, así que rechazaba la operación entera. Ya no aparecen y el editor guarda normalmente; todo lo configurado en las demás etapas quedó intacto.
- Por la misma causa, **los proyectos nuevos seguían naciendo con esas dos etapas retiradas**. Los que se creen de ahora en más ya no las tienen.

#### Ahora se puede editar y eliminar lo agendado

- **Al tocar un mantenimiento, soporte, visita u otro se abre su ficha**, con todo lo que se cargó. Antes solo se marcaba con un recuadro y no había forma de cambiarlo: para corregir cualquier cosa había que darlo de baja y volver a cargarlo, y ni eso se podía.
- Desde ahí se cambia **el tipo, el día o los días, el equipo, el cliente, el ticket, la descripción y las notas**, y se **elimina** con una confirmación.
- Se puede **marcar como hecho** (queda tachado y en gris) y volver atrás si se marcó por error.
- Si un evento de soporte se cambia a otro tipo, **el ticket se desengancha solo**.
- Quien no tenga permiso para modificar operaciones ve la ficha en modo lectura, sin los botones.

#### Una categoría "Otros" para lo que no entra en las demás

- Además de mantenimientos, soportes y visitas, ahora se puede agendar **"Otro"**: una entrega, una reunión en obra, una capacitación, lo que sea.
- Como "Otro" no dice nada por sí solo, **pide una descripción obligatoria** de qué se trata, que es lo que después se lee en el calendario. Las notas siguen estando para el detalle largo.
- Tiene su propio color (rosa) e ícono (📌) y su propio filtro, igual que los otros tipos.

#### El calendario ya no es solo de obras

- Además de las instalaciones, ahora se pueden agendar **mantenimientos, soportes/reclamos y visitas técnicas**, con el botón **"+ Agendar otra cosa"**.
- Se agendan en **un día**, y se le pueden sumar **días sueltos** que no tienen por qué ser seguidos: un mantenimiento puede quedar el lunes y el jueves sin tocar el miércoles.
- Cada uno se distingue por una **barra de color a la izquierda** y un ícono: 🔧 mantenimiento, ⚠ soporte, 🔍 visita, 📌 otros. El fondo sigue siendo el color del equipo y el rayado sigue marcando las fechas sin confirmar, igual que siempre.
- **Filtro para elegir qué ver** (obras, mantenimientos, soporte, visitas). **Cada uno guarda su combinación** y la encuentra igual la próxima vez que entra.
- Si el evento se asigna a un cliente, **queda en la ficha del proyecto** y **aparece en las novedades del cliente**. Los de soporte pueden además engancharse a un ticket existente.

#### Equipos

- Se dio de baja el equipo **Leo**: ya no se puede asignar a nada nuevo. **Las obras que hizo siguen mostrando su nombre**, para que el histórico no pierda quién las hizo.

## v10.5

### 15 de septiembre de 2026

#### Cotizador: costear a medida y números más realistas

- En el cotizador hay un **ícono de calculadora** en el encabezado que abre el costeo de esa propuesta: la misma planilla con la que se costea a mano, con costeo, pricing y flujo de caja.
- Se puede **cambiar el costo de cada ítem** (paneles, estructuras, eléctrica, inversor, meter), los costos fijos, los variables y la mano de obra. El precio, el markup, la ganancia y el flujo de caja se recalculan al instante.
- Lo que cambiás vale **solo para esa cotización**: no afecta a las demás ni a la configuración general. Se guarda solo, y queda pegado a la propuesta que publiques.
- Cada campo en blanco usa el valor de siempre. Si lo pisás, queda resaltado y aparece una flecha para volver al original.
- Avisa en rojo si estás costeando una cantidad de paneles distinta a la del sistema que estás vendiendo.
- **Se ajustaron dos valores del cálculo** para acercar las propuestas a lo que se mide en las instalaciones reales: la generación anual estimada y el factor de ahorro de las tarifas Doble y Triple. Las propuestas nuevas van a mostrar una generación y un ahorro algo menores, y más realistas.

#### Capacitación: reproductor más cómodo y enlaces con vista previa

- El video ya **no ocupa toda la pantalla**: queda en un tamaño donde entran también el título, los botones y los comentarios. El botón **Agrandar** lo lleva a pantalla completa de ancho, como el modo teatro de YouTube, y se acuerda de cómo lo dejaste.
- Al **copiar el enlace** de un video y pegarlo en WhatsApp o Slack, ahora se ve una **tarjeta con el título del video, el área y la miniatura**, en vez del nombre suelto de la app. El video sigue siendo privado: para verlo hay que entrar con tu usuario.

#### Preguntas en los videos de capacitación

- Debajo de cada video hay un espacio para **preguntar o aportar algo**, y que lo vea el resto del equipo.
- Cuando alguien comenta, **le avisa por la campanita** a quien cargó el video y a quienes ya participaron de esa conversación. Al tocar el aviso vas directo a ese video.
- Cada uno puede editar o borrar lo suyo; quien administra Capacitación puede borrar cualquier comentario.

#### Arreglos

- **El reproductor de Capacitación no arrancaba el video**: la pantalla se trababa y el video quedaba en negro. Ya funciona normalmente.

## v10.4

### 15 de septiembre de 2026

#### Capacitación: videos y documentos para el equipo

- Nueva sección **Capacitación** en el menú de tu usuario (arriba a la derecha): videos y documentos para aprender a usar la app y trabajar mejor.
- Está **dividida por áreas** —Ventas, Ingeniería y Tramitación, Operaciones, Experiencia Solar, Finanzas y Otros—, y cada persona ve solo las de su rol.
- Los videos se miran **dentro de la app**, con una lista de reproducción al costado: marca cuáles ya viste, recuerda por dónde ibas y pasa solo al siguiente.
- Cada área tiene también sus **documentos**, que se ven o se descargan.
- Botón **Copiar enlace** para pasarle a un compañero el link a un video puntual.
- Quien administra tiene **Gestionar**: arma las áreas y elige qué roles ven cada una, crea listas, agrega videos de la biblioteca de Voltia eligiéndolos con su miniatura, sube documentos y ve en una tabla **quién completó qué**.

## v10.3

### 13 de septiembre de 2026

#### Ingeniería ya puede dar de alta materiales

- Quien hace ingeniería **entra a Administración y crea ítems nuevos del catálogo** sin depender de un administrador. Hasta ahora tenía que pedirlo cada vez que aparecía un material que no estaba en la lista.
- Dentro de Administración **solo ve la sección Materiales**: el resto (usuarios, permisos, configuración del sistema, reglas) no le aparece.
- Puede **crear, editar y desactivar** ítems. **Eliminar** y **administrar las categorías** siguen siendo del administrador — desactivar alcanza para sacar un material de circulación y es reversible.
- El campo **Proveedor por defecto** solo se muestra a quien tiene acceso a Finanzas; el ítem se puede crear sin proveedor y completarlo después.

#### Arreglos

- El enlace **"Catálogo"** que aparece en la lista de materiales de un proyecto llevaba a una dirección inexistente. Ahora abre Administración en la sección Materiales.

## v10.2

### 9 de septiembre de 2026

#### La etapa del proyecto: quién puede moverla y cómo

- **Fijar la etapa a mano pasó a ser un permiso propio.** Antes lo podía hacer cualquiera con permiso de edición sobre Operaciones —13 roles, incluidos asesores comerciales, logística y los instaladores tercerizados—. Ahora solo el **Administrador** y el **Gerente de Operaciones**.
- **Ya se puede retroceder la etapa, no solo avanzarla.** El desplegable ofrece todas las etapas del pipeline: si una obra se pospone, se la baja a donde realmente está. Antes solo dejaba avanzar, y el sistema ignoraba en silencio cualquier intento de bajarla.
- La etapa fijada a mano ahora **manda siempre**, para adelante y para atrás. Sigue apareciendo la marca **"manual"** al lado, y la opción **"Volver a automático"** devuelve el cálculo por subetapas.

> Por qué: la obra de Santiago Pereyra quedó mostrando "Ejecución de Obra" después de posponerse, y no había forma de corregirla desde la app.

#### Arreglos

- **La etapa automática ya no se adelanta por el trámite de UTE.** Ahora es siempre **la primera etapa sin completar**. Como el trámite de UTE arranca al principio y avanza en paralelo, antes tapaba cualquier etapa anterior que hubiera quedado abierta: una obra sin empezar podía figurar en "Tramitación UTE".

## v10.1

### 8 de septiembre de 2026

#### Los enlaces entre módulos, todos iguales y en el mismo lugar

- Ahora hay **una sola fila de enlaces** —**Ventas · Proyecto · Ingeniería · Trámite UTE · Experiencia Solar**— que aparece igual en la ficha del cliente, en el proyecto, en el workspace de Ingeniería y en el panel del lead. Cada uno lleva **al mismo cliente** en ese módulo.
- El orden sigue el recorrido del cliente —venta, obra, ingeniería, trámite, posventa—, así la fila también sirve de mapa del proceso.
- El módulo donde estás parado se ve marcado, y **no se muestran los que no podés abrir**: un enlace que rebota con "no tenés permiso" es peor que no tenerlo.
- Antes cada pantalla se los armaba por su cuenta: el proyecto tenía dos enlaces sueltos con formato distinto metidos entre los datos, la ficha un botón grande y el workspace de Ingeniería ninguno.
- Para que esto funcionara, **el panel de un lead ahora se puede abrir por dirección** (`/ventas?lead=…`): antes solo se abría desde adentro de Ventas.

#### Una sola forma de marcar que se avisó la habilitación

- Se sacó el botón **"Marcar avisado al Generador"** del formulario de contacto. Había **dos formas de marcar lo mismo**, y la obvia —tildar el paso "Aviso de habilitación otorgada" en la etapa E2— no apagaba la alerta: la apagaba el botón escondido.
- Ahora la apaga **el paso**, que además deja registrado quién lo marcó y cuándo. Destildarlo vuelve a encenderla.

#### Los datos del cliente, arriba de todo

- Estaban plegados al fondo de la ficha, debajo del trámite UTE, que es donde nadie los busca. Ahora están **todos en el encabezado**, chicos y en una o dos filas: mail, teléfono, dirección, asesor, potencia, fechas de venta, entrega y habilitación, y el próximo mantenimiento.
- El orden es el del uso —cómo contactarlo, dónde está, qué le instalamos, cuándo—, no el del sistema. El mail y el teléfono son clickeables, y la fecha de entrega y el estado se siguen editando ahí mismo.

#### Completar todos los pasos de una etapa de un clic

- Los pasos de Experiencia Solar tienen ahora el mismo atajo que las subetapas del proyecto: un botón **"Completar los N"**. Al retomar un cliente viejo, tildar siete pasos de a uno es lo que hace que no se tilde ninguno.

#### La lista de clientes al costado, y se puede plegar

- La ficha del Generador ahora tiene **la lista de clientes al costado**, igual que el detalle del proyecto: se salta de uno a otro sin volver al listado. Viene ordenada por prioridad de contacto y con las señales de alerta y novedad.
- Las tres listas laterales —Proyectos, Ingeniería y Experiencia Solar— **se pueden plegar hacia la izquierda** con el botón de arriba, y queda una pestaña angosta para volver a abrirlas. La preferencia es **una sola para los tres módulos** y se recuerda; por defecto vienen desplegadas.

#### Se recuperó el espacio muerto de arriba

- Entre el menú de módulos y el título de cada pantalla había unos 80 píxeles vacíos, que en una notebook es una franja de pantalla perdida en cada vista. Ahora es la mitad.

#### La ficha del cliente: las novedades ganan lugar

- El **recorrido del cliente** pasó a la mitad izquierda, arriba de los pasos de la etapa, en vez de cruzar toda la pantalla. Así **el historial de novedades arranca a la misma altura** y no queda empujado media pantalla hacia abajo.

#### Más cosas aparecen como novedad en el historial

- **Cargar una foto o un documento** ahora es novedad. Es de las pocas cosas que el cliente percibe como avance concreto, y no llegaba al historial.
- **Completar una subetapa** de cualquier área también, con la etiqueta del área que la completó.
- **Agendar la obra en el calendario** aparece como novedad de Operaciones: es la fecha que se le promete al cliente.
- Los **archivos se etiquetan por la herramienta que los generó**: un unifilar o una lista de materiales van a Ingeniería, una foto de obra a Operaciones, la propuesta a Documentos.

#### Los avances de la misma tanda se agrupan

- Completar una etapa dispara varios registros de golpe —cierra una, abre la siguiente, completa sus subetapas—, y el historial se llenaba de cinco renglones para un solo hecho. Ahora se muestran juntos bajo el primero.
- **Solo se agrupan los que salieron dentro del mismo minuto**, para que una novedad nueva nunca quede escondida detrás de otra que ya viste. Los comentarios y los contactos no se agrupan nunca: cada uno tiene contenido propio.

#### El historial del cliente ahora dice de qué módulo viene cada cosa

- Cada entrada lleva la etiqueta del **módulo del que salió**, en vez de caer todo en "Proyecto": **Ventas · Ingeniería · Operaciones · Proyecto · Trámite UTE · Experiencia Solar · Documentos · Ticket · Encuesta**.
- **"Proyecto" es el pipeline moviéndose**, transversal a las áreas: completar la etapa de Ingeniería es del proyecto, no de Operaciones.
- **Los comentarios se etiquetan por dónde se escribieron.** Uno dejado en Pre-Ingeniería es de Ingeniería; uno en Ejecución de obra, de Operaciones.
- El contrato, la proforma y la propuesta salieron de "Proyecto" y tienen su etiqueta **Documentos**.
- Lo que hizo **el sistema y no una persona** ahora dice "Automático" en vez de un nombre.
- Los traspasos dicen **a qué área fue el trabajo**: "Traspaso a Experiencia Solar: Ticket resuelto".

#### Arreglos: se coló información interna en el historial del cliente

- El historial mostraba **cambios de estado de movimientos financieros** ("PREVISTO → PAGADO"), de tickets —que ya aparecen por su lado— y de informes internos. Nada de eso es del cliente. Medido: de los cambios de estado que llegaban, 12 eran de tickets y 11 de finanzas.

#### El avance del trámite UTE ahora aparece en el historial del cliente

- **Cada hito del trámite que se marca queda registrado en el historial del Generador** y enciende la señal de novedad: consulta enviada, caso abierto, consulta aprobada, solicitud enviada, proyecto aprobado, documentos, ensayos y finalización. Con el mismo nombre que el cliente ve en su portal.
- Hasta ahora no dejaba ningún rastro: era justamente lo único que se mueve mientras el cliente espera, y no se veía en ningún lado.
- Corregir una fecha ya cargada **no** genera novedad: eso es una corrección administrativa, no algo que contarle al cliente.

#### Arreglos: la ficha del cliente mostraba señales en blanco

- La ficha decía siempre **"al día"** y sin avisos pendientes, aunque el listado marcara al mismo cliente en rojo y fuera de cadencia. Los días sin contacto, la marca de novedad y los avisos clave no se calculaban al abrir la ficha — solo en el listado. Ahora las dos pantallas dicen lo mismo.

#### Arreglos del historial y de las etapas

- **Un traspaso ya no aparece dos veces en el historial del cliente.** Salía una vez al generarse y otra al confirmarse, con un minuto de diferencia, y la segunda decía "notificó a 8 destinatarios" — maquinaria interna que no cambia nada de la historia del cliente. Queda solo el momento en que el traspaso ocurrió.
- **Los Generadores importados por planilla ya tienen etapa.** Eran 41 sin etapa: la etapa se deduce del pipeline del proyecto, y esos nunca tuvieron pipeline. Ahora están todos en Post-habilitación, que es lo que son.
- Un proyecto **terminado** ya no se queda sin etapa: pasa a Post-habilitación. Antes, cuando todas sus etapas estaban completas, no había "etapa en curso" de la cual deducirla.

#### El listado de clientes se ordena por urgencia y se agrupa por etapa

- Los bloques de cada etapa **se pueden plegar** con un clic en su cabecera, y vienen **abiertos por defecto**.
- La tarjeta **Trámite UTE** de la ficha también viene abierta: es lo primero que se mira cuando el cliente llama, y tenerla plegada obligaba a un clic en cada visita.

- **El orden por defecto ya no es alfabético**: ahora es por **prioridad de contacto**. Arriba los que tienen un aviso clave pendiente, y después por días sin contacto — los que **nunca** tuvieron contacto van primero, porque "nunca" es peor que "hace mucho". Es el mismo criterio de la vista Recorrido, así las dos pantallas no ordenan distinto la misma cartera.
- El listado se muestra **agrupado en bloques por etapa** —Pre-obra, Habilitación, Post-habilitación y Sin etapa—, cada uno con su contador y cuántos necesitan atención hoy. Al ordenar por una columna vuelve a ser una sola lista.

#### Los tres avisos que no se pueden pasar por alto

- **La bienvenida**, **el aviso de fecha de obra** y **el aviso de habilitación** quedan resaltados en la lista de pasos de cada cliente, aunque estén al día. El resto del recorrido se puede hacer con más o menos prolijidad; estos tres no.
- Cuando falta alguno con el plazo corriendo, **la fila del cliente se pinta de rojo** en el listado y en el Recorrido, y el triángulo dice cuál falta. Antes solo avisaba el de habilitación.
- La bienvenida cuenta **solo mientras el cliente está en Pre-obra**: después ya no se puede dar, y marcar en rojo a toda la cartera vieja por algo que no tiene arreglo apaga la señal en vez de encenderla.

#### El trámite UTE, con el mismo detalle que ve el cliente

- La tarjeta **Trámite UTE** de la ficha ahora se abre y muestra **los diez hitos del trámite con sus fechas** — exactamente lo que el cliente ve en su portal, incluido el número de caso.
- Antes solo decía la etapa y desde cuándo, así que si el cliente llamaba preguntando por un hito había que ir a buscarlo a otro módulo.

#### Arreglos

- **"Próximo mantenimiento"** decía "cumple 1 año en 60 d". Ahora dice solo cuánto falta.

#### Un solo mensaje de acceso al portal, y con la contraseña puesta

- **Había dos textos distintos para lo mismo**: uno lo armaba el modal de crear usuario y otro la plantilla, y el cliente recibía uno u otro según por dónde se hubiera pasado. Ahora hay **un solo mensaje**.
- **La plantilla trae la contraseña recién creada.** Antes decía "Contraseña: {contraseña}" aunque acabaras de crearla en la misma pantalla.
- El mensaje **firma con tu nombre** y dice "Email" o "Usuario" según cómo entre ese cliente.

#### La ficha del cliente: mitad y mitad

- Los pasos de la etapa y las Novedades ocupan ahora **la mitad de la pantalla cada uno**. Antes el historial quedaba apretado contra el borde.
- El formulario de registrar un contacto **perdió los selectores de Dirección y Motivo**: eran dos campos que había que tocar en cada registro y que no cambiaban nada. Queda el canal. El motivo lo sigue poniendo el sistema cuando significa algo — el aviso de habilitación y las plantillas.

#### El acceso al portal se crea desde el paso que lo pide

- En la ficha del cliente, el paso **"Envío del acceso al portal"** de la etapa E1 tiene ahora **el botón para crear el usuario ahí mismo**. Antes había que ir al listado de Generadores a buscarlo, y por eso no se creaban.
- Si el cliente **ya tiene acceso**, el mismo lugar ofrece **reenviarlo** (resetea la contraseña y arma el mensaje).
- Al terminar aparece **"Escribirle el mensaje"**, que abre la plantilla de acceso **con el usuario y la contraseña reales ya adentro** — no los huecos genéricos.
- Si el cliente ya tenía acceso de antes, la plantilla trae **su usuario** igual; la contraseña queda como hueco a completar, porque **no se puede recuperar**: está encriptada. Para mandarla hay que resetearla.

#### Ya está escrito el Manual de Posventa

- Se escribió el **manual completo de Experiencia Solar**: el procedimiento y el modo de usarlo en la app, juntos. Cada paso dice qué hacer, quién lo hace, en qué plazo y en qué pantalla.
- Tiene 14 capítulos y 4 anexos: el principio rector, quién habla con el cliente, los 7 hitos que se avisan sí o sí, las tres etapas paso por paso, la rutina diaria, reclamos, encuestas, **las 10 reglas duras** y qué hacer cuando algo sale mal.
- Incluye los **mensajes modelo** y la **tabla de referentes** que se le entrega al cliente en la bienvenida, más un anexo con lo que falta y lo que se decidió no hacer a propósito.

#### El umbral de "nota baja" de las encuestas ya se configura desde la app

- En **Administración → Configuración** apareció **"Nota baja en las encuestas"**: a partir de qué puntaje una respuesta se considera mala y **genera el aviso a Experiencia Solar**. Por defecto son 3 estrellas o menos.
- Alcanza con que **una sola de las tres preguntas** esté en el umbral o por debajo para que salte el aviso.
- Antes el valor existía pero solo se podía cambiar por fuera de la app.

### 7 de septiembre de 2026

#### Se puede entrar con un usuario corto, y los clientes sin mail ya tienen acceso

- **Los usuarios internos pueden entrar escribiendo un usuario corto** en vez del mail completo: "nicolas" en lugar de nicolas@voltia.com.uy. **Las dos formas funcionan igual**, y no importan las mayúsculas ni los acentos. Se asigna desde **Administración → Usuarios**, en el campo "Usuario corto"; si se deja vacío, se sigue entrando solo con el mail.
- **Ahora se le puede crear acceso al portal a un cliente aunque no tengamos su mail**, que era el motivo por el que **72 de 95 Generadores no tenían acceso** — y sin acceso no pueden abrir tickets ni responder encuestas.
- Cuando no hay mail, el sistema arma el usuario en este orden: **la cédula** si está cargada en el proyecto, y si tampoco está, **un alias con su nombre** ("maria.fernandez"). La cédula va primero porque es un dato que el cliente ya se sabe de memoria.
- El modal de crear usuario **muestra cuál quedó** para que se le dicte tal cual, y el mensaje para copiar dice "Usuario" en vez de "Email" cuando corresponde.
- La pantalla de ingreso ahora dice **"Usuario o email"**.

#### Experiencia Solar — la ficha del cliente ahora es una sola pantalla

- Se terminaron las cuatro pestañas (Resumen, Pasos, Interacciones, Historial). Para saber cómo venía un cliente había que recorrer las cuatro y acordarse de lo de la anterior.
- Arriba hay ahora un **pipeline del recorrido** con las tres etapas —Pre-obra, Habilitación, Post-habilitación—, que **se lee igual que el pipeline del proyecto**: mismo estado, mismos puntitos, mismos colores. Marca en qué etapa está el cliente y muestra el avance de cada una.
- **Se hace clic en una etapa y abajo aparecen sus pasos**, con su botón de plantillas.
- **A la derecha, todo el historial de novedades, lo más nuevo arriba**, y arriba de todo el registro de un contacto nuevo. Ya no hay que ir a otra pestaña para ver qué pasó.
- Los datos del cliente pasaron a una tarjeta plegable: se consultan de a ratos, no son el trabajo. Desde ahí se sigue editando el mail, el teléfono, el estado y la fecha de entrega.
- **Las interacciones se editan y se borran desde el historial**, con el lápiz y el tacho que aparecen al pasar el mouse. Sigue valiendo la misma regla: solo el autor o un administrador.

#### Experiencia Solar — el listado, más liviano y con las señales a la vista

- Se sacaron las columnas **Estado**, **Departamento**, **Potencia** y **Próximo mantenimiento**: no aportaban y empujaban el resto fuera de la pantalla. El estado ya se deduce de la etapa, y todos esos datos siguen en la ficha del cliente.
- **Aparecieron las dos señales de notificación** que faltaban, en una columna angosta al principio de cada fila: el **triángulo rojo** (acción requerida, hay plazo) y el **punto amarillo** (hay una novedad que el cliente todavía no sabe). Pasando el mouse por encima dice cuál es cuál.
- La columna de acceso al portal es ahora **solo un ícono**: verde si tiene acceso, amarillo para crearlo. Se sacaron los botones grandes de "Crear usuario" y "Reenviar".

#### Experiencia Solar — los mensajes modelo, a un clic desde el cliente

- En la pestaña **Pasos** de la ficha, cada etapa tiene ahora un botón **"Plantillas"** con **los mensajes modelo de esa etapa**, y cada paso que tiene mensaje propio muestra un ícono para abrirlo directo.
- El mensaje viene **con el nombre del cliente y el tuyo ya puestos**, y **editable**: son un piso de tono, no un texto obligatorio. Lo que el sistema no puede saber —la fecha, el motivo, el plazo— queda marcado a la vista, y abajo se avisa **qué falta completar** antes de mandarlo.
- Al copiar, **queda registrado el contacto en la bitácora** (se puede destildar). Es la diferencia entre que el historial del cliente refleje la relación o quede vacío.
- Están los mensajes de **bienvenida, acceso al portal, presentación del capataz, fecha tentativa y confirmada, reprogramación, visita a la propiedad, obra terminada, avisos de encuesta, "ya podés encender" con la capacitación, material de capacitación, acceso al inversor, alta en reportes y garantías**.

#### Arreglos

- **Registrar un contacto ahora actualiza también el Historial y el Recorrido.** Antes había que recargar la página para verlo reflejado.

#### Experiencia Solar — el Recorrido llega por correo cada mañana

- Un **correo diario** con lo que está pendiente en el Recorrido: arriba **lo que ya venció** —avisos de habilitación sin dar, pasos con el plazo pasado y reclamos del cliente sin responder—, con **lo más arrastrado primero**; abajo, **etapa por etapa**, quiénes están fuera de cadencia o tienen algo nuevo sin avisar.
- **Si no hay nada pendiente, no se manda.** Un correo vacío todos los días enseña a ignorarlo.
- Cada nombre lleva directo a la ficha del cliente. Cuando hay muchos se listan los más urgentes y el resto queda como **"y N más"**, con el link al Recorrido.
- Quién lo recibe se define **por rol** en **Administración → Resumen diario**, con la opción nueva **"Recorrido de Experiencia Solar"**. Ya viene activada para Experiencia Solar y Posventa.
- Es un correo **aparte del resumen diario de siempre**: aquel cuenta lo que pasó, este cuenta lo que falta hacer.

### 4 de septiembre de 2026

#### Experiencia Solar — ver de un vistazo a quién hay que contactar

- El listado de Generadores tiene dos **filtros nuevos**: **"⚠ Aviso pendiente"** (los que ya están habilitados y todavía no se les avisó que pueden encender) y **"Fuera de cadencia"** (los que llevan más días sin contacto de los definidos para su etapa). Antes había que buscarlos a ojo.
- La columna **Último contacto** ahora muestra **cuántos días** pasaron y se pinta en rojo usando los días definidos en **Administración → Cadencia de contacto**. Antes avisaba siempre a los 7 días, sin importar la etapa del cliente.

#### Proyectos — el pipeline queda solo con las etapas de obra

- Los **carriles de Experiencia Solar salieron del pipeline del proyecto**: al equipo de obra no le aportaban y le ensuciaban la vista. El acompañamiento al cliente ahora vive en la **pestaña Pasos** de su ficha, donde además puede tener plazos y vencer **sin frenar la obra**.
- Se sacaron de los proyectos que ya los tenían. **No se perdió nada**: quedan guardados y son recuperables. En la práctica no se usaban — de todos los proyectos que los tenían, uno solo tenía algo tildado.

#### Arreglos

- **Las etapas borradas de un proyecto ya no se siguen mostrando.** Varias pantallas las traían igual, así que una etapa eliminada seguía apareciendo en el pipeline como si existiera.

#### Experiencia Solar — nueva pestaña "Pasos" en la ficha del cliente

- Cada cliente tiene ahora la pestaña **Pasos**, con su acompañamiento agrupado por etapa y el avance de cada una (por ejemplo "3/7"). Se tildan con un clic.
- Los que tienen plazo muestran **cuándo vencen**, y los vencidos quedan resaltados. El plazo solo se muestra mientras el paso está pendiente: uno completado tarde ya no es un pendiente.
- Cada paso trae **la aclaración de qué hay que hacer** mientras está sin completar, y una vez hecho muestra quién lo hizo y cuándo.
- Los pasos de reprogramación traen **el motivo y la fecha nueva** adentro, así quien avisa no tiene que ir a buscar el dato.

#### Experiencia Solar — los pasos de cada cliente, con plazo

- Cada cliente tiene ahora sus **pasos de acompañamiento por etapa**: bienvenida, conversación de expectativa, acceso al portal, presentación del capataz, aviso de fecha de obra, obra terminada, encuestas, y los cinco del cierre de puesta en marcha.
- **Los plazos arrancan con el hecho, no con la creación.** Confirmar la fecha de obra en el calendario abre el pendiente de avisarle al cliente (2 días hábiles); que UTE habilite abre el aviso de "ya podés encender" y los pasos del cierre (15 días).
- **Reprogramar una obra ya confirmada ahora exige el motivo**, y genera **un pendiente de aviso propio por cada reprogramación** —con el motivo adentro—, en vez de una casilla única que se tilda una vez. Si a un cliente le mueven la fecha tres veces, quedan tres avisos, no uno.
- Estos pasos **no frenan la obra ni el trámite**: vencen y se ven, pero no bloquean. Experiencia Solar acompaña, no avanza el proyecto.
- En la ficha del cliente ahora se ven, arriba de todo, **los días sin contacto** y si hay que avisarle que puede encender.

#### Experiencia Solar — nueva pestaña "Recorrido"

- Una vista con **la cartera dividida en las tres etapas** (Pre-obra, Habilitación, Post-Habilitación), una columna por etapa, para ver de un golpe dónde está cada cliente.
- Dentro de cada etapa los clientes se ordenan **por días sin contacto**, del que hace más que no se le habla al que menos. **Los que nunca tuvieron contacto van primero.**
- Dos señales distintas: el **triángulo rojo** marca que hay que avisarle algo y el reloj corre; el **puntito** marca que hay algo nuevo para mirar. El puntito **no cambia el orden** a propósito: si lo hiciera, un cliente con novedad pero contactado ayer taparía al que lleva quince días sin que nadie le hable.
- Cada etapa muestra sus contadores (con alerta, fuera de cadencia, con novedad) y hay un filtro **"Solo lo que requiere acción"**.

#### Historial del cliente — se limpió el ruido

- El **Historial de la ficha del cliente** dejaba pasar entradas técnicas que no se entendían. Ahora solo muestra **lo que de verdad es una novedad** —avances de etapa, traspasos entre áreas, documentos emitidos, correos enviados, comentarios— y deja fuera el registro técnico interno.
- El cambio es grande: en un proyecto con **2.547 registros**, al historial llegaban entradas repetidas de un mismo aviso automático. Ese aviso solo, en toda la base, se había escrito **13.693 veces**.
- También se sacó la duplicación de los comentarios, que aparecían dos veces.

#### Clientes sin comunicación — ahora se ven también los ya habilitados

- El panel de **clientes sin comunicación** excluía a los proyectos terminados y a los cargados por planilla, que es justamente donde está la cartera de post-habilitación. **Esos clientes eran invisibles.** Ahora aparecen.

#### Arreglos

- **La segunda vez que un cliente puntúa bajo, ahora sí avisa.** El sistema evitaba duplicar avisos, pero no distinguía los ya resueltos: si a un cliente ya se le había atendido una nota baja, las siguientes no generaban ninguna alerta. Un cliente reiteradamente disconforme generaba un solo aviso en toda su vida.

#### Encuestas — tres preguntas por encuesta, y distintas según el momento

- Cada encuesta pasa a tener **tres preguntas** en vez de una, y **cada una pregunta cosas distintas** según el momento: la de instalación pregunta por la obra y por la claridad del proceso; la de habilitación, por el acompañamiento durante la espera; la anual, por el año y si nos recomendaría.
- **Solo la primera es obligatoria**, para no complicar la respuesta. El puntaje de la encuesta es el **promedio** de las que haya contestado.
- El **aviso por nota baja** salta si **cualquiera** de las tres está por debajo del umbral. Así ya no se pierde el caso del cliente conforme con la instalación pero disconforme con la comunicación, que antes quedaba escondido en una nota única.
- El **umbral de nota baja pasa a ser configurable** desde la configuración del sistema, en vez de estar fijo en 3.
- En el panel de Experiencia Solar cada encuesta muestra **las tres notas con su pregunta** y el promedio.

#### Habilitación — el aviso de "ya podés encender" deja de depender de un clic

- **Cuando Tramitación marca el trámite de UTE como terminado, el sistema registra solo la fecha de habilitación.** Antes esa fecha se escribía únicamente si alguien confirmaba el traspaso en Pendientes: si no lo confirmaba, no arrancaba el aviso de "ya podés encender", el cliente no pasaba a post-habilitación y no quedaba fecha para calcular aniversarios, mantenimientos ni encuestas.
- Se **recuperaron los clientes** que ya estaban habilitados y habían quedado sin esa fecha. Ahora aparecen con su aviso pendiente y con su próximo mantenimiento calculado.
- **Un traspaso ya no depende de una sola persona:** lo puede confirmar cualquiera de la misma área que lo generó (o un administrador). Antes solo podía hacerlo quien lo había originado, así que si estaba de licencia el traspaso quedaba trabado.

#### Avisos — que las alertas lleguen a quien tiene que actuar

- **Experiencia Solar y Postventa ahora reciben el resumen diario por correo.** Hasta ahora solo lo recibía el administrador, así que quien acompaña al cliente no se enteraba de nada salvo que entrara a la aplicación a mirar la campana.
- **La alerta por una encuesta con nota baja ya no se pierde.** Se calculaba excluyendo a quien la originaba y, como el área es de una sola persona, no le llegaba a nadie. Ahora llega siempre.


## v10.0

### 28 de agosto de 2026

#### Experiencia Solar — el historial del cliente muestra todo lo que se anota del proyecto

- Los comentarios que se dejan **dentro de una etapa, una subetapa o una tarea** del proyecto ahora también aparecen en el **Historial** de la ficha del cliente. Antes solo se veían los comentarios dejados sobre el proyecto en general, así que lo que anotaba quien estaba trabajando en la obra no llegaba a Experiencia Solar.
- Cada comentario indica **de dónde salió** (por ejemplo "en Ejecución de obra"), para que se entienda el contexto sin tener que abrir el proyecto.

## v9.9

### 27 de agosto de 2026

#### App móvil — volvés donde estabas

- En el celular, cuando salías de la app y volvías, se abría siempre en el inicio y perdías la página en la que estabas. Ahora la app **te devuelve a la última pantalla** donde estuviste (si volvés dentro de unas horas).

### 25 de agosto de 2026

#### Omitir proyectos de las métricas y el SLA

- En el panel **Operaciones · Tiempos & SLA** del Dashboard, cada proyecto de la lista "Sin fecha de instalación" tiene ahora un botón chico para **omitirlo**. Sirve para los proyectos viejos o de solo seguimiento que no tienen todo cargado y ensucian los indicadores.
- Un proyecto omitido **deja de contar** en las métricas y el SLA (riesgo, tiempos por etapa, cumplimiento, banda UTE), pero **sigue existiendo y visible** en el resto de la app (por ejemplo, para seguirle el trámite de UTE).
- Es **reversible**: abajo del panel aparece "Omitidos de métricas" con la lista, y desde ahí se **reincluye** cualquiera con un clic.

#### Dashboard más limpio

- Se quitaron del Dashboard el atajo "Cargar fotos de obra" y el aviso de "facturas con stock sin desglosar".

#### Arreglos

- **Extracción de cédula**: se corrigió un caso en el que la IA tomaba una fecha de la cédula (por ejemplo, el vencimiento) como número de documento. Ahora se le indica explícitamente que use el "N° de Identidad" y, además, el sistema descarta cualquier número que no valide el dígito verificador, en vez de guardarlo mal.

### 23 de agosto de 2026

#### Panel de ventas en el Dashboard (Embudo & SLA)

- El **Dashboard** ahora muestra, para el área comercial, un panel de **triage del embudo** que responde "¿qué lead atender ahora?". Lo ven los roles de ventas y administración.
- **Leads trabados ahora**: la lista de leads cuyo paso actual del embudo ya se pasó del plazo, ordenados por atraso, con semáforo y el contador de reclamos.
- **¿Dónde se rompe el embudo?**: por cada tramo (lead → cotización → visita agendada → visita → cierre → proyecto) muestra el tiempo promedio, el plazo objetivo, el **porcentaje de leads en plazo** y el lead más trabado.
- **Cumplimiento por vendedor**: tabla con leads abiertos, atrasados y % en plazo de cada asesor (la ve gerencia/administración; cada asesor ve solo sus propios leads).
- Nueva pantalla **Administración → Plazos del embudo** para definir, en días hábiles, cuánto debería tardar cada tramo.

#### Arreglos

- **Documentos UTE**: se corrigió un error que impedía **guardar la configuración** (y por lo tanto generar los documentos) en proyectos con trámite de aumento de potencia. Ahora guarda sin problemas.

### 22 de agosto de 2026

#### Pagos a instaladores — corregir y anular entregas

- Ahora se puede **corregir o anular una entrega ya registrada** a un instalador (por ejemplo, si cargaste un monto que no era). Se hace desde el botón de pagos del trabajo, incluso cuando el trabajo ya está **saldado**.
- La corrección o anulación **se refleja al instante en Finanzas**: la entrega es un movimiento, así que al cambiarla o darla de baja se actualizan Movimientos, el flujo de fondos y el estado de resultados.
- En el listado, el nombre de cada **instalador se muestra con su propio color**, para identificarlos de un vistazo.
- El **resumen para WhatsApp** ahora muestra las **últimas tres obras saldadas** (ordenadas por fecha de obra), en vez de solo la última.

## v9.8

### 21 de agosto de 2026

#### Panel de operaciones en el Dashboard (Tiempos & SLA)

- El **Dashboard** ahora muestra, para operaciones, un panel de **triage en vivo** que responde “¿quién está en riesgo ahora?”. Lo ven los roles de operaciones y administración; no aparece para quienes no tienen acceso a Operaciones.
- **En riesgo ahora**: cuántos proyectos activos están vencidos o por vencer contra el plazo de su etapa, con el reparto vencidos / por vencer / en plazo.
- **Sin fecha de instalación**: proyectos vendidos que todavía no tienen agenda de obra, ordenados por **días desde la venta** (los más demorados arriba).
- **Sin comunicación hace X días**: clientes cuya última interacción registrada superó la cadencia objetivo de su etapa (E1/E2/E3). Toma la última interacción cargada en Experiencia Solar; si nunca se registró una, se marca “Sin contacto”.
- **¿Dónde se rompe el proceso?**: tiempo promedio y % de cumplimiento por etapa, con el **cliente más trabado** en cada una.
- **Trámites UTE**: clientes sin habilitar ordenados por días desde la venta, el **reparto de espera nosotros vs. UTE** (con los promedios de días de cada lado) y el **tiempo de respuesta de UTE por sub-etapa** (Consulta, Solicitud, etc.), para ver dónde se traba el trámite.
- En **Administración → Cadencia de contacto** se configura cada cuántos días debería contactarse al cliente en E1, E2 y E3 (lo que dispara la tarjeta “Sin comunicación”).

#### Plan de pagos — cuota única y nombres por defecto

- Ahora se puede armar un plan de pagos de **una sola cuota por el total pendiente**. Antes la primera cuota no podía ser igual al saldo, así que un pago único obligaba a poner un número apenas menor; eso ya no pasa (solo se rechaza si la cuota **supera** el saldo).
- Al generar el plan por defecto (seña + 3 cuotas), las cuotas vienen con **nombres más claros**: "Pago previo 50%", "Pago obra terminada 30%" y "Pago obra habilitada 20%" (antes eran "Cuota 1/2/3"). Se pueden editar como siempre.

#### Aumento de potencia contratada a UTE

- En Onboarding, dentro del paso **"Consulta inicial UTE"**, hay un botón nuevo para **solicitarle a UTE que le suba la potencia contratada al cliente**. Es opcional: aparece siempre, pero solo se usa cuando el suministro no da para la instalación que se va a hacer.
- La pantalla arranca con **todos los datos del proyecto ya cargados** (dirección, cliente, tarifa, tensión, potencia contratada) y se pueden corregir uno por uno antes de mandar.
- Se elige la **potencia nueva de una lista**, la misma que acepta UTE: los escalones cambian según el suministro sea monofásico o trifásico. Debajo se ve el salto que se está pidiendo, de la potencia actual a la nueva.
- El correo lleva **adjunto el formulario oficial de UTE ya completo**. Se puede abrir y revisar antes de enviar, con el botón "Ver formulario".
- Sale desde **tu propia casilla**, con copia configurable, igual que la consulta a UTE.
- Una vez enviado, el botón pasa a decir **cuándo se pidió el aumento y por cuánto**, y queda una copia del formulario en los documentos del proyecto.
- **Lo que vas escribiendo se guarda solo.** Si cerrás la ventana sin querer, al volver está todo como lo dejaste, con un aviso y la opción de descartarlo y volver a los datos del proyecto. Se guarda en esa computadora hasta que enviás.
- El mismo formulario sirve para pedir un **suministro nuevo**: se elige el tipo de trámite arriba de todo y cambia el asunto del correo.

## v9.7

### 19 de agosto de 2026

#### Arreglos

- **La propuesta ya sale con la fecha del día en que se emite.** Al hacer una versión nueva sobre un cliente cotizado días antes, la portada seguía mostrando la fecha de la primera propuesta. Pasaba en el cotizador y también al cotizar desde el chat de Claude.
- Si la fecha quedó vieja, se actualiza sola al abrir el cotizador, en la vista previa y al publicar. Una fecha puesta a futuro a propósito se respeta.

## v9.6

### 17 de agosto de 2026

#### Pagos a instaladores tercerizados

- Cuando se gana un proyecto, la app **calcula sola cuánto hay que pagarle al instalador**: la mano de obra de la propuesta ganadora, con el IVA incluido, porque el instalador factura.
- En **Finanzas hay una pestaña nueva, "Instaladores"**, con todos los trabajos: el total, lo que ya se pagó y el saldo que queda. Ahí se asigna a qué instalador corresponde cada obra y se registran los pagos.
- Se puede **filtrar por instalador** y ver todo lo suyo de un vistazo.
- Botón **"Resumen WhatsApp"**: arma el mensaje listo para pegarle al instalador, con las obras en curso y lo que falta de cada una. De las ya saldadas muestra **solo la última**, para que el mensaje no sea interminable.
- **Los pagos pueden ser parciales**: se puede dar un adelanto y el resto después. El estado va pasando solo de Pendiente a Parcial y a Pagado, y no deja pagar más que el saldo.
- El monto se puede **corregir a mano** si se negoció otra cosa distinta de lo que estimó el cotizador; queda marcado como corregido.
- También se pueden **cargar pagos a mano** para trabajos que no salen de un proyecto, como una reparación en garantía.
- Rol nuevo **Instalador tercerizado**: hace lo mismo que el capataz propio, y además entra desde el menú de su cuenta a **"Mis cobros"** para ver sus trabajos, lo cobrado y lo pendiente. Solo ve lo suyo.

## v9.5

### 17 de agosto de 2026

#### El chat ahora lee las minutas de visita

- **Se puede pedir la minuta completa de un cliente y escucharla**, con las medidas del techo, la instalación eléctrica, el recorrido de la bajada, las sombras y las observaciones. Antes solo llegaba el resumen corto del comentario y el resto quedaba en un PDF que había que abrir a mano.
- También se pueden **listar los adjuntos de un cliente potencial** —minutas, fotos y videos— y leer el texto de los documentos.
- Si un PDF es un escaneado sin texto, lo dice y ofrece el enlace, en vez de quedarse callado.

#### La ficha del cliente trae el relevamiento

- **Bloque de contacto**: teléfono, email y dirección, siempre visibles.
- **Bloque de relevamiento**: tipo de techo, superficie, tipo de montaje, suministro, potencia contratada, tarifa y factura mensual. Estos datos estaban cargados en el cotizador y no se podían consultar desde el chat.
- **Los campos vacíos se muestran con una raya** en lugar de desaparecer, así se distingue lo que falta cargar de lo que el sistema no muestra.
- Si el cliente tiene minuta cargada, la ficha lo avisa.

#### Consultar la propuesta sin modificarla

- **Preguntar por el borrador ya no lo guarda.** Antes respondía "guardé lo que me pasaste" aunque no se le hubiera pasado ningún dato. Ahora, si no hay cambios, lo dice y no escribe nada.
- El borrador **muestra todo lo que tiene cargado**, no solo lo que falta.
- **La propuesta emitida incluye la configuración técnica**: techo, montaje, suministro, potencia contratada y tarifa, que es lo que se conversa con el cliente en la visita.

## v9.4

### 15 de agosto de 2026

#### Foto de cada material, para no confundir ítems parecidos

- Cada material del catálogo puede tener ahora **una foto de referencia**. En todas las listas aparece un **ojito** al lado del ítem: pasando el mouse por encima se ve la foto, sin salir de la pantalla.
- Está en la **lista de materiales del proyecto**, en el buscador para **agregar materiales**, en el **consolidador**, en **Stock**, en las **plantillas** y en el **catálogo de Administración**.
- La foto se carga **desde donde aparece la confusión**: no hace falta ir a Administración. Si el ítem todavía no tiene, el ícono se ve punteado y con un click se sube; si ya tiene, se hace click en el ojito para **cambiarla o quitarla**.
- Se acepta cualquier foto (también las del iPhone) y se guarda **una sola versión chica**, de unos pocos KB, para que las listas sigan abriendo rápido.
- El **PDF de la lista de materiales** que se exporta para obra ahora sale con una **miniatura en cada fila**. Si ningún ítem de esa lista tiene foto, el PDF queda compacto como antes.
- Ya vienen cargadas las primeras **28 fotos**: los perfiles (chato, P y H), los anclajes de isopanel, el sujetador final de paneles, el anclaje químico, la bornera de tierra, el cable unipolar de aluminio, el smart meter monofásico y toda la familia de llaves termomagnéticas. Cuando un material está cargado en varias medidas, la foto se repite en todas.

## v9.3

### 13 de agosto de 2026

#### Armar la propuesta desde el chat

- Ya se puede **cotizar una propuesta residencial conversando con Claude**, desde el celular. Se dictan los datos que faltan, muestra el precio final, el ahorro y las cuotas, y solo emite el PDF cuando se confirma.
- De todo lo que lleva una propuesta, en la práctica hay que dictar cinco cosas: **la ciudad, cuánto paga de UTE por mes, cuántos paneles, los metros de techo y la potencia del inversor**. El resto lo completa con los valores por defecto del cotizador y lo que ya sabe del cliente.
- **No emite nada sin confirmación.** Primero muestra los números, y recién con el visto bueno genera el PDF.
- **La cotización del dólar no se puede tocar desde el chat**; el markup sí, que es el margen del asesor.
- Es solo para propuestas **residenciales**: las de empresa se siguen armando desde la aplicación.
- **El markup aplicado se puede consultar**, no solo cambiar: aparece en el resumen de la propuesta, tanto en la que se está armando como en las ya emitidas. Antes se podía escribir pero no leer, así que había que abrir la aplicación para saber con qué markup había quedado.
- **La ganancia de la empresa y el margen** aparecen solo para quien ya tiene acceso al cálculo interno (hoy, Administrador), bajo el título "no mostrar al cliente".

#### El chat ahora contesta sobre obras y clientes instalados

- **"¿Qué tengo hoy?"** — el embudo propio, las visitas de hoy y mañana, quiénes reclamaron, los clientes trabados hace más de dos semanas y los pendientes que vencen.
- **Proyectos**: buscar una obra, ver en qué etapa está y si va en plazo, el detalle de etapas y subetapas con lo que falta, el trámite de UTE con sus hitos y cuántos días son nuestros y cuántos de UTE, materiales, fotos, documentos con enlace para abrirlos, el historial completo y los pendientes de la obra.
- **Experiencia Solar**: buscar un generador —incluidos los cargados por planilla, que no aparecen en Proyectos—, ver su ficha con el próximo mantenimiento, y consultar el último reporte fotovoltaico con su PDF.
- Se puede **comentar en una obra y registrar una llamada o un WhatsApp** con un cliente instalado, sin abrir la aplicación.
- Todo respeta los permisos de cada rol: quien no tiene acceso a un módulo recibe un aviso claro en vez de datos.

#### Se distingue si el chat está tocando la base real

- Al conectarse, el chat **avisa si está apuntando a producción o a un entorno de prueba**, y lo repite si se le pregunta cómo está la conexión. Antes las dos instalaciones se veían idénticas.

#### Arreglos en el cotizador

- **El guardado automático ya no falla al abrir una propuesta nueva.** Al entrar al cotizador de un cliente sin cotización previa, el indicador de guardado se ponía en error y no se recuperaba hasta completar la ciudad y la cantidad de paneles. Ahora guarda desde el primer momento, con la propuesta a medio llenar.
- **Las propuestas armadas de noche ya no salen fechadas al día siguiente.** A partir de las nueve de la noche, la fecha que se imprime en el PDF se adelantaba un día.

## v9.2

### 12 de agosto de 2026

#### Cotizador B2B: propuestas para empresas

- **Botón nuevo "Cotizador B2B"** en la ficha del cliente potencial, al lado de "Armar propuesta". Son dos cotizadores separados: cada uno guarda su propio borrador, así que se puede tener una cotización residencial y una de empresa para el mismo cliente sin que se pisen.
- En la ficha se marca el **Tipo de cliente (Residencial / Empresa)**. Eso precarga y resalta el cotizador que corresponde, pero no restringe: desde cualquier cliente se puede usar cualquiera de los dos.
- El cotizador B2B suma la sección **"Datos de la empresa"**: razón social, RUT, contacto y cargo. Razón social y RUT son obligatorios para publicar.

#### La propuesta a empresas ya no está escrita para una casa

- La carta trata a la empresa de usted, habla de sus instalaciones y presenta el sistema como un **activo de la empresa**. Debajo aparece un recuadro con **razón social y RUT**.
- **Se sacó la mención al 12% de IRPF**, que es un impuesto de persona física y no aplica a una empresa. En su lugar dice que se descuentan los impuestos que correspondan según la situación fiscal de la empresa.
- Los títulos y textos dejan el tuteo: "La inversión", "El retorno", "la factura de UTE", y en el diagrama "Tu casa" pasa a ser "La empresa".
- Se puede cargar una **tapa propia para las propuestas a empresas** (Administración → Defaults de propuestas). Si no se carga ninguna, se usa la de siempre. En la tapa B2B se imprime la razón social.
- **Los nombres largos ya no se salen de la tapa**: una razón social que no entra se acomoda en dos líneas en lugar de desbordar o cortarse.

#### Comisión del asesor según el markup negociado (solo B2B)

- En las propuestas a empresas la comisión deja de ser un porcentaje fijo: el asesor cobra la comisión de siempre **más una parte del markup que consiga por encima del markup de referencia**. Si negocia mejor, gana más él y gana más la empresa.
- Con los valores iniciales (referencia 20%, comisión base 4%, 30% del excedente): al 20% de markup la comisión es la misma de siempre; al 30% pasa de US$ 422 a US$ 666 en el ejemplo de referencia.
- En el cotizador hay un panel **"Tu comisión"** que muestra el desglose con los números de esa propuesta y cuánto es más que cotizando al markup de referencia.
- Los tres valores se configuran en **Administración → Defaults de propuestas → Propuestas a empresas (B2B)**. Cambiarlos no afecta a las propuestas ya publicadas: cada una congela su comisión al emitirse.
- **Las propuestas residenciales no cambian**: siguen con el 4% de siempre.

#### Cotizador de propuestas

- **La potencia de los paneles ya se configura como valor por defecto.** En Administración → Defaults de propuestas, la sección "Equipos por defecto" suma "Potencia por panel (W)" junto a las marcas, y queda en **590 W**. Al abrir el cotizador viene precargada, y el asesor la puede cambiar salvo que se fije desde administración.
- **El saludo de la carta se escribe solo.** Ya no hay que completar "Dirigido a": la propuesta arma el saludo con el nombre del cliente y elige "Estimado" o "Estimada" según corresponda. En el formulario se ve el resultado debajo del nombre, para controlarlo de un vistazo.
- Si por el nombre no se puede deducir el género, la carta dice "Estimado/a Nombre,". Si el cliente es una empresa (SRL, S.A., cooperativa), dice "Estimados,".

#### El aviso diario de plantas ahora le llega también a Gabriel

- El mail del **monitoreo diario** —el que avisa qué plantas dejaron de generar o se quedaron sin comunicación— pasa a llegarle también a **Gabriel Vera**, además de a Nicolás.

### 11 de agosto de 2026

#### Arreglado: el botón de descargar el PDF no hacía nada

- En la ficha del generador, **"Descargar"** no descargaba nada: el botón abría el archivo sin la sesión iniciada, el servidor lo rechazaba y no pasaba nada visible. Pasaba con todos los generadores, no con algunos.
- Afectaba también al ícono de descarga de cada versión del reporte. El portal del cliente no estaba afectado.

#### Los meses con días faltantes ahora se estiman

- Cuando el medidor de un cliente **pierde días**, el reporte ya no sale con un total incompleto: los días faltantes **se completan con el promedio diario de los días que sí se midieron**, y el reporte lo aclara.
- **Si falta más de la mitad del período, no se genera el reporte.** Con tan pocos días no hay forma de estimar el mes sin inventar, así que el generador queda pendiente en el panel para cargar los datos a mano.
- Antes se cargaba el total parcial tal cual, y el cliente recibía un consumo y un ahorro más bajos que los reales sin más aviso que una nota al pie.
- La **generación nunca se estima**: la informa el inversor, que no pierde días.

#### El ahorro se calcula con la tarifa que tiene el cliente

- Hasta ahora, a **todos los clientes residenciales el ahorro se les calculaba con tarifa Residencial Simple**, aunque tuvieran Doble o Triple. El reporte les mostraba un ahorro que no era el suyo.
- Ahora, **si sabemos qué tarifa tiene contratada, el ahorro se calcula con ésa**, y las otras dos se siguen mostrando al lado como comparación. Es el dato que el cliente puede cargar desde su portal.
- Detectado comparando el reporte de un cliente contra su factura de UTE: tiene Residencial Triple y el reporte le mostraba **un 88% más de ahorro** del que realmente tuvo.
- Los clientes que todavía no tienen la tarifa cargada siguen viendo la comparación de las tres, con la simple como referencia, igual que antes.

## v9.1

### 10 de agosto de 2026

#### Cronómetro en vivo de la etapa en el proyecto

- Al abrir un proyecto, junto al estado ("En ejecución") aparece un **cronómetro grande que corre en tiempo real**, segundo a segundo, con **días, horas, minutos y segundos** que faltan para cumplir el plazo de la etapa actual.
- Cambia de color como la cuenta regresiva: **verde** cuando falta, **amarillo** cuando falta poco y **rojo** cuando ya venció (ahí cuenta el atraso hacia arriba).
- **Se pausa los fines de semana**: sólo descuenta tiempo de lunes a viernes, igual que el plazo en días hábiles. El sábado y el domingo el cronómetro queda congelado y lo avisa.

#### El consolidador de materiales ya funciona con un solo proyecto

- Antes había que elegir **al menos dos** proyectos para generar un consolidado. Ahora alcanza con **uno**: sirve para armar la lista de compra de una obra puntual con el mismo formato, el mismo PDF y el mismo Excel.
- Cuando el consolidado tiene un solo proyecto, la columna **TOTAL** deja de mostrarse (repetía la del proyecto) tanto en pantalla como en el PDF y el Excel.

## v9.0

### 9 de agosto de 2026

#### Cuenta regresiva de plazo en cada etapa

- Cada proyecto muestra ahora una **cuenta regresiva** de la etapa en la que está: los días hábiles que faltan para cumplir su plazo. **Verde** cuando falta, **amarillo** cuando falta poco y **rojo** cuando ya se pasó, con los días de atraso creciendo.
- Se ve arriba en la ficha del proyecto (recuadro "Etapa actual") y en el **pipeline**, debajo de cada etapa.
- Las etapas ya terminadas muestran **cuánto tardaron** y si cerraron **en plazo** o con atraso.

#### Plazos por etapa configurables

- Nueva pantalla en **Administración → Plazos por etapa** para definir, en días hábiles, cuánto debería durar cada etapa. Es lo que alimenta la cuenta regresiva y las métricas de cumplimiento.

#### El listado de proyectos muestra la urgencia

- El listado suma la columna **"Plazo etapa"** con la cuenta regresiva de cada proyecto.
- Se puede **ordenar por urgencia** (los vencidos primero) y filtrar con **"Solo vencidos"**.

#### Métricas de cumplimiento de tiempos

- En **Métricas**, cada etapa muestra qué **porcentaje** de proyectos la cerró dentro del plazo y el **desvío promedio** en días hábiles.

#### Menos correos: un solo resumen diario

- Los correos que salían por **cada** movimiento (traspasos, escalaciones, avisos internos) se reemplazaron por **un único resumen diario** por persona, con todo lo que pasó en sus proyectos en las últimas 24 horas.
- Las novedades **siguen apareciendo al instante en la campana**; lo que cambia es que el mail deja de ser uno por evento y pasa a ser uno por día. Quien no tuvo novedades no recibe nada.

#### El resumen diario ahora se configura

- Nueva pantalla en **Administración → Resumen diario (mails)**: una grilla para decidir **qué tipo de notificación entra al resumen de cada rol** (por ejemplo, que a un vendedor le lleguen unas cosas y a un gerente de operaciones otras) y **a qué hora** se envía.
- Cada notificación tiene un ícono **ⓘ** que, al pasar el mouse, explica qué es.
- Arranca **apagado**: se tilda lo que cada rol tiene que recibir. Los tipos de notificación nuevos que se agreguen en el futuro empiezan apagados hasta que se habiliten.

### 8 de agosto de 2026

#### Copia oculta de los reportes que se mandan al cliente

- Todo reporte fotovoltaico que se le envía a un cliente ahora llega también a **nmachin@voltia.com.uy**, en copia oculta. La función existía en el sistema pero **nunca había estado activada en producción**, así que hasta ahora no llegaba copia de nada.
- Va en copia **oculta**: el cliente no ve quién más lo recibe.

#### Arreglado: nadie podía enviar los reportes

- **El envío de reportes al cliente estaba bloqueado para todos los roles, incluido el de administrador**, desde que existe el módulo. El permiso que las pantallas de envío exigen no estaba dado de alta para nadie y tampoco aparecía en la matriz de permisos, así que no había forma de habilitarlo. Ahora está disponible para Administrador y Experiencia Solar, y el resto de los roles se puede habilitar desde Configuración → Permisos.

#### Los botones del cierre mensual, en orden

- Los botones de Reportes FV quedaron ordenados **según el flujo real**: **1. Traer datos → 2. Generar PDF → 3. Enviar todos**, numerados. "Traer todo de nuevo" y "Plantas Growatt" pasaron al final por ser acciones ocasionales.
- Los tres pasos ahora usan un **amarillo más fuerte**: el de la marca es un tono suave pensado para detalles, y en un botón lleno se lavaba contra el fondo.

#### Columna de retorno de la inversión

- El listado de **Reportes FV** tiene una columna nueva, **"Retorno"**: qué porcentaje de la inversión ya recuperó cada cliente en ahorro, acumulado desde que su instalación arrancó (no del mes solo).
- Se puede **ordenar** por esa columna, y se colorea para leerla de un vistazo: verde cuando ya pasó el 100% —la instalación se pagó sola— y amarillo del 50% para arriba.
- Los generadores sin inversión cargada o sin meses calculados muestran un guion.

#### Enviar todos los reportes juntos

- Botón **"Enviar todos"** en Reportes FV: manda de una vez los reportes ya generados del período. Antes había que entrar cliente por cliente.
- **Muestra primero a quién le va a llegar** —la lista completa de clientes y direcciones— y los correos salen recién cuando confirmás en esa pantalla. Los que no tienen el PDF listo quedan afuera, con el motivo.
- Solo aparece para quien tiene permiso de envío; el resto puede generar los PDF pero no mandarlos.

#### Arreglos y detalles

- **Un generador eliminado ya no sigue generando reportes.** El listado del cierre mensual no estaba descartando los generadores dados de baja, así que una instalación cargada dos veces podía derivar en dos reportes del mismo mes para el mismo cliente.


- **Se arregló el contraste de los botones amarillos**: tenían letras blancas sobre fondo amarillo y prácticamente no se leían. Ahora van en gris oscuro. Estaban así en Reportes FV, Métricas, Notificaciones, Calendario, Comisiones, Tarifas de UTE y **también en el portal del cliente**.
- El botón **"Traer datos de Growatt" pasó a llamarse "Traer datos de las plantas"**: consulta Growatt y Huawei de una sola vez, no hay que traerlas por separado.
- El **manual** (v1.4) y el **paso a paso mensual** (v1.1) quedaron actualizados con los generadores Huawei y con el botón de generar todos los PDF juntos.

#### El monitoreo diario ahora también vigila las plantas Huawei

- El aviso diario de plantas caídas **ya no es solo de las Growatt**: las 6 Huawei entran al mismo control y aparecen en el mismo mail, mezcladas con el resto. Para el que lo lee no cambia nada: dice qué cliente tiene el problema y desde cuándo.
- En la primera corrida detectó a **Rodolfo Sosa sin comunicación**, junto a Irigaray y Crudelli.
- Con Huawei el diagnóstico es **más preciso**: la propia plataforma informa si el equipo está sano, en falla o incomunicado, así que no hay que deducirlo. Cuando dice "sin comunicación" el aviso aclara que **suele ser el wifi de la casa y no el inversor**, que es el error de interpretación más caro.
- Los clientes con Huawei pasan a tener también el **gráfico de generación día a día** en su portal.

#### Los generadores Huawei ya traen los datos solos

- Los clientes con inversor **Huawei** (FusionSolar) pasan a funcionar como los Growatt: **la app trae sola la generación, el consumo y la exportación de cada mes**, y con eso arma el reporte. Hasta ahora había que cargar los tres valores a mano todos los meses.
- Son 6 generadores: Cidel–Barenof, Jorge Alvarez, Marianela Indart, Alejandro Fiermarin, Estilo y Rodolfo Sosa. Los nuevos que se instalen entran solos, sin configurar nada.
- Se comprobó contra los meses cargados a mano: **los números coinciden** (julio de Barenof daba 733 kWh a mano y la API trae 731).
- En la ficha del generador, "Origen de datos" ahora tiene la opción **Huawei / FusionSolar (automático)**, y el listado se puede filtrar por ella.
- **Lo que cargaste a mano no se pisa nunca.** Si un mes tiene valores escritos por una persona —incluidos los estimados de meses viejos— la app los respeta y no los reemplaza por los de la API.
- Los meses **incompletos no se cargan a medias**: si a un generador le faltan días (por ejemplo el medidor estaba mal conectado), se guarda la generación pero no el consumo ni la exportación, y queda anotado por qué.
- Un generador **sin medidor** (como Fiermarin) guarda solo la generación: antes se hubiera registrado como "consumo cero", que habría dado un ahorro equivocado.

#### Fecha de visita realizada, en Ventas

- **Al subir la minuta desde el bot de Telegram, el cliente potencial pasa solo a "Visitado" y queda cargada la fecha de la visita.** Se usa la fecha que figura en la minuta, no la del día en que se sube: si la visita fue el martes y la minuta se carga el jueves, queda el martes. Un cliente ya cerrado (ganado o perdido) no se toca.
- Al mover un cliente potencial a la etapa **Visitado** a mano, la fecha de "Visita realizada" también **se completa sola**. Hasta ahora había que acordarse de cargarla, y en la práctica quedaba vacía: eso desarmaba los indicadores de cuánto tarda una visita en convertirse en venta.
- **Se puede corregir en cualquier momento** desde "Fechas del proceso", en el panel del cliente potencial. Es lo habitual: la visita se hizo el martes y el lead se movió el viernes.
- Una vez cargada, **el sistema no la pisa**: si sacás el cliente de Visitado y lo volvés a poner, la fecha que escribiste se respeta. Solo se completa sola cuando está vacía.

#### Manual de la herramienta de reportes

- Hay un documento nuevo, **"Paso a paso mensual"**, con su propio botón al lado del manual: la receta de qué apretar cada mes para emitir y enviar los reportes, qué hace el sistema solo y en qué momento, cómo resolver los generadores que quedan incompletos, y **cómo activar uno que está apagado**.
- El botón **"Manual de uso"** ahora abre el manual **en pantalla** en vez de descargarlo directo. Se lee ahí mismo y, si lo querés guardar, el botón de descarga está dentro. Lo mismo el paso a paso.
- Está disponible tanto en **Reportes FV** como en la pestaña **Monitoreo**.
- Se sumaron capítulos nuevos: el control diario de las plantas —qué significa cada estado y cómo gestionar un problema—, la generación día a día que ve el cliente, y cómo mirar el portal tal como lo ve él.

#### Arreglos

- **La pestaña Monitoreo no mostraba ninguna planta.** Las consultas se hacían contra una dirección equivocada y devolvían vacío, así que la pantalla se veía con todos los contadores en cero y el mensaje "no hay plantas". Los datos siempre estuvieron bien guardados: era solo la consulta.

#### Ordenar y filtrar el listado de Reportes FV

- **Se puede ordenar por cualquier columna**: generador, estado, habilitado, de alta, calculado, PDF, enviado, generación, consumo, exportación y ahorro. Un clic ordena, el segundo invierte y el tercero vuelve al orden normal. Los generadores sin dato quedan siempre al final, ordenes como ordenes: uno sin ahorro no es "el que menos ahorró", es uno del que no se sabe.
- Los filtros pasaron de menús desplegables a **botones que se prenden y apagan**, con todas las opciones a la vista: de alta / sin alta, habilitados / deshabilitados, con lectura / incompleta / sin lectura, calculados / sin calcular, con PDF / sin PDF, enviados / sin enviar, Growatt / manual, residencial / empresa.
- Antes había que abrir cinco menús para entender qué estaba filtrado; ahora se ve de un vistazo.

#### Generar todos los PDF del mes de una vez

- Botón nuevo **"Generar PDF de todos"** en Reportes FV: arma los PDF de todos los generadores que tengan los datos del mes completos. Antes había que entrar generador por generador, algo inviable con 57.
- Al terminar avisa qué pasó con cada grupo: cuántos se generaron, cuántos ya tenían PDF, cuántos están esperando los datos del mes y cuántos tienen la configuración incompleta.
- Al abrir la ficha de un generador, ahora se abre directamente en la pestaña que corresponde: en **Reporte / PDF** si ya está todo listo, o en **Configuración** si le falta algo. Antes abría siempre en Configuración y el botón de generar quedaba escondido dos clics más adentro.

#### El cliente puede cargar sus datos de UTE desde el portal

- En la sección de reportes del portal, ahora se llama **"Mis datos de UTE"** y el cliente puede cargar él mismo tres datos que están en su factura: la **tarifa contratada**, la **potencia contratada en kW** y el **día en que UTE lee su medidor**.
- Son datos que el cliente tiene a mano y nosotros muchas veces no: sin la potencia, el reporte se calcula con una estimación de 5 kW; sin la tarifa, a los clientes empresa directamente no se les puede calcular.
- La pantalla aclara que **si no los carga igual recibe su reporte**, con valores de referencia y la aclaración correspondiente.
- Cada carga queda registrada indicando que la hizo el cliente.
- El reparto de franjas horarias (punta, llano, valle) **no** lo toca el cliente: es una estimación técnica nuestra, no un dato de su factura.
- La sección se muestra a **todos** los clientes, incluso a los que todavía no recibieron ningún reporte: son justamente los que más necesitan cargar estos datos, porque son los que faltan para poder calcularles el primero.

#### El reporte sale igual aunque el medidor no haya medido todo el mes

- Hasta ahora, si el medidor cubría menos del 90% del mes, el sistema **descartaba** el consumo y la exportación y ese generador quedaba sin reporte hasta que alguien cargara los números a mano. En la práctica eso significaba meses sin mandarle nada al cliente.
- Ahora **el reporte se genera y se envía igual**, con los datos que sí se midieron y **una nota que lo aclara**: cuántos días registró el medidor de los que tenía el mes, y que por eso el consumo y el ahorro pueden no coincidir con los reales.
- Si el medidor cubrió **menos de la mitad del mes**, la nota pasa a ser un **aviso destacado**, advirtiendo que los valores son orientativos.
- La nota no dice si el número quedó por encima o por debajo del real, porque depende de cada caso: si el cliente importa más de lo que inyecta, queda por debajo; si inyecta más de lo que importa, por encima.
- Cuando el medidor **no reportó ningún día**, no hay nada que calcular y el reporte sigue esperando la carga manual.

#### Filtros del listado de Reportes FV, sin repeticiones

- Se sacó la fila de chips de "Estado": **siete de sus ocho opciones ya estaban** en los filtros de arriba, y además daban resultados confusos —filtrar por "PDF listo" escondía los ya enviados, que también tienen PDF—. Lo único que aportaba, **Bloqueados**, se sumó a un grupo nuevo llamado "Revisar".
- Cada filtro ahora es una **columna**: la etiqueta arriba y sus opciones una debajo de otra, para leer cada dimensión de un vistazo.
- "Envío de reporte" pasó a llamarse **"Reporte"** y "Envío" a **"Enviado"**, que se confundían entre sí.
- Los filtros se combinan entre sí: se puede pedir "de alta **y** sin PDF".

#### Aviso cuando una planta genera pero no inyecta

- El control diario ahora detecta también las plantas que **generan con normalidad pero no están inyectando a la red**, señal de que la inyección quedó limitada en el inversor. Antes esto era invisible: la planta se veía "Funcionando" porque producía, mientras el cliente perdía todos los días el excedente que debería acreditársele.
- **Hace falta que el patrón se repita dos días seguidos** para avisar. Un día suelto sin inyectar no significa nada: puede haber sido un día de mucho consumo en la casa, donde se autoconsumió todo.
- Si el medidor no reportó ese día, **no se avisa**: no es lo mismo "inyectó cero" que "no sabemos cuánto inyectó". El primero es un problema del cliente; el segundo, un medidor que no midió.
- Aparece como **"No inyecta a la red"** en la pestaña Monitoreo, con el detalle de cuántos días lleva y cuánta energía generó mientras tanto.

#### Columnas de control en el listado de Reportes FV

- El listado suma cinco columnas con **tick verde o cruz roja**: si el generador está **habilitado**, si está **dado de alta**, si está **calculado**, si tiene **PDF** y si se **envió**. El estado en una palabra sigue estando, pero ahora se ve el detalle de cada condición sin abrir la ficha.

#### Arreglos en Reportes FV

- **El selector de mes ahora muestra los últimos 12 meses**, tengan datos o no. Antes solo listaba los meses que ya tenían información cargada, así que un mes nuevo nunca aparecía y no había forma de traerlo: para poder traer los datos de julio, julio ya tenía que tener datos.
- Al traer datos de Growatt, la pantalla **aclara que solo consulta los generadores a los que les falta algo** del mes elegido. Los que ya están completos se saltean para no gastar consultas de más, y antes eso parecía un error ("trajo 14 de 57").
- Botón nuevo **"Traer todo de nuevo"** para rehacer un mes entero, incluidos los generadores que ya tenían la lectura completa.

#### Plantas nuevas de Growatt

- El sistema ahora **busca plantas nuevas todos los días** por su cuenta, sin que haya que apretar ningún botón.
- Si aparece alguna sin generador asignado, **avisa en el panel de Monitoreo** con un acceso directo para vincularla. Antes había que acordarse de ir a buscarlas, y mientras tanto esas plantas no se controlaban ni guardaban datos.
- El listado dejó de mezclar instalaciones que no son de Voltia, así que lo que aparece pendiente es siempre trabajo real.

## v8.8

### 7 de agosto de 2026

#### Control diario de las plantas de los clientes

- Todas las mañanas el sistema **revisa que cada planta haya generado el día anterior**. Si no generó, busca la causa y avisa. Antes esto se descubría cuando llamaba el cliente, o al armar el reporte del mes siguiente: podía pasar un mes entero con la planta apagada.
- Distingue entre **falla del equipo** (el inversor está prendido y reporta un error, por ejemplo de aislación o del lado de alterna), **sin conexión** (el equipo dejó de comunicarse: casi siempre el wifi de la casa, un cambio de router o de clave) y **todavía sin habilitar**, que no es un problema y por eso no genera aviso.
- Hay una pestaña nueva, **Monitoreo**, dentro de Experiencia Solar. Muestra el estado de cada planta, cuántos días lleva sin generar, desde cuándo, y el historial de todo lo que fue pasando. Se puede filtrar por tipo de problema y buscar por cliente.
- Al hacer clic en una planta se abre el detalle con **el gráfico de generación de los últimos 30 días** y el historial de esa planta.
- Cada problema se puede **marcar como revisado** (con una nota de qué se hizo), **descartar** si fue una falsa alarma, o **silenciar la planta hasta una fecha** —por ejemplo, si está en mantenimiento—. El silencio siempre vence: nunca queda una planta sin vigilar para siempre.
- Se puede **forzar una revisión en el momento** con el botón "Revisar ahora", sin esperar a la del día siguiente.
- Además llega **un mail diario** con lo nuevo. Sólo avisa cuando un problema **empieza** o cuando se resuelve; lo que sigue igual no se repite todos los días, para que el correo no se vuelva ruido.
- Si un día no genera casi ninguna planta —un temporal, un corte general—, el sistema se da cuenta y **no abre decenas de alertas**: avisa una sola vez que pasó algo general.

#### Generación día a día en el portal del cliente

- El cliente ahora ve, además de sus números mensuales, **cuánta energía generó cada día del mes**, con el total del mes, el promedio diario y su mejor día. Puede moverse a meses anteriores.
- Los datos llegan hasta el día anterior: la información de cada día se procesa a la mañana siguiente, y la pantalla lo aclara.

#### Ver el portal como lo ve el cliente

- Desde el listado de Generadores hay un **botón nuevo con forma de ojo**, al lado del de borrar, para **entrar al portal de ese cliente y ver exactamente lo que ve él**. Sirve para responderle sin pedirle capturas ni saber su contraseña.
- Mientras se está ahí, una **franja arriba de la pantalla lo deja claro** en todo momento, y se sale con un clic.
- Es **sólo lectura**: no se puede abrir un ticket ni responder una encuesta en nombre del cliente.
- El botón aparece únicamente si ese generador ya tiene usuario de portal creado.

## v8.7

### 6 de agosto de 2026

#### Pendientes dentro de la ficha del cliente potencial

- La ficha de un cliente potencial ahora tiene una sección **"Pendientes"** con las tareas que cuelgan de ese cliente. Antes solo se veían en "Mis tareas", y solo si eran propias.
- Se muestran **las de todo el equipo**, no solo las tuyas: quien puede ver el cliente ve todo su trabajo pendiente, con el responsable, la fecha de vencimiento y, si está en espera, qué se está esperando.
- Desde ahí se puede **crear un pendiente nuevo** —queda atado al cliente automáticamente—, **completarlo o reabrirlo** con un clic, y abrir el detalle para editarlo.
- Por defecto se ven las abiertas; con **"Ver completadas"** aparece también lo ya resuelto.
- Editar o eliminar una tarea sigue siendo solo para sus responsables (y administradores); el resto la ve en modo lectura.

## v8.6

### 6 de agosto de 2026

#### Voltia PM desde el chat de Claude

- Se puede **consultar y cargar información de ventas conversando con Claude**, desde la computadora o el celular. Sirve para lo de siempre: mirar la ficha de un cliente antes de una visita y dejar anotado lo que salió, sin abrir la aplicación.
- **Buscar un cliente potencial** por nombre, teléfono, email, dirección o código. El teléfono se puede decir con o sin espacios.
- **Ver la ficha completa**: contacto, etapa, fechas, notas, propuestas y pendientes abiertos.
- **Ver los números de una propuesta** —precio final, potencia, paneles, ahorro, retorno y cuotas— y recibir un enlace para abrir el PDF, que dura 15 minutos.
- **Dar de alta un cliente, corregir sus datos, moverlo de etapa y dejar comentarios.**
- **Manejar los pendientes**: verlos, crearlos, completarlos y ponerlos en espera.
- Todo se hace **con tu usuario y tus permisos**: lo que no podés hacer en la aplicación, tampoco desde el chat. Cada cambio queda registrado indicando que se hizo por esta vía.
- **Solo se conectan los usuarios habilitados a mano.** Tener usuario en Voltia PM no alcanza.
- Se agrega una sola vez desde la configuración de Claude en la computadora; después funciona también desde el celular.

#### Buscador de clientes potenciales

- En Ventas, el buscador ahora encuentra también **por teléfono, email y código**, no solo por nombre y dirección. El teléfono matchea aunque esté guardado con espacios o guiones y se busque sin ellos.

#### Tareas en espera

- Las tareas tienen un estado nuevo, **"En espera"**, para lo que depende de otro: que conteste el cliente, que salga un permiso municipal, que responda un proveedor. Ya no hay que elegir entre dejarlas como pendientes —y que tapen lo que sí es acción de hoy— o completarlas y perderlas de vista.
- Al ponerla en espera se anota **qué se está esperando** y, si corresponde, **cuándo reconsultarlo**. El motivo es obligatorio: sin él la tarea vuelve a ser indistinguible de una pendiente.
- En "Mis tareas" hay una pestaña **"En espera"** al lado de Pendientes y Completadas. Las tareas en espera **ya no aparecen entre las pendientes**, y se ordenan por la fecha de recontacto, así lo primero que se ve es lo que hay que retomar antes.
- Al sacarlas de la espera, el motivo y la fecha se limpian solos.

#### Tareas atadas a un cliente potencial

- Una tarea ahora puede colgar de un **cliente potencial**, no solo de un proyecto. Es para los pendientes comerciales de alguien a quien todavía no se le vendió.
- En el listado de tareas sueltas se ve **de qué cliente es cada una**, y el detalle de la tarea muestra el cliente y su código.

## v8.5

### 5 de agosto de 2026

#### Fotos del iPhone (HEIC) en toda la app

- Ya se pueden subir las fotos **tal como salen del iPhone**, sin convertirlas antes. Antes el formato HEIC se rechazaba o, peor, la foto se perdía sin decir por qué.
- Anda en **todos los lugares donde se suben fotos**: Fotos de Obra, la visita de ventas y sus adjuntos, la visita técnica, Pre-ingeniería, el Proyecto Final, los documentos UTE firmados y la lectura de cédula y factura con IA.
- La app las convierte sola a JPG al recibirlas, así que se ven en cualquier navegador y computadora, entran a los PDF y las lee la IA.
- También funciona **arrastrando un HEIC desde la computadora**, no solo desde el celular.

#### Ampliaciones de instalaciones existentes

- Cuando a un cliente se le agregan paneles o un inversor sobre una instalación que ya está hecha, ya no hay que cargar un proyecto desde cero: en el proyecto original hay un botón **"Crear ampliación"**.
- La ampliación **hereda todo lo del cliente** —nombre, ubicación, dirección, contacto, vendedor, cédula y códigos de UTE— y solo pide lo propio de la obra nueva: qué se agrega, las fechas y el presupuesto.
- Arranca **como una obra nueva**: pipeline completo desde Onboarding y su propio trámite UTE.
- Queda **linkeada al original en los dos sentidos**: la ampliación muestra de qué obra sale y el proyecto original lista las ampliaciones que se le hicieron, con un clic para saltar de una a la otra. El código lo dice solo: `PRY-2026-045-A1`.
- Los clientes que tenían acceso al portal del proyecto original **también ven la ampliación**.
- Cuenta como una obra más en las métricas y las metas.

#### Fotos y videos en la visita de ventas

- En el panel del lead hay una sección nueva, **"Fotos y videos de la visita"**, para cargar el relevamiento de la visita comercial, antes de cerrar la venta.
- Las **fotos** se suben de a varias, se comprimen solas en el celular y se ven en miniatura.
- Los **videos** se comprimen igual que los de obra, así que se puede grabar el techo o el tablero sin preocuparse por el peso.
- Al **ganar el lead**, todo eso pasa solo al proyecto nuevo: las fotos a Fotos de Obra y los videos a la sección Videos, junto con los adjuntos que ya se copiaban.

#### Checklist de fotos a mano

- En **Fotos de Obra** hay un botón nuevo, **"Checklist de fotos"**, que muestra las **23 fotos obligatorias** para la entrega de obra, agrupadas por sección y con el detalle de qué tiene que verse en cada una.
- Se abre **dentro de la app**, así que se cierra con la X y se vuelve al proyecto: pensado para consultarlo desde el celular arriba de la obra.
- Desde ahí mismo se puede **descargar el PDF** para imprimirlo y firmarlo.

#### Videos — ahora también desde la visita técnica

- La sección pasa a llamarse **"Videos"** (antes "Videos de ensayos"), porque ya no son solo de ensayos.
- En el panel de **Visita técnica** hay un botón nuevo de **Video**: el operario sube la filmación desde la obra y queda guardada en la visita. El video aparece después en la sección **Videos** del proyecto, ya comprimido, como uno más.
- Cada video muestra una **etiqueta de color sobre la miniatura** que dice qué es: los ensayos en amarillo y los de visita técnica en violeta, para distinguirlos de un vistazo.
- Los dos ensayos ahora se llaman **"Ensayo anti-isla"** y **"Ensayo encendido"**.
- Los ítems del checklist de obra se siguen marcando **solo con un video de ensayo**: subir uno de visita técnica no los da por cumplidos.

#### Arreglos

- **Las fotos de la visita del lead ya se abren.** Al tocarlas daba un error de sesión y solo dejaba descargarlas. Ahora se ven a pantalla completa dentro de la app, con flechas y deslizando para pasar de una a otra, igual que en Fotos de Obra.
- En el celular, el botón de **borrar una foto del lead** ahora se ve: antes quedaba invisible porque solo aparecía al pasar el mouse por encima.
- En la pantalla de **Permisos** se sacó la casilla **"Acceso al módulo"** de Ingeniería: no hacía nada. Tildarla o destildarla no cambiaba quién entraba al módulo, que se sigue gobernando con "Ver".
- **Borrar videos ya no es exclusivo del administrador**: ahora lo decide la matriz de permisos, como todo lo demás. Quien tenga "Eliminar" en Operaciones puede borrar los videos del proyecto, y quien lo tenga en Ventas, los de la visita comercial. Antes el Gerente de Operaciones tenía el permiso habilitado y aun así el botón no le aparecía.
- En el panel del lead ahora también se pueden **borrar los videos**, igual que las fotos.
- **iPhone**: al tocar "Subir video" se abría directo la cámara y no dejaba elegir un video ya grabado. Ahora ofrece las dos opciones, la fototeca y grabar en el momento.
- **Los videos del iPhone casi no se achicaban** (uno de 45 MB quedaba en 38 MB) y tardaban varios minutos en prepararse. Ahora ese mismo video queda en unos 19 MB y se prepara en segundos. Tené en cuenta que un video largo pesa igual: cuatro minutos son unos 19 MB, así que conviene grabar clips cortos.

### 4 de agosto de 2026

#### Videos de ensayos

- En **Obra del proyecto** hay una sección nueva, **"Videos de ensayos"**, para subir la filmación de los ensayos de **anti-isla** y **encendido**. Se elige de qué ensayo se trata y se puede agregar una nota corta.
- Los videos **se comprimen solos al subirlos**: un video de celular que pesa cientos de megas queda en unos pocos, sin que se deje de leer la pantalla del inversor. Así se pueden guardar de forma permanente sin llenar el servidor.
- Se aceptan los videos tal como salen del celular, incluidos los del **iPhone**, que antes el sistema rechazaba.
- Cada video se ve como una **miniatura** con su duración, y se reproduce en pantalla completa sin salir del proyecto.
- Los ítems del checklist de obra **"Ensayo anti-isla realizado y grabado"**, **"Videos de ensayos subidos"** y **"Videos de ensayos recibidos y subidos"** ahora **se marcan solos** cuando se sube el video, y ya **no se pueden tildar sin haberlo subido**.
- Por tratarse de evidencia de obra, **solo un administrador puede eliminar** un video, y aun así el archivo se conserva en el respaldo.
- Mientras el video se prepara, la tarjeta lo indica y se actualiza sola cuando queda listo. Si el envío se corta por un reinicio del sistema, el video **se retoma automáticamente**.

## v8.4

### 3 de agosto de 2026

#### Reporte semanal de indicadores por email

- Todos los **lunes a las 00:01** (hora de Uruguay), al arrancar la semana, llega un email con los **indicadores de la semana que cerró** (lunes a domingo), tomados de los datos de la app: leads, propuestas enviadas, nuevas ventas, facturación vendida, visitas comerciales, gastos registrados e instalaciones habilitadas (con kWp).
- Las **ventas cerradas** y las **visitas** vienen **listadas** una por una (cliente y asesor; en las ventas también el monto de la cotización con IVA). El resto son totales.
- Incluye el **avance de las metas** del trimestre en curso (leads, propuestas, cierres, instalaciones, kWp) frente al objetivo cargado, marcando en verde lo que va en ritmo.
- En **Métricas** hay una nueva pestaña **"Reporte semanal"** que muestra este informe en pantalla, y desde ahí un administrador puede **enviar el mail del momento** con un botón (útil para probar sin esperar al lunes).

#### Comisiones — editar, borrar y ajustar fechas

- El administrador ahora puede **editar y borrar** las comisiones de los asesores desde el listado de Comisiones (botón "Editar" en cada fila).
- Se pueden ajustar las **dos fechas**: la **fecha vendida** (define a qué mes se carga la comisión) y la **fecha de pago prevista** (por defecto el 1° del mes siguiente; si se cambia a mano, deja de recalcularse sola). También se puede corregir el monto.
- Cada cambio **re-sincroniza** el pendiente en Finanzas y queda **registrado** (con quién y cuándo lo modificó); la comisión muestra una marca "editada".

#### Comisiones — la gráfica muestra lo generado por mes

- En la **evolución mensual** de comisiones, la barra azul ahora muestra lo **generado cada mes** (por fecha de venta, cuando se ganó el proyecto) en lugar de lo proyectado por mes de vencimiento. La barra verde de lo **cobrado** queda igual.

#### Comisiones — la gerencia comercial ve las de todo el equipo

- **Gerencia comercial** (y administración) ahora ve las comisiones de **todos los asesores** y puede **filtrar por persona** con un selector arriba de la pantalla ("Todos los asesores" o uno en particular). Cada asesor sigue viendo solo las suyas.
- El listado se puede **ordenar por cliente** (alfabético), además de por fecha y por monto.

#### Comisiones — cargar la comisión desde el proyecto (solo admin)

- En la vista de un proyecto, el **administrador** ve una tarjeta **"Comisión del asesor"** (visible solo para admin) que precarga la comisión con el **asesor que cerró la venta** y el **3% del presupuesto** del proyecto. Al cargarla se abre el formulario con esos valores ya puestos, pero **editables** (asesor, monto, fecha). Si el proyecto ya tiene una comisión, avisa para no duplicar.

#### Portal del cliente — panel "Mi energía"

- En la sección **Reportes** del portal, el cliente ahora ve arriba un **panel con su energía**: tarjetas con el ahorro del mes, el ahorro acumulado en dólares, la generación del mes y el retorno de la inversión, más dos gráficos —**generación vs. consumo por mes** y **ahorro acumulado en el tiempo**—. Toma los datos de los reportes que ya recibió. Si tiene más de un generador, puede elegir cuál ver.

#### Experiencia Solar — reenviar el acceso al portal

- En el listado de Generadores, los clientes que **ya tienen acceso** ahora muestran un botón **"Reenviar"** al lado de "Con acceso". Sirve para volver a mandar el mensaje de WhatsApp cuando el cliente lo perdió o nunca lo usó: genera una **nueva contraseña temporal** y arma el mensaje listo para copiar (antes, el botón para copiar el mensaje solo aparecía en el momento de crear la cuenta y después ya no se podía recuperar).

#### Reportes fotovoltaicos — tarifas por año y corrección de históricos

- Los reportes ahora usan el **pliego tarifario de UTE del año de cada mes** (2024, 2025 o 2026), en vez de aplicar los precios de 2026 a todos los meses. Esto corrige el ahorro histórico y el retorno de la inversión, que quedaban inflados en los clientes con meses de años anteriores.
- Se **reincorporaron meses de historial que se habían perdido** en varios generadores, con lo que el retorno acumulado vuelve a reflejar toda la trayectoria del cliente (por ejemplo, un cliente pasó de mostrar 8 meses a sus 19 reales).

#### Cobros a clientes — borrar cobros

- En **Cobros a clientes** (tanto en Finanzas como en la vista de Experiencia Solar) ahora se puede **eliminar un cobro** con el botón de la papelera en cada fila, pidiendo confirmación antes. Sirve para limpiar cobros previstos que quedaron mal cargados o pagos de clientes viejos que ya no corresponden. El cambio se refleja al instante en Movimientos y en los totales.

#### Arreglos

- En **Cobros a clientes** ya **no aparecen los proyectos eliminados** (por ejemplo, obras de prueba que se borraron): el listado ahora muestra solo los proyectos vigentes.
- **Los permisos ahora se actualizan solos.** Cuando un administrador le agrega (o le quita) un permiso a un rol, el cambio toma efecto en la **próxima vez que la persona recarga la app**, sin necesidad de cerrar sesión y volver a entrar. Antes los permisos quedaban "congelados" desde el login, así que un permiso recién otorgado no aparecía hasta re-loguear.
- Al crear el acceso al portal de un cliente desde **Experiencia Solar**, el mensaje para copiar y enviar por WhatsApp ahora es **el mismo** que el de Admin (saludo con el nombre, email, contraseña temporal y link al portal), en vez de un texto más escueto y distinto.

## v8.3

### 3 de agosto de 2026

#### Reportes fotovoltaicos — historial de reportes del cliente

- En la ficha de cada generador, la pestaña **Reporte / PDF** ahora muestra el **historial completo de reportes** de ese cliente: cualquier mes generado, con su versión y estado, para **verlo en pantalla o descargar el PDF** al instante. Ya no hace falta cambiar de período para llegar a un reporte viejo.

#### Reportes fotovoltaicos — filtros en el listado

- El listado de generadores del panel de Reportes FV ahora tiene **filtros completos**: por estado (varios a la vez, con chips), por alta (dados de alta / sin alta), origen de datos (Growatt / manual), tipo de cliente (residencial / empresa), envío (enviados / pendientes) y PDF (con o sin PDF generado), más los atajos "potencia estimada", "sin destinatario" y "con pendientes".
- Se puede combinar cualquier filtro con la búsqueda por nombre. Un contador muestra cuántos generadores quedan visibles y un botón **Limpiar filtros** vuelve todo a cero.

#### Reportes fotovoltaicos — alinear con tu factura de UTE

- Cada reporte puede seguir el **ciclo de facturación de UTE** en vez del mes calendario. Si se carga el **día de corte del medidor**, el reporte cubre ese período (por ejemplo, del 24 de mayo al 23 de junio) para que los kWh se parezcan más a los de la factura; cuando se usa el ciclo, el sistema pide a Growatt los datos día por día y controla que la suma cierre con el mes.
- El día de corte se puede cargar desde el **panel interno** (en la configuración del generador) o, mejor aún, lo carga el **propio cliente desde el portal**: en la sección "Mis reportes solares" ahora hay un lugar para ingresarlo. Si no se carga nada, se sigue usando el mes calendario.
- La nota del PDF que explica por qué los montos pueden no coincidir con la factura ahora **invita al cliente a cargar su día de corte en app.voltia.com.uy**; cuando ya está cargado, el reporte aclara el período exacto que abarca.

#### Reportes fotovoltaicos — manual de uso

- Nuevo botón **"Manual de uso"** en el panel de Reportes FV: descarga un PDF con el instructivo completo de la herramienta, de punta a punta (dar de alta, traer datos de Growatt, cargar a mano, generar, enviar, portal, automatización, tarifas y problemas frecuentes). El manual muestra su versión y lleva un historial de cambios.

### 2 de agosto de 2026

#### Reportes fotovoltaicos — preparación automática cada mes

- Cada mes el sistema **prepara los reportes solo**: trae los datos de Growatt a principios de mes, calcula y deja los PDF listos alrededor del día 7, y **avisa al equipo por email** con el resumen (cuántos quedaron listos, cuántos esperan datos). Solo falta que una persona revise y apriete "Enviar".
- El envío al cliente sigue siendo manual a propósito, hasta que la preparación automática lleve unos meses probada.

#### Reportes fotovoltaicos — datos automáticos desde Growatt

- Nuevo botón **"Traer datos de Growatt"** en el panel de Reportes FV: trae la generación, el consumo y la exportación del mes de cada generador directamente desde Growatt, sin cargarlos a mano. Muestra el progreso mientras corre.
- Si a un mes le faltan días de datos del medidor (menos del 90%), se descarta ese mes en vez de mostrar un total incompleto, y queda señalado para completarlo a mano.
- Los datos cargados a mano no se pisan con los de Growatt.
- Nuevo panel **Plantas Growatt** para vincular cada planta con su generador (con sugerencias automáticas por nombre) y marcar las que no son de clientes.

#### Reportes fotovoltaicos — envío al cliente y portal

- Desde el panel de Reportes FV ahora se puede **enviar el reporte al cliente por email**, con el PDF adjunto. El envío requiere confirmación (no se manda solo) y tiene un botón de **prueba** que simula el envío sin mandar nada, para chequear a quién iría.
- Un reporte enviado no se puede volver a mandar por error: queda marcado y el botón se bloquea.
- El cliente ve sus reportes en el **portal**, en una nueva sección **Reportes**: los encuentra agrupados por año, con el ahorro del mes, y puede verlos en pantalla o descargarlos.

#### Experiencia Solar — Reportes fotovoltaicos

- Nueva pestaña **Reportes FV** dentro de Experiencia Solar para gestionar los reportes mensuales de generación de cada cliente.
- El panel lista **todos los generadores**, distinguiendo los que ya están **dados de alta** en la herramienta de los que no, con un semáforo de estado por mes (sin lectura, datos incompletos, calculado, PDF listo, enviado) y los KPIs del período de un vistazo.
- Desde el detalle de cada generador se puede: **darlo de alta** o editar su configuración (potencia contratada, reparto por franja horaria, tarifa, inversión, destinatarios), **cargar a mano la lectura del mes** (para los que no tienen Growatt o cuando el medidor falló), y **generar y previsualizar el PDF** del reporte, que queda versionado.
- Los generadores sin potencia contratada registrada se calculan con un valor estimado y quedan marcados, sin frenar el resto.

### 1 de agosto de 2026

#### Trámites UTE — la fecha de consulta se completa sola

- Cuando se **envía la consulta a UTE** desde el Onboarding (botón "Enviar consulta a UTE"), la **fecha de consulta** del módulo de Trámites UTE ahora se **completa automáticamente** con el día del envío. Es solo una ayuda: **no reemplaza la carga manual** y podés **modificarla después** cuando quieras.
- Solo se autocompleta si estaba **vacía** (nunca pisa una fecha ya cargada). Para los clientes que ya tenían la consulta hecha pero sin la fecha cargada, se completó hacia atrás con la fecha real del envío (o, si no la había, con la fecha en que se marcó la subetapa de consulta como completada).

### 31 de julio de 2026

#### Asistente Voltia con IA — quitado

- Se **removió el botón del Asistente Voltia con IA** (el que consultaba la base de datos) de todas las pantallas.

#### Traspasos — avisos unificados por rol

- Los avisos de traspaso ahora se dirigen **según el rol real** de cada persona (Gerente de Operaciones, Logística, etc.), no por marcas internas que había que configurar aparte. Cambios concretos:
  - **Materiales recibidos en depósito** → avisa al **Gerente de Operaciones** (antes iba a todo Operaciones).
  - **Ingeniería final completada** → avisa a **Logística** (para la compra/pedido de materiales).
- Cuando un aviso va a un **área** (ej. Ingeniería), ahora **incluye también a su Gerente**, para que la gerencia tenga visibilidad de lo que pasa en su área.

#### Permisos — pantalla rediseñada, más cómoda

- La pantalla de **Administración → Permisos** dejó de ser una tabla gigante con todos los roles y módulos a la vez. Ahora **elegís un rol de una lista** (a la izquierda, agrupada por área con sus sub-roles) y **ajustás solo sus permisos**, en **tarjetas por módulo** con botones claros de cada acción.
- Cada módulo muestra cuántas acciones tenés activas (ej. "3/5") y un botón para **marcar/desmarcar todo el módulo**. Hay un **buscador de módulos** y un botón **"Copiar permisos de…"** otro rol (ideal para armar un rol nuevo partiendo de otro).
- Se agregaron a la pantalla **módulos que antes no se podían configurar** (Tickets, Encuestas, Experiencia Solar, Traspasos, Comisiones, Portal del cliente): ahora todos sus permisos son visibles y editables.

#### Roles — Capataz dentro de Operaciones

- Se agregó un **rol nuevo del área de Operaciones**: **Capataz**. **Arranca con los mismos permisos que Operaciones** y se puede **ajustar por separado** desde **Administración → Permisos** (por ejemplo, dejarle solo lo que necesita en obra).
- Ya aparece al **crear o editar un usuario** y en la pantalla de permisos, como cualquier otro rol.

#### Experiencia Solar — Crear el acceso del cliente al portal desde el listado

- En el listado de **Experiencia Solar** ahora hay una columna **Usuario** que muestra de un vistazo qué clientes **ya tienen acceso al portal** (etiqueta verde "Con acceso") y cuáles **todavía no**. Así detectás al toque a quién le falta el usuario.
- En los que no tienen, aparece el botón **"Crear usuario"**: con un clic se abre una ventana ya **pre-cargada con el nombre, el mail y el teléfono** que tenga ese cliente, genera una contraseña temporal y crea el acceso. Al terminar te muestra las credenciales listas para **copiar** y compartir; el cliente deberá cambiar la contraseña en el primer ingreso.
- Funciona también para los clientes cargados de forma rápida por planilla, así pueden **abrir tickets y responder encuestas** como cualquier otro.
- Si el mail ya pertenece a un cliente existente, en vez de duplicar, **se lo vincula** a este proyecto (útil para un mismo titular con varios generadores).
- Pueden crear estos accesos los roles de **Experiencia Solar** y **Postventa** (además del administrador), directo desde su módulo, sin entrar a la administración de usuarios.

#### Tickets — abrir tickets a clientes de Experiencia Solar

- Al abrir un ticket, el selector de proyecto ahora **también incluye a los generadores de Experiencia Solar** (los cargados por planilla), no solo los proyectos con obra. Así podés abrirles y seguirles reclamos a esos clientes (por ejemplo, los que todavía no tenían un proyecto formal en el sistema).

#### Tickets — editar y eliminar

- Desde el detalle de un ticket ahora se puede **editar** el título, la descripción y la prioridad.
- Un **administrador** puede **eliminar** un ticket (por ejemplo, los que se cargaron de prueba). El resto de los roles puede editar pero no eliminar.

#### Ventas — al pasar un lead a proyecto se hereda más información

- Cuando convertís un lead ganado en proyecto, ahora la **propuesta comercial** del lead pasa **como adjunto** al proyecto (los dos PDF: la propuesta completa y el resumen). Antes quedaba solo en el lead.
- Los **comentarios** que se cargaron en el lead ahora **también aparecen en el proyecto**, con su autor y fecha originales. Se siguen viendo en el lead.
- La **potencia (kWp)** y la **cotización (USD)** se **pre-cargan desde la propuesta comercial** (los mismos números de los que sale la comisión del vendedor), en vez del estimado grueso del lead. Siguen siendo **editables** antes de crear el proyecto.

#### Arreglos

- **Tickets — el administrador no podía eliminarlos**: al intentar borrar un ticket aparecía "no tenés permiso" aun siendo administrador. Corregido: el rol administrador vuelve a poder eliminar tickets.

### 28 de julio de 2026

#### Tarifas de UTE

- Nueva pantalla en **Administración → Configuración del negocio → Tarifas UTE** para cargar los cuadros tarifarios: cargo fijo y cargo por potencia contratada de cada tarifa, los tramos de consumo de la tarifa simple y los precios por franja horaria (punta, llano, valle).
- Los cuadros se guardan **con fecha de vigencia**. Cuando UTE ajusta las tarifas no se pisan las anteriores: se duplica el cuadro vigente, se cargan los precios nuevos y se publica con la fecha en que empezaron a regir. Así los reportes viejos se siguen viendo con los precios que tenían.
- Un cuadro arranca como **borrador**, que se puede editar libremente, y al **publicarlo** queda fijo. Antes de publicar se avisa cuántos reportes ya calculados dependen del cuadro anterior.

### 27 de julio de 2026

#### Proyectos — columna "Asesor" en la vista general

- En la vista general de **Proyectos**, la columna **"Instalación"** se reemplazó por **"Asesor"**: ahora se ve de un vistazo **qué asesor comercial vendió** cada proyecto. La columna es **ordenable** (los proyectos sin asesor quedan al final).

### 26 de julio de 2026

#### Finanzas — Facturación al cliente (facturas pendientes de emitir)

- Nueva pestaña **Facturación** en Finanzas para llevar el control de qué facturas **tenés pendientes de emitir**. No todos los clientes llevan factura, así que ahora cada proyecto tiene un check **"Lleva factura"** y una **nota** libre (para anotar RUT, razón social, a nombre de quién facturar, etc.).
- El check y la nota se cargan al **crear un proyecto** y también se pueden editar después desde la ficha del proyecto (botón **Editar**).
- En la pestaña Facturación ves la lista de proyectos que llevan factura, filtrable entre **Pendientes**, **Emitidas** y **Todas**. Cuando emitís una factura, la marcás con **"Marcar emitida"** (queda registrada con la fecha) y sale de las pendientes; si te equivocaste, podés **Revertir**. La nota se puede editar directo desde el listado.

#### Experiencia Solar — Cobros a clientes

- **Experiencia Solar** ahora tiene su propia pestaña **Cobros**, para revisar y gestionar los pagos de los clientes **sin entrar a Finanzas** (no ve gastos ni el resto de la parte financiera).
- Muestra el listado de clientes con lo **cobrado**, lo **pendiente** y el estado de cobranza, con **buscador** y **filtros** (por estado de cobranza y por activos/todos). Tocando un cliente se abren sus cobros, donde podés: **registrar un cobro nuevo** (pagado o pendiente), **marcarlo como pagado**, y **editar el monto** si el cliente pagó de más o de menos.
- Botón **"Copiar resumen (WhatsApp)"**: copia un resumen prolijo de pagos (presupuesto, cobrado, pendiente y el detalle) listo para pegarle al cliente por WhatsApp.
- Es la **misma información que Finanzas**: cualquier cambio hecho desde Experiencia Solar se ve al instante en Finanzas (Cobros y Movimientos), y al revés.

#### Experiencia Solar — Ver la respuesta de una encuesta

- En **Experiencia Solar → Encuestas**, al tocar una encuesta ahora se abre una **ficha con la respuesta completa** del Generador: la calificación en estrellas, el comentario entero, y quién respondió y cuándo. Antes el clic te sacaba directo a la ficha del cliente y no podías ver lo que había contestado.
- Si la nota fue baja, la ficha lo avisa (recordá que eso genera un seguimiento). Desde la misma ficha tenés un botón **"Ver ficha del cliente"** por si querés ir al proyecto.

#### Arreglos

- **Cobros — planes de pago que no se podían editar**: en muchos proyectos el asistente de plan de pagos te obligaba a "crear el plan desde cero" en vez de dejarte **editar** los cobros que ya tenías, y al recrearlo quedaban cuotas duplicadas. Ahora el plan de pagos es, simplemente, **todos los cobros pendientes (previstos) del proyecto**, sin importar si los cargaste con el asistente o a mano desde "Registrar cobro". Así siempre podés **editarlos** desde el asistente y, al guardar, reemplaza los pendientes sin duplicar.
- **Cobros — al editar un movimiento el cambio ahora se refleja al instante**: si corregías el monto (o el estado) de un cobro desde la pantalla de Movimientos, la vista de **Cobros por proyecto** seguía mostrando el valor viejo hasta recargar la página. Ahora se actualiza sola.

### 25 de julio de 2026

#### Arreglos

- **Documentos con tildes o caracteres especiales en el nombre**: los archivos cuyo nombre tenía tildes, emojis, guiones largos o comillas curvas (típico de nombres armados en Mac) daban error al abrir la vista previa o descargarlos. Ahora **abren y se descargan bien**, conservando el nombre original con sus acentos. Aplica a documentos de proyecto, adjuntos de informes y de leads, y a los PDF y ZIP que genera el sistema.

### 23 de julio de 2026

#### Roles nuevos — Gerencias y Logística

- Se agregaron **roles de gerencia**: **Gerente de Operaciones, Gerente Comercial, Gerente de Ingeniería** y **Gerente de Finanzas**. Cada uno arranca con **los mismos permisos que su equipo** y se puede ajustar aparte desde **Admin → Permisos** (por ejemplo, darle acceso a Métricas o a Finanzas) sin tocar el rol base.
- Nuevo rol **Logística**, con acceso a **Stock** (gestión completa) y lectura de **Operaciones** e **Ingeniería** (para ver materiales y compras).
- Los roles nuevos ya aparecen al **crear o editar un usuario** y en la matriz de permisos. Cada rol se muestra con su propia **etiqueta y color** en el listado de usuarios.

## v8.2

### 22 de julio de 2026

#### Ventas — pipeline más simple, vista priorizada y reclamos

- Se **redujeron las etapas** del pipeline comercial a las que se usan de verdad: **Nuevo lead → Cotizado → Reclamado → Agendar visita → Visitado**, más **Cerrados**. Los leads que estaban en etapas viejas se **reubicaron solos** según su avance real (si tenían visita, cotización, etc.).
- Nueva vista **"Priorizada"** (botón al lado de Kanban y Lista): lista los leads activos **de más avanzado a menos** — Visitados, Agendar visita, Cotizados, Reclamados y Nuevos — para atacarlos por prioridad. Dentro de cada grupo, primero los que esperan hace más tiempo. Usa **las mismas tarjetas que el Kanban** (con nombre, monto, responsable, días y reclamos) acomodadas varias por fila.
- La **búsqueda** y el filtro **"Solo míos"** ahora también funcionan en la vista Priorizada (antes solo estaban en el Kanban).
- Nuevo filtro **por vendedor asignado** en el Kanban y la Priorizada: un desplegable para ver los leads de un vendedor puntual, de todos, o los **"Sin asignar"** (muestra solo usuarios internos del equipo, no clientes del portal). Y podés **colapsar cada etapa** en la vista Priorizada tocando su título.

#### Arreglos

- **Métricas — Ventas**: se quitó la tarjeta **"Tasa de conversión lead → cierre"** del panel de ventas.
- **Proyectos — filtro por "Etapa actual"**: al filtrar por una etapa (p. ej. "Onboarding") ya **no aparecen mezclados** proyectos que muestran otra etapa. Ahora el filtro respeta exactamente la etapa que se ve en la columna "Etapa actual" (antes también traía proyectos que tenían esa etapa u otra corriendo en paralelo, como Tramitación UTE, aunque su etapa mostrada fuera otra).
- **Ventas — filtro por propietario (vista Lista)**: se ensanchó el desplegable para que se lea el nombre completo del vendedor (antes quedaba cortado).
- El kanban suma una **columna "Cerrado"** al final (junta ganados y perdidos, cada uno con su etiqueta). Para cerrar un lead **arrastralo a esa columna** —o usá **"Cerrar lead…"** en el menú de la tarjeta— y elegí **Ganado** o **Perdido**: se abre el lead con el cierre listo (Perdido pide el motivo; Ganado abre la comisión y el pase a proyecto).
- **Contador de reclamos**: cada tarjeta muestra **"xR"** con la cantidad de reclamos hechos al lead, y un botón **"+"** para **sumar un reclamo al instante** desde la propia tarjeta (o desde la vista priorizada), sin abrir el lead.

#### Arreglos

- **Consulta a UTE**: el correo de consulta a UTE volvió a salir **sin el formato de marca** de las notificaciones automáticas. Ese mail es una carta que enviás a UTE desde tu propia casilla, así que va con el texto simple como antes (el diseño nuevo queda solo para las notificaciones internas automáticas del sistema).

### 20 de julio de 2026

#### Métricas de Operaciones — obras realizadas bien contadas

- Se corrigió el conteo de **"Instalaciones realizadas"** (y con él **kWp instalados** y **obras ponderadas**). Ahora una obra cuenta como realizada cuando su etapa **"Ejecución de obra" está finalizada**; en su defecto, cuando el **proyecto está marcado como finalizado**. La fecha usada es la de finalización de la obra (o, si no la tiene, la de finalización del proyecto).
- Antes se miraba una etapa vieja del pipeline que casi ningún proyecto usa ya, por lo que **subcontaba muchísimo** (mostraba apenas unas pocas obras en todo el año). Como todo daba valores mínimos, además **parecía que el filtro por trimestre no cambiaba**; ahora los números reflejan la realidad y cambian bien al elegir otro trimestre.
- Efecto secundario: los **objetivos de kWp instalados** vuelven a mostrar su avance real (antes se veían casi en cero por el subconteo).

#### Consulta a UTE (Onboarding) — potencia del generador obligatoria

- En el generador de **consulta a UTE**, el campo **"Pot. comprometida generador"** ahora es **obligatorio**: aparece marcado con un asterisco y no deja **enviar la consulta** hasta completarlo (el botón queda deshabilitado y avisa si falta).

#### Correos — formato nuevo y más claro

- Todos los correos automáticos (traspasos de etapa, recordatorios de deadline, escalaciones, reportes, avisos de habilitación, "listo para Operaciones", etc.) ahora salen con un **diseño de marca Voltia**: encabezado, título grande con la **referencia clara de lo que se está informando** y el contenido bien legible, para que no se pierda entre el texto.
- Antes solo un tipo de correo tenía formato lindo y el resto llegaban como texto plano; ahora **todos** comparten el mismo estilo.

### 19 de julio de 2026

#### Proyecto — subir adjuntos desde la vista general

- Ahora podés **subir archivos al proyecto directamente desde su vista general**, en la sección **"Documentos"**: hay un botón **"Subir archivo"** y también podés **arrastrar y soltar** el archivo sobre la sección. Antes solo se podía adjuntar entrando a una etapa puntual.
- El archivo subido así queda asociado al proyecto (etiqueta **"Proyecto"**) y aparece en el mismo listado de documentos, junto con los de cada etapa y los generados por las herramientas.

#### Documentos UTE — autoguardado

- El generador de **Documentos UTE** ahora **autoguarda** los cambios mientras completás el formulario (cliente, sistema fotovoltaico, trámite, potencias, fechas). Si se te cierra o recargás la página, al volver a entrar **reabre con lo último cargado** para ese proyecto, sin depender de que hayas apretado "Guardar".
- Junto a los botones aparece un indicador de estado (**"Guardando…"** / **"Autoguardado hace un rato"**) para que sepas que quedó guardado. El botón "Guardar configuración" sigue estando para forzar el guardado cuando quieras.

## v8.1

### 17 de julio de 2026

#### Pipeline — cambiar la etapa del proyecto a mano

- Ahora podés **fijar la etapa mostrada del proyecto a mano**, para avanzarlo aunque quede alguna sub-tarea pendiente (antes la etapa quedaba "clavada" hasta completar todo). En el detalle del proyecto, debajo del pipeline, hay un control **"Etapa mostrada"** con la opción **"Cambiar etapa…"** (solo hacia adelante) y **"Volver a automático"**.
- Es un **empujón hacia adelante**: si después el trabajo real avanza más que lo que fijaste, se muestra la etapa más adelantada; nunca se muestra una etapa anterior a la real. Los proyectos con etapa fijada a mano se marcan con una etiqueta **"manual"** en la lista.
- Al **confirmar un traspaso de etapa**, el popup ahora pregunta si querés **avanzar la etapa mostrada** a la que sigue (viene **tildado por defecto**); podés destildarlo para cambiarla después a mano.

#### Arreglos

- **Etapa "Tramitación UTE" adelantada**: como el trámite de UTE arranca desde el principio, algunos proyectos figuraban en **"Tramitación UTE"** cuando en realidad todavía estaban en una etapa anterior (Validación de Operaciones, Ingeniería, Compras u Obra). Ahora la etapa mostrada refleja el **avance real** del proyecto: UTE recién aparece como etapa actual cuando la **Obra está terminada**.
- **Dashboard "Mis proyectos por etapa"**: ahora agrupa los proyectos por **área** (Ventas, Ingeniería, Operaciones, Trámite UTE, Experiencia Solar). Antes usaba las etapas viejas, así que los proyectos en las etapas nuevas no se contaban y varios tiles quedaban en "0".
- **Filtro de proyectos por etapa**: el desplegable ahora lista las **8 etapas nuevas** (Onboarding, Pre-Ingeniería, Validación de Operaciones, Ingeniería Final, Compras, Ejecución de Obra, Tramitación UTE, Post-Habilitación). Antes tenía las 5 viejas, así que los proyectos en las etapas nuevas no se podían filtrar.
- **Datos técnicos**: ahora se pueden **eliminar los sistemas adicionales** cargados por error. Cada sistema extra tiene un botón "Eliminar" (el sistema principal no se borra desde ahí).

### 16 de julio de 2026

#### Ingeniería — plantillas de lista de materiales

- En la herramienta **Lista de materiales** de cada proyecto se sumó el botón **"Usar plantilla"**: precarga de una sola vez la base de materiales que se repite en casi todas las obras, en lugar de agregar los ítems uno por uno.
- Vienen **tres plantillas** listas según el tipo de instalación — **Monofásico**, **Trifásico 230** y **Trifásico 400** — armadas a partir de los materiales realmente usados en los proyectos anteriores.
- Al aplicar una plantilla se **agregan solo los ítems que faltan**: si ya tenías algunos cargados, respeta sus cantidades y no duplica nada. Las cantidades las ajustás después como siempre.
- Nueva sección **Admin → Plantillas de materiales** para crear y editar plantillas: elegís los ítems del catálogo, fijás cantidades y activás o desactivás cada plantilla.

#### Ingeniería — control de costos en la lista de materiales

- En la herramienta **Lista de materiales** se sumó un panel **"Control de costos"** que muestra el **subtotal sin IVA de cada categoría** y el total general, actualizándose en vivo a medida que ajustás cantidades.
- Si hay precios en distintas monedas, los muestra separados (USD y UYU). El panel es colapsable y respeta los filtros activos (si filtrás por categoría o estado, el total refleja lo mostrado).

#### Traspasos — ver a quiénes se notifica

- En el **popup de confirmación de traspaso** (y en la bandeja de **Pendientes**), además del resumen por área ("Se notifica a: ADMIN (copia) 4…") ahora hay un desplegable **"ver N"** que lista **las personas concretas** que van a recibir la notificación: nombre, área y una etiqueta **"copia"** para quienes van en copia.

#### Experiencia Solar — próximos mantenimientos

- En el listado de **Generadores** se agregó la columna **"Próx. mantenimiento"**: muestra qué **aniversario** de la puesta en marcha cumple cada cliente y **cuánto falta** (ej. "cumple 2 años · en 4 d"). Los que aún no están habilitados muestran "—".
- La columna es **ordenable**: podés listar los clientes por proximidad al próximo aniversario para ver a quién le toca mantenimiento primero.

#### Ventas — pase automático a "Cotizado"

- Cuando un lead tiene una **propuesta comercial generada**, ahora pasa **automáticamente a la etapa "Cotizado"** (antes solo ocurría con el generador viejo; el nuevo no lo hacía). Solo avanza: no mueve leads que ya estén negociando, visitados o cerrados.
- La **fecha de cotización** ("Propuesta enviada") queda registrada con la fecha de la **primera propuesta** generada del lead.
- Se corrigieron los leads existentes que ya tenían propuesta pero habían quedado sin pasar a "Cotizado".

### 15 de julio de 2026

#### Traspasos — aviso en el momento

- Cuando una acción **dispara un traspaso**, ahora aparece un **popup al instante** para confirmarlo, sin tener que entrar a la campana ni a la bandeja de Pendientes.
- Desde el popup (y también desde la bandeja) podés **Confirmar y notificar**, **Cancelar** (lo puede hacer quien disparó el traspaso o un admin) o **Posponer 6 hs**. Al posponer, el traspaso se oculta del popup y de Pendientes durante 6 horas y después vuelve a aparecer; mientras tanto no escala.

#### Finanzas — ingreso de movimientos más rápido

- Al cargar un **gasto**, la categoría por defecto ahora es **"Salida proyecto"** (antes venía en "Costo variable"), que es la más habitual.
- La **cuenta de banco** dejó de ser obligatoria en cobros y pagos: podés registrar un movimiento **sin elegir cuenta**. Si elegís una, se sigue validando que la moneda coincida.

#### Arreglos

- **Admin · Pipeline por defecto** — el editor mostraba las **etapas viejas** (5) y no dejaba editar las subetapas nuevas. Ahora refleja el **pipeline actual completo** (las 8 etapas + los 2 bloques de Experiencia Solar) y permite editar y guardar sus subetapas, checklists, responsables y pesos.
- **Finanzas** — un **gasto asociado a un proveedor** cargado desde Movimientos ahora se registra como **pago concretado** (factura y pago en un solo acto) y ya **no aparece como deuda pendiente** en el estado de cuenta del proveedor. Las facturas pendientes de pagar se siguen ingresando solo desde Proveedores. Los movimientos que habían quedado mal se corrigen solos.
- **Trámites UTE** — la etapa mostraba **subetapas repetidas**: convivían las que administra el módulo de Trámites UTE con otras que se cargaban por defecto de plantillas viejas. Ahora la etapa queda con **un único juego de pasos** (los 11 del trámite) y se limpiaron los duplicados en los proyectos existentes.

### 14 de julio de 2026

#### Encuestas de satisfacción del Generador

- Ahora el Generador puede **calificar su experiencia** en distintos momentos: al **terminar la instalación**, al **finalizar la habilitación de UTE** y en **cada aniversario** de la puesta en marcha. Cada encuesta aparece sola en la nueva sección **"Encuestas"** de su portal, con un aviso en la campana; se responde con una **nota de 1 a 5 estrellas** y un comentario opcional. Todo dentro de la app, sin mails.
- Cuando un Generador deja una **nota baja (3 o menos)**, se genera automáticamente un aviso al equipo de **Experiencia Solar** (aparece en Pendientes) para que lo contacte y atienda su inquietud.
- El equipo cuenta con una nueva pestaña **"Encuestas"** dentro de **Experiencia Solar** para ver todas las respuestas, filtrarlas por tipo, estado o **solo notas bajas**, y entrar a la ficha del Generador. Las encuestas respondidas también quedan registradas en el **historial** del cliente.

#### Proyectos — una sola fecha (Venta) y orden para planificar

- En la lista de **Proyectos** se quitó la columna **"Inicio"**, que confundía a la hora de planificar. Queda la **fecha de Venta**, que es la fecha en que se cerró el lead como ganado (o la que se define al crear el proyecto, precargada con esa fecha de cierre cuando viene de Ventas).
- La lista ahora se **ordena por fecha de venta, de la más vieja a la más nueva** por defecto, para ver primero qué obra hay que agendar. Podés invertir el orden tocando el encabezado **"Venta"**.

#### Arreglos

- **Ingeniería** volvía a aparecer vacío (sin proyectos en la lista ni en el buscador lateral, y las herramientas no se podían abrir). El módulo seguía buscando la etapa de ingeniería con el nombre del **pipeline viejo**, y como los proyectos nuevos usan las etapas **Pre-ingeniería** e **Ingeniería final**, ninguno aparecía. Ahora reconoce las etapas nuevas y muestra cada proyecto con su estado (En cola / En proceso / Completada).

### 13 de julio de 2026

#### Mis tareas — una tarea, varios responsables

- Ahora una **tarea** (tanto las **sueltas** como las asociadas a un proyecto) se puede **asignar a varias personas** a la vez. No se duplica la tarea: es **la misma**, compartida, y **cualquiera de los asignados puede resolverla**, editarla o eliminarla.
- La tarea aparece en **"Mis tareas"** de **cada** persona asignada. Al crearla o editarla, el campo de asignación permite **elegir varios** con buscador; se muestran como etiquetas y se quitan con un toque.
- Las tareas que ya tenías siguen igual: su responsable actual queda como asignado.

### 12 de julio de 2026

#### Portal del Generador — campana de avisos

- El **portal del Generador** ahora tiene su propia **campana de notificaciones** en el encabezado, con un contador de avisos sin leer. Hasta ahora el cliente solo veía el estado de su instalación en la lista; ya no necesita entrar a buscar si hubo novedades.
- Muestra los avisos dirigidos al Generador (por ejemplo, cuando **cambia el estado de uno de sus tickets**). Al tocar un aviso queda marcado como leído y lleva directo a la sección correspondiente; también se pueden **marcar todas como leídas**. Todo dentro de la app, sin mails.

#### Ficha del cliente — Historial más completo

- El **Historial** de la ficha del cliente (Experiencia Solar) ahora **unifica más fuentes** en un solo feed cronológico. Además de las actividades de Ventas, los comentarios y las interacciones, ahora incluye: los **avances de etapa del proyecto** (cuándo arrancó/terminó cada etapa de la obra), los **traspasos entre áreas**, la **apertura y resolución de tickets** y los **documentos generados** para el cliente (contrato, proforma, propuesta).
- Cada evento se distingue con su **color de origen** (Ventas / Proyecto / Cliente / Ticket) y su ícono. Las **interacciones** ahora muestran además el **canal, la dirección (entrante/saliente) y el motivo** que antes no se veían en el historial.

#### Tickets — nuevo sistema de reclamos y consultas

- Se agregó un **sistema de tickets** para seguir reclamos y consultas sobre una instalación. Vive en **"Mis tareas → Tickets"**.
- **Cualquiera del equipo** puede **abrir un ticket** contra un proyecto (con prioridad), **derivarlo** a Ingeniería u Operaciones (les llega el aviso desde **Pendientes**), marcarlo **en progreso**, **resolverlo** (avisa a Experiencia Solar) y **cerrarlo**. Cada ticket tiene una conversación, con la opción de **notas internas** que el cliente no ve.
- **El cliente** también puede, desde su **portal** ("Mis tickets"), **abrir un ticket** y seguir la conversación con el equipo. Es la primera vez que el Generador puede escribirnos desde el portal (todo dentro de la app, sin mails).

#### Menú — "Pendientes" ahora vive dentro de "Mis tareas"

- "Mis tareas" pasa a tener **pestañas**: **Tareas**, **Pendientes** y **Tickets**. La bandeja de traspasos por confirmar, que antes era un ítem aparte en el menú principal, ahora es la pestaña **"Pendientes"** dentro de "Mis tareas". Los enlaces y avisos que llevaban a Pendientes siguen funcionando.

#### Traspasos — el cierre del trámite UTE avisa solo a Experiencia Solar

- Al **finalizar un trámite UTE** (con el botón de la etapa o cargando la fecha de finalización), ahora se genera automáticamente el **traspaso a Experiencia Solar** (queda en **Pendientes** para confirmar) para avisar al Generador que ya puede empezar a producir su energía. Antes ese aviso no se disparaba solo al cerrar el trámite y había que gatillarlo a mano.

#### Costos de obra — no-material y costo por kW

- En la pestaña **Costos** de un proyecto se agregó una sección **"Costo no-material"** para cargar a mano los costos que no salen del stock: **mano de obra, tercerizados, fletes**, etc. (concepto, monto, moneda y fecha opcional). Se pueden agregar y eliminar, y quedan registrados en el historial del proyecto.
- Estos costos se **suman al costo real de la obra**, por lo que ahora el **margen real** y el nuevo indicador **"Costo real por kW"** (costo total dividido por la potencia instalada) reflejan el costo completo, no solo los materiales. El costo por kW muestra además el **previsto por kW** y la potencia como referencia, para comparar la eficiencia entre obras de distinto tamaño.

#### Calendario — fecha de obra tentativa vs. confirmada

- En el **Calendario de instalaciones**, las obras ahora se distinguen visualmente según estén **confirmadas o no**: las **tentativas** (la fecha que agenda Ventas al inicio, todavía sin confirmar) se ven **rayadas y con borde punteado**; las **confirmadas** (que el responsable de Operaciones confirma más adelante) se ven con **relleno lleno**.
- Se agregó una **referencia** arriba del calendario que explica los dos estados, y al pasar el mouse por una obra tentativa el globo aclara "Fecha tentativa (sin confirmar)".
- Además, en el pipeline nuevo de 8 etapas, el calendario vuelve a **reconocer correctamente la etapa de obra** (para pintar en verde las obras ya terminadas y para los avisos de coherencia de fechas), que había dejado de detectarse con el cambio de etapas.

#### Estado de resultados — los pagos a proveedores del mes ahora se ven siempre

- El **Estado de resultados** ahora muestra los **pagos a proveedores según la fecha en que se pagaron**, por su monto real. Antes, si pagabas **una parte** de una factura grande (o una cuenta con varias facturas), ese pago **no aparecía** hasta saldar la factura completa, y cuando aparecía lo hacía con la fecha de la factura, no la del pago.
- Ahora cada pago cae en el mes en que salió la plata, aunque la factura siga parcialmente pendiente. Así el resultado del mes refleja **todas las salidas reales** a proveedores.

### 11 de julio de 2026

#### Generadores importados por CSV — fuera de Proyectos, contados como obras históricas

- Los Generadores que se cargan por **CSV** en Experiencia Solar son registros **livianos** (un cliente, sin obra ni pipeline). Ahora **dejan de aparecer en la lista de Proyectos** —donde figuraban sin instalador y ensuciaban la vista— y quedan **solo en Experiencia Solar**.
- En **Métricas**, estos importados **ya no cuentan** como proyectos activos, pero **sí se suman como obras realizadas** en el año de su **Fecha entrega** cargada (2023, 2024…), para poder medir las obras de años anteriores.
- Se aplicó también a los **ya cargados** anteriormente.

#### Borrar proyectos, Generadores y leads

- Ahora se puede **borrar un proyecto** desde su ficha: al lado del lápiz de editar aparece un botón de papelera.
- En **Experiencia Solar**, cada Generador del listado tiene un botón de **papelera** para borrarlo.
- Para evitar borrados accidentales, la confirmación pide **escribir en letras un número** que se muestra en pantalla (ej. "tres"). Mismo criterio en la **lista de proyectos** (antes había que tipear el código completo) y al **borrar un lead** en Ventas (antes un cartelito del navegador).
- En todos los casos es un **borrado que se puede deshacer**: el proyecto/Generador/lead desaparece de todas las listas de la app, pero queda guardado por si hace falta recuperarlo. Solo lo ven quienes tienen permiso para borrar.

#### Traspasos que se disparan al completar las tareas

- El **traspaso al área siguiente** ahora se genera **cuando se completan las sub-tareas** de la etapa, no cuando alguien marca la etapa entera a mano. Al resolver la última tarea, la etapa se cierra y queda el traspaso **pendiente de confirmar** en "Pendientes".
- Las sub-tareas marcadas **"No aplica"** cuentan como resueltas (antes dejaban la etapa trabada sin poder cerrarse).

#### Finanzas — el pago a proveedor se descuenta solo del estado de cuenta

- Al **registrar un pago a un proveedor** (desde la ficha del proveedor o desde Pagos), el pago ahora se **descuenta automáticamente de las facturas adeudadas, de la más vieja a la más nueva**, sin tener que elegir factura por factura. Si el pago supera la deuda, el sobrante queda **a favor del proveedor**.
- Antes, un pago registrado desde el proveedor quedaba **"sin aplicar"** si no se seleccionaban las facturas a mano: no descontaba la deuda y **no aparecía en el Estado de resultados**. Ahora aparece en el mes del pago, como corresponde.
- El pago hecho desde **Movimientos** (aplicado a una factura puntual) sigue funcionando igual que antes.

#### Arreglos

- **Habilitación UTE → cierre del proyecto**: con el pipeline nuevo de 8 etapas, los proyectos cuyo trámite UTE ya estaba **finalizado** no avanzaban solos a Post-Habilitación ni quedaban marcados como **Completados**. Ahora vuelve a hacerlo automáticamente, usando la **fecha real de finalización** del trámite (no la de hoy), y se corrigieron los proyectos que habían quedado trabados.

## v8.0

### 10 de julio de 2026

#### Experiencia Solar (antes "Atención al Cliente")

- El área de atención al cliente pasa a llamarse **Experiencia Solar**, y a los clientes ahora los llamamos **Generadores**. El cambio se ve en el menú, en el portal (**"Portal de Generadores"**) y en las comunicaciones del área.

#### Pipeline del proyecto — 8 etapas + Experiencia Solar en paralelo

- La vista del proyecto muestra el **pipeline expandido a 8 etapas** (Onboarding, Pre-Ingeniería, Validación de Operaciones, Ingeniería Final, Compras, Ejecución de Obra, Tramitación UTE y Post-Habilitación), con **color por área** y la etapa en curso resaltada.
- Debajo, en **paralelo**, aparecen los bloques de **Experiencia Solar** (Seguimiento Preobra y Habilitación): son **clickeables** y tienen sus propias sub-tareas para llevar el acompañamiento del Generador durante todo el proceso.
- Las **etapas completadas se ven en verde**, claramente identificables de un vistazo; la etapa en curso queda resaltada.
- (Aplica a los proyectos nuevos.)

#### Traspasos entre áreas

- Al cerrar una etapa se genera un **traspaso** hacia el área que sigue. Llega una notificación para **confirmarlo** desde la nueva sección **"Pendientes"**; recién al confirmarlo se avisa al área correspondiente. Así ninguna entrega entre áreas se traspapela.

#### Experiencia Solar — importar y editar Generadores

- Nuevo botón **"Importar"**: subís un **CSV** con Generadores anteriores (la misma estructura que el "Exportar"), ves una **vista previa** con los **duplicados marcados** y las columnas faltantes avisadas, y confirmás. Se cargan sin tener que crear el proyecto completo.
- En el **listado** ahora se pueden editar **todos los datos** con un clic: nombre, departamento, potencia, asesor, estado y etapa (con desplegables), además de mail, teléfono y fecha de entrega.

#### Aviso de habilitación al Generador

- Cuando UTE finaliza el trámite, si en **24 a 48 horas** no se registró el aviso al Generador, Experiencia Solar recibe un recordatorio (y a las 48 h se escala a administración). El listado marca a los Generadores con **aviso pendiente**.

## v7.1

### 8 de julio de 2026

#### Onboarding — Generador de proforma BBVA

- Nueva herramienta en la subetapa **Modalidad de pago definida** del onboarding: un **generador de proforma** para solicitar financiación al banco (BBVA), con el mismo estilo que el contrato —formulario a la izquierda con datos **precargados** del cliente y del sistema, y **vista previa en vivo** a la derecha. El **monto solicitado** se carga a mano; el resto se completa o ajusta.
- Con **"Generar proforma BBVA"** se crea una **versión** en PDF (documento branded con el diseño de Voltia: logo, tabla de financiación, descripción del sistema, firma y datos de la empresa). Cada generación queda **listada** para **previsualizar** o **descargar** y enviar al banco. El archivo se llama "Proforma BBVA Voltia - {cliente} - V{n}".

#### Onboarding — Generador de contrato

- Nueva herramienta en la subetapa **Contrato** del onboarding: un **generador de contrato** con el mismo estilo que el de propuestas —formulario a la izquierda con los datos **precargados** del cliente, el sistema y el precio, y la **vista previa del contrato en vivo** a la derecha. Lo que falte se completa a mano (los campos obligatorios se marcan).
- Con **"Generar contrato"** se crea una **versión** en PDF; cada generación queda **listada** en la subetapa para **previsualizar** o **descargar** y enviársela al cliente. El archivo se llama "Contrato Voltia - {cliente} - V{n}".

#### Cotizador — costo de instalación eléctrica por tamaño

- El **costo de instalación eléctrica** ahora **escala con el tamaño del sistema**: cuantos más paneles, mayor el costo (antes era un valor fijo por tipo de suministro, sin importar la cantidad). Se aplica por tramos de cantidad de paneles.
- La **tabla de multiplicadores es editable** desde **Admin → Propuestas → Defaults**, en la nueva sección **"Instalación eléctrica — multiplicador por tamaño"** (7 tramos: 1–10, 11–20, 21–30, 31–40, 41–50, 51–100 y 101+).

#### Cotizador — más información arriba

- La barra de indicadores del cotizador ahora muestra también el **precio final con IVA** (destacado), además del ahorro, el espacio, la potencia pico, el retorno y el precio por kW.
- El **markup** vuelve a poder **editarse desde el cotizador** por el asesor.

#### Propuestas — nombre del archivo

- El PDF (y el Excel) de la propuesta se descargan con un nombre claro: **"Propuesta Comercial Voltia - {Nombre del cliente} - V{número de versión}"** (el resumen agrega "- Resumen"). Antes usaba un nombre corto con solo el apellido.

### 6 de julio de 2026

#### Comisiones del asesor comercial

- **Nueva sección "Comisiones"** en el menú: cada asesor ve sus comisiones (pendientes y pagadas) con el **saldo total a cobrar** destacado, lo **cobrado en el año**, la **cantidad de ventas cerradas**, un **gráfico mensual** (cobradas vs. proyectadas) y una **tabla** con filtros (todas / pendientes / pagas) y orden por fecha o monto. Un asesor ve solo las suyas; Administración y Finanzas ven las de todos.
- **Al marcar un lead como Ganado** se abre un paso para **elegir qué propuesta aceptó el cliente** (por defecto la última) y así **registrar la comisión**: se calcula automáticamente sobre esa propuesta y queda **congelada**. Si la venta se cerró con una propuesta vieja, un administrador puede **cargar el monto a mano**.
- La comisión genera un **pendiente en Finanzas**. Cuando Finanzas lo marca como **pagado**, la comisión pasa sola a **Pagada**. Ese movimiento **no se puede borrar** desde Finanzas (se gestiona desde Comisiones).
- Si se **reabre** un lead que ya estaba ganado y tenía comisión, se muestra un **aviso** (la comisión y su pendiente se mantienen).
- **Comisión manual**: desde el dashboard de Comisiones, Administración/Finanzas pueden **cargar una comisión suelta a un asesor** (monto, fecha y concepto), sin necesidad de un lead. Genera su pendiente en Finanzas igual que las demás.

#### Ficha del cliente — Fecha de venta e Historial

- La ficha del cliente ahora muestra la **Fecha de venta** (el momento en que se cerró el lead como ganado), además de la Fecha de entrega. Se completa automáticamente al convertir el lead en proyecto.
- Nueva pestaña **"Historial"** en la ficha: un único hilo con todo lo que pasó con ese cliente —cambios de etapa en Ventas, comentarios del lead y del proyecto, e interacciones— ordenado por fecha y con una etiqueta que indica de dónde viene cada cosa (Ventas / Proyecto / Cliente).

#### Propuestas y calculadora

- **Propuestas viejas (Excel)**: desde el panel del lead ahora se puede **descargar el Excel** de una propuesta vieja y **descartarla o restaurarla** (con confirmación), igual que las nuevas.
- **Admin → Propuestas → Defaults**: se agregó la sección **"Generación y dimensionamiento"** para editar el rendimiento anual, los metros cuadrados por panel y los **factores estacionales de generación** (los 12 meses) sin tocar código.
- **Constructor de propuestas**: la barra de indicadores de arriba ahora muestra también la **potencia pico** (kWp), el **tiempo de retorno** (en años) y el **precio por kW con IVA**, además del ahorro y el espacio.

### 28 de junio de 2026

#### Proyectos — Cierre automático al finalizar el trámite UTE

- Cuando se marca el **trámite UTE como finalizado**, el proyecto **avanza solo a la etapa Post-Habilitación** y queda en estado **Finalizado**, usando la **fecha real del trámite** (no la del día en que se procesa). Antes había que cerrarlo a mano y varios quedaban "colgados" en Habilitación UTE.
- En la sección **Clientes**, esos proyectos pasan a **E3 · Post-Habilitación** automáticamente, derivado del avance real del proyecto.

#### Arreglos

- **Filtro de etapa en Proyectos:** filtrar por **"Post-Habilitación"** ahora trae también los proyectos ya completados que están en esa etapa (antes devolvía 0 aunque se vieran en el listado). El filtro quedó alineado con la etapa que se muestra.

<!-- Nota interna (Ola 3): el filtro de "Mis tareas" oculta tareas de proyectos en estado Finalizado/Completado. Revisar cuando Post-Habilitación empiece a generar tareas (mantenimientos, etc.), porque esas tareas quedarían ocultas. -->

## v7.0

### 28 de junio de 2026

#### Recorrido del cliente — "Postventa" pasa a llamarse "Post-Habilitación"

- La etapa final del recorrido del cliente y del pipeline, antes **"Postventa"**, ahora se llama **"Post-Habilitación"** en toda la app: el chip del cliente (E3), los filtros y tableros del módulo Proyectos, y la ficha del proyecto. Refleja mejor que es la etapa que arranca una vez habilitado el sistema y se extiende en el tiempo (mantenimientos, reportes). *(Solo cambia el nombre visible; la lógica y los datos quedan igual.)*

#### Experiencia de Clientes — Nueva sección para ver toda la cartera

- **Nueva sección "Clientes"** (menú Experiencia de Clientes): un listado con todos los clientes para ver de un vistazo en qué anda cada uno. Se puede **buscar** por nombre, mail o teléfono y **filtrar** por estado, etapa, asesor y departamento, además de **ordenar** por nombre, etapa, potencia o fecha de entrega.
- **Etapa en dos niveles:** cada cliente muestra en qué **etapa del recorrido** está (E1 Pre-obra, E2 Habilitación, E3 Post-Habilitación) y, debajo, la **etapa puntual** del proyecto (Onboarding, Ingeniería, Operaciones, Habilitación UTE o Post-Habilitación).
- **Cartera enfocada:** por defecto se ven los clientes **activos y finalizados**; los que están en cotización o archivados quedan fuera salvo que los pidas con el filtro de estado.
- **Ficha del cliente:** al entrar se ven sus datos (contacto, potencia, fecha de entrega, dirección, asesor), el **estado del trámite UTE** (etapa actual y desde cuándo) y una **bitácora de interacciones** para registrar cada contacto (WhatsApp, mail, llamada, visita u otro). Incluye botón para **ir al proyecto**.
- **Exportar:** botón para bajar el listado filtrado a un archivo (abre bien en Excel), con columnas separadas de **Recorrido** y **Etapa**.

#### Pendiente de activación (acción de un administrador)

- Para que el equipo de Experiencia de Clientes vea esta sección, un administrador debe **habilitar los permisos del módulo** y **asignar el rol Postventa** a la persona a cargo (Alejandra). Hasta que se haga, la sección no aparece para ese usuario. *(Paso manual pendiente — no se ejecutó automáticamente.)*

### 24 de junio de 2026

#### Ya podés instalar Voltia PM como app en el celular

- **Voltia PM ahora se instala como una app.** Desde el celular: en Android, Chrome ofrece **"Instalar app"**; en iPhone, Safari → Compartir → **"Agregar a inicio"**. Queda con su **ícono propio** en la pantalla de inicio y abre **a pantalla completa**, sin la barra del navegador.
- Cierre de la adaptación a móvil: las secciones de uso en campo (Ventas, Operaciones y Finanzas) quedan cómodas en el celular y la app se siente como una aplicación instalada.

### 23 de junio de 2026

#### Portal de cliente — Seguimiento del trámite UTE más claro

- **Fechas correctas:** las fechas de cada hito del trámite ahora coinciden exactamente con las que carga el equipo (antes se mostraban con un día menos).
- **La etapa que se está esperando ya no parece cumplida:** el hito en el que está parado el trámite se ve como pendiente (gris), igual que los que faltan. Cada hito tiene dos estados nada más: hecho (con su fecha) o pendiente.
- **"Último avance":** el último hito con fecha lleva un rótulo chiquito **"Último avance"** para que se note de un vistazo dónde está el trámite. No aparece cuando el trámite ya está finalizado.

#### Finanzas — Más ventanas cómodas en el celular

- El resto de las ventanas de Finanzas (nuevo movimiento, transferencia entre cuentas, factura a pagar, pago y pendiente manual, conciliar cuenta, registrar cobro, alta y edición de proveedor) ahora se abren como **panel desde abajo** en el celular y siguen centradas en la computadora.

#### Finanzas — Pendientes en el celular

- La pestaña **Pendientes** ahora se ve cómoda en el celular: cada compromiso se muestra como **tarjeta** (fecha, monto destacado, descripción) en vez de una tabla ancha que se salía de pantalla. El botón **"⋯"** de cada tarjeta abre las acciones (marcar pagado, editar, reagendar fecha, y eliminar con su texto correcto según el tipo: "Saltear este mes", "Anular factura", etc.).
- Los **filtros** (tipo, proyecto, proveedor) pasan a un panel **"Filtros"** con contador, y las métricas de arriba se acomodan en 2 columnas. En la computadora se ve igual que antes.

### 22 de junio de 2026

#### Finanzas — Tablas más legibles en el celular

- **Proveedores y Cobros como tarjetas:** en el celular, estas listas dejan de ser tablas anchas con scroll lateral y se muestran como **tarjetas apiladas**, con el nombre/cliente arriba y el saldo o pendiente destacado. Tocar una tarjeta abre el detalle. En la computadora se ven igual que antes.
- **Flujo de fondos:** la tabla de eventos proyectados también se ve como tarjetas en el celular (la fecha se sigue pudiendo editar tocándola), y los KPIs y el gráfico siguen como estaban.
- **Cuentas:** el historial de conciliaciones dentro del panel de una cuenta ya no se aprieta en pantallas chicas (ahora se desliza de costado para verlo completo).

#### Finanzas — Borrar movimientos desde el celular y ventanas más cómodas

- **Borrar un movimiento desde el celular:** al abrir un movimiento para editarlo, ahora hay abajo una **zona de peligro** con el botón **"Eliminar movimiento"** (pide confirmación). Antes solo se podía borrar desde la computadora.
- **Ventanas como panel desde abajo:** "Editar movimiento", "Plan de pagos" y "Aplicar pago a facturas" se abren como **panel desde abajo** en el celular (más cómodos de usar con una mano) y siguen centrados en la computadora.

### 21 de junio de 2026

#### Ventas — Kanban más cómodo en el celular

- **Mover tarjetas sin arrastrar:** cada tarjeta del Kanban tiene ahora el ícono **⋮⋮** que abre una lista con las etapas para mandar el lead a otra columna con un solo toque. Ideal en el celular, donde arrastrar entre columnas es incómodo.
- **Arrastrar ya no se pelea con el scroll:** en el celular el arrastre arranca con un **toque sostenido** (mantené el dedo apretado un instante sobre la tarjeta). Así podés deslizar la pantalla para arriba y para abajo sin que se "enganche" una tarjeta sin querer.
- **Columnas de a una:** el tablero se desliza de costado mostrando **una columna por pantalla** (con un asomo de la siguiente) y se acomoda sola al soltar, para que siempre quede una columna prolija a la vista.

#### Ventas — Pantallas de ventas más cómodas en el celular

- **Nuevo lead y "Generar propuesta desde Excel":** estos formularios ahora se abren como **panel desde abajo** en el celular (más cómodo de completar con una mano) y siguen como ventana centrada en la computadora.
- **Filtros del Kanban:** en el celular el buscador y "Solo míos" pasaron a un botón **"Filtros"** que abre un panel; el botón muestra un contador cuando hay filtros activos. Los botones de **Nuevo lead** y el cambio entre **Kanban/Lista** quedan siempre a la vista.
- **Vista Lista en el celular:** la tabla de leads se muestra como **tarjetas apiladas** y fáciles de leer en pantalla chica; en la computadora sigue siendo la misma tabla, con orden por columna y todo igual que antes.
- **Detalle del lead:** al abrir un lead en el celular, los botones del fondo (como borrar o los comentarios) ya **no quedan tapados** por la barra de navegación inferior.

## v6.2

### 20 de junio de 2026

#### Arreglos

- **Proyectos — etapa al crear:** un proyecto nuevo ahora arranca con la etapa **Onboarding** activa (en curso) desde el momento de la creación. Antes nacía sin ninguna etapa marcada como actual, así que no se veía en qué etapa estaba parado el proyecto.

### 19 de junio de 2026

#### Finanzas — Copiar resumen de cobros para WhatsApp

- En el detalle de cobros de un cliente hay un nuevo botón **"Copiar resumen"** (arriba, junto a "Registrar cobro" y "Ver proyecto"). Copia al portapapeles un mensaje ya formateado para pegar en WhatsApp: presupuesto, cobrado y pendiente, más el detalle de pagos recibidos y próximos pagos con sus fechas y montos. Las negritas de WhatsApp ya vienen aplicadas.

#### Arreglos

- **Métricas — objetivo de kWp instalados:** las tarjetas de Métricas mostraban "sin objetivo" cuando la métrica tenía cargado solo el objetivo **anual** (sin objetivo trimestral) y la pantalla estaba en vista de trimestre, como pasaba con los **kWp instalados**. Ahora, si no hay objetivo del trimestre, la tarjeta compara contra el objetivo anual en vez de decir que no hay objetivo.

### 17 de junio de 2026

#### Arreglos

- **Propuesta comercial — gráfico de retorno de inversión:** en proyectos de montos altos (decenas o cientos de miles de dólares) el gráfico de "Retorno de Inversión" mostraba números sin escala y difíciles de leer. Ahora los montos arriba de cada barra y los del eje se muestran completos con separador de miles (por ejemplo `500.000`), igual de claros para proyectos chicos y grandes.
- **Propuesta comercial — montos del Excel con separadores de miles:** corregido el gráfico de retorno de inversión cuando los montos del Excel usan separadores de miles uruguayos (el punto). Antes un valor como `USD 46.616` se interpretaba como 46 y el gráfico mostraba cifras mil veces más chicas; ahora se lee correctamente como 46.616.

### 15 de junio de 2026

#### Ingeniería — Editar a mano el calibre de los cables del unifilar

- En el **Plano Unifilar** ahora podés **modificar el calibre (sección en mm²) de los cables**, no solo de las protecciones. El sistema lo sigue **calculando y sugiriendo** por corriente admisible, pero podés sobrescribirlo cuando necesitás ajustar por **caída de tensión** o **material**, que el cálculo automático no contempla.
- Se puede ajustar en **todos los tramos del plano**: cable **DC** (paneles ↔ tablero), cable **AC inversor → ICP de la IMG**, cable **AC ICP → tablero de la casa** y el **conductor PE a la jabalina**.
- Cada campo arranca en **Automático** y muestra entre paréntesis el valor sugerido. Si lo dejás en automático usa esa sugerencia; si escribís un número, ese se imprime en el plano. El prefijo (2x/3x/4x) y el "PE" se siguen armando solos según el tipo de red.

### 14 de junio de 2026

#### Finanzas — El flujo de fondos descuenta el saldo a favor de proveedores

- En **Flujo de fondos**, la proyección de deuda a proveedores ahora resta el **saldo a favor** (pagos que tenés a favor sin imputar a una factura): proyecta el **saldo neto** que realmente vas a desembolsar, no el bruto de la factura.
- El crédito se aplica a la factura que **vence primero** y por moneda (dólares con dólares, pesos con pesos). Si el saldo a favor cubre una factura entera, esa factura deja de proyectarse; si el crédito supera toda la deuda, el proveedor no proyecta salida.
- Ejemplo (FIVISA): factura de USD 9.701 con USD 5.000 a favor → el flujo proyecta **-USD 4.701** (antes mostraba -9.701). Coincide con el saldo neto de la ficha del proveedor.

### 13 de junio de 2026

#### Mails — Enviar la consulta a UTE desde la app

- Nueva pantalla para **enviar la Consulta de Nuevo Microgenerador a UTE** desde el proyecto: se abre con el botón **"Enviar consulta a UTE"** dentro de la subetapa **Consulta inicial UTE** del Onboarding.
- El formulario viene **prellenado** con los datos del proyecto y muestra una **previsualización del mail en vivo** al costado: lo que ves es exactamente lo que se envía.
- **Destinatarios con chips:** Para, Cc y Cco se editan agregando con Enter o coma y quitando con la cruz; las direcciones mal escritas se marcan en rojo.
- **Persona física / empresa:** un toggle cambia el encabezado, el rótulo C.I./RUT y el destino del servicio.
- **Cargar factura UTE:** desde la misma pantalla podés subir la factura y la IA completa cuenta, tarifa, potencia y más; revisás y ajustás antes de enviar.
- **Configuración de correo:** cada usuario configura su **servidor SMTP** en **Configuración → Email** (con botón "Probar conexión"). La contraseña se guarda cifrada.
- **Plantillas de email:** los administradores pueden editar la plantilla de la consulta (asunto, cuerpo, destinatarios) desde **Admin → Plantillas de email**.

### 10 de junio de 2026

#### Informes — Nuevo módulo de informes y revisiones

- Nueva sección **Informes** en el menú: permite escribir un informe, elegir a quién va dirigido (uno o varios destinatarios) y, opcionalmente, asociarlo a una obra.
- **Borradores:** mientras el informe no se envía, podés editar el título y el contenido, **adjuntar archivos** y borrarlo. Una vez enviado queda firme.
- **Revisión dirigida:** cada destinatario puede **Aprobar** o **Devolver** el informe. Para devolver hay que dejar un comentario explicando por qué. La respuesta de cada uno es definitiva.
- **Estado a la vista:** el informe muestra su estado general (Pendiente, Aprobado o Devuelto) y el detalle de qué respondió cada destinatario, con su comentario y fecha.
- **Privacidad:** cada quien ve solo los informes que escribió o que recibió. El menú marca con un **contador** los informes que tenés pendientes de responder.

#### Informes — Adjuntar al crear y ver/descargar archivos

- Ahora podés **adjuntar varios archivos directamente al crear** el informe, en un solo paso: elegís los archivos en la ventana de "Nuevo informe" y al confirmar se suben solos (ya no hace falta guardar borrador primero y adjuntar después). El adjunto es opcional.
- Si la subida se corta a la mitad, el informe **queda como borrador** con lo que sí se subió y te avisa para que lo completes — no se pierde nada ni se envía a medias.
- En el informe, cada adjunto tiene **Ver** y **Descargar**. La vista previa abre el archivo en una ventana dentro de la misma pantalla (igual que las propuestas de Ventas); PDF e imágenes se ven ahí mismo.

#### Informes — Editar y borrar tus informes en cualquier momento

- Como autor ahora podés **editar y borrar** tus informes en cualquier estado, no solo en borrador. Editar un informe ya enviado guarda los cambios sin reenviarlo.
- Al cambiar los destinatarios de un informe enviado, los que se mantienen **conservan su respuesta**; solo los nuevos quedan pendientes.

### 9 de junio de 2026

#### Métricas — Obras ponderadas usa el objetivo de instalaciones

- El KPI **"Obras ponderadas"** ahora se mide contra el **mismo objetivo** que "Instalaciones realizadas" (no necesita un objetivo propio): muestra el avance del valor ponderado contra esa meta del trimestre y del año.

#### Ventas — Borrar leads y buscar en el Kanban

- **Borrar lead:** dentro del detalle de un lead hay un botón **"Borrar lead"** (con confirmación). Disponible para quien tenga permiso de eliminar en Ventas.
- **Búsqueda en el Kanban:** arriba del tablero hay un buscador para filtrar las tarjetas por texto y un toggle **"Solo míos"** para ver solo tus leads. (La vista **Lista** ya tenía búsqueda y filtros por etapa, responsable y fechas.)

#### Stock — Operaciones puede gestionar productos

- **Arreglo:** crear, editar o eliminar productos en Stock dependía del permiso de **Configuración** (Admin), por eso un usuario con permiso de **Stock** no podía hacerlo aunque lo tuviera habilitado. Ahora alcanza con el permiso del módulo **Stock**. El rol **Operaciones** pasa a poder dar de alta y administrar productos y movimientos de stock.

### 8 de junio de 2026

#### Mis Tareas — Ver tareas sueltas completadas

- Las **tareas sueltas** ya no desaparecen al completarlas: con el toggle **"Completadas"** (el mismo de las tareas de proyecto) ahora podés ver las tareas sueltas que terminaste, ordenadas por fecha de finalización. Desde ahí podés reabrirlas si hace falta.

### 5 de junio de 2026

#### Métricas — Obras ponderadas

- Cada proyecto tiene ahora un **"Peso de obra"** (cuántas obras vale, por defecto 1) que se edita desde la ficha del proyecto. Solo los **administradores** pueden cambiarlo; el resto lo ve en solo lectura.
- En **Métricas** se agregó el KPI **"Obras ponderadas"** al lado de "Instalaciones realizadas": en vez de contar 1 por obra, suma el peso de cada una (ej. una obra grande con peso 5 suma 5). Con todos los pesos en 1 da igual al conteo simple. El conteo de instalaciones no cambia.

#### Trámites UTE — Finalizar el trámite desde la etapa del proyecto

- En la etapa **Habilitación UTE** de un proyecto ahora hay un botón **"Marcar trámite como finalizado"** que cierra el trámite (queda Finalizado y Cerrado) y **completa la etapa**, sin tener que cargar las fechas de cada paso del trámite.
- La fecha de finalización del trámite se toma de la **fecha de fin de la etapa Operaciones**. No se cargan las fechas intermedias, así que los tiempos por paso del trámite no se ven afectados.

#### Métricas — Instalaciones se cuentan al iniciar la obra

- "Instalaciones realizadas" ahora cuenta el proyecto cuando la etapa **Operaciones arranca** (fecha de inicio real), no cuando se completa. Se agrupa por trimestre/año según la fecha de inicio de la obra.

#### Pre-ingeniería — Nueva versión arranca con los datos de la anterior

- Al crear una **nueva versión** de pre-ingeniería, el formulario ahora viene **pre-cargado con los datos de la última versión** (cliente, techo, datos eléctricos, red, notas). Solo ajustás lo que cambió en vez de cargar todo de cero. Las fotos no se copian (se agregan aparte si hacen falta).

#### Unifilar — Calibre de protección DC

- El campo **Calibre** de la protección DC ahora sugiere también las variantes **3P** (16A 3P, 25A 3P, etc.) además de las 2P. Igual que siempre, podés escribir cualquier valor a mano si necesitás uno que no está en la lista.


#### Finanzas — Editar y eliminar facturas de proveedor

- En el detalle de un proveedor, cada factura ahora tiene botones para **editar** (descripción, monto, moneda, fechas) y **eliminar**.
- Al eliminar una factura que ya tenía pagos aplicados, esos pagos no se pierden: quedan como **saldo a favor del proveedor**, listos para reaplicar a otra factura (te avisa cuántos se liberaron).

### 4 de junio de 2026

#### Finanzas — Cobros previstos en el detalle del cliente

- En el detalle de cobros de un proyecto, la tabla ahora muestra los **cobros previstos** del plan de pagos junto con los ya cobrados, ordenados por fecha. Los previstos se distinguen con una etiqueta **PREVISTO** y el monto en ámbar.
- Cada previsto tiene un botón **"Marcar pagado"** que abre el mismo formulario que Pendientes (fecha del cobro + cuenta donde entró el dinero) y lo registra como cobrado sin salir del detalle.
- Los totales y el estado de cuenta siguen contando solo lo efectivamente cobrado (los previstos no inflan el "Cobrado").

### 2 de junio de 2026

#### Arreglos

- **Mis Tareas:** las subetapas que tenían fecha límite (visible en el detalle de la etapa) aparecían como "Sin fecha" en Mis Tareas. Ahora muestran su fecha correctamente y se ordenan por urgencia.

### 1 de junio de 2026

#### Documentos — Vista de lista

- En la sección **Documentos** del proyecto ahora podés cambiar entre **grilla** (tarjetas) y **lista**. La vista de lista muestra cada archivo en una fila con el nombre completo bien visible, ideal para encontrar algo cuando hay muchos adjuntos. La app recuerda tu elección.

#### Documentos UTE — Generados y firmados

- Al generar los documentos UTE desde Ingeniería, el ZIP ahora **queda guardado** en el proyecto y aparece en un bloque **"Documentos UTE generados"** dentro de Documentos, con su fecha y un botón para descargarlo. Al regenerar, reemplaza al anterior (queda siempre el último).
- Nuevo bloque **"Documentos UTE firmados"**: cuando Operaciones vuelve de la obra con los documentos firmados por el cliente, los sube ahí (PDF, fotos o un ZIP). Se pueden subir varios juntos y se van acumulando.
- Cada firmado muestra quién lo subió y cuándo; lo elimina quien lo subió o un administrador.
- Los documentos UTE no aparecen mezclados en el listado general de Documentos: tienen sus propios bloques destacados.

#### Obra — Bloque destacado y carga de fotos

- Las fotos de obra y el checklist ahora son un **bloque destacado "Obra del proyecto"** en la página del proyecto (debajo de Tareas), bien visible. Ya no están escondidos en una pestaña.
- Al subir fotos podés **elegir entre cámara, galería o archivos** — antes, en el celular, abría directo la cámara.

#### Arreglos

- El botón **"Cargar fotos de obra"** de la ficha del proyecto no se podía tocar en algunos celulares (quedaba fuera de pantalla); ahora funciona bien en mobile.

#### Obra — Accesos directos a la galería

- Ahora llegás a las fotos de obra de un proyecto desde tres lugares, sin tener que buscar el tab: un botón amarillo **"Cargar fotos de obra"** en la ficha del proyecto (junto al equipo instalador), el mismo botón dentro del panel de la etapa **Operaciones**, y un acceso directo en el **inicio** (para Operaciones y administradores).
- Desde el inicio, como no hay un proyecto elegido, se abre un buscador para elegirlo (por cliente, código o ciudad) y te lleva directo a su galería.
- Al entrar por cualquiera de estos accesos, la página baja sola hasta la galería.

### 31 de mayo de 2026

#### Obra — Galería de fotos y checklist

- Nuevo apartado **"Obra"** dentro de cada proyecto: arriba la galería de fotos y abajo el checklist de referencia.
- **Subir fotos:** podés elegir varias a la vez (o sacarlas con la cámara del celular). Se comprimen solas antes de subir para que pesen poco, con un contador **"Subiendo X de N"**.
- **Galería:** las fotos se ven en miniatura; al tocar una se abre a pantalla completa con flechas para pasar de una a otra. Cada foto se puede eliminar.
- **Descargar todas:** un botón baja todas las fotos del proyecto en un ZIP.
- **Checklist de referencia:** lista de puntos a verificar en obra con barra de progreso. Marcás cada ítem como OK o pendiente con un toque, podés dejar una observación, y agregar ítems propios al proyecto. Los ítems propios se pueden borrar; los de la plantilla, no.
- **Plantilla de checklist (Administración):** en *Procesos y reglas → Plantilla de checklist* se administran los ítems base que se copian al checklist de cada proyecto nuevo. Se pueden crear, editar, reordenar y activar/desactivar.

#### Finanzas — Estado de resultados en dólares

- El **Estado de resultados** ahora muestra todos los montos en dólares (USD). Antes los convertía a pesos. Los movimientos cargados en pesos se convierten al tipo de cambio.

#### Finanzas — Flujo de fondos

- **Costos fijos proyectados:** se corrigió un error por el que los costos fijos que vencen a fin de mes (día 31) se "salteaban" un mes —aparecían recién el mes siguiente—. Ahora se proyectan en todos los meses.
- **Filtro por tipo de movimiento:** podés prender y apagar los tipos (cobros pendientes, deuda a proveedores, costos fijos, materiales proyectados) para ver solo lo que te interesa, tanto en el listado como en el gráfico y los totales. Incluye atajos **"Todos"** y **"Ninguno"**.

## v6.1

### 27 de mayo de 2026

#### Ventas — Fechas automáticas del proceso

- En el panel **"Fechas del proceso"** del lead apareció el campo **"Fecha de creación"** (alta comercial). Se llena solo al crear el lead pero podés editarla después.
- **Visita agendada** ahora se carga automática cuando movés el lead a la etapa "Agendar visita". Si ya la habías cargado a mano, no se pisa.
- **Fecha de cierre** se llena/actualiza siempre que pasés el lead a "Cerrado ganado" o "Cerrado perdido". Si reabrís y volvés a cerrar, queda la fecha del último cierre.
- Los leads viejos que no tenían fecha de alta comercial quedaron con la fecha original del día que se cargaron.

#### Ventas — Modal "Alta comercial" más alto

- En pantallas chicas (laptops o ventanas no maximizadas) el formulario nuevo lead se cortaba arriba y abajo. Ahora el header "NUEVO LEAD / Alta comercial" y los botones "Cancelar / Crear lead" quedan siempre visibles y los campos del medio scrollean internamente si no entran.

#### Tareas — Vista unificada con comentarios

- **Un solo modal "Detalle de tarea"** reemplaza a los dos modales viejos (uno para crear desde proyecto y otro para tareas sueltas). Sirve para crear y editar cualquier tarea.
- **Comentarios con markdown** en cada tarea. Podés escribir `**en negrita**`, `*cursiva*`, listas con `- ítem` y `código inline`. Las menciones rotas y links externos no se renderizan, solo formato seguro.
- Solo el autor edita o borra sus comentarios. Los administradores ya no tienen privilegio extra sobre comentarios ajenos en tareas.
- **Click en una tarea de proyecto desde "Mis Tareas"** ya no te lleva al proyecto — abre el modal de detalle directamente y desde adentro hay un link "↗ Ir a {proyecto}" si querés navegar.
- Click en subetapa sigue navegando al proyecto, sin cambio.

### 26 de mayo de 2026

#### Mis Tareas — Vista calendario

- Toggle **Lista / Calendario** en el header de Mis Tareas. La vista lista no cambió.
- **Calendario con dos modos**: Semana (7 columnas lun–dom) y Mes (grilla del mes con días vecinos atenuados).
- Cada ítem aparece como pill con color por tipo: **azul = subetapa**, **violeta = tarea de proyecto**, **ámbar = tarea suelta**.
- Click en un pill abre el modal/navegación correspondiente; click en un día vacío abre el modal de nueva tarea con la fecha pre-llenada.
- Navegación con ← → para semanas/meses + botón "Hoy" para volver al día actual.
- Items sin fecha o completados no aparecen en el calendario.

### 25 de mayo de 2026

#### Tareas sueltas en Mis Tareas

- En la página "Mis Tareas" ahora hay un tercer bloque **"Tareas sueltas"** abajo de los dos existentes.
- Botón **"+ Nueva"** para crear una tarea sin proyecto asociado. Podés ponerle título, descripción, fecha de vencimiento, asignarla a alguien y opcionalmente vincularla a un proyecto desde el selector.
- Las tareas sueltas tienen estado **Pendiente / Completada**. Click en la fila abre el modal de edición; checkbox al lado marca completada y desaparece del listado.
- Badge de fecha con color por urgencia (rojo si vencida, ámbar si es hoy/mañana, gris si es futura).

#### Constructor de unifilares — Calibres editables y fix de inputs

- **Calibres AC del ICP IMG son editables**: nueva sección "Protección AC" en el form con dropdowns para Térmica AC y Diferencial AC. Si los dejás en "Automático" el sistema elige el calibre según potencia del inversor y tipo de red. Si querés un valor específico, sobrescribís.
- En **trifásico** la tabla automática usa calibres menores (la corriente por fase es ~1/√3 de la equivalente monofásica). Monofásica se mantiene como estaba.
- El **calibre de protección DC** pasó de campo libre a dropdown editable con sugerencias 16A/25A/32A/40A/50A/63A (con polaridad 2P).
- **Arreglo de inputs numéricos**: en el form del unifilar, antes si borrabas el campo de "Potencia panel" para escribir 580 desde cero, el valor se reseteaba al mínimo y no podías terminar de escribir el número. Ahora podés tipear libremente; el valor se confirma cuando salís del campo o presionás Enter.

## v6.0

### 25 de mayo de 2026

#### Propuestas comerciales — Previsualizar y descargar

- **Nuevo botón "Previsualizar"** al lado de "Descargar PDF" en la lista de propuestas del lead y en el modal de generación cuando termina. Abre el PDF embebido en una ventana grande sin tener que descargarlo primero, con un botón "Descargar" adentro por si querés guardarlo.
- **Arreglo del botón "Descargar PDF"**: antes abría una pestaña que terminaba en una pantalla de error de login porque no llevaba la sesión. Ahora descarga directamente el archivo con el nombre `Propuesta Comercial Voltia - {cliente} v{versión}.pdf`.

### 21 de mayo de 2026

#### Privacidad — Eliminado envío automático a clientes

- **Incidente**: el campo "Email de notificación" del proyecto contenía emails de clientes y el sistema lo estaba usando para mandarles **notificaciones internas automáticas** (cambios de etapa, hitos, etapas vencidas, etc.). Llegaron mails con información interna a 27 clientes. Se cortó el envío en producción de emergencia y se aplicó este fix.
- **El campo se renombró** a "Email del cliente" (y el de teléfono a "Teléfono del cliente"). En la ficha del proyecto y en los formularios ahora aclara explícitamente: *"Solo para contacto manual. No se usa para enviar notificaciones automáticas."*
- **Se eliminaron las notificaciones automáticas multicanal**: tarea por vencer, etapa retrasada, hito de progreso, subetapa bloqueada, proyecto con desvío, cambio de estado de etapa. Eran las que iban por el flujo roto. Se conservan únicamente las notificaciones internas seguras: "subetapa anterior completada", "ingeniería completada → operaciones", "alertas de plazos" y "objetivos del trimestre no configurados".
- **Guardrail de seguridad**: el envío de email y WhatsApp ahora valida por default que el destinatario sea un usuario interno de Voltia. Solo se permite enviar a externos si el código pasa explícitamente `type: 'client_facing'`. Esto previene que un cambio futuro vuelva a re-conectar avisos internos al email del cliente.
- **Los datos del cliente se preservan**: el email/teléfono que estaba cargado en cada proyecto sigue ahí (renombrado), sigue siendo clickeable como `mailto:` / `tel:` para contacto manual, y se sigue usando para los PDFs de UTE donde corresponde poner el contacto del cliente.

### 19 de mayo de 2026

#### Materiales — Editar cantidad inline

En la lista de materiales del proyecto, la columna **Cantidad** ahora es editable: hacés clic sobre el número, lo cambiás y al salir del campo (o presionando Enter) se guarda. Antes la cantidad solo se podía setear al agregar el material (en 1) y no había forma de modificarla después. Funciona para todos los roles con permiso de edición de materiales.

### 18 de mayo de 2026

#### Arreglos

- **Formularios que se cerraban al seleccionar texto**: si dentro de un modal (alta de proyecto, formulario UTE, pre-ingeniería, materiales, finanzas, etc.) seleccionabas texto desde un input y soltabas el mouse fuera del campo, la ventana se cerraba y perdías los datos cargados. Ahora los modales solo cierran cuando hacés clic directamente sobre el fondo oscuro, no cuando el gesto empezó dentro del formulario.

### 14 de mayo de 2026

#### Proyectos — Extracción de datos del cliente con IA

Nueva sección **"Documentos del cliente"** en cada proyecto, arriba del bloque "Sistema fotovoltaico". Permite subir:

- **Cédula de identidad** (JPG, PNG o PDF, máx 10MB)
- **Factura de UTE** (PDF, JPG o PNG, máx 10MB)

Al subir, una IA (Claude Haiku) analiza el documento y extrae los datos relevantes: nombre, CI, dirección (calle y número separados), ciudad, departamento, y para la factura UTE además cuenta, caso, oficina, tarifa, potencia contratada, email y teléfono.

- **Modal de validación**: antes de guardar, te aparece un cuadro con todos los datos extraídos editables. Lo que no haya podido leer queda con placeholder "no encontrado" en gris.
- **Edición libre**: corregís lo que esté mal o completás lo que falte.
- **Guardado en el proyecto**: al confirmar, los datos pasan al proyecto (no solo al form UTE), entonces aparecen también en `/proyectos`, en el detalle, y se precargan automáticamente en el form de Documentos UTE.
- **El archivo queda guardado** en el storage del proyecto. Si subís uno nuevo del mismo tipo, reemplaza al anterior.
- **El reset** del form UTE no borra estos datos (son del proyecto, no de la config UTE).

Detrás de escena se mueve `ciCliente`, `calle`, `numCalle`, `personaFisica`, `empresa` de la config UTE a Project — por eso quedan accesibles a todo el sistema, no solo al generador.

#### Ingeniería — Generador de documentos UTE

Nueva herramienta dentro del workspace de Ingeniería para generar los **8 PDFs** que UTE pide para habilitar una instalación FV (Solicitud IMG, DAR, Jurada Mínima, Jurada Técnica, Convenio, Solicitud de Habilitación, Acta de Habilitación, Contrato).

- **Acceso**: workspace de ingeniería del proyecto → botón **"Documentos UTE"** arriba a la derecha. También por URL: `/ingenieria/proyecto/:id/ute-docs`.
- **Configuración por proyecto**: cada proyecto tiene su propia configuración UTE persistente. Cargás CI cliente, nº cuenta y caso UTE, datos del representante (si aplica), datos técnicos del sistema (potencias, tensión, fases, factor de potencia, normas) y fechas (documento + habilitación). Los datos del proyecto (cliente, dirección, capacidad) se rellenan automáticamente, los UTE-específicos los cargás vos.
- **Validar antes de generar**: la página primero te muestra todo el formulario para que revises/edites lo que falte (hay un cliente nuevo o algún campo cambió). Después seleccionás qué PDFs querés y descargás el ZIP.
- **Selector de docs**: 8 checkboxes, todos marcados por defecto. Podés generar solo los que necesités.
- **Descarga automática**: al confirmar se descarga un ZIP `docs_ute_{cliente}_{fecha}.zip` con los PDFs listos para imprimir y firmar.
- **Reemplaza el script local**: antes el proceso era manual (completar `datos.txt` + correr Python en la PC). Ahora todo en Voltia PM, queda registro de cada generación.

Las plantillas PDF originales viven en el server y se normalizan automáticamente al hacer build de la imagen Docker (los originales vienen encriptados con password vacío, no compatibles con la lib de generación).

### 13 de mayo de 2026

#### Proyectos — Fecha de venta

Cada proyecto tiene ahora un campo **Fecha de venta**, separado de la fecha de inicio de obra.

- **Al crear el proyecto**, la fecha de venta se autocompleta con la fecha del día. Podés editarla antes de confirmar (por si registrás un proyecto vendido la semana pasada).
- **Después de creado**, se edita desde el botón **✎ Editar** del detalle del proyecto, junto con el resto de los datos del cliente.
- **Nueva columna "Venta"** en la lista de proyectos, con su flecha de orden — al hacer click, ordena por venta más reciente primero. Volvé a hacer click para invertir.
- **Backfill automático**: los proyectos que ya estaban en el sistema adoptan su fecha de creación como fecha de venta (podés ajustarla manualmente desde el detalle si la real es otra).

#### Calendario — Filtro de proyectos al agendar instalación

El selector de proyectos del modal **"Nueva instalación"** ahora solo muestra proyectos elegibles: los que no tienen instalación agendada todavía y no están completados ni archivados. Antes mostraba todos y dependía del usuario evitar los duplicados. El mensaje cuando no quedan proyectos también es más claro.

#### Finanzas — Asistente de plan de pagos

La pestaña Cobros de cada proyecto ahora arma el plan de cobros previstos por vos. Cuando un proyecto tiene presupuesto cargado y no hay cobros previstos todavía, aparece un banner amarillo con el botón **"Crear plan de pagos →"**. Click abre un asistente con 4 cuotas pre-cargadas: seña fija de USD 500 + Cuota 1 (50% incluyendo seña) + Cuota 2 (30%) + Cuota 3 (20%), todas con fechas escalonadas a 7, 30, 60 y 90 días.

- **Edición libre** antes de confirmar: cambiá el monto o el porcentaje de cualquier cuota — el otro se recalcula solo. Cambiá la fecha de cada una. Renombrá las descripciones. Agregá o eliminá cuotas (incluida la seña, mientras quede al menos una).
- **Eliminar redistribuye**: cuando borrás una cuota, su monto se reparte proporcionalmente entre el resto.
- **Indicador de suma en vivo**: total en verde con ✓ cuando coincide con el presupuesto (tolerancia ±USD 1 por redondeo), rojo con "Faltan X" o "Excede por X" cuando no cierra. Si no cierra, no se puede confirmar.
- **Validaciones**: si la seña supera el 50% del presupuesto, aparece un warning amarillo pero permite confirmar (puede ser intencional). Si la seña iguala o supera el presupuesto, error bloqueante.
- **Una sola transacción**: al confirmar se crean todas las cuotas como cobros previstos en Finanzas. Si algo falla, no se crea ninguna.
- **Modo edición**: cuando el plan ya existe, el banner se reemplaza por un botón discreto **"✎ Editar plan de pagos"**. Al confirmar cambios, los previstos viejos del plan se reemplazan por los nuevos en una sola operación. Los previstos sueltos (creados desde "Registrar cobro" sin pertenecer al plan) **no se tocan**, y los cobros ya pagados tampoco.

Los previstos creados por el asistente aparecen en la pestaña global Pendientes y en el Flujo de fondos como salidas proyectadas (en realidad, ingresos esperados).

#### Proyecto Final de Ingeniería — rediseño completo del PDF

El generador del PDF del Proyecto Final de Ingeniería se reescribió de cero. Mejoras visibles:

- **Diseño nuevo en HTML+CSS** con paleta Voltia (azul Francia + amarillo + blanco). Portada con banda superior, ficha del cliente y banda azul de KPIs en una sola página (antes la portada ocupaba una página entera con la mitad vacía).
- **Datos congelados al aprobar la versión**: cada versión del EFP guarda un snapshot del proyecto, pre-ingeniería, trámite UTE y materiales al momento de crearse. Antes, si cambiaba la capacidad del proyecto después de aprobar v1, el PDF de v1 mostraba la nueva capacidad. Ahora cada versión queda anclada a su momento.
- **Fusión real de anexos PDF** al final del documento: los PDFs adjuntos al EFP se appendean al final con sus separadores "ANEXO A / B / C…". Las imágenes y otros archivos quedan listadas como separador (sin contenido fusionable).
- **Toggle "Incluir en PDF"** por cada adjunto: permite excluir adjuntos pesados o irrelevantes del documento final sin tener que borrarlos.
- **Sin código de proyecto ni caso UTE** en el PDF: información administrativa interna que no debería estar en el documento técnico final.
- **Tipografía Inter** sin el bug de ligaduras (antes aparecían "fjos" en lugar de "fijos", "Confguración" en lugar de "Configuración" por un problema del font anterior).
- **Sin páginas en blanco** dispersas (antes había páginas 4-9 con solo header/footer).

#### Materiales — Lista colaborativa entre Ingeniería y Operaciones

La lista de materiales del proyecto pasa de ser "lista que genera Ingeniería" a "lista colaborativa". Operaciones y Ingeniería comparten la misma tabla y pueden marcar cada material con:

- **Estado de compra**: Pendiente · Pedido · Recibido · En stock (pill clickeable que abre dropdown).
- **Tachado** de items completados o cancelados (el texto sigue siendo legible).
- **Color de fondo libre** por fila (6 colores pastel + sin color) para códigos de color personales.
- **Notas internas** por ítem (texto libre hasta 500 caracteres).

La tabla suma:

- **Barra de filtros** con búsqueda libre + dropdowns multi-select de categoría, estado, color, y agregado por (manual vs auto-generado).
- **Chips de filtros activos** en banda amarilla suave, con × individual y "Limpiar todo".
- **Cards de stats arriba**: Total, Pendiente, Pedido, Recibido, En stock. Click en una stat agrega ese estado como filtro.
- **Persistencia de filtros en la URL**: copiá el link de la pantalla con filtros aplicados y compartilo; quien abra ese link ve los mismos filtros.
- **Última edición** en el header: "Última edición Operaciones hace 2h".

La lista también se expone como nuevo **tab "Compras"** en la ficha del proyecto, visible para usuarios con permiso de Ingeniería o de Operaciones — antes solo era accesible desde el módulo Ingeniería.

En el **Consolidador de Materiales** apareció una nueva **"Vista compras"** opcional: muestra el estado agregado de cada ítem (Pendiente / Pedido / Recibido / En stock / Mixto cuando los proyectos difieren) y permite cambiarlo en cascada para TODOS los proyectos del consolidado en un click. Mismo flujo con la acción de tachar.

#### Finanzas — Pendientes refactor

La pestaña Pendientes incorporó 3 mejoras:

- **Materiales agrupados** en 2 niveles colapsables: primero por proyecto, dentro de cada proyecto por categoría de material (Paneles, Inversores, Estructuras, Eléctrica, etc.). Antes los materiales aparecían como filas planas mezcladas entre proyectos.
- **Botón "+ Pendiente manual"** para agendar un gasto o un cobro que viene pero todavía no tiene factura. Toggle Gasto / Cobro, descripción, monto, moneda, fecha esperada y proyecto opcional (obligatorio si es Cobro).
- **Toggle Cobrado / Previsto** en el modal "Registrar cobro" de cada proyecto: si elegís Previsto, el cobro se agenda como pendiente con fecha esperada sin tocar las cuentas.

Los ingresos previstos se muestran en verde con prefijo `+` y los gastos en rojo con `-`. La barra de cards arriba pasó de 4 a 5 totales (sumando "Pendiente manual").

#### Finanzas — Cargar facturas a pagar a proveedor

Hasta ahora solo se podían **registrar pagos** a proveedores; no había forma de **cargar una factura pendiente** sin pagarla. Ahora se carga:

- Desde el listado de Proveedores con botón **"+ Nueva factura a pagar"**.
- Desde la ficha de cada proveedor con botón **"+ Cargar factura"** al lado de "Registrar pago".

La factura queda en estado **"A pagar"** con fecha de vencimiento y aparece automáticamente en la cuenta corriente del proveedor, en Pendientes (con flag rojo si está vencida) y en Flujo de fondos como salida proyectada el día del vencimiento. Cuando llegan pagos parciales o totales, el estado evoluciona y el saldo restante se actualiza en todas las vistas.

#### Ventas — Generador de propuesta comercial integrado

El generador en PDF de la propuesta comercial que antes corría en la PC del vendedor ahora vive dentro de Voltia PM. Desde la ficha del lead se sube el Excel CALCULADORA, se aprieta "Generar" y en pocos segundos queda el PDF listo para descargar.

- Versionado automático por lead (v1, v2, v3…). Cada versión se conserva.
- El PDF también aparece en la sección Adjuntos del lead con el nombre `"Propuesta Comercial Voltia - {Cliente} v{N}.pdf"`.
- Indicador de progreso en vivo en el modal (Pendiente → Procesando → Completado).
- Si el Excel no tiene la hoja "CALCULADORA" o falla por otro motivo, el estado queda como "Falló" con el error puntual.

#### Pendientes — Editar fecha desde la tabla y borrar con impacto en flujo de fondos

- **Click sobre la fecha** de cualquier pendiente (excepto costos fijos) abre un mini editor con calendario · Guardar / Cancelar. Sirve para reagendar una cuota del plan de pagos a otro día, mover una factura a proveedor, etc. — sin abrir el modal completo.
- **Borrar** (ícono ✕ rojo) de un previsto ahora también lo saca del **Flujo de fondos** automáticamente: ya no se sigue contando como ingreso esperado / gasto proyectado. Útil cuando una previsión quedó cubierta por otra compra/cobro real.
- Costos fijos no se pueden reagendar inline (su fecha es el "día del mes" configurado en Administración).

#### Pendientes — Reagendar / sacar materiales proyectados a cualquier nivel

En la tarjeta de **Materiales proyectados** ahora aparecen dos íconos de acción (📅 reagendar · 🗑 sacar) en cada nivel de la jerarquía:

- **Por ítem**: reagenda o saca de Pendientes un único material.
- **Por categoría**: reagenda todos los ítems de "Paneles" (por ejemplo) a una misma fecha, o los saca todos juntos.
- **Por proyecto**: reagenda o saca de Pendientes todos los materiales de un proyecto en un click.

"Sacar de Pendientes" no borra el material del proyecto — solo le quita la **fecha esperada** y deja de aparecer en Pendientes y en el Flujo de fondos. Útil cuando esos materiales ya quedaron cubiertos por una factura real o por otra compra.

#### Arreglos

- **Pendientes**: los botones **"Marcar pagado"** y **"Editar"** ahora funcionan sobre las cuotas del plan de pagos y otros previstos manuales. Marcar pagado abre un cuadrito para elegir fecha real y cuenta destino; al confirmar registra el cobro/pago y la cuota desaparece de Pendientes (queda como movimiento PAGADO en el flujo de fondos). Editar permite cambiar descripción, monto y fecha esperada antes de cobrarla. Antes los dos botones no hacían nada.

### 11 de mayo de 2026 (cuarta parte)

#### Ventas — Generador de propuesta comercial integrado

El generador de propuesta comercial en PDF que antes corría a mano en la PC del vendedor ahora vive dentro de Voltia PM. Desde la ficha del lead, subís el Excel CALCULADORA y la propuesta queda lista en segundos como un PDF descargable.

- Botón **"Generar propuesta comercial"** en la sección Propuestas del lead.
- Modal con upload del Excel + indicador de progreso en vivo (Pendiente → Procesando → Completado).
- El servidor corre el script Python en background (sin bloquear la UI) y genera el PDF con los gráficos de generación mensual y retorno de inversión a partir de los datos de la hoja CALCULADORA.
- **Versionado automático** por lead: la primera generación queda como **v1**, la siguiente **v2**, y así sucesivamente. Cada versión se conserva — no se pisan.
- El PDF generado también aparece en la sección **Adjuntos del lead**, con el nombre *"Propuesta Comercial Voltia - {Cliente} v{N}.pdf"*, así se puede descargar desde ahí o desde la sección Propuestas.
- Si el Excel no tiene una hoja "CALCULADORA" o falla por cualquier otro motivo, el estado de la propuesta queda como **Falló** y muestra el error puntual.

### 11 de mayo de 2026 (tercera parte)

#### Finanzas — Cargar facturas a pagar a proveedor

Hasta ahora solo se podían **registrar pagos** a proveedores; no había forma de **cargar una factura pendiente** sin pagarla todavía. Eso rompía el circuito: la deuda no se reflejaba en Pendientes, no aparecía en Flujo de fondos como salida proyectada, y el saldo del proveedor no era confiable hasta que llegaba el pago.

- **"+ Nueva factura a pagar"** arriba a la derecha en el listado de Proveedores.
- **"+ Cargar factura"** en la ficha de cada proveedor, al lado de "Registrar pago".
- Formulario corto: proveedor (prefijado si entrás desde su ficha), descripción, número de factura (opcional), monto, moneda, fecha de emisión (default hoy), **fecha de vencimiento** (obligatoria) y proyecto (opcional).
- La factura cargada queda en estado **"A pagar"** y aparece automáticamente en:
  - **Cuenta corriente del proveedor** — la deuda total se actualiza al toque.
  - **Pendientes** — con fecha de vencimiento; si la fecha ya pasó queda marcada como **Vencido** en rojo.
  - **Flujo de fondos** — como salida proyectada el día del vencimiento.
- Cuando se aplica un pago parcial, la factura pasa a **"Parcialmente pagado"** y el saldo restante sigue figurando en Pendientes y Flujo. Cuando se cubre el total, pasa a **Pagado** y desaparece de Pendientes y Flujo, pero sigue en el historial del proveedor.

Internamente: la factura es un movimiento de gasto (categoría "Pago a proveedor") con status "A pagar" y fecha de vencimiento; reutiliza todo el sistema existente de pagos parciales y aplicaciones.

### 11 de mayo de 2026 (segunda parte)

#### Finanzas — Pendientes: agrupación por proyecto y manuales

Tres mejoras a la pestaña **Pendientes** para que sea más prolija y más útil:

- **Materiales proyectados agrupados.** Antes los materiales aparecían como una fila por cada ítem (paneles, inversor, cable, etc.), una al lado de la otra, y se mezclaban con los demás pendientes. Ahora se agrupan en una sola tarjeta colapsable con **dos niveles de desplegable**: primero por proyecto (cliente + código) y dentro de cada proyecto por categoría de material (Paneles solares, Inversores, Estructuras, Eléctrica, etc.). Cada nivel muestra su total y la cantidad de ítems vencidos.
- **"+ Pendiente manual".** Nuevo botón arriba a la derecha del filtro. Sirve para agendar un gasto o un cobro que sabés que viene pero todavía no tiene factura ni movimiento. Toggle Gasto / Cobro, descripción, monto, moneda, fecha esperada y proyecto opcional (obligatorio si es Cobro). Los manuales aparecen con un badge **verde "Pendiente manual"** para distinguirlos de los costos fijos y deudas a proveedores.
- **Cobros previstos desde un proyecto.** En la ficha de Cobros de cada proyecto, el modal "Registrar cobro" ahora tiene un toggle **Cobrado / Previsto** arriba. Si elegís Previsto, el cobro se agenda como pendiente (no toca cuentas, no impacta el saldo todavía) con fecha esperada. Cuando llegue el dinero, se marca como pagado desde Pendientes.

Además, los pendientes que son ingresos (cobros previstos) se muestran en verde con prefijo `+`, mientras que los gastos siguen en rojo con prefijo `-`. La tira de tarjetas arriba pasó de 4 a **5 totales** (sumando "Pendientes manuales").

### 11 de mayo de 2026

#### Ventas — Adjuntos en el lead

Cada lead ahora tiene una sección **"Adjuntos"** en el panel lateral. Sirve para guardar todos los archivos que se generan durante el ciclo de venta: calculadoras Excel de cotización, propuestas comerciales en PDF, minutas de visita técnica, datasheets, fotos del sitio, etc.

- **Subir** archivos directamente desde el panel (Excel, PDF, Word, PowerPoint, imágenes, ZIP, CSV).
- **Descargar** o **eliminar** cualquier archivo cargado.
- Cuando el lead se cierra como ganado y se convierte en proyecto, **todos los adjuntos del lead se copian automáticamente al proyecto** (los originales se preservan en el lead).

### 10 de mayo de 2026 (sexta parte)

#### Finanzas — Movimientos: vista anual por defecto, sin paginación

La pestaña Movimientos ahora arranca mostrando **todo el año en curso** en una sola vista. Hay un toggle "Año en curso" / "Por mes" para alternar; el filtro de mes solo aparece cuando elegís "Por mes". La paginación de a 20 desapareció: la tabla muestra todos los movimientos juntos y scrolleás con la página normal. Arriba aparece un contador del estilo "N movimientos en 2026" para saber cuántos hay.

#### Finanzas — Movimientos: editar y eliminar con botones visibles

En la columna de Acciones ahora aparecen botones claros con etiqueta ("Editar" + lápiz, y el ícono de papelera con borde rojo al hacer hover). Los pagos a proveedores muestran "Editar en Proveedores" porque su edición vive en la cuenta del proveedor, no en Movimientos.

#### Finanzas — Flujo de fondos: gráfico a escala temporal

El gráfico ahora usa **escala de tiempo real** en el eje X: cada día ocupa el mismo ancho, sin importar cuántos eventos haya. Antes la mitad derecha (futuro) se veía estirada porque tenía más eventos que la izquierda (pasado). Ahora los 3 meses de pasado y los 3 meses de futuro ocupan la misma anchura visual, y la línea vertical "Hoy" queda exactamente en el centro.

### 10 de mayo de 2026 (quinta parte)

#### Finanzas — Flujo de fondos con histórico

El gráfico de Flujo de fondos ahora muestra **6 meses** en pantalla: los **últimos 3 meses reales** (saldo de cuentas día a día, según los movimientos pagados) y los **próximos 3 meses proyectados**.

- La curva del pasado se dibuja en **gris azulado**, más fina, indicando que es contexto histórico.
- La curva de la proyección se mantiene en **azul Voltia**, más gruesa, porque es lo que importa para decidir.
- Una **línea vertical punteada con la etiqueta "Hoy"** marca el día actual en el medio del gráfico.
- El punto donde termina el pasado y arranca la proyección coincide en valor: la transición es continua.
- La zona roja sigue apareciendo solo en la parte futura cuando el saldo proyectado cae a negativo (no marca pasado).
- Abajo del gráfico hay una leyenda con tres ítems: "Pasado (real)", "Proyección (futuro)" y "Saldo bajo / negativo".

### 10 de mayo de 2026 (cuarta parte)

#### Finanzas — Pestaña Pendientes (nueva)

Nueva pestaña entre **Movimientos** y **Proveedores** que centraliza **todo lo que está comprometido a pagar y todavía no se pagó**, en una sola lista. Las pestañas de Finanzas pasan a ser **siete**: Movimientos, Pendientes, Proveedores, Cobros, Flujo de fondos, Estado de resultados, Cuentas.

Lo que se ve en Pendientes:

- **Costos fijos del mes** que aún no se pagaron (alquiler, contador, internet, etc), según los configurados en Administración → Costos fijos.
- **Materiales proyectados de obras** que tienen fecha esperada de compra cargada desde Ingeniería.
- **Deuda a proveedores** (facturas pendientes o parcialmente pagadas).
- **Otros compromisos** manuales (sueldos, comisiones — los movimientos en estado "A pagar" sin proveedor).

Cada fila muestra fecha esperada, descripción, origen, categoría y monto. Los **vencidos** aparecen en rojo arriba con la nota "Vencido". Hay filtros por tipo de pendiente, por proyecto y por proveedor, y cuatro tarjetas de resumen arriba con los totales de cada tipo.

Cada pendiente tiene su botón **"Marcar pagado"** que actúa según el origen: para los compromisos manuales (sueldos / comisiones) los pasa a estado Pagado directo; para los de proveedor abre la cuenta del proveedor; para los costos fijos abre el formulario de nuevo movimiento; para los materiales abre el módulo de Ingeniería del proyecto.

#### Finanzas — Movimientos: editar y eliminar

Cada fila de Movimientos ahora tiene **dos botones a la derecha**: lápiz para editar y papelera para eliminar.

- **Editar** abre un modal con todos los campos modificables: descripción, categoría, monto, moneda, cuenta, fecha, proveedor (si es gasto) y proyecto. No se puede cambiar el tipo (ingreso/gasto) ni el estado.
- **Eliminar** pide confirmación y hace borrado seguro (soft-delete): el movimiento desaparece de la lista pero no se pierde de la base, así que en caso de error se puede recuperar.
- Los pagos a proveedores no se editan desde acá: hay que hacerlo desde la cuenta del proveedor.

#### Finanzas — Movimientos: solo lo ejecutado

La pestaña Movimientos ahora muestra **solo movimientos en estado Pagado**. Los compromisos pendientes (sueldos, comisiones, costos fijos no pagados, etc) dejan de mezclarse acá y viven en la nueva pestaña Pendientes.

### 10 de mayo de 2026 (tercera parte)

#### Finanzas — Pestaña Estado de resultados

La pestaña Estado de resultados deja de ser un placeholder y muestra el P&L real del período elegido (mensual, trimestral o anual), con desplegables por categoría para ver el detalle de cada ítem.

- **Selector de período** arriba: Mensual / Trimestral / Anual + selector del mes / trimestre / año correspondiente.
- **Ingresos en verde** + **egresos por categoría en rojo** (Costos fijos, Costos variables, Salidas por proyecto, Pago a proveedores, Compras de stock, Otros). Las categorías sin movimientos en el período no se muestran.
- **Click en una categoría** abre el detalle: cada ítem con fecha, descripción, proveedor o cliente, y monto.
- **Salidas por proyecto** se agrupan automáticamente por proyecto: click en el proyecto muestra los movimientos individuales adentro.
- **Costos fijos** muestran el nombre del costo fijo predefinido (no la descripción del movimiento), si está vinculado.
- **Resultado** abajo: ingresos − egresos. Verde si positivo, rojo si negativo.
- **Rentabilidad** en porcentaje (resultado / ingresos × 100).
- Los movimientos en USD se convierten a UYU usando el tipo de cambio actual para que todos los totales estén en una sola moneda. Se excluyen los ajustes de conciliación porque no son operación.

### 10 de mayo de 2026 (segunda parte)

#### Finanzas — Pestaña Flujo de fondos

La pestaña Flujo de fondos deja de ser un placeholder y muestra una proyección del saldo a 3 meses con un gráfico de evolución y la tabla detallada de cada evento futuro.

- **Gráfico de línea** que arranca en el saldo actual y va sumando ingresos / restando egresos en orden cronológico. Cuando el saldo cae debajo de cero, aparece una **zona roja** y un cartel de alerta arriba.
- La tabla lista cada evento futuro: costos fijos pendientes, materiales proyectados de obras, deuda pendiente a proveedores y cobros pendientes de clientes. Cada fila muestra fecha, descripción, tipo y el impacto en el saldo (positivo o negativo).
- **Las fechas son editables** desde la tabla (click en la fecha) para reflejar cuándo realmente se va a pagar o cobrar. La fecha de los costos fijos no es editable acá: se modifica desde Administración → Costos fijos.
- Las filas que llevan el saldo a negativo se marcan con un fondo rojo claro y la nota "saldo en rojo".

#### Materiales proyectados de Ingeniería ya no ensucian Movimientos

Los materiales proyectados de un proyecto (los que aparecen al elegir una "fecha esperada de compra" desde Ingeniería) ya **no generan movimientos PREVISTO** en Finanzas. La fecha tentativa vive ahora directamente en el material y alimenta el flujo de fondos sin pasar por la pestaña Movimientos.

- Si tenías 14 PREVISTO de proyectos en la pestaña Movimientos, **ya no aparecen** ahí.
- Los materiales proyectados **siguen visibles** en el módulo de Ingeniería con su fecha prevista, igual que antes.
- Cambiar la fecha del material desde el flujo de fondos actualiza el gráfico y la tabla en tiempo real.

### 10 de mayo de 2026

#### Finanzas — Costos fijos predefinidos

Nueva pestaña en Administración → **Costos fijos** para pre-cargar gastos que se repiten (alquiler, contador, seguros, sueldos, etc).

- Cada costo fijo tiene nombre, día del mes en que se paga y periodicidad: mensual, bimensual (con selector de meses pares o impares) o anual (con selector del mes del año).
- En el formulario de "Nuevo movimiento", al elegir categoría "Costo fijo" aparece un selector con los costos fijos que **faltan pagar este mes**. Al elegir uno, se autocompleta la descripción (no el monto, que siempre lo cargás vos).
- Si ya pagaste el alquiler este mes, no vuelve a aparecer hasta el mes que viene. Para los bimensuales, solo aparece en los meses que corresponden. Para los anuales, solo en el mes del año configurado.
- El selector muestra como referencia el último monto pagado de cada costo fijo, así sabés el orden de magnitud al cargar el monto real.

#### Finanzas — Pestaña Proveedores

La pestaña Proveedores deja de ser un placeholder y muestra la lista completa de proveedores con su saldo actual y filtros (activos / todos / inactivos, búsqueda por nombre/RUT/contacto). Click en un proveedor abre la cuenta corriente con el historial de facturas y pagos.

#### Finanzas — Pagos a proveedores aparecen en Movimientos

Los pagos registrados a proveedores ahora aparecen automáticamente en la pestaña **Movimientos** como salidas ejecutadas, junto al resto de los movimientos del mes. Antes solo se veían dentro de la cuenta corriente del proveedor.

### 9 de mayo de 2026

#### Finanzas — pestañas y rediseño de Movimientos

La pantalla principal de finanzas pasa a tener seis pestañas: **Movimientos**, Proveedores, Cobros, Flujo de fondos, Estado de resultados y Cuentas. La navegación entre las distintas vistas ahora vive en un solo lugar.

- **Movimientos** se rediseñó para mostrar solo entradas y salidas ya ejecutadas (estado Pagado), más los pendientes sin proveedor (sueldos, comisiones). Los previstos de ingeniería y los a-pagar con proveedor dejan de aparecer en esta vista.
- Arriba de la lista quedan dos tarjetas con el saldo actual en pesos uruguayos y en dólares.
- El formulario de "Nuevo movimiento" se simplificó: ya no pregunta si el movimiento corresponde a una factura existente o a un proyectado.
- Las pestañas Proveedores, Flujo de fondos y Estado de resultados muestran por ahora un placeholder "Próximamente disponible". Cuentas y Cobros funcionan igual que antes, ahora dentro del nuevo layout.

## v5.2

### 6 de mayo de 2026

#### Proyecto Final de Ingeniería — borrador más conciso y rápido

El borrador con IA ahora apunta a un PDF de 6 a 10 páginas, no de 19. Cada sección tiene un alcance acotado, no se repite información entre secciones, y la sección Anexos pasa a ser solo una lista de archivos adjuntos disponibles (sin redactar contenido técnico ahí, como hacía antes).

- **Asignación clara por sección**: los datos del cliente van en Datos generales, los datos técnicos en Resumen ejecutivo, el techo y la instalación existente en Análisis del sitio, etc. La misma información no se repite en dos lugares.
- **Más rápido**: la generación bajó de ~4 minutos a ~75 segundos en proyectos típicos.
- **Más barato por borrador** (alrededor de un tercio del costo anterior).
- **Checklist por sección** ahora tiene un máximo de 5 ítems para mantenerla accionable.

#### Arreglos

- **Generador de borrador del Proyecto Final de Ingeniería** ahora funciona en proyectos con muchos materiales o varias visitas técnicas. Antes la IA fallaba con un error genérico cuando la respuesta era muy larga (cliente con 60+ materiales o 2+ visitas). Ahora se completa correctamente y genera las 7 secciones aunque la respuesta sea grande.

#### Aviso a Operaciones cuando Ingeniería termina

Cuando un proyecto sale de la etapa de Ingeniería, ahora avisa automáticamente al equipo de Operaciones (y a los administradores) para que puedan empezar a planificar la instalación. El aviso llega tanto por la campanita de la app como por email.

- **Dos formas de disparar el aviso**: marcar la etapa "Ingeniería" del proyecto como Completada, o aprobar el Proyecto Final de Ingeniería desde su página dedicada (botón "Aprobar" arriba a la derecha, junto al estado).
- **Una sola vez por proyecto**: aunque se den las dos cosas (marcar la etapa Y aprobar el Proyecto Final), cada destinatario recibe el aviso una sola vez. Si se vuelve atrás y se vuelve a marcar como completada, no se duplica.
- **Estado visible del Proyecto Final**: ahora aparece un cartelito con el estado actual (Borrador / En revisión / Aprobado / Archivado) junto al título de la página del Proyecto Final. Si ya está aprobado, el botón cambia a "Reabrir" para volver a borrador.
- **Permisos**: solo INGENIERIA y ADMIN pueden aprobar o reabrir.

### 5 de mayo de 2026

#### Nueva herramienta: Proyecto Final de Ingeniería

Nueva herramienta dentro del workspace de Ingeniería para que el proyectista arme el documento integrador del proyecto, combinando la pre-ingeniería + visitas técnicas + criterio profesional. La IA arma el primer borrador y el proyectista lo refina inline.

- **7 secciones predefinidas**: datos generales, resumen ejecutivo del sistema, análisis del sitio, equipamiento y materiales, diseño eléctrico, diseño mecánico/instalación física, anexos.
- **Generación inicial con IA**: modal pide qué visita(s) usar como base. La IA recibe pre-ingeniería + datos del proyecto + materiales presupuestados + visitas seleccionadas y devuelve las 7 secciones en markdown + una checklist de "qué verificar" por sección.
- **Edición inline estilo Notion**: cada sección tiene botón Editar/Guardar. Auto-save con debounce de 1.5s mientras se escribe — no hay que clickear "Guardar" cada vez.
- **Versionado completo**: botón "Regenerar con IA" crea v2, v3… Botón "Snapshot" duplica la versión actual sin IA (útil antes de hacer cambios grandes). Selector de versiones para volver a versiones anteriores en lectura.
- **Cambios respecto a versión anterior** que la IA destaca arriba del documento.
- **Anexos extras**: subir imágenes/PDFs (datasheets, planos, fotos adicionales) que aparecen al pie y también en Documentos del proyecto.
- **Exportar PDF profesional**: botón descargar PDF con header (logo Voltia + datos del proyecto + versión), las 7 secciones renderizadas, listado de anexos al final.
- **Permisos**: solo INGENIERIA y ADMIN pueden editar/regenerar. Otros roles del módulo pueden ver.
- **Acceso**: tarjeta "Proyecto Final de Ingeniería" en el workspace `/ingenieria/proyecto/:id` que abre la página dedicada `/ingenieria/proyecto/:id/proyecto-final`.

### 4 de mayo de 2026

#### Visita técnica — botón flotante de audio + UX más simple

- **Botón flotante amarillo de audio** estilo WhatsApp en la esquina inferior derecha. Tap para arrancar (botón pasa a rojo y muestra duración pulsante), tap para detener. Después aparece un dialog con preview, descripción opcional y guardar/descartar.
- Aparece **sólo en pantallas de proyecto** (`/projects/:id` y `/projects/:id/visita/:id`). En otras pantallas no aparece para no abultar.
- El botón "Audio" del bloque superior salió — el FAB lo reemplaza. Quedan **Foto** y **Nota** en el panel.
- En la página de visita el botón **"Regenerar informe"** salió. El informe se actualiza solo con cada input nuevo (audio cuando termina la transcripción, foto/nota inmediato). El indicador "Transcribiendo N audios…" muestra cuándo está procesando.

#### Informe sin contexto del pre-proyecto

La IA ahora genera el informe **sólo** con la info que el operario relevó (audios, fotos, notas). No usa más datos previos del proyecto (capacidad, dirección, materiales pre-cargados, etc.). El proyectista hace la integración después manualmente en el módulo Ingeniería con el informe consolidado.

#### Un informe por visita (update in-place)

Cada visita tiene **un solo informe** que se va completando con cada regeneración. Antes generaba múltiples versiones (v1, v2, v3…) y aparecía un selector. Ahora hay un único informe por visita y se va actualizando — más simple de leer y consistente con "el informe se actualiza solo".

## v5.1

### 4 de mayo de 2026

#### Nueva herramienta: Visita técnica con IA

Nueva herramienta dentro de la etapa Ingeniería del proyecto. El operario, durante la visita al sitio, carga **audios, fotos y notas** desde el panel "Visita técnica" del StageDrawer del proyecto. La IA arma automáticamente un informe estructurado en 7 secciones (datos del sitio, acometida, techo, espacio para inversor, canalizaciones, observaciones, próximos pasos).

- **Una visita = un operario en un proyecto.** Cada operario tiene su propia visita activa por proyecto. Los inputs se autoacumulan ahí (si pasaron más de 7 días desde el último input, se crea una visita nueva). Los demás operarios ven la visita en lectura, no se mezclan los datos.
- **Audios grabados en el browser** (`MediaRecorder`) — funciona en Chrome desktop, Android, iOS Safari (mp4/m4a). Se transcriben automáticamente con OpenAI Whisper en español.
- **Auto-regeneración del informe**: cada vez que el operario suma un input, el informe se actualiza solo. No hay que clickear "Generar". Si hay audios todavía transcribiendo, se espera a que terminen.
- **Vista previa del PDF** del informe + descarga.
- **Botón en el Dashboard del operario** ("Cargar entrada de visita técnica") como atajo grande arriba de todo. Lleva a `/visita-rapida` que pide elegir el proyecto y muestra los 3 botones (Audio / Foto / Nota) directos.
- **Versionado**: cada regeneración crea una versión nueva del informe. Selector para ver versiones anteriores.
- **Permisos finos**: el operario edita/borra sólo SUS inputs. Los demás (incluido el proyectista) ven en lectura. ADMIN puede todo.

#### Módulo Ingeniería — accordion "Visita técnica (operario)"

Nueva entrada read-only en el workspace `/ingenieria/proyecto/:id`. El proyectista ve la lista de visitas que el operario cargó desde el StageDrawer del proyecto, con nombre, fecha, cantidad de inputs y versión del informe. Click "Abrir" lleva al detalle de la visita.

#### Borrar visita o input limpia los archivos del proyecto

Al borrar una visita técnica completa o un input individual (audio/foto), el `FileAttachment` correspondiente del proyecto se soft-deletea y el archivo físico se borra del storage. Antes quedaban huérfanos en la sección Documentos del proyecto.

## v5.0

### 3 de mayo de 2026

#### Módulo Ingeniería — workspace técnico por proyecto

Nuevo módulo accesible desde la barra superior (sólo roles con permiso `INGENIERIA`). Incluye:

- **Dashboard** en `/ingenieria` con estadísticas (proyectos en cola / en proceso / completados últimos 30 días) y listado de proyectos del módulo con filtros y búsqueda.
- **Workspace por proyecto** en `/ingenieria/proyecto/:id` con sidebar lateral persistente (mismo patrón que el sidebar de Proyectos), header con datos del cliente, indicador de estado y progreso de la etapa, y herramientas técnicas en formato accordion (2 columnas, una sola abierta a la vez).
- **Sección "Documentos técnicos generados"** que junta los PDFs producidos por las herramientas y permite descargarlos. La misma sección aparece en formato compacto en el StageDrawer del proyecto, accesible para roles que ven el proyecto pero no entran al módulo.

#### Generador de unifilar (inline)

El generador de unifilares dejó de ser una página dedicada y vive ahora dentro del workspace de Ingeniería como herramienta inline:

- Lista de las 3 últimas versiones generadas en la card abierta, con botones Ver / Duplicar / Descargar SVG / Descargar PDF / Eliminar.
- Si hay más de 3 versiones, botón "Historial completo" que abre un modal con la tabla entera + búsqueda por etiqueta + filtro por tipo de red.
- Modal "+ Nueva versión" más ancho (1400px) con form a la izquierda y preview SVG en vivo a la derecha (debounce 300ms).
- Cada versión genera y guarda automáticamente el PDF como documento técnico del proyecto. Las versiones anteriores quedan en el historial pero el "PDF vigente" en Documentos se reemplaza automáticamente.

#### Lista de materiales — movida al módulo Ingeniería

La lista de materiales ya no aparece en el StageDrawer del proyecto. Se accede desde la herramienta correspondiente del workspace de Ingeniería (mismo componente, misma funcionalidad: agregar ítems, generar previstos, exportar PDF con/sin precios). Los PDFs exportados se versionan independientemente para "con precios" y "sin precios" — cada modo mantiene su secuencia.

#### Cálculos estructurales (triángulos) — movida al módulo

La calculadora de triángulos isósceles de aluminio también dejó el StageDrawer y vive ahora como herramienta independiente del workspace. El botón principal del modal pasó a llamarse **"Generar PDF y guardar"** para reflejar mejor lo que hace (genera el PDF y queda como documento técnico del proyecto). Cada cálculo nuevo soft-deletea la versión anterior del PDF.

#### Pre-ingeniería ("Resumen Técnico")

Nueva herramienta que reemplaza el documento que se hacía a mano en una herramienta externa antes de cada proyecto. Genera un PDF A4 con:

- Página 1: formulario fijo con datos del cliente, datos del sitio (tipo de techo, info, altura), datos eléctricos (9 campos texto libre para soportar multi-instalación), tipo de red (multi-select para casos como COVITEJA con mono + trifásico), notas adicionales.
- Páginas siguientes: una foto por página (subidas por el usuario, ya anotadas externamente).

Funcionalidades:

- **Pre-rellenado desde una versión de unifilar existente** — botón que mapea automáticamente la sección/calibre de cables, cantidad de paneles, modelo de inversor, tipo de red, etc.
- **Datos del cliente pre-rellenados** desde el proyecto (nombre, dirección, ciudad concatenada con provincia, celular).
- **Subida de fotos múltiples** con thumbnails, etiquetas opcionales por foto, reordenamiento por flechas, eliminar.
- **Vista previa del PDF** generado embebida en la app (mismo patrón que unifilar).
- Versionado 1:N inmutable: cada versión queda guardada con su snapshot completo. El PDF "vigente" en Documentos se reemplaza al crear v+1.

#### Extracción de minuta con IA

Si tenés la minuta del relevamiento técnico-comercial en PDF (la que genera el bot externo a partir del audio), la podés subir al modal de "Nueva pre-ingeniería" y la IA pre-rellena los campos del formulario automáticamente:

- Tipo de techo (chapa / hormigón / tejas / isopanel / otro)
- Info techo (texto multi-línea con dimensiones, sectores, interferencias)
- Cantidad de paneles, inversor, líneas DC, longitudes de cables (cuando aparecen)
- Tipo de red (mono / trifásica 230 / trifásica 400)
- Notas adicionales (pendientes, aspectos comerciales, plazos)

Cada campo extraído se marca con un ícono ✨ al lado del label. Cuando lo editás, el ícono desaparece. Validado contra 3 minutas reales (Diego Trías, Percovich, Edgar Valdés) con 100% de acierto en los campos críticos. Modelo: Claude Haiku 4.5. Latencia ~5 segundos. Costo aproximado USD 0.005 por minuta.

#### Consolidador de materiales

Nueva herramienta global del módulo Ingeniería (vive en el dashboard, no en un proyecto específico). Pensada para el comprador: seleccionás los proyectos a comprar y obtenés:

- **Vista en pantalla** con tabla agrupada por categoría: filas = ítems, columnas = una por proyecto + TOTAL.
- **PDF descargable** (A4 horizontal si 4+ proyectos, vertical si 2-3) con el mismo layout.
- **Excel descargable** (XLSX) listo para editar y usar en compras: encabezados de categoría como filas separadoras, totales en negrita, auto-width.

Sólo se ofrecen como opciones los proyectos que tienen lista de materiales cargada. Las versiones generadas quedan en un historial con descarga + "Ver tabla" + Eliminar. La advertencia visible: agrupa por ID exacto del catálogo, así que dos ítems con el mismo nombre pero distinto ID no se unifican.

#### StageDrawer del proyecto — limpieza

La etapa Ingeniería del StageDrawer ya no muestra la lista de materiales ni el botón de la calculadora — ambos viven en el workspace del módulo. Lo que sigue ahí: subetapas, notas, archivos, comentarios, sección "Trabajar en este proyecto" (botón "Abrir workspace") y sección "Documentos técnicos generados" en lectura.

#### Documentos del proyecto — badge y filtros

- Badge azul **"Ingeniería · Unifilar v3"**, **"Ingeniería · Materiales v2 (con precios)"**, **"Ingeniería · Triángulos v1"**, **"Ingeniería · Pre-ingeniería v4"** según el origen del documento.
- Filtro por origen agregado al sidebar de Documentos.
- Lock inmutable: los documentos generados desde herramientas no se editan ni eliminan desde Documentos del proyecto — la única forma de "reemplazar" es generar una versión nueva desde la herramienta (que soft-deletea la anterior automáticamente).

## v4.9

### 1 de mayo de 2026

#### Trámites UTE — fix en cálculo de tiempos

La fecha de "Caso abierto" (acción intermedia de UTE) ya no le sumaba días por error a Voltia en la cola del proceso. En trámites con la última acción siendo "Caso abierto" sin más actividad, el tiempo en espera ahora se atribuye correctamente a UTE. Caso testigo: Fernando Ciaran (99 días en espera) ahora figuran del lado de UTE, no nuestro.

#### Métricas — "Duración real por etapa" arreglada

La sección dejó de estar vacía:
- Se removió el filtro `project.status = COMPLETED` que excluía todas las etapas (ningún proyecto está marcado COMPLETED).
- La duración por etapa se calcula on-the-fly desde `actualEndDate - actualStartDate` (la columna persistida estaba siempre nula).
- Se agregó soporte de filtros año/trimestre del PeriodSelector que ya tenía el resto de la página.

#### Métricas /overview — "proyectos completados"

Ahora considera proyectos cuyo stage OPERACIONES está en estado COMPLETED (antes usaba `project.status = COMPLETED`, que ningún proyecto tiene, dejando el KPI en 0).

#### Nueva sección "Evolución de tiempos UTE"

Vive abajo del bloque UTE en `/metricas/ute`.

**3 tarjetas grandes lado a lado**: Tiempo Total · Tiempo Voltia · Tiempo UTE.
- Cada tarjeta = un gráfico de barras con los últimos 8 trimestres con datos.
- Valor = promedio por trámite finalizado en ese Q (cada trámite aporta una observación: suma de todas sus etapas Voltia / UTE / total).
- Se llenan al cerrar el primer trámite; mientras tanto el resto de la sección sigue mostrando datos por etapa.

**Grilla de mini-gráficos por etapa**: una mini-card por cada etapa cerrada (Caso abierto, Consulta aprobada, Solicitud enviada, Proyecto aprobado, Docs 1, Ensayos, Docs 2, Finalizado, etc.).
- Cada etapa cerrada se asigna al Q de su fecha de cierre (no requiere que el trámite esté finalizado).
- Color según responsable: verde Voltia, naranja UTE.
- Muestra promedio del último Q + total de observaciones acumuladas.

**Indicador de tendencia**: cada gráfico tiene un badge con flecha y % vs promedio últimos 4 Q.
- Verde + flecha hacia abajo = MEJORANDO (los tiempos bajan).
- Roja + flecha hacia arriba = EMPEORANDO.
- Gris = ESTABLE (cambio dentro de ±5%).

**Detalles visuales**: la barra del Q actual va con color full opacity; las anteriores con 50% para resaltar el período en curso. Tooltip con contraste arreglado y conteo de trámites.

## v4.8

### 30 de abril de 2026

#### Asistente IA con Text-to-SQL (Claude Sonnet 4.5)

Nueva integración que permite a usuarios **ADMIN** consultar datos de la app en lenguaje natural. El asistente genera SQL con Claude, lo valida contra reglas de seguridad, lo ejecuta con un usuario PostgreSQL de sólo lectura, y resume el resultado en lenguaje natural.

**UI**:
- Botón flotante violeta abajo a la derecha (sólo visible para ADMIN).
- Click → panel lateral con sugerencias iniciales y chat conversacional.
- Cada respuesta tiene un collapsible "Ver SQL" con: SQL ejecutado, cantidad de filas, costo USD y duración.
- Mensajes diferenciados (usuario / IA / error).

**Seguridad (defensa en capas)**:
- Sólo usuarios con `role.name = ADMIN` pueden invocar el endpoint.
- Validador de SQL en backend rechaza: queries no-SELECT, palabras prohibidas (INSERT/UPDATE/DELETE/DROP/ALTER/etc.), tablas sensibles (`audit_logs`, `ai_queries`, `ai_rate_limits`, `file_attachments`, etc.), múltiples statements.
- Ejecución vía usuario PG `voltia_readonly` con `GRANT SELECT` exclusivamente sobre tablas no sensibles. Doble cinturón.
- LIMIT 500 forzado automáticamente si el SQL no tiene uno.

**Rate limiting**:
- Modelo `AIRateLimit` por usuario: default 100 consultas/día y USD 50/mes.
- Cada `/ai/ask` registra una `AIQuery` con status (SUCCESS / SQL_INVALID / EXECUTION_ERROR / RATE_LIMIT_EXCEEDED / AI_ERROR), tokens consumidos, costo, duración y SQL generado para auditoría.

**Endpoints nuevos**:
- `GET /api/ai/status` — chequeo si está habilitado.
- `POST /api/ai/ask` — pregunta + respuesta + SQL.
- `GET /api/ai/history` — historial del usuario.
- `GET /api/ai/logs` — historial global (admin).

**Costos esperados**: ~USD 0,015 por consulta. Modelo: Claude Sonnet 4.5.

**Configuración del server**:
- `ANTHROPIC_API_KEY` en `.env` de la raíz del repo.
- `DATABASE_URL_READONLY` para el pool readonly (configurado en `docker-compose.yml`).
- Migración Prisma `20260430190912_add_ai_assistant` aplicada.

#### Indicador visual: Movement pagado vía Payment

En la lista de movimientos, cuando un GASTO PAGADO está totalmente cubierto por Payment(s) aplicados, el saldo USD aparece en gris itálica y el badge cambia a "Pagado vía pago" (en lugar de "Pagado"). Tooltip aclara que esa fila es informativa: el descuento real ocurrió en el Payment asociado.

El detail panel del Movement ahora incluye un panel azul cuando aplica, con botón "Ver pago asociado →" que abre directamente el panel del Payment.

#### Detalle de movimientos en P&L mensual

En la vista mensual de `/finanzas/resultado`, cada categoría dentro de Ingresos / Costos directos / Gastos operativos ahora se puede expandir para ver la lista de movimientos individuales que la componen (fecha, descripción, proyecto/proveedor, cuenta, monto USD). Cada categoría es expandible independientemente. Click en una fila tipo Pago abre el panel lateral del Payment.

---

## v4.7

### 30 de abril de 2026

#### Estado de resultado (P&L) mensual y anual

Nueva sección `/finanzas/resultado` con tabs **Mensual** y **Anual**.

**Tab Mensual** — Estructura contable formal:
- INGRESOS BRUTOS → expandible por categoría → cada categoría expandible con la lista de movimientos individuales (fecha, descripción, proyecto/proveedor, cuenta, monto USD).
- (-) COSTOS DIRECTOS (PROYECTO_SALIDA + PAGO_PROVEEDOR + COMPRA_STOCK + Payments del mes).
- = MARGEN BRUTO (con %).
- (-) GASTOS OPERATIVOS (todo lo demás).
- = RESULTADO NETO destacado en bloque emerald/red según signo.
- Mini bar chart de los 12 meses + tabla de evolución mensual con totales del año.
- Click en una fila tipo Pago → abre el panel lateral del Payment.
- Click en la descripción de un movement → lleva a la lista filtrada.

**Tab Anual** — Planilla mes a mes (estilo P&L formal):
- Tabla con 14 columnas (Concepto + Ene-Dic + Total).
- Secciones con bandas de color: emerald (ingresos), red (directos), amber (operativos), azul (margen bruto / resultado neto).
- Sticky vertical (header) y horizontal (primera columna "Concepto").
- Convención contable: ingresos sin paréntesis, costos/gastos en `(USD x)`, ceros como `—`.
- Click en cualquier celda → abre `/finanzas/movimientos` con los filtros de mes + categoría + tipo pre-aplicados (auditable).

**Reglas de cálculo** (aplican a ambas vistas):
- Solo plata real: INGRESOS cobrados + GASTOS PAGADOS + Payments.
- Excluye `categoria=AJUSTE_CONCILIACION` (correcciones contables, no operativas).
- Anti-doble-conteo: GASTOS con PaymentApplication activa los cuenta el Payment correspondiente.
- Conversión USD vía TC del movimiento o último TC global como fallback.
- Vista anual: una sola query del año, agrupación en memoria por mes y categoría (eficiente).

#### Aplicar saldo a favor del proveedor a una factura nueva

Cuando un proveedor tiene Payments con saldo sin aplicar (saldo a favor), al cargar una factura A_PAGAR / PARCIALMENTE_PAGADO el sistema detecta automáticamente y ofrece aplicar ese saldo a la factura nueva.

- Modal post-save con total disponible, monto aplicable, saldo después, detalle FIFO colapsable.
- Aplicación FIFO (más antiguo primero) en una transacción atómica. Recalcula status de la factura.
- No afecta saldo de cuentas: redistribuye Payments existentes.
- Botón "Aplicar saldo a favor (X)" también en el detail panel del movement.

#### Lista de movimientos unificada (Movements + Payments)

`/finanzas/movimientos` ahora incluye Payments mezclados cronológicamente con los Movements. Cada fila lleva un `_type` discriminador.

- Filas tipo Pago tienen badge violeta "Pago", método y count de aplicaciones. Click abre el panel del Payment.
- Anti-doble-conteo en el saldo: GASTOS con PaymentApplication no descuentan dos veces.
- Nuevos filtros: `rowType` (MOVEMENT/PAYMENT/ALL), `supplierId`, `accountId`.

#### Cobros por proyecto (`/finanzas/cobros`)

Espejo de Proveedores pero por cliente/proyecto. Lista todos los proyectos con presupuesto vs cobrado, estado de cobranza (Pendiente / Parcial / Completo / Excedido / Sin presupuesto), KPIs globales y filtros de búsqueda. Detalle por proyecto con KPIs por moneda, tabs de cobros y estado de cuenta, y botón "Registrar cobro" pre-cargado.

#### Fix doble conteo en facturas parcialmente pagadas

El saldo final proyectado descontaba el monto total de la factura aunque parte ya estuviera pagada vía Payment, generando doble descuento. Ahora se proyecta solo `saldoPendiente = monto - Σ applications`. La lista muestra saldoPendiente como monto principal con el monto factura como subtítulo. El detail panel tiene un panel destacado de 3 columnas: Factura / Pagado / Pendiente.

---

## v4.6

### 30 de abril de 2026

#### Aplicar saldo a favor del proveedor a una factura nueva

Cuando un proveedor tiene Payments con saldo sin aplicar (saldo a favor), al cargar una factura A_PAGAR / PARCIALMENTE_PAGADO el sistema detecta automáticamente y ofrece aplicar ese saldo a la factura nueva.

- **Detección**: post-save de la factura, el sistema consulta `GET /finance/suppliers/:id/saldo-a-favor` y, si hay > 0, abre el modal.
- **Modal**: muestra total disponible, monto aplicable (= mín entre saldo a favor y saldo pendiente de la factura), saldo después, detalle FIFO colapsable con cada Payment con saldo sin aplicar.
- **Aplicación FIFO**: el endpoint `POST /finance/movements/:id/apply-saldo-a-favor` recorre los Payments del proveedor (ordenados por fecha ASC) y crea PaymentApplications hasta cubrir la factura o agotar el saldo. Recalcula el status de la factura (PAGADO o PARCIALMENTE_PAGADO).
- **No afecta saldo de cuentas**: sólo redistribuye Payments existentes, no mueve plata.
- **También disponible desde el detail panel** del movement (botón "Aplicar saldo a favor (X)" en gastos A_PAGAR/PARCIALMENTE_PAGADO con saldo a favor del proveedor).

#### Lista de movimientos unificada (Movements + Payments)

La lista `/finanzas/movimientos` ahora muestra Movements y Payments mezclados cronológicamente. Cada fila tiene un discriminador `_type`:
- **MOVEMENT**: factura/gasto/ingreso normal.
- **PAYMENT**: pago a proveedor, badge violeta "Pago" + descripción "Pago a {proveedor}", muestra el método y la cantidad de aplicaciones. Click abre el detail panel del Payment.
- Anti-doble-conteo en el saldo: si un GASTO tiene PaymentApplication activa, su monto NO se descuenta del saldo (sólo lo hace el Payment).
- Filtros: nuevo `rowType` (MOVEMENT/PAYMENT/ALL), supplierId/accountId aplicados a ambos tipos. Los filtros movement-only (categoria/status/projectId) excluyen Payments automáticamente.

#### Cobros por proyecto (`/finanzas/cobros`)

Espejo de Proveedores pero por proyecto. Lista todos los proyectos con su presupuesto vs lo cobrado, estado de cobranza (Pendiente / Parcial / Completo / Excedido / Sin presupuesto) con badges de color, KPIs globales (presupuestado / cobrado / pendiente / a favor cliente), búsqueda por cliente o código. Detalle por proyecto con KPIs por moneda (USD / UYU), tabs de cobros y estado de cuenta, y botón "Registrar cobro" con modal pre-cargado (crea un INGRESO `PROYECTO_ENTRADA`).

#### Fix: doble conteo en facturas parcialmente pagadas

El saldo final proyectado descontaba el monto total de cada factura A_PAGAR / PARCIALMENTE_PAGADO, sin importar si parte ya estaba pagada vía Payment. Resultado: factura USD 50 con Payment USD 1 aplicado descontaba USD 51 del flujo (50 proyectado + 1 real) en vez de los USD 50 reales.

**Fix**: el future loop ahora proyecta sólo `saldoPendiente = monto - sum(applications)`. Si la factura está totalmente pagada por applications, no proyecta nada. La lista muestra el saldo pendiente como monto principal con el monto original como subtítulo. El detail panel tiene un panel destacado de 3 columnas: Factura / Pagado / Pendiente.

---

## v4.5

### 30 de abril de 2026

#### Fix: doble descuento al conciliar con movimientos del mismo día

Cuando conciliabas una cuenta con `fecha=hoy` después de haber cargado movimientos del día, esos movimientos quedaban activos y se aplicaban EN ADEMÁS del saldoReal recién fijado, generando un descuento doble. Ej.: cargás un GASTO de USD 4.000 hoy, mirás el banco (que ya descontó esos $4k), conciliás con saldo real → el sistema te restaba otros $4.000.

**Causa**: el filtro `fecha >= fechaSaldoInicial` incluía el mismo día, así que los movimientos del día de la conciliación se sumaban encima del saldoReal.

**Fix**: cambio a comparación estricta `fecha > fechaSaldoInicial`. Semántica nueva: `fechaSaldoInicial = X` significa "saldo al **cierre** del día X". Movimientos con fecha = X quedan absorbidos en `saldoInicial`; sólo los del día X+1 en adelante afectan el saldo calculado.

**Cambios**:
- `computeAccountBalance`: filtro `fecha: { gt: fechaCorte }` en ingresos, gastos directos y payments.
- `validateFinanceInvariants`: comparación `<=` en lugar de `<` al filtrar movimientos absorbidos por el saldoInicial.
- Modal de conciliación: texto actualizado — explica que el saldoReal es el "cierre del día X" e incluye TODOS los movimientos de ese día.
- Admin → Cuentas: leyenda del campo "Fecha del saldo" actualizada.

**Validación manual** (qué deberías ver tras este fix):
1. BBVA con saldo calculado X y movs del 29/04 cargados.
2. Conciliás con saldoReal=33.791, fecha=29/04.
3. Saldo de BBVA queda en 33.791 (los movs del 29/04 NO se restan otra vez).
4. Cargás un GASTO de USD 100 con fecha 30/04 → saldo = 33.691.
5. Cargás un GASTO de USD 50 con fecha 29/04 → saldo sigue 33.691 (ese mov ya está absorbido en el cierre del 29/04).

---

## v4.4

### 30 de abril de 2026

#### Conciliación simple (el banco siempre dice la verdad)

Se simplificó el flujo de conciliación de cuentas para que sea consistente con la regla de oro: el saldo real (lo que dice el home banking) es el ground truth, sin "ensuciar" el listado de movimientos con gastos/ingresos falsos.

**Cómo funciona ahora**:
- Si el saldo real coincide con el calculado: solo se registra la conciliación en el historial.
- Si hay diferencia: se actualiza `saldoInicial = saldoReal` y `fechaSaldoInicial = fecha de la conciliación` en una sola transacción.
- **Ya no se crean movimientos de ajuste** (categoría AJUSTE_CONCILIACION). Cada conciliación queda registrada en `account_reconciliations` como auditoría.
- Movimientos anteriores a la fecha de conciliación pasan a histórico (no afectan al saldo nuevo).
- Movimientos posteriores se aplican sobre el saldo recién fijado.

**UI del modal**:
- Se eliminó el toggle "Crear movimiento de ajuste automático".
- Si hay diferencia, panel ámbar explica explícitamente lo que va a pasar al confirmar (saldo nuevo, fecha de corte, sin movimiento creado).
- Botón único "Confirmar conciliación".
- Toast nuevo: "Saldo actualizado a X. Diferencia anterior: Y." o "Conciliación exitosa. La cuenta cuadra." según el caso.

**Historial de conciliaciones**:
- Las conciliaciones nuevas muestran badge **"Saldo actualizado"** cuando tuvieron diferencia.
- Las conciliaciones legacy (de v4.3 o anteriores con `ajusteMovementId`) muestran **"Ajuste legacy"** y siguen vinculadas a su movimiento de ajuste; no se modifican.
- Las conciliaciones sin diferencia muestran "Sin diferencia".

**Beneficio**: el listado de movimientos ya no se contamina con AJUSTE_CONCILIACION cada vez que conciliás. La realidad de la cuenta es lo que dice el banco; el sistema se ajusta.

---

## v4.3

### 29 de abril de 2026

#### Salud financiera: regla de oro y monitoreo continuo

Se establece la **regla de oro del sistema**: el saldo total de cuentas (bancos + caja) debe ser igual al saldo del flujo de fondos hasta hoy, considerando SOLO movimientos PAGADOS/COBRADOS (plata real). Los proyectados, comprometidos o A_PAGAR no afectan al saldo de caja.

**1. `fechaSaldoInicial` ahora es funcional**:
- En `computeAccountBalance` se filtra `fecha >= account.fechaSaldoInicial`. Sólo movimientos posteriores (o iguales) afectan el saldo.
- Sirve como "punto cero" de cada cuenta: el saldoInicial representa el balance al fechaSaldoInicial; movimientos anteriores quedan como histórico ya consolidado.
- Si la cuenta no tiene `fechaSaldoInicial` (legacy), no hay corte.

**2. Validación de fechas**:
- Backend rechaza `fechaSaldoInicial` futura con mensaje claro.
- Frontend: input con `max={hoy}` impide elegir fechas futuras desde el datepicker.
- Movimientos PROYECTADO / COMPROMETIDO / A_PAGAR / PARCIALMENTE_PAGADO con fecha pasada generan warning (no bloqueo). El front muestra toast: "El movimiento tiene fecha pasada pero su estado es A_PAGAR. Verificá si debería estar pagado/cobrado."

**3. Test de invariante automático**:
- Nuevo helper `validateFinanceInvariants()` que computa **dos formas independientes** del saldo total USD:
  - Suma de `computeAccountBalance` por cuenta activa (convertido a USD).
  - Walk cronológico: saldoInicial total + movimientos PAGADOS/COBRADOS con fecha ≤ hoy y ≥ fechaSaldoInicial + Payments con misma condición.
- Si difieren > $0.01, el sistema lo detecta como descalce.
- Hooks en operaciones críticas (POST/PATCH/DELETE de movimientos, payments, applications, account; reconcile): si tras la operación el invariante queda roto, deja warning en logs del servidor (no bloquea la operación, pero queda traceable).
- Endpoint `GET /api/finance/invariant-check` devuelve el estado actual.

**4. UI de salud**:
- **Widget en /admin** (debajo del header): muestra "✓ Salud financiera: coherente" o el descalce con botón directo a `/finanzas/cuentas` para conciliar.
- **Banner global en /finanzas/***: aparece sólo si hay descalce, en cualquier página de Finanzas. Re-chequea cada minuto y al volver el foco a la pestaña.

**5. Script de limpieza**:
- `server/scripts/fix-future-fecha-saldo-inicial.ts` — idempotente, lleva las cuentas con `fechaSaldoInicial` futura a hoy. Útil para corregir el estado pre-v4.3 detectado en el reporte de diagnóstico (BBVA y BROU con fecha 2026-04-30). Tras correrlo, si el saldo no matchea la realidad, conciliá la cuenta.

---

## v4.2

### 29 de abril de 2026

#### Aplicar Payment a facturas pendientes desde "Nuevo movimiento"

Hasta ahora, al crear un GASTO PAGADO con proveedor en `/finanzas/movimientos`, el sistema generaba un Auto-Payment (v3.8) aplicado únicamente al movimiento nuevo. Si el proveedor tenía facturas A_PAGAR/PARCIALMENTE_PAGADO, había que registrar el pago aparte desde "Pagos → Registrar pago" y luego aplicarlo manualmente.

Ahora el flujo de "+ Nuevo movimiento" detecta automáticamente las facturas pendientes del proveedor y permite distribuir el monto del pago entre ellas y/o el movimiento nuevo, en una sola operación atómica.

**Cómo funciona**:
- Cuando completás GASTO + PAGADO + proveedor + cuenta + monto, el form consulta facturas pendientes del proveedor en la misma moneda.
- Si hay facturas pendientes, aparece un panel azul ofreciendo aplicar el pago a esas facturas.
- Al hacer click, abre un modal con la lista de facturas (saldo pendiente, vencimiento) y un input "a aplicar" por fila.
- Default: el modal pre-distribuye el monto del pago en orden de vencimiento, hasta consumirlo.
- Resumen abajo: aplicado a facturas + resto al movimiento nuevo.
- Al confirmar, la distribución queda guardada en el form. Recién al "Registrar movimiento" se persiste todo.

**Comportamiento al guardar**:
- Si **no hay sobrante** (todo el pago se aplicó a facturas), no se crea movimiento nuevo. El flujo equivale a "Registrar pago" desde Pagos.
- Si **hay sobrante**, se crea el movimiento nuevo con monto = sobrante (no el monto original del form), y el sobrante se aplica al movimiento.
- El Payment se crea con monto total y se reparte entre las facturas pendientes + el movimiento nuevo (si corresponde).
- Toda la operación es atómica (transacción Prisma).
- Las facturas afectadas pasan automáticamente a PAGADO o PARCIALMENTE_PAGADO según el saldo restante.

**Validaciones**:
- Mismo proveedor en todas las aplicaciones.
- Misma moneda.
- Cada aplicación ≤ saldo pendiente de su factura.
- Suma de aplicaciones ≤ monto del pago.
- Cuenta válida y activa.

**Endpoints**:
- Nuevo: `GET /api/finance/movements/pending-by-supplier?supplierId=&moneda=` devuelve facturas elegibles.
- Extendido: `POST /api/finance/movements` acepta `applyToPendingInvoices: [{ movementId, monto }]` opcional.

---

## v4.1

### 29 de abril de 2026

#### Fix saldo de cuentas vs columna "Saldo USD"

Bug doble que generaba inconsistencia entre el KPI "Saldo actual en cuentas" y la columna "Saldo USD" del último movimiento concretado en `/finanzas/movimientos`.

**Síntomas**:
- KPI de saldo actual mostraba un valor (ej. USD 38.081) y la columna de saldo del último PAGADO/COBRADO mostraba otro (ej. USD 5.872).
- Movimientos con fecha "hoy" o futura PAGADOS aparecían debajo del marcador "HOY" como si fueran proyectados, y se contaban dos veces (una en el saldo actual, otra al proyectar hacia adelante).

**Causa 1 — split por fecha en lugar de por concretado**:
El cálculo dividía los movimientos en "pasados" y "futuros" según `fechaEfectiva < hoy`. Eso ponía mal a los PAGADOS de hoy (o del futuro) en el grupo "futuro" y los volvía a aplicar sobre el saldo actual, que ya los incluía → doble conteo en la columna saldo.

**Fix 1**: ahora el split es por **concretado vs no-concretado** (no por fecha).
- Concretados (PAGADO/COBRADO/AJUSTE): caminan DESC desde `saldoActualCuentas`. El más reciente queda con `saldoUSD == saldoActualCuentas` exacto. Para los anteriores se revierte cada efecto (regla cronológica).
- No-concretados (previstos, pendientes, en proceso): caminan ASC desde `saldoActualCuentas`, proyectando hacia adelante.

**Causa 2 — doble débito en `computeAccountBalance`**:
La función sumaba los GASTOS con `pagado=true` Y todos los Payments de la cuenta. Pero desde Auto-Payment (v3.8), un GASTO PAGADO directo crea **ambas cosas** para el mismo evento (el FinanceMovement con `pagado=true` y un Payment + PaymentApplication). Resultado: el saldo de la cuenta venía descontado dos veces.

**Fix 2**: el agregado de gastos ahora excluye los movimientos que ya tienen `PaymentApplication` activa (`paymentApplications: { none: { payment: { deletedAt: null } } }`). Si tiene Payment, se cuenta sólo por el Payment.

**Coherencia garantizada**: el último concretado en orden cronológico tiene siempre `saldoUSD == saldoActualCuentas`. Si por alguna razón no coincide, el backend deja un warning en logs.

**KPIs CON IVA preservados**: los KPIs `saldoFinalProyectado` y `saldoMinimoFuturo` siguen calculándose en paralelo con IVA (como introdujo v3.7). Lo único que cambia a SIN IVA es el valor numérico de la columna saldo, para que matchee con el cálculo de cuentas.

---

## v4.0

### 29 de abril de 2026

#### Fix sistémico de zonas horarias en fechas

Bug crónico que mostraba el día anterior en muchas fechas (saldoInicial, deadlines, fecha de movimientos, conciliaciones, etc.) cuando se mostraban en zona Uruguay (UTC-3).

**Causa**: las fechas "sin hora" (ej. `"2026-04-29"`) al pasar por `new Date()` se interpretan como medianoche UTC. Al formatearlas con `toLocaleDateString('es-UY')` el navegador las convierte a hora local (UTC-3) y muestra `28/04/2026`.

**Fix central** (un solo cambio que se propaga a 65+ usos):
- Nuevo helper [`client/src/utils/date.ts`](client/src/utils/date.ts) con `toDateOnlyISO`, `parseDateOnly`, `formatDate`, `toInputDate`, `todayLocalISO`. Trabaja con strings `"YYYY-MM-DD"` directamente (sin `new Date()`), evitando shifts.
- `fmtDate` (en `lib/finance.ts`) ahora delega en el nuevo helper.
- Cualquier fecha date-only que llegue del backend (sea como `"2026-04-29"` o `"2026-04-29T00:00:00.000Z"`) se renderiza siempre como `29/04/2026`.

**Form defaults para "hoy"**:
- Reemplazado `new Date().toISOString().slice(0, 10)` por `todayLocalISO()` en todos los formularios que tomaban "hoy" como default. El patrón anterior podía devolver `2026-04-30` cuando localmente era 22:00 del `2026-04-29` (Uruguay). Ahora siempre devuelve la fecha local correcta.
- Archivos tocados: ReconcileAccountModal, NewPaymentForSupplierModal, FinancePayments, FinanceSupplierDetail, FinanceMovements, Finance, Stock, ProjectDetail, FinanceAPagar, EngineeringMaterials, materials.api.

**Backend**: el helper `parseDateOnly` ya parseaba correctamente `"YYYY-MM-DD"` a medianoche UTC, no requirió cambios.

**No se migra la DB**: las fechas existentes están guardadas correctamente en UTC. Lo que estaba mal era solo el display en frontend.

---

## v3.9

### 29 de abril de 2026

#### Conciliación bancaria de cuentas

Nueva funcionalidad para verificar periódicamente que el saldo del sistema coincide con la realidad de cada cuenta (banco, caja, tarjeta).

- **Botón "Conciliar"** en cada cuenta de `/finanzas/cuentas`. Abre un modal donde se ingresa el saldo real (según home banking) y la fecha del corte.
- **Diferencia en vivo**: el modal muestra al instante si hay diferencia y cuál (con texto explicativo: "tenés más / menos plata de la que el sistema cree").
- **Ajuste automático opcional**: si hay diferencia, un toggle permite generar un movimiento de **categoría nueva "Ajuste conciliación"** (INGRESO o GASTO según el signo de la diferencia) para que el saldo calculado iguale al real.
- **Atomicidad**: todo (movimiento de ajuste + registro de conciliación) se hace en una sola transacción.
- **Historial por cuenta**: el drawer de detalle muestra una tabla con todas las conciliaciones (fecha, real, calculado, diferencia y si se aplicó ajuste).
- **Badge en cada cuenta**: indica "✓ Conciliada hace Xd", "Conciliar (hace Yd)" o "Nunca conciliada" según los días desde la última.
- **Banner global** en `/finanzas` cuando hay cuentas sin conciliar (>30 días o nunca).
- **Audit log** dedicado en cada conciliación con metadata (`reconciliationId`, `ajusteMovementId`).

#### Modelo nuevo

- `AccountReconciliation`: punto verificado en el tiempo (fecha, saldoReal, saldoCalculado, diferencia, ajusteMovementId, notas, createdBy).
- Categoría `AJUSTE_CONCILIACION` agregada al enum `CategoriaPrincipal`.

#### Endpoints

- `GET /api/accounts/reconciliation-alerts` — cuentas que necesitan conciliarse (con días desde la última).
- `GET /api/accounts/:id/reconciliation-preview?saldoReal=X` — preview del impacto antes de confirmar.
- `POST /api/accounts/:id/reconcile` — aplica la conciliación y opcionalmente crea el movimiento de ajuste.
- `GET /api/accounts/:id/reconciliations` — historial de la cuenta.

---

## v3.8

### 29 de abril de 2026

#### Auto-Payment al crear movimiento PAGADO

Antes, al crear un GASTO directamente en estado PAGADO con un proveedor + cuenta, el sistema marcaba la factura como pagada pero NO generaba el `Payment` correspondiente. Resultado: el saldo del proveedor quedaba mal y la pestaña "Pagos" del proveedor no reflejaba el pago.

Ahora:

- **Al crear** un GASTO directamente PAGADO con `supplierId` + `accountId` se crea automáticamente un `Payment` aplicado al movimiento completo, en una sola transacción atómica (si falla algo, no queda inconsistencia).
- **Al transicionar** un movimiento existente a PAGADO (sin pasar por el flujo manual de Payment) y si todavía no tiene applications activas, también se dispara el auto-Payment.
- El Payment automático lleva `metodo: OTRO`, `referencia: "Auto-pago: {descripción}"` y notas claras explicando que fue generado automáticamente.
- Audit log dedicado con metadata `{ autoGenerated: true, sourceMovementId }`.

#### Backfill de movimientos legacy

Nuevo script [`server/scripts/backfill-auto-payments.ts`](server/scripts/backfill-auto-payments.ts) que recorre todos los movimientos GASTO PAGADO con proveedor que NO tienen `Payment` asociado y les genera uno retroactivo (referencia con prefijo `[BACKFILL]`). Idempotente: correr varias veces no duplica.

Si un movimiento legacy no tiene `accountId`, el script asigna automáticamente la primera cuenta activa con la misma moneda.

Ejecutar con: `docker compose exec server npx tsx scripts/backfill-auto-payments.ts`

#### Badge "Auto" en la pestaña Pagos del proveedor

En `/finanzas/proveedores/:id` → tab Pagos, los pagos automáticos (auto-payment + backfill) muestran un pequeño badge `Auto` al lado del método. Tooltip explica el origen exacto.

---

## v3.7

### 28 de abril de 2026

#### IVA en KPIs y saldos de Finanzas

Hasta ahora todos los KPIs y saldos del módulo Finanzas mostraban montos sin IVA. Pero lo que realmente sale/entra de las cuentas es el monto **con IVA**. Ahora todas las pantallas de Finanzas muestran ambas versiones, y los saldos proyectados se calculan con IVA.

- **Pantalla de Movimientos**: el card *Saldo proyectado final* y *Punto mínimo de liquidez* muestran el valor **con IVA** como principal (ese es el real impacto en la cuenta) y el sin IVA debajo en gris como referencia.
- **Dashboard de Finanzas**: los KPIs *Ingresos del mes*, *Gastos del mes*, *Resultado*, *Pendiente cobro* y *Pendiente pago* muestran ambas versiones (sin IVA arriba, con IVA debajo).
- **Flujo de fondos proyectado**: las tiles *Saldo actual*, *Por cobrar*, *Por pagar*, *Proyectado* y los compromisos *Previsto / Comprometido / A pagar* muestran ambas versiones.
- **Últimos movimientos** en el dashboard: cada movimiento muestra el monto sin IVA (color por tipo) y debajo *c/IVA: X*.
- **Detail panel del movimiento**: ahora muestra dos filas — *Monto (sin IVA)* y *Monto c/IVA (22%)*.
- **Cálculo de saldos**: la proyección del saldo de cuentas usa el **monto con IVA** porque ese es el que realmente impacta en la cuenta. Los movimientos con `ivaTasa = null` se asumen 22% por defecto.

#### Endpoints extendidos

- `GET /finance/movements`: agrega `saldoFinalProyectadoSinIva` y `saldoMinimoFuturoSinIva`. Los campos `saldoFinalProyectado` y `saldoMinimoFuturo` ahora son **con IVA** (cambio de comportamiento).
- `GET /finance/reports/dashboard`: agrega `ingresosConIva`, `gastosConIva`, `resultadoConIva`, `pendienteCobroConIva`, `pendientePagoConIva`. Cada item de `ultimosMovimientos` incluye `ivaTasa`.
- `GET /finance/reports/cashflow`: agrega versiones con IVA de `porCobrar`, `porPagar`, `saldoProyectado`, `previstoTotal`, `comprometidoTotal`, `aPagarTotal`, `saldoProyectadoSinPrevistos`.

#### Componente reutilizable

Nuevo `AmountWithIva` para mostrar pares sin/con IVA de manera consistente en KPIs y celdas.

---

## v3.6

### 28 de abril de 2026

#### Monitoreo de liquidez en Movimientos

Tres KPIs nuevos arriba de la lista de Movimientos para ver de un vistazo la salud financiera de la operación:

- **Saldo actual en cuentas**: suma de todas las cuentas activas convertidas a USD con el último tipo de cambio.
- **Saldo proyectado final**: liquidez resultante después de aplicar TODOS los movimientos previstos del período (incluye PREVISTO, COMPROMETIDO, A_PAGAR).
- **Punto mínimo de liquidez**: el saldo más bajo que se proyecta alcanzar en el futuro, con la **fecha** en la que ocurre. Si el mínimo es **negativo**, el card se resalta en rojo y muestra un badge "Riesgo de insuficiencia".

Estos KPIs se recalculan en tiempo real cuando se crean/editan/anulan movimientos o se toggle/borra/crea/edita una cuenta. Las invalidaciones de queries se centralizaron en `invalidateFinanceLiquidity` para mantener consistencia.

#### Endpoint de movimientos extendido

`GET /api/finance/movements` ahora devuelve, además del listado paginado, los campos: `saldoActualCuentas`, `saldoFinalProyectado`, `saldoMinimoFuturo`, `fechaSaldoMinimoFuturo`, `sinCuentasActivas`, `usaFallbackTipoCambio`.

---

## v3.5

### 28 de abril de 2026

#### Columna "con IVA" en Ingeniería, Costos, Finanzas y catálogo

Hasta ahora todos los precios del sistema eran sin IVA. Para poder comparar contra el precio que se le cobra al cliente (que sí incluye IVA), se agregó una columna calculada "con IVA" en los módulos relevantes.

- **Cada material guarda su propia tasa de IVA** (`ivaTasa`, default 22%). Editable a nivel ítem del catálogo, ítem del proyecto y línea de invoice.
- **Lista de materiales del proyecto (Ingeniería)**: nuevas columnas **IVA %** (editable inline por fila) y **Subt. c/IVA**. La cabecera de cada categoría muestra subtotal con IVA, y el footer suma "Total sin IVA" + "Total con IVA" por moneda.
- **Pestaña Costos del proyecto**: el total previsto y el total real ahora muestran la versión con IVA debajo (ej: *Total sin IVA: $5.000,00 USD · Con IVA: $6.100,00 USD*).
- **Movimientos de Finanzas (detail panel + modal de desglose)**: nuevas columnas IVA % editable y Subt. c/IVA. El total que se valida contra el monto del movimiento sigue siendo sin IVA (la tolerancia de $1 no cambia).
- **Catálogo de materiales (Admin)**: campo IVA % en el form de crear/editar y columnas IVA % + Precio sug. c/IVA en la tabla.
- **PDF con precios** de la lista de materiales: al pie ahora muestra dos totales: "Total sin IVA" + "Total con IVA" por moneda.
- **Cost-summary endpoint** extendido con campos `costoPrevistoConIvaUSD`, `costoRealConIvaUSD` (totales y desglose por categoría/ítem).
- Helpers `calculateConIva` y `formatPriceWithIva` centralizados en backend (`server/src/utils/iva.ts`) y frontend (`client/src/utils/iva.ts`).

---

## v3.4

### 28 de abril de 2026

#### Previstos agrupados por categoría

Antes, cuando se "Generaban previstos" desde la lista de materiales de Ingeniería, se creaba **un movimiento PREVISTO por cada ítem** (un panel, un inversor, un cable…). La pestaña Movimientos quedaba inundada de líneas.

Ahora se agrupan:

- **Un movimiento PREVISTO por categoría** (ej: "Previsto: Paneles solares", "Previsto: Estructura de montaje").
- Si dentro de una categoría hay ítems en USD y otros en UYU, se separan en dos movimientos por moneda (ej: "Previsto: Estructura (USD)" y "Previsto: Estructura (UYU)").
- El **detalle de cada material individual** se conserva como `InvoiceItems` del movimiento previsto (mismo desglose que ya tenían los movimientos A_PAGAR/PAGADO de Fase D), así no se pierde información.
- Cada `ProjectMaterial` queda referenciando al movimiento PREVISTO de su categoría/moneda (relación N:1).

#### Regenerar seguro: preserva los avanzados

Al click en "Regenerar previstos":

- **Modal con preview** que muestra cuántos movimientos se van a eliminar y cuántos se conservan.
- Se eliminan **solo los movimientos en estado PREVISTO**.
- Los movimientos en estados avanzados (**Comprometido, A pagar, Parcialmente pagado, Pagado**) se **preservan automáticamente**, no se tocan.
- Lista colapsable con el detalle de los avanzados que se conservan (descripción, estado, monto, moneda).
- Toast con resultado: *"X previstos creados por categoría · Y conservados sin tocar"*.

#### Nuevos endpoints

- `GET /api/projects/:id/materials/regenerate-impact` — preview de qué se borraría/conservaría
- `POST /api/projects/:id/materials/regenerate-previsto` ahora devuelve `deletedCount`, `preservedCount` y `preservedDetails`

---

## v3.3

### 28 de abril de 2026

#### Fechas reales automáticas

- La **fecha de inicio real** de una subetapa se llena sola cuando hay primera actividad: comentario, cambio de estado, subida de archivo o cualquier edición. Si ya tenía fecha, no se sobrescribe.
- La **fecha de fin real** se setea automáticamente al marcar la subetapa como completada. Si después la reabrís, se limpia.
- ADMIN puede editar manualmente las fechas reales si quedaron mal cargadas (`PATCH /api/substages/:id/actual-dates`).
- El drawer de la subetapa ahora muestra "Iniciada" / "Completada" con sus fechas reales cuando existen.

#### Notificaciones por usuario (in-app, email, WhatsApp)

- En **Configuración** apareció una nueva sección **"Notificaciones de proyecto"** donde cada usuario elige si quiere recibir, y por qué canales:
  - **Alerta 3 días antes de un deadline** (canales: in-app, email, WhatsApp).
  - **Aviso cuando se completa la subetapa anterior a la suya** (canales: in-app, email, WhatsApp).
- Se agregó un campo de **teléfono** al usuario (necesario para WhatsApp).
- **Cron diario a las 9 AM**: recorre todas las subetapas con deadline en los próximos 3 días, no completadas, y dispara las notificaciones según las preferencias del responsable. Cada subetapa se marca como notificada para no duplicar.
- Si se cambia el deadline (manual, reset a automático, o recálculo del proyecto), se **resetea la marca de notificación** para que se vuelva a avisar del nuevo plazo.
- Al **completar una subetapa**, automáticamente se notifica al responsable de la **siguiente subetapa lógica** del proyecto (misma etapa siguiente en orden, o primera de la próxima etapa). Best-effort: si falla el envío, no bloquea el cambio de estado.

#### Widget "Deadlines próximos" en el Dashboard

- Nuevo card en el Dashboard que lista las **subetapas asignadas al usuario actual con deadline en los próximos 7 días**, ordenadas por urgencia y con código de colores (rojo vencido, naranja ≤3d, amarillo ≤7d).
- Click en una fila lleva al proyecto.

---

## v3.2

### 28 de abril de 2026

#### Sistema de deadlines automáticos por subetapa

- **Reglas configurables en Admin** (nueva tab "Reglas de Deadlines"): cada regla define cuándo debe completarse una subetapa según uno de cuatro tipos:
  - **Días desde creación del proyecto** (ej: "Pre-Proyecto Ingeniería = 5 días desde alta").
  - **Días antes de la instalación** (ej: "Lista de materiales = 7 días antes de empezar la obra").
  - **Manual**: el usuario lo pone a mano.
  - **Sin deadline**: la subetapa no tiene fecha.
- Las reglas se aplican por **etapa + subetapa** (sopCode o nombre) y son globales: una regla impacta a todos los proyectos.
- **Cálculo automático al crear un proyecto**: las subetapas reciben su deadline según las reglas activas.
- **Recálculo automático al cambiar la fecha de instalación**: cuando se mueve un tramo en el calendario, los deadlines tipo "días antes de instalación" se recalculan. Si hay deadlines editados manualmente, **el sistema pide confirmación** antes de pisarlos.
- **Edición manual desde el drawer de la etapa** (ADMIN y OPERACIONES): cada subetapa muestra su deadline con badge "manual" si fue editado, y se puede volver al cálculo automático con un click.
- **Código de colores en el drawer**: rojo si vencido, naranja si quedan ≤3 días, amarillo ≤7 días, verde si la subetapa ya se completó.

#### Fechas de etapa coherentes en Mis Tareas

- El badge de "vence" a nivel etapa en Mis Tareas ya no usa la fecha planificada que se calculaba automáticamente al crear el proyecto (que solía mostrar fechas viejas y confusas).
- Ahora muestra la **fecha más urgente entre sus subetapas pendientes**.
- Además, el StageDrawer expone un campo **"Fecha límite"** editable a nivel etapa para todos los roles.

#### Lista de materiales colapsable

- La sección "Lista de materiales" en Ingeniería ahora se puede **colapsar/expandir** con un click en el título.
- Cuando está colapsada se muestra un resumen mini (cantidad de ítems + total).
- El estado se recuerda por proyecto (si dejaste un proyecto colapsado, al volver sigue así).

#### Calculadora de triángulos de aluminio

- Nueva calculadora dentro de Ingeniería para resolver triángulos isósceles (caso típico de soportes inclinados de paneles).
- Tres modos de cálculo: **L + ángulo**, **L + altura**, **altura + ángulo**.
- Soporta unidades milímetros, centímetros y metros.
- Visualización en SVG con todas las medidas anotadas.
- Acciones: **Descargar SVG**, **Copiar medidas** al portapapeles y **Guardar en el proyecto** (genera JPG + PDF con la imagen y las medidas, ambos quedan en Documentos del proyecto con tipo "Cálculo triángulos").

#### Toggle de precios en el PDF de materiales

- El botón "Exportar PDF" en la lista de materiales ahora es un **desplegable con dos opciones**: "Sin precios (para proveedores)" y "Con precios (uso interno)".
- **Sin precios**: PDF con 3 columnas (Ítem, Cant., Unidad). Pensado para compartir con proveedores sin revelar los precios internos.
- **Con precios**: PDF con 5 columnas (Ítem, Cant., Unidad, Precio, Subtotal) más total al pie por moneda.
- Cada variante se guarda con nombre descriptivo en Documentos.

#### Fecha esperada al generar previstos

- Al generar movimientos previstos desde la lista de materiales, ahora se pide la **fecha esperada de compra** (obligatoria, viene precargada con la fecha de inicio planificado del proyecto o la fecha de hoy).
- Los previstos se crean con esa fecha como `expectedDate`, lo que mejora la proyección de flujo de fondos.

---

## v3.1

### 27 de abril de 2026

#### PDF de materiales con/sin precios

- El botón "Exportar PDF" en la lista de materiales ahora es un **desplegable con dos opciones**: "Sin precios (para proveedores)" y "Con precios (uso interno)".
- **Sin precios**: PDF con 3 columnas (Ítem, Cant., Unidad). Pensado para compartir con proveedores sin revelar los precios internos.
- **Con precios**: PDF con 5 columnas (Ítem, Cant., Unidad, Precio, Subtotal) más total al pie por moneda. Para uso interno del equipo.
- Cada variante se guarda con nombre descriptivo en los Documentos del proyecto y genera un toast diferenciado al completarse.

---

### 27 de abril de 2026

Release grande que cierra el módulo de Finanzas: se agregaron **Cuentas (caja/bancos)** con saldos en tiempo real, se replanteó la **lista de materiales** y el **stock unificado**, se introdujo el ciclo completo de **Pagos** (parciales, notas de crédito, aplicación a facturas), apareció la pestaña de **Costos previsto vs. real** por proyecto, y la lista de Movimientos ahora tiene un **saldo USD proyectado** que considera todo el flujo de caja. También se mejoró fuerte la pantalla de **Mis Tareas** con alertas de vencimiento.

#### Cuentas (caja, bancos, tarjetas)

Para saber en cualquier momento cuánta plata hay y dónde.

- **Nuevo módulo Cuentas** con tipos: Banco, Efectivo, Tarjeta, Otro. Cada cuenta tiene moneda fija (USD o UYU), saldo inicial con fecha y notas.
- **Página `/finanzas/cuentas`** con cards por cuenta mostrando saldo actual, total por moneda y total unificado en USD con el último tipo de cambio. Click en una cuenta abre un drawer con sus movimientos y pagos asociados.
- **Pestaña "Cuentas" en Admin** para crear/editar/desactivar cuentas (no se pueden eliminar si tienen movimientos: pasan a inactivas).
- **Cuenta obligatoria** cuando un movimiento concreta dinero (gasto pagado o ingreso cobrado) o cuando se registra un pago. La moneda de la cuenta tiene que coincidir con la del movimiento/pago. El backend rechaza con un mensaje claro si falta o no coincide.

#### Catálogo unificado de Materiales y Stock

Antes había dos tablas: catálogo de Materiales (Ingeniería) y productos de Stock. Ahora son la misma cosa.

- **Catálogo único** con toggle **"Gestiona stock"**: si está prendido es un producto físico que entra/sale del depósito; si está apagado es un servicio (mano de obra, trámites) que no impacta inventario.
- Campo nuevo **"Ubicación depósito"** por ítem.
- **Página Stock rediseñada**: tabla con producto, categoría, unidad, stock, mínimo, ubicación y precio sugerido. Filas de servicios se distinguen con badge. Crear/editar es el mismo modal en Stock y en Admin → Materiales. Filtro "Incluir servicios (sin stock)" — por default sólo se muestran físicos. "Valor inventario" se calcula con precio sugerido.
- **Cantidades enteras en todo el sistema**: stock, ingreso/egreso, lista de materiales del proyecto, ítems de desglose de factura. Si se intenta cargar un decimal el backend rechaza con "Las cantidades deben ser enteras".
- **Modal de Ingreso de stock** pide ahora la causa: Factura / Devolución de proveedor / Ajuste de inventario / Importación inicial / Otro.
- **Bloqueo**: los ítems sin gestionaStock no pueden tener movimientos de stock manuales.

#### Lista de materiales por proyecto + previstos

- **Sección "Lista de materiales"** dentro del drawer de la etapa Ingeniería de cada proyecto. Tabla agrupada por categoría con buscador del catálogo, edición inline de cantidad / precio / proveedor (blur o Enter guarda) y notas por ítem.
- **Botón "Generar previstos"**: crea un movimiento `PREVISTO` por cada material de la lista vinculado al proyecto. Si ya hay generados, propone generar sólo los faltantes.
- **Regenerar previstos** (solo admin): borra los actuales y los vuelve a generar.
- Al eliminar un material que ya tenía previsto, se borra también el movimiento.
- **Limpieza de previstos al registrar compra real**: en el form de un movimiento Comprometido / A pagar aparece un botón "🧹 Limpiar previstos asociados…" que abre un modal con los previstos pendientes agrupados por proyecto y permite eliminar los que ya quedaron cubiertos por la compra real.
- **Modal "Registrar consumo"** del proyecto: selector con buscador filtrable **por categoría** arriba del dropdown; sólo lista productos físicos (gestionaStock=true).

#### Movimientos: ciclo de vida, desglose y saldo USD proyectado

**Estados del ciclo de vida** de un movimiento de gasto:
- **Previsto** (gris): proyección desde la lista de materiales.
- **Comprometido** (azul): compra acordada, sin fecha de pago.
- **A pagar** (ámbar): con fecha de vencimiento.
- **Parcialmente pagado** (ámbar oscuro): tiene pagos aplicados pero saldo > 0.
- **Pagado** (verde): cerrado.

**Listado de Movimientos**:
- Filtros nuevos: **Estado** (incluye "Parcialmente pagados") y **"Pendientes de desglose"** (A pagar/Pagado sin desglose ni "sin materiales").
- Columna **"Vence"**: filas vencidas (A pagar con fecha pasada) en rojo con ⚠.
- **Saldo USD proyectado** (columna nueva) — el saldo acumulado considerando TODOS los movimientos del sistema (ingresos suman, gastos restan), ordenados por **fecha efectiva**: si el movimiento ya concretó dinero la fecha real, sino la fecha esperada → vencimiento → fecha. Filas reales (PAGADO/cobrado) se ven con texto sólido; las proyectadas en gris itálico. Tooltip por fila explica el cálculo. Footer muestra el "Saldo proyectado final USD".
- **Acciones rápidas**: "→ A pagar" (pide vencimiento), "→ Pagado" (pide fecha). Si la transición a A pagar / Pagado es para un gasto con proveedor sin desglose y no marcado "sin materiales", **abre automáticamente el modal de desglose**.
- **Default categoría "Consumo stock"** al crear un gasto nuevo.
- **Identificación por nombre del cliente** en lugar del código del proyecto en todos los selectores y columnas (el código sigue existiendo internamente pero no se muestra al usuario).

**Desglose de factura → ingreso al stock** (para movimientos en A pagar / Pagado):
- En el form de Nuevo movimiento aparece un panel ámbar con dos opciones: **"Cargar desglose ahora"** (guarda y abre el modal) o toggle **"Esta factura no tiene materiales"** (servicios, mano de obra). Si se ignora, queda como "Desglose pendiente" con badge ámbar **⚠ Desglose pendiente**.
- **Modal de desglose**: header con monto objetivo, tabla editable inline (cantidad entera + precio unitario con blur/Enter), selector de productos del catálogo agrupado por categoría con buscador, **botón "+ Crear nuevo material"** que abre un mini-form (nombre, categoría, unidad, precio sugerido, moneda) y agrega el ítem creado al desglose con cantidad 1 (requiere permiso CONFIGURACION). Footer con total ítems vs monto del movimiento y diferencia en rojo si no cuadra; "Confirmar desglose" deshabilitado hasta que la diferencia sea menor a un centavo.
- **Al confirmar**: se generan movimientos de stock tipo Ingreso (causa Factura) y la factura queda marcada con badge verde **✓ Stock**.
- **Anular movimiento** (en el detalle): botón rojo que revierte automáticamente todos los ingresos de stock asociados con un movimiento espejo (sale lo que entró). El movimiento queda con `deletedAt` para auditoría.

#### Pagos como entidades separadas

Antes una factura era todo o nada (A pagar / Pagado). Ahora cada **pago real** (transferencia, cheque, efectivo) es una entidad separada que puede aplicarse a una o varias facturas del mismo proveedor.

- **Página `/finanzas/pagos`** con tabla, filtros (proveedor, rango de fechas, "solo con saldo sin aplicar") y 3 KPIs: Pagos del mes, Total aplicado, Saldo sin aplicar.
- **Cuenta obligatoria** en cada pago (con moneda compatible).
- **Botón "+ Registrar pago"** abre modal con buscador de proveedor + datos del pago + cuenta + toggle "Aplicar a facturas ahora". Si está activo, después de guardar abre el modal de aplicación.
- **Pagos negativos permitidos** (notas de crédito o devoluciones del proveedor). Se identifican con badge azul **"Nota de crédito"** en el listado y aviso al guardar. Se aplican como saldo a favor del proveedor para compensar facturas positivas.
- **Drawer de cada pago**: datos, lista de aplicaciones (con "Quitar aplicación"), "Aplicar a más facturas" si hay saldo, y botón rojo **"Anular pago"** que revierte todas las aplicaciones y restituye el estado correcto de cada factura asociada (vuelve a A pagar, Parcialmente pagado o Pagado según corresponda).
- **Modal "Aplicar pago a facturas"**: lista las facturas del mismo proveedor + moneda. Cada fila checkbox + monto editable, pre-cargado con `min(saldo pendiente, saldo del pago sin aplicar)`. Footer con total a aplicar, saldo después y validación de no exceder.
- **Borrar un movimiento con pagos aplicados** ahora libera correctamente esos pagos como saldo a favor del proveedor (antes quedaban "huérfanos"). Confirmación clara en la UI antes de borrar: "Este movimiento tiene pagos aplicados por X. Al borrar, esos pagos quedarán como saldo a favor del proveedor."
- **Bloqueo** de la transición manual a PAGADO cuando el movimiento tiene proveedor: el flujo correcto es registrar un pago. Para gastos sin proveedor (ajustes contables) la transición manual sigue.

#### Vista detallada del proveedor

Acceso desde la lista de Proveedores o desde cualquier movimiento.

- **Header** con datos del proveedor + botones Editar / Registrar pago / Nuevo gasto.
- **3 KPIs**: Total adeudado (rojo si > 0), Saldo a favor (info si > 0), Saldo neto (verde si tenemos crédito, rojo si debemos).
- **3 tabs**:
  - **Facturas** con monto, pagado, saldo, vencimiento, estado. Filtros: Todas / Pendientes / Parciales / Pagadas. Vencidas resaltadas en rojo.
  - **Pagos** con monto, aplicado, saldo sin aplicar. Filtros: Todos / Con saldo / Aplicados.
  - **Estado de cuenta** con línea de tiempo cronológica unificada y saldo acumulado en USD.
- **Lista de proveedores rediseñada**: columnas Saldo neto (rojo si debemos / verde si saldo a favor), N° facturas pendientes, Última actividad. Saldos por moneda separados.
- **Datos de contacto**: el form persiste correctamente RUT/CUIT, persona de contacto y dirección. La tabla los muestra. El nombre del proveedor es **único entre activos**.

#### Página "A pagar"

- Nueva vista en `/finanzas/a-pagar` con todo lo Comprometido, A pagar y Parcialmente pagado, ordenado por vencimiento ascendente.
- **4 KPIs**: Comprometido total, A pagar total, Vencido (rojo si > 0), Vence esta semana. Calculados sobre saldos pendientes, no montos totales.
- **Filtros**: rango (Vencidos / Esta semana / Este mes / Próximos 30 días / Todos), proyecto, proveedor. Persistentes.
- Columna "Monto" muestra el **saldo pendiente** (no el monto total): "saldo $X · de $Y" cuando hay diferencia.
- **Acciones por fila**: "💲 Pagar" (abre el flujo de Payment) si tiene proveedor, o "→ A pagar" / "Marcar como pagado" para gastos sin proveedor.
- **Apertura automática del modal de desglose** al transicionar un gasto a A pagar (mismo flujo que en Movimientos).

#### Costos del proyecto: previsto vs. real

La pestaña Costos del proyecto se rediseñó para mostrar los dos lados de la moneda.

- **3 KPIs arriba**: Presupuesto, Desviación previsto vs. real (rojo si gastamos de más, verde si de menos), Margen real estimado.
- **Dos secciones paralelas**:
  - **Previsto**: total (USD + UYU desglosados) con equivalente en USD, margen previsto vs. presupuesto y desglose por categoría — basado en la lista de materiales cargada por Ingeniería (cantidad × precio unitario).
  - **Real**: ídem, basado en los egresos de stock vinculados al proyecto (consumos), valorados al costo unitario que tenían al consumirse o al precio sugerido del catálogo (con marca `cat.`).
- **Tabla "Comparación por ítem"** que une previsto y real por material: cantidad prevista vs. real (Δ), USD previsto vs. real (Δ con color rojo si gastamos más, verde si menos).
- **Tabla detalle de consumos reales** con ítem, categoría, cantidad, precio, subtotal y fecha.
- UYU se convierte a USD con el último tipo de cambio cargado; se aclara abajo.

#### Mis Tareas: alertas de vencimiento + bug fix de herencia

**Bug crítico arreglado**: cuando una subetapa tenía un responsable explícito distinto al de la etapa, igual aparecía en la lista de Mis Tareas del responsable de la etapa. Ahora el filtro respeta:
- Si la subetapa tiene responsable explícito → aparece sólo para ese usuario.
- Si la subetapa no tiene responsable → la hereda el responsable de la etapa.
- Si la subetapa tiene un responsable explícito **distinto** del de la etapa → no aparece para el responsable de la etapa.

**Sistema de alertas de vencimiento**:
- **Banner** arriba de la lista cuando hay tareas vencidas o que vencen hoy: "Tenés X tareas vencidas y Y que vencen hoy." (con pluralización correcta). Icono ⚠ con animación de "ring pulse".
- **Filas con alerta**:
  - Fondo sutil rojo claro (vencidas), amarillo claro (vence hoy / próxima a vencer).
  - **Dot pulsante** (animación radar) al lado del nombre cuando es vencida o vence hoy.
  - Texto contextual: "vencida hace Nd" / "vence hoy" / "vence en Nd" / "vence el DD-mes".
  - **Badge** a la derecha con el plazo en formato corto: "Nd atraso" / "Hoy" / "Nd".
- **Dark mode** soportado: las animaciones y colores usan tokens que cambian según el tema.
- **Accesibilidad**: respeta `prefers-reduced-motion` (las animaciones se desactivan).

#### Flujo de fondos

- El widget muestra ahora también Previsto total, Comprometido total y A pagar total.
- Toggle **"Incluir previstos en proyección"**: con previstos = visión pesimista; sin previstos = sólo compromisos firmes.

#### Alertas globales

- En el **Dashboard general** y en el **Dashboard de Finanzas**, banners ámbar arriba si hay facturas con stock sin desglosar (sólo para usuarios con permiso FINANZAS.VIEW).

#### Cambios técnicos importantes

- Nuevas migraciones: `add_payments_and_applications`, `unify_stock_with_materials_and_invoice_items`, `add_accounts`. Tablas nuevas: `payments`, `payment_applications`, `invoice_items`, `accounts`. Tabla `stock_products` eliminada (los movimientos de stock apuntan a `material_items`). Tabla legacy `finance_payments` eliminada. Enum `FinanceMovementStatus` ampliado con `PARCIALMENTE_PAGADO`. Enum nuevo `AccountType`.
- El cálculo de status de cada factura es **automático** al aplicar/quitar pagos (no se setea manualmente).
- El módulo Comprobantes (legacy, sin datos) quedó **oculto en la UI** pero el backend y la base de datos lo conservan por si hace falta restaurarlo.
- Endpoints nuevos: CRUD de `/api/accounts` + `/balance` + `/summary`; CRUD de `/api/finance/payments` + `/applications`; `GET/POST/PATCH/DELETE /api/finance/movements/:id/invoice-items`, `/invoice-items/confirm`, `/mark-no-materials`, `/cancel`, `/pending-detail`; `GET /api/projects/:id/cost-summary` con previsto/real/comparación.

## v2.1

### 25 de abril de 2026

#### Modo claro renovado con identidad Voltia
- El **modo claro** ahora tiene una paleta cálida que se siente parte del producto, no un blanco frío genérico. Fondos crema suave (`#fefdf8`), bordes cálidos en lugar del azul gris anterior, acentos amarillo Voltia consistentes.
- **Headers de tabla** ahora son una franja oscura (zona focal del estilo Voltia), antes eran del mismo color que el fondo y se confundían.
- **Hover de filas** en tablas con tono amarillo muy suave, más cálido que el azul claro previo.
- **Botón primario** (ej: "+ Nuevo trámite") con gradiente amarillo en lugar de un amarillo plano. Pequeño cambio visual pero da más cuerpo.
- El **modo oscuro** no se modificó.

#### Trámites UTE — vista tabla más legible
- **Encabezados de columnas de fecha** ahora son nombres completos en dos líneas ("Consulta / enviada", "Docs 1 / aprobados", etc.) en lugar de las abreviaturas anteriores en mayúsculas (`CONS.ENV`, `D1.APR`, …). Más fácil de leer de un vistazo.
- **Celdas de fecha** ahora se ven como pills con el color asignado (verde por defecto, o el color que hayas elegido desde el popover). Antes era texto plano.
- Las fechas ya no se cortan en dos renglones cuando la columna es angosta (ej: "14-ene" se mantiene en una sola línea).

#### Calendario mensual — fixes visuales
- Las **barras multi-día** vuelven a verse como una sola barra continua que cruza los días, sin cortes. (Había una iteración previa que las fragmentaba por día.)
- El **número del día** queda en una franja superior reservada de cada celda; las barras arrancan debajo y nunca tapan los números.
- El calendario ahora **ocupa todo el alto disponible** del viewport en desktop, en lugar de quedar comprimido con espacio vacío debajo.
- Cada semana se reparte equitativamente el alto disponible.

## v2.0

### 24 de abril de 2026

#### Nuevo módulo "Trámites UTE"
Módulo completo para gestionar los trámites UTE asociados a cada proyecto. Reemplaza la planilla Excel que se usaba.

- **Vista principal en `/tramites-ute`** con dos modos intercambiables:
  - **Tabla tipo Excel** con todas las fechas del trámite (consulta, aprobaciones, envíos, ensayos, docs 1 y 2, finalización), cliente, etapa, estado, caso, duración total, tiempo nuestro y tiempo UTE.
  - **Kanban** con las 7 etapas en columnas y drag & drop entre ellas. Al mover una tarjeta se abre un modal que pide las fechas correspondientes a la transición.
- **7 etapas** (Consulta, Solicitud, Docs 1, Docs 2, Relevar, Ensayos, Finalizado) y **4 estados** (Cerrado, En proceso, Esperando, Pendiente).
- **Cálculo automático de tiempo "nuestro" vs "UTE"** por trámite. Cada día entre una acción y la siguiente se imputa al lado responsable. Invariante verificada: total = nuestro + UTE.
- **Auto-cálculo de la etapa actual** a partir de las fechas cargadas. Si cambiás la etapa manualmente (dropdown en la tabla o arrastre en el kanban), se fija y ya no se re-deriva automáticamente; se puede desbloquear desde el detalle.
- **Dropdowns inline en la tabla** para cambiar etapa y estado sin abrir el detalle. El campo de caso también es editable directamente en la tabla. Las notas quedan editables sólo desde el drawer/pestaña UTE (con auto-save tras 1 segundo de inactividad).
- **Paleta de 6 colores** aplicable a cada celda de fecha (verde, amarillo, rojo, azul, gris, violeta). Por defecto verde. Los colores son globales (visibles para todos los usuarios).
- **Creación automática del trámite** al crear un proyecto nuevo (manual o por conversión de lead). Todos los proyectos existentes quedaron con un trámite vacío tras el seed.
- **Integración en la ficha del proyecto**: pestaña nueva "UTE" con el detalle completo del trámite (mismo componente que el drawer). Badge en el header del proyecto con la etapa y estado actuales, más link al trámite.
- **Métricas UTE en `/metrics`**: KPIs globales (activos, finalizados del año, duración promedio, tiempo promedio nuestro/UTE, tiempo promedio hasta iniciar trámite), duración promedio por etapa, distribución nuestro vs UTE, y top 5 trámites con más demora de cada lado.
- **Permisos**: módulo nuevo `TRAMITES_UTE` con acciones VIEW, CREATE, EDIT, DELETE asignables desde Admin. ADMIN y OPERACIONES tienen permisos completos; INGENIERIA y ASESOR_COMERCIAL sólo lectura por defecto.

#### Filtros y persistencia
- Los filtros (etapa, estado, búsqueda por cliente) y el modo de vista (tabla/kanban) se guardan en el navegador y se respetan al recargar.

#### Validaciones
- Las fechas de "enviada" deben ser anteriores a las de "aprobada" correspondientes. El backend rechaza combinaciones incoherentes con un mensaje claro.
- Mover una tarjeta hacia atrás en el kanban pide confirmación explícita (puede afectar las métricas).
- Mover a "Finalizado" exige cargar la fecha de finalización.

## v1.3

### 24 de abril de 2026

#### "Mis tareas" abre filtrada por las tuyas
- Al entrar a **Mis tareas**, la vista por defecto ahora es **"Solo mías"** (antes mostraba "Todas"). Así se ve de una el trabajo pendiente propio sin tener que filtrar cada vez.
- El filtro "Todas" sigue disponible en la barra superior para ver las etapas con pendientes del equipo. El link directo con `?scope=all` también funciona y se preserva al navegar.

#### Pre-llenado del responsable en subetapas nuevas
- Al crear una subetapa nueva dentro de una etapa, el campo **"Responsable"** ya viene pre-llenado con el responsable de la etapa padre (si la etapa tiene uno). Si no tiene, queda en "Sin asignar".
- Si cambiás el responsable en el form antes de guardar, se respeta tu elección. El pre-llenado es sólo un default.

#### Propagar responsable de la etapa a las subetapas sin asignar
- Al editar el **responsable de una etapa** y guardar, si la etapa tiene subetapas **sin responsable asignado**, aparece un modal: *"Esta etapa tiene N subetapas sin responsable. ¿Querés asignar el nuevo responsable también a esas subetapas?"*.
- Dos opciones:
  - **Solo cambiar la etapa**: cambia sólo el responsable de la etapa; las subetapas quedan como estaban.
  - **Sí, propagar**: asigna el nuevo responsable a todas las subetapas sin asignar. Las subetapas con otro responsable **nunca se tocan**.
- Si dejás el responsable de la etapa en "Sin asignar", no se propaga nada.
- Si la etapa no tiene subetapas sin asignar, el modal no aparece y se guarda directo.

#### Limpieza de datos históricos
- Se corrió un **script único** que propagó el responsable de cada etapa existente a sus subetapas que estaban sin asignar. Las que ya tenían otro responsable asignado no se modificaron.
- Este paso se hace una sola vez al deploy y es idempotente (correrlo de nuevo no cambia nada).

#### Deprecaciones (no afecta la UI)
- Los campos viejos de **responsable como texto libre** (`responsible` en subetapas/tareas, `responsibleName` en etapas) quedan marcados como deprecados. Se mantienen en la base de datos como referencia histórica pero ya no se editan desde la interfaz.
- El endpoint `/api/users/active` queda abierto a cualquier usuario autenticado (sólo devuelve datos no sensibles: id, nombre, email, rol, avatar), para que el selector de usuarios funcione desde cualquier rol.

## v1.2

### 23 de abril de 2026

#### Favicon con el logo de VOLTIA
- Ahora la pestaña del navegador muestra el **logo del sol azul** de VOLTIA PM (antes aparecía el logo genérico de Vite).
- También aplica al ícono que queda si guardás la app en la pantalla de inicio del celular.

#### Filtros y ordenamiento en la lista de proyectos
- **Sidebar "Clientes activos"**: nuevo selector **"Etapa en proceso"** con las 5 etapas del flujo (Onboarding, Ingeniería, Operaciones, Habilitación UTE, Postventa) + opción "Todas las etapas". Filtra por proyectos cuya etapa esté actualmente en curso.
- Se ampliaron las opciones de **orden** del sidebar a 8:
  - Más recientes · Más antiguos
  - Próxima instalación · Última instalación
  - Más avanzados · Menos avanzados
  - Alfabético A-Z · Alfabético Z-A
- Cada proyecto del sidebar muestra ahora:
  - La **etapa en curso** abajo del nombre (ej. "Ingeniería en curso").
  - Una **barra de progreso** con color progresivo: gris (0–33%), azul (33–66%), verde (66–99%), verde oscuro (100%).
- Los filtros quedan **persistentes**: al volver a abrir la app se restauran los últimos valores.

#### Página de proyectos: filtros y columnas nuevas
- Nuevo filtro **"Etapa en proceso"** arriba de la tabla con las mismas opciones que el sidebar.
- Nueva columna **"Etapa actual"** que muestra la etapa en curso (si hay varias en paralelo, la principal + "+N en paralelo").
- Nueva columna **"Instalación"** con la fecha de inicio de la instalación agendada (o "Sin agendar" si no tiene).
- La columna **"Avance"** ahora usa una escala que excluye Postventa (Habilitación UTE completada = 100%) y tiene la misma barra con colores progresivos.
- Los nuevos ordenamientos por click en el encabezado se suman a los ya existentes.
- Los filtros también persisten en el navegador.



### 23 de abril de 2026

#### Responsables reales en lugar de texto libre
- Los campos "Responsable" de **subetapas, tareas y etapas** ahora se eligen con un **selector de usuarios** (con avatar, nombre, rol y búsqueda) en lugar de escribirse a mano. Esto evita typos y permite filtrar, notificar y asociar tareas al usuario correcto.
- El selector incluye una opción **"Sin asignar"** al principio para dejar un responsable vacío.
- Los responsables cargados antes (texto libre) se siguen mostrando en pantalla con un badge **"legacy"** en gris. Un administrador tiene que **reasignarlos manualmente** desde la UI para que queden como usuarios reales.
- Mientras tanto, donde hoy figura "Responsable:" vas a ver tres estados posibles:
  - Nombre del usuario asignado (flujo nuevo).
  - Texto legacy atenuado + badge **"legacy"** (hay que reasignar).
  - "Sin asignar" en gris (no hay responsable cargado).

#### Admin: ver las tareas de otro usuario
- En la pantalla **"Mis tareas"**, los administradores ahora tienen un selector arriba **"Ver tareas de"** para revisar las tareas de cualquier otro usuario del sistema.
- Al cambiarlo aparece un banner informativo: *"Estás viendo las tareas de Juan Pérez"* con un botón **"Volver a las mías"**.
- Los usuarios no-admin no ven este selector y sólo pueden ver las propias.
- Queda traza en los logs del sistema cuando un admin consulta tareas ajenas (por transparencia).

#### Menos alertas en la ficha del proyecto
- Se eliminó el **banner amarillo** *"Revisá las fechas de instalación · La instalación queda fuera del rango planificado de Operaciones"* que aparecía de forma confusa. Ya no tenía sentido porque quitamos las fechas planificadas de la UI.
- Las validaciones de coherencia entre **instalación ↔ Operaciones** ahora sólo comparan contra fechas reales (inicio real y fin real de la etapa). Se mantienen los bloqueos de seguridad:
  - La instalación no puede empezar antes del inicio real de Operaciones.
  - La instalación no puede terminar después del cierre real de Operaciones.
  - No se puede cerrar Operaciones si la instalación todavía no terminó.
- Las alertas que quedan son **rojas** (errores reales); ya no hay advertencias ámbar por rango planificado.

#### Mis tareas: ordenamiento y URL compartible
- Nuevo selector **"Ordenar"** con 3 opciones:
  - **Urgencia** (por defecto): atrasadas primero, después las que vencen pronto.
  - **Proyecto**: alfabético por nombre de proyecto; dentro de cada proyecto, en el orden del flujo (Onboarding → Ingeniería → Operaciones → Habilitación → Postventa).
  - **Fecha de vencimiento**: las más próximas primero; las que no tienen fecha al final.
- El subtítulo de la página refleja el orden elegido.
- Los filtros aplicados quedan en la URL (ej. `/mis-tareas?sort=project&scope=mine`) para que puedas **guardarla o compartirla** y al abrirla aparezca la misma vista.

## v1.1

### 23 de abril de 2026

#### Nueva sección "Mis tareas"
- Nueva entrada en el menú **"Mis tareas"** (primera opción, disponible para todos los usuarios autenticados).
- Muestra un **dashboard personal** con las etapas de proyectos en las que estás involucrado, ordenadas por urgencia.
- Cada fila es un **proyecto + etapa activa**, con:
  - Barra lateral de color según urgencia (rojo = atrasada o vence hoy, amarillo = ≤ 7 días, verde = > 7 días, gris = sin fecha).
  - Nombre del proyecto, badge de la etapa con color por módulo (Onboarding, Ingeniería, Operaciones, Habilitación, Postventa), código del proyecto.
  - Contador de subetapas pendientes, destacando cuántas son tuyas.
  - Fecha límite de la etapa a la derecha.
- Al expandir cada fila se ven las **subetapas pendientes** con:
  - Estado visual (pendiente / en curso / bloqueada).
  - Nombre, fecha de vencimiento y progreso del checklist (X / Y ítems).
  - Avatar del responsable (con resaltado especial si sos vos).
- **Filtro "Todas" / "Solo mías"** para mostrar o filtrar por etapas con tareas asignadas a vos.
- Stats arriba: etapas activas totales, subetapas pendientes, asignadas a vos y atrasadas.
- Clic en una subetapa o en "Abrir etapa completa" lleva al proyecto con la **etapa ya abierta** en el drawer.
- Cada usuario ve sólo las etapas cuyo módulo corresponda a sus permisos (Ingeniería solo si tiene INGENIERIA.VIEW, etc.).
- Si no hay tareas pendientes, mensaje amistoso: "No tenés etapas activas en este momento. ¡Bien hecho!".

#### Menú para móvil con hamburguesa
- Desde el celular, el ícono ☰ del header ahora **abre un menú lateral** con todas las secciones: Dashboard, Proyectos, Calendario, Ventas, Finanzas, Stock, Métricas y Admin.
- Cada link tiene ícono y la sección en la que estás queda resaltada.
- El menú respeta tus **permisos**: sólo muestra lo que podés ver (por ejemplo, Admin solo para administradores).
- En la parte inferior del menú se ve tu usuario y hay un botón **"Cerrar sesión"**.
- Se cierra tocando fuera, con el ícono ✕ o con la tecla ESC.
- En desktop (pantallas grandes) el menú sigue apareciendo arriba como siempre.

#### Arreglos
- **Preview y descarga de documentos adjuntos**: se corrigió el problema por el que los documentos se veían en blanco al abrir el preview y no se podían descargar. Ahora los PDF e imágenes cargan correctamente en el modal y el botón "Descargar" guarda el archivo con su nombre original. También se muestran las miniaturas de las imágenes en la fila de documentos.

## v1.0

### 22 de abril de 2026

#### Crear proyectos con menos fricción
- Al crear un proyecto ahora sólo son obligatorios **cliente**, **ciudad** y **departamento**. Todo lo demás se puede cargar después.
- El sistema fotovoltaico (inversor y paneles) es 100% opcional al dar de alta el proyecto. Si todavía no tenés los datos técnicos, creá el proyecto vacío y editalo más adelante.
- Se quitaron los asteriscos de "obligatorio" cuando el bloque es opcional, para que el formulario sea menos confuso.

#### Menos fechas en pantalla
- Se eliminaron las "fechas planificadas" de toda la interfaz (modales, cabeceras, tablas, drawer de etapas y Gantt). Ahora sólo se muestran las fechas reales.
- El Gantt del proyecto se simplificó: sólo se ven las barras azules de avance real y los bloques naranjas de instalación, con la línea de "Hoy".

#### Nuevos indicadores del proyecto
- En la ficha de un proyecto se reemplazaron los viejos indicadores ("ritmo en riesgo", "desvío acumulado", "entrega ajustada") por tres más útiles:
  - **Avance general**
  - **Tiempo desde venta** (días desde que se creó el proyecto)
  - **Etapa actual**

#### Métricas renovadas
- La sección Métricas ya no muestra "desvío" ni "eficiencia temporal".
- Nuevo indicador: **promedio de días desde venta hasta entrega** de los proyectos completados.
- El gráfico de duración por etapa ahora muestra el **promedio real** con el rango mínimo/máximo observado, en vez de comparar plan vs real.
- El ranking de proyectos se ordena por avance en lugar de por desvío.

#### Integración proyecto ↔ calendario
- En la ficha del proyecto hay un nuevo botón al lado del nombre del cliente:
  - Si la obra ya está agendada: **📅 Ver en calendario** lleva al calendario con esa instalación seleccionada.
  - Si todavía no está agendada: **📅 Agendar instalación** abre el calendario con el modal de nueva instalación pre-llenado con el proyecto.

#### Calendario: obras con pausas en el medio
- Una misma instalación ahora puede tener **varios tramos de obra** (por ejemplo: trabajar de lunes a miércoles, parar dos días, y volver de sábado a lunes).
- En el panel lateral del calendario hay una nueva sección **"Tramos de obra"** donde podés:
  - Ver cada tramo con sus fechas y cantidad de días.
  - **Agregar tramo** (botón "+ Agregar tramo").
  - Editar un tramo existente (✎).
  - Eliminar un tramo (🗑). El último tramo no se puede eliminar, tiene que quedar al menos uno.
- Cuando reprogramás una obra que tiene varios tramos, el sistema te pide elegir cuál tramo querés mover.
- Si dos tramos del mismo proyecto se superponen, el sistema avisa y no deja guardar.

#### Calendario: se ven más obras en paralelo
- Antes se mostraban hasta 3 instalaciones simultáneas por día. Ahora se muestran hasta **4**.
- Los bloques se achican automáticamente según la cantidad (1 obra = barra grande, 4 obras = 4 barras finas).
- Si hay 5 o más obras el mismo día, aparece un indicador "+X más" para verlas.

#### Calendario: empaquetado más compacto
- Cuando un equipo termina una obra un día y empieza otra al día siguiente, las dos obras ahora quedan en la **misma fila visual**, sin espacios vacíos arriba.
- Esto hace que el calendario se vea más lleno y ordenado, especialmente cuando hay varias obras consecutivas del mismo equipo.

#### Formularios más limpios
- Se eliminaron los textos sugeridos ("placeholders") en los campos de los formularios. Antes muchos campos tenían ejemplos grises adentro que parecían valores cargados; ahora los campos vacíos se ven efectivamente vacíos.
- Se mantienen los placeholders útiles:
  - Campos de búsqueda ("Buscar…").
  - Campos de login y cambio de contraseña.
  - Confirmación de borrado de un proyecto (donde hay que tipear el código del proyecto exacto).

#### Rediseño de la ficha del proyecto
- Se reorganizó toda la ficha del proyecto para que lo importante esté arriba y visible sin scroll: primero los datos del cliente, después el sistema fotovoltaico, después el pipeline de etapas, después los indicadores y los documentos.
- Las métricas y gráficos secundarios (presupuesto ejecutado, generación estimada, CO₂ evitado, avance por área) se movieron a una sección colapsable **"Más datos del proyecto"** al fondo de la página, para no saturar la vista.

#### Datos del cliente integrados al header
- Los datos de contacto del cliente (email, teléfono y dirección) ahora aparecen como una **línea con íconos** justo debajo del código del proyecto, en el header. Se eliminó la card separada para liberar espacio vertical y que el pipeline quede visible sin hacer scroll.
- Si un dato no está cargado, no se muestra (la línea se arma sólo con lo que hay).
- El email es clickeable (abre el cliente de mail) y el teléfono también (llamada directa en móvil).
- Nuevo campo **"Dirección"** en el alta y la edición de proyectos.

#### Control de versiones
- Se agregó un **indicador de versión** fijo en la esquina inferior derecha de todas las pantallas (ej: "v1.0").
- Al hacer clic se abre un modal con el **historial completo de versiones** (este mismo changelog) formateado y con scroll.
- Versión inicial: **v1.0**.

#### Reprogramar a fechas pasadas
- En el calendario ahora se pueden reprogramar obras (y sus tramos) a **fechas anteriores a hoy**. Sirve para ajustar el calendario a las fechas reales en las que se ejecutaron las obras (antes el sistema bloqueaba esto).

#### Pipeline más grande y con tiempos
- Los bloques del pipeline de etapas se ven ~30% más grandes: nombres de etapa y subetapas más legibles.
- Debajo de cada etapa aparece la duración:
  - Etapa completada → "Completada en X días".
  - Etapa en curso → "En curso · X días".
  - Etapa pendiente → "Sin iniciar".
  - Postventa → "Sin fechas asociadas".
- Si hay varias etapas en curso al mismo tiempo (por ejemplo Ingeniería y Onboarding juntas), cada una muestra su propio contador de días en curso.

#### Indicadores rediseñados
- Los indicadores de la ficha del proyecto se simplificaron a **3 tarjetas** debajo del pipeline:
  - **Avance**: porcentaje y "X de Y etapas".
  - **Días desde venta**: días desde que se creó el proyecto.
  - **Etapa actual**: nombre de la etapa en curso y cuántos días lleva.

#### Sección de documentos
- Nueva sección **"Documentos"** en la ficha del proyecto que reúne todos los archivos adjuntos del proyecto (subidos desde cualquier etapa o subetapa) en una fila con scroll horizontal.
- Cada documento se ve como una tarjeta con ícono según el tipo de archivo (PDF, imagen, Word, Excel, otros), nombre, tamaño y fecha de subida.
- Las imágenes muestran una **miniatura directamente** en la tarjeta.
- Al hacer clic en un documento se abre un **modal de vista previa** grande con:
  - Vista previa del archivo (PDF e imágenes se muestran embebidos).
  - Para otros formatos (Word, Excel, ZIP, etc.): mensaje "Vista previa no disponible para este formato" y opción de descargar.
  - Botones "Cerrar" y "Descargar".
  - Origen del documento (ej: "Subetapa Relevamiento Técnico").
- Si el proyecto todavía no tiene documentos, se muestra el mensaje "Este proyecto no tiene documentos adjuntos todavía".

#### Arreglos
- **Editar sistema fotovoltaico**: se corrigió un error que hacía que al modificar datos técnicos (inversor, paneles) aparecía "404 Not Found" y los cambios no se guardaban.
- **Guardado del sistema técnico**: si cargás sólo algunos campos del inversor o los paneles, ahora se guarda lo que cargaste sin borrar el resto. Antes se podía pisar accidentalmente información existente.
- **Números con coma**: si escribís "25,5" en un campo numérico del sistema técnico, ahora se acepta igual que "25.5".
