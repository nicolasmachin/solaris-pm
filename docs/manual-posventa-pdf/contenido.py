#!/usr/bin/env python3
"""
El contenido del Manual de Posventa, página por página.

El texto sale de `docs/Manual-Posventa-Experiencia-Solar.md`, que es la fuente de
verdad: acá solo se decide cómo se reparte en hojas y qué forma toma cada cosa.
Si el manual cambia, se corrige el .md primero y después esto.

Uso:
    python3 docs/manual-posventa-pdf/contenido.py <carpeta-destino>
"""

import json
import re
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from generar import (  # noqa: E402
    AZUL, AZUL_FONDO, BORDE, GRIS, GRIS_CLARO, NEGRO, ROJO, ROJO_FONDO, SANS, TEXTO,
    VERDE, VERDE_FONDO, VERDE_TEXTO, ANCHO, ALTO,
    aviso, bajada, ficha, figura, hueco, kicker, mensaje, numerados, pagina,
    pagina_captura, parrafo, paso, plantilla, portadilla, subtitulo, tabla, tema,
    titulo,
)
import imagenes as IMG  # noqa: E402

# Los mensajes modelo, tal como salen en la app (client/src/modules/clientes/
# plantillas.ts). Se citan enteros en el paso donde se usan: quien lee el manual
# sin la app abierta no tiene forma de saber a qué se refiere "la plantilla de
# bienvenida". Si se vuelven a mencionar más adelante, va sólo el nombre.
PLANTILLAS = {
    "bienvenida": (
        "Bienvenida y presentación",
        "Hola [nombre], soy [referente] de Voltia. Voy a ser tu contacto durante todo el proceso, "
        "así que cualquier cosa escribime directo a mí.\n\n"
        "Te cuento cómo sigue: primero preparamos la ingeniería y los materiales, después hacemos la "
        "instalación (te aviso la fecha apenas la tengamos), y cuando la obra está pronta arranca el "
        "trámite con UTE, que es el paso más largo y depende de ellos — suele llevar [plazo UTE]. "
        "Cuando UTE habilita, te aviso enseguida para que puedas encender.\n\n"
        "No te voy a escribir todas las semanas porque muchas veces no hay novedades, pero cada vez "
        "que pase algo te aviso. Y si querés saber cómo viene, me preguntás cuando quieras."),
    "portal": (
        "Acceso al portal",
        "Hola [nombre], te dejo el acceso al portal de Voltia para que veas el avance de tu "
        "instalación, la documentación y tus reportes de generación.\n\n"
        "[usuario y contraseña] · Link: [link del portal]\n\n"
        "Te va a pedir cambiar la contraseña al entrar. Cualquier duda, escribime."),
    "capataz": (
        "Presentación del capataz",
        "Hola [nombre], durante la obra te va a coordinar [capataz] para horarios y accesos — te paso "
        "su contacto: [teléfono].\n\n"
        "Cualquier otra cosa seguí conmigo, como hasta ahora."),
    "tentativa": (
        "Fecha de obra tentativa",
        "Hola [nombre], ya tenemos fecha tentativa para tu instalación: [fecha].\n\n"
        "Todavía depende del clima y de la logística, así que te la confirmo en cuanto esté cerrada."),
    "confirmada": (
        "Fecha de obra confirmada",
        "Hola [nombre], te confirmo la instalación para el [fecha]. El equipo llega cerca de las "
        "[hora].\n\n"
        "Durante la obra te va a coordinar [capataz] para horarios y accesos, te paso su contacto: "
        "[teléfono]. Cualquier otra cosa seguí conmigo."),
    "reagenda": (
        "Reprogramación de la obra",
        "Hola [nombre], te aviso que tenemos que mover la fecha del [fecha] por [motivo].\n\n"
        "Apenas tengamos la nueva te la confirmo — calculamos [estimación]. Perdón por el cambio."),
    "visita": (
        "Visita a la propiedad",
        "Hola [nombre], te aviso que el [día] entre [franja horaria] pasa el equipo por tu casa a "
        "[motivo de la visita].\n\n"
        "No hace falta que estés, pero necesitamos [acceso requerido]. ¿Te queda bien ese día?"),
    "obra_terminada": (
        "Obra terminada y qué sigue",
        "Hola [nombre], terminamos la instalación.\n\n"
        "Ahora arranca el trámite con UTE para que te habiliten la conexión: es el paso más largo y "
        "depende de ellos, suele llevar [plazo UTE].\n\n"
        "Todavía no podés encender el sistema hasta que UTE habilite — apenas lo hagan te aviso el "
        "mismo día."),
    "encuesta_obra": (
        "Aviso de la encuesta de instalación",
        "Hola [nombre], te dejamos una encuesta cortita en el portal sobre cómo te fue con la "
        "instalación. Son tres preguntas y solo la primera es obligatoria.\n\n"
        "Nos sirve mucho para saber qué mejorar. Gracias."),
    "encuesta_habilitacion": (
        "Aviso de la encuesta de habilitación",
        "Hola [nombre], ahora que ya estás generando te dejamos una encuesta cortita en el portal "
        "sobre cómo viviste la espera del trámite y el acompañamiento.\n\nSon tres preguntas. Gracias."),
    "capacitacion": (
        "Material de capacitación",
        "Hola [nombre], te paso el material para que le saques el jugo a tu instalación: "
        "[videos y material]\n\n"
        "En el portal tenés además tus reportes de generación, la documentación de la obra y un lugar "
        "para abrirnos un reclamo o una consulta cuando lo necesites. Si querés lo recorremos juntos "
        "por teléfono."),
    "alta_reportes": (
        "Alta en los reportes mensuales",
        "Hola [nombre], te dimos de alta en los reportes mensuales: todos los meses te va a llegar por "
        "correo un resumen de cuánto generó tu instalación y cuánto ahorraste.\n\n"
        "También los vas a tener siempre en el portal."),
}


# El Anexo E: una sola fuente para el manual (.md) y para las páginas. Cada tema:
# (número, etapa, título, cómo lo pregunta, qué explicar [...], política, escalar).
# Las políticas son las del documento que armó Nicolás el 27-09-2026; lo que se
# agregó al extenderlo es el porqué y dónde mirar, no reglas nuevas.
TEMAS_FAQ = [
    (1, "E1", "Novedades del proyecto",
     "\"¿en qué anda lo mío?\", \"¿hay novedades?\", \"¿cómo va el trámite?\", \"hace mucho que no sé nada\"",
     ["<strong>Qué está preguntando en realidad:</strong> si alguien lo tiene presente. Casi nunca necesita "
      "una novedad; necesita saber en qué parte del recorrido está y que no se olvidaron de él.",
      "Contale <strong>en qué etapa está, qué sigue y cuándo, aproximadamente</strong>. Si la etapa depende de "
      "UTE, decíselo, y con qué rango de tiempo (tema 7).",
      "Mostrale que eso mismo lo puede ver <strong>en el portal de Voltia</strong>, en el avance de su trámite. "
      "Es la forma de que la próxima vez no tenga que preguntar."],
     "antes de contestar, mirá su ficha: la etapa en la que está, el trámite UTE y qué fue lo último que se le "
     "contó. <strong>Nunca \"no hay novedades\" a secas</strong>: aunque no haya novedad, siempre hay una etapa "
     "y un próximo paso que se pueden decir.",
     "si con la ficha no se puede saber en qué está, al responsable de esa etapa. No se le contesta hasta saberlo."),

    (2, "E1", "Fecha de instalación",
     "\"¿cuándo me instalan?\", \"¿ya tienen fecha?\", \"¿para cuándo sería la obra?\"",
     ["La fecha se da <strong>cuando se cumplen las condiciones</strong> (ver la política), y se le avisa con "
      "tiempo para que se organice.",
      "Si lo que falta <strong>depende de él</strong> —la seña o el crédito—, decíselo claro y sin vueltas: "
      "es la forma más rápida de destrabar la obra.",
      "Si lo que falta depende de nosotros (ingeniería, la agenda), no se inventa una fecha: se le dice qué "
      "falta y que apenas esté se le confirma."],
     "para dar fecha tiene que estar <strong>todo</strong> esto: el OK de UTE a la consulta inicial, la "
     "ingeniería hecha, la ingeniería validada por Operaciones, la fecha en la agenda, y <strong>la seña paga "
     "(50 %)</strong> si el pago es directo, o <strong>el crédito aprobado</strong> si es con financiación "
     "bancaria. Los materiales no son condición: son tema interno. No hay un plazo de anticipación definido: "
     "\"te avisamos con tiempo\".",
     "si todas las condiciones están cumplidas y todavía no hay fecha, a Operaciones."),

    (3, "E1", "Las dos aprobaciones de UTE",
     "\"¿por qué hay que esperar a UTE para instalar?\", \"¿no me instalaron ya?, ¿por qué no anda?\", "
     "\"¿cuántas veces tiene que aprobar UTE?\"",
     ["Son <strong>dos aprobaciones distintas</strong>: la <strong>consulta</strong>, antes de la obra, y la "
      "<strong>habilitación</strong> final, después. Casi todas las dudas sobre UTE vienen de creer que es una sola.",
      "En la consulta, UTE hace dos análisis: el <strong>consumo histórico</strong>, para definir la potencia "
      "(sale casi en el día), y el <strong>análisis de la red</strong>, que hace su área de proyectos y puede "
      "pedir obras en la red, a cargo de UTE o del cliente. En residenciales casi nunca pasa; en industriales sí.",
      "<strong>Por eso se espera:</strong> para no instalar y descubrir después un costo que haga desistir. "
      "Es una protección para el cliente, no una traba.",
      "Entre la obra y la habilitación, el sistema queda <strong>instalado pero apagado, con precinto</strong>. "
      "Si nadie se lo explicó, va a creer que algo anda mal."],
     "la obra se hace <strong>después de la consulta aprobada</strong>. Hacerla antes, preferentemente no; "
     "excepcionalmente, por logística, y es más viable en residenciales chicas. <strong>Encender antes de la "
     "habilitación, nunca.</strong>",
     "si el cliente pide hacer la obra antes de la consulta, al asesor comercial y a Operaciones."),

    (4, "E1", "El día de la obra",
     "\"¿cuánto dura?\", \"¿tengo que estar en casa?\", \"¿entran a la casa?\", \"¿tengo que preparar algo?\"",
     ["Una residencial típica lleva <strong>de 2 a 4 días</strong>, según la dificultad del montaje (el techo, "
      "el acceso, la distancia al tablero).",
      "Hace falta <strong>alguien que reciba al equipo al principio</strong>, para abrir y mostrar dónde van las "
      "cosas. Que esté durante la obra es recomendable, no obligatorio.",
      "<strong>No se trabaja adentro de la casa</strong>: puede dejarla cerrada, siempre que haya acceso por "
      "afuera al techo y al tablero.",
      "Se recomienda dejar acceso a un baño para el equipo: son varios días de trabajo."],
     "lo que se le pide tiene que ser concreto: qué acceso hace falta y a qué hora llega el equipo. Un \"no hace "
     "falta que estés\" sin decir qué tiene que dejar resuelto termina con la cuadrilla en la puerta.",
     "necesidades de acceso especiales (llaves, portería, horarios restringidos), a Operaciones."),

    (5, "E1", "Pago y financiación",
     "\"¿cuándo pago?\", \"¿cuánto falta pagar?\", \"¿cómo es con el banco?\", \"¿cuánto es la seña?\"",
     ["<strong>Pago directo:</strong> una seña al confirmar, y se completa el <strong>50 %</strong> entre 10 y "
      "15 días antes de la obra. Después, el <strong>30 %</strong> con la obra terminada y el <strong>20 "
      "%</strong> cuando UTE habilita.",
      "<strong>Financiación bancaria:</strong> se firma el contrato para presentar al banco, y la obra se agenda "
      "<strong>recién con el crédito aprobado</strong>. Por eso conviene que vaya adelantando lo que le pide el "
      "banco: es lo que más atrasa estas obras. En <strong>Cobros</strong> tiene una sola cuota, "
      "<strong>«Financiación bancaria»</strong>, por todo lo que falta; cuando entra la plata del banco, se marca "
      "pagada como cualquier otro cobro.",
      "Para decirle cuánto le falta, mirá la pestaña <strong>Cobros</strong> de su ficha: ahí está qué pagó y "
      "qué queda previsto.",
      "<strong>Las cuotas no tienen fecha</strong>: cada una se cobra en un momento de la obra. La del 50 % "
      "queda lista 10 días antes del primer día de obra; la del 30 %, con la obra terminada; la del 20 %, con la "
      "habilitación de UTE. En Cobros cada una dice si está <strong>Lista para cobrar</strong>, "
      "<strong>Vencida</strong> (10 días sin cobrarla) o <strong>Prevista</strong>. Al cliente se le dice cuándo "
      "paga por lo que pasa en su obra, no por una fecha."],
     "los montos y los momentos de cobro se sacan del <strong>plan de pagos</strong> del proyecto, no de memoria. Si no "
     "está cargado, no se contesta: se le pregunta al asesor. Un número mal dicho sobre plata es de lo que más "
     "cuesta arreglar.<span style=\"display: block; height: 7px\"></span><strong>Cuando el cliente paga</strong>, Experiencia Solar lo marca en la "
     "pestaña <strong>Cobros</strong> con <strong>Marcar pagado</strong>, confirmando <strong>la fecha en que "
     "entró la plata y el monto</strong> (Voltia PM propone la fecha de hoy y el monto previsto; se corrigen si "
     "fue otro día u otro monto). Nadie lo revisa después: lo que se carga ahí es lo que queda.<span style=\"display: block; height: 7px\"></span>"
     "<strong>A quién cobrarle hoy:</strong> en Experiencia Solar → <strong>Cobros</strong>, el aviso verde de "
     "arriba dice cuántos clientes están listos para cobrar y cuántos tienen la cuota vencida, con <strong>Ver "
     "solo esos</strong>. La columna <strong>A cobrar ahora</strong> dice cuánto cobrarle a cada uno y qué cuotas "
     "son; abajo, el total listo para cobrar y cuánto ya venció. Arranca mostrando solo a quienes les falta "
     "cobrar algo (<strong>Todos, también los completos</strong> muestra el resto).<span style=\"display: block; height: 7px\"></span>"
     "<strong>Si una cuota vence y el cliente no pagó</strong>, el reclamo lo hace Experiencia Solar, que es "
     "quien habla con él. Está decidido que esto pase al área de Administración (la contadora) cuando esa área "
     "se haga cargo de Finanzas en Voltia PM.",
     "cualquier duda de montos, al asesor comercial."),

    (6, "E1", "El portal y la aplicación del inversor",
     "\"¿dónde veo cómo va?\", \"¿cómo entro?\", \"no tengo usuario\", \"¿qué es la app?\"",
     ["Son <strong>dos cosas distintas</strong>, y conviene explicarlo así desde el principio, con esos dos "
      "nombres siempre:",
      "<strong>El portal de Voltia:</strong> lo primero que ve, una vez habilitado, es <strong>su planta</strong>: "
      "cuánto generan los paneles en ese momento, cuánto consume la casa y cuánto le vende o le compra a UTE, y su "
      "generación y su consumo por hora, día, mes y año, sea Growatt o Huawei. El consumo y lo que compra o "
      "vende aparecen si la planta tiene medidor. Además: el trámite UTE, los reclamos, las encuestas, los reportes mensuales, los videos que se le mandaron, y donde "
      "carga su fecha de corte y su tarifa.",
      "<strong>La aplicación de tu inversor:</strong> es de la marca del inversor, no de Voltia. <strong>Desde el "
      "28 de octubre de 2026 ya no se le da al cliente</strong>: todo lo que mostraba está en el portal de Voltia. "
      "El que ya la tenía puede seguir usándola, pero se lo lleva al portal."],
     "el usuario del portal se genera con un clic desde su ficha, se copia y se le manda por WhatsApp; el "
     "cliente cambia la contraseña al entrar. <strong>No se le da acceso a la aplicación del inversor</strong>: si "
     "lo pide, se le explica que en el portal ve lo mismo, y además sus reportes, sus documentos y sus reclamos, "
     "en un solo lugar y con el nombre de Voltia. Mandarlo a la aplicación de otra marca no suma y le da dos "
     "lugares para mirar.",
     "si el portal no le muestra la generación (por ejemplo, porque la planta no está asociada a su ficha), a "
     "Operaciones."),

    (7, "E2", "Cuánto demora UTE",
     "\"¿cuánto falta?\", \"¿por qué tarda tanto?\", \"¿cuándo me habilitan?\", \"ya pasó un mes\"",
     ["La <strong>consulta</strong> suele llevar alrededor de <strong>mes y medio</strong>.",
      "La <strong>habilitación</strong>, contada desde que termina la obra, habitualmente <strong>entre 2 y 4 "
      "semanas</strong>.",
      "Son <strong>rangos</strong>: UTE no da fechas. Si le damos un día y UTE no lo cumple, la promesa rota es "
      "nuestra, y el cliente no distingue quién falló."],
     "<strong>nunca fechas exactas.</strong> Si pasó más de un mes, antes de contestar mirá <strong>quién tiene "
     "la pelota</strong> en el trámite. <strong>Nunca digas \"estamos esperando a UTE\" sin verificarlo</strong>: "
     "una parte de los trámites abiertos está esperando algo de Voltia, no de UTE.",
     "si el trámite está trabado del lado de Voltia, al responsable de tramitación UTE."),

    (8, "E2", "Mensajes de UTE",
     "\"me llegó un mensaje de UTE, ¿tengo que hacer algo?\", \"me dicen que aumenté la potencia\", \"¿esto es "
     "normal?\"",
     ["Son <strong>informativos</strong>: no tiene que hacer nada.",
      "Al aprobar la consulta, UTE manda una notificación que <strong>parece un pedido de aumento de "
      "potencia</strong>. Es normal y es la que más asusta. Por eso se le manda un ejemplo antes, en uno de los "
      "mensajes que siguen a la bienvenida: si ya la vio, cuando le llega no pregunta.",
      "Al habilitar al final, <strong>UTE no manda nada</strong>: la habilitación se la avisa Voltia."],
     "pedí captura del mensaje para identificar cuál es antes de contestar. No se le explica el trámite: se le "
     "dice si tiene que hacer algo o no.",
     "si el mensaje no es ninguno de los conocidos, al responsable de tramitación UTE."),

    (9, "E2", "Habilitación y encendido",
     "\"¿ya me habilitaron?\", \"¿cómo lo prendo?\", \"¿viene alguien a prenderlo?\"",
     ["<strong>El encendido lo hace el cliente</strong>: cortar el precinto y subir la llave de "
      "microgeneración. <strong>No se toca el inversor.</strong> Es una maniobra de un minuto, y conviene "
      "explicarla paso a paso.",
      "Después se confirma con él que <strong>quedó generando</strong>: en el portal de Voltia (o en su ficha, del "
      "lado de Voltia PM) tiene que verse la generación subiendo."],
     "Voltia avisa dentro de las <strong>24 a 48 horas</strong> de otorgada la habilitación, sin esperar que "
     "pregunte. <strong>Si pregunta él, el aviso llegó tarde.</strong> Al confirmar que genera, se le recuerda "
     "el <strong>20 % final</strong>. Que vaya alguien de Voltia a encender es excepción, no la regla.",
     "si no logra encender o no genera, a Operaciones."),

    (10, "E3", "\"Genera poco\"",
     "\"genera menos de lo que me dijeron\", \"tengo 6 kWp y no paso de 3 kW\", \"con sol no llega\"",
     ["Se compara la generación <strong>real</strong> (la de su planta en el portal de Voltia o en su ficha) contra la "
      "<strong>esperada</strong> (el gráfico de la propuesta), <strong>por mes y no por día</strong>. Un día "
      "nublado aislado no dice nada.",
      "El pico de potencia depende de la altura del sol, la orientación y la temperatura. <strong>En invierno, "
      "con sol, es normal no llegar a la potencia nominal</strong>: los 6 kWp son en condiciones ideales, no un "
      "piso de cada día.",
      "Lo que más convence es mostrarle <strong>la curva de potencia de un día soleado de ese mes</strong>: ve "
      "que el sistema anda y entiende por qué no llega al número. Está en su ficha, en <strong>Generación y "
      "consumo → Hora</strong>, yendo con las flechas al día que se quiera (y él la ve igual en su portal)."],
     "se contesta <strong>con números, no con opiniones</strong>. Un \"está bien, es normal\" sin datos se lee "
     "como que no lo miraste.",
     "si el mes está <strong>más de 20 % por debajo</strong> de lo esperado, a Operaciones."),

    (11, "E3", "\"No veo el ahorro\"",
     "\"la factura sigue alta\", \"no noto la diferencia\", \"no sé si vale la pena\"",
     ["Casi nunca es la generación: <strong>es percepción</strong>. Antes de discutirlo, mirá los números del "
      "reporte.",
      "<strong>Efecto rebote:</strong> con paneles, sin darse cuenta, se consume más —se prende más el aire, "
      "se usa más el calefón—.",
      "El reporte mensual muestra <strong>qué pagaría hoy sin paneles</strong>: esa es la comparación que "
      "importa, no la factura del año pasado.",
      "Aparece sobre todo <strong>en invierno</strong> o al terminarlo, cuando se juntan más consumo y menos "
      "generación, y un año con más días nublados lo acentúa. Un sistema no se evalúa por el peor mes —igual que "
      "no se vende mostrando enero—: se mira <strong>el promedio anual</strong>."],
     None,
     "si los números muestran de verdad un problema de generación, pasa al tema 10."),

    (12, "E3", "Factura de UTE y reporte mensual",
     "\"el reporte no coincide con la factura\", \"no entiendo la factura\"",
     ["UTE factura <strong>por fecha de corte</strong>, no por mes calendario. Si el reporte y la factura no "
      "coinciden, casi siempre es porque se están comparando períodos distintos.",
      "El cliente <strong>carga su fecha de corte en el portal de Voltia</strong>, y con eso el reporte cubre "
      "exactamente el mismo período que su factura."],
     "si no coincide, <strong>primero verificá si cargó la fecha de corte</strong>. La fecha de corte se enseña "
     "a cargar en la puesta en marcha, y la factura se le explica <strong>al mes del encendido, con su factura "
     "real en la mano</strong>: antes no hay nada que comparar.",
     None),

    (13, "E3", "Tarifa",
     "\"¿me conviene cambiar de tarifa?\", \"¿doble horario o simple?\"",
     ["Puede cambiar la tarifa en el portal para que el reporte calcule bien. El reporte muestra <strong>los tres "
      "escenarios a propósito</strong>, para que vea la diferencia con sus propios números.",
      "<strong>Con paneles suele convenir la simple.</strong> En la doble horario la generación cae siempre en el "
      "horario barato, así que siempre vende barato. En la simple, como baja el consumo, se pasa menos de los "
      "escalones y vende un poco más caro.",
      "<strong>Un comercio o una empresa</strong> con tarifa General Simple no la encuentra en el portal: la carga "
      "Experiencia Solar en la configuración del reporte, marcándolo como empresa. A una empresa el reporte le "
      "muestra solo su tarifa."],
     "<strong>no cambiar en caliente</strong>: esperar varios meses de datos reales antes de recomendar un "
     "cambio.",
     None),

    (14, "E3", "Auto eléctrico",
     "\"compré un auto eléctrico, ¿cuándo lo cargo?\", \"¿lo cargo con los paneles?\"",
     ["Conviene <strong>tarifa triple horario y cargar de madrugada</strong>.",
      "No conviene cargarlo de día con el excedente, aunque parezca lo lógico: esa energía vale más "
      "<strong>vendida a UTE</strong>, con el descuento de IVA e IRPF, que lo que cuesta comprarla de "
      "madrugada. <strong>De día se vende, de madrugada se carga.</strong>"],
     None,
     "si quiere ampliar el sistema por el auto, tema 20."),

    (15, "E3", "Corte de luz",
     "\"se cortó la luz y los paneles no andan\", \"¿no me daba luz igual?\"",
     ["Un sistema conectado a la red <strong>sin baterías se apaga solo por seguridad</strong>, para no "
      "energizar una línea donde puede haber alguien trabajando.",
      "Vuelve solo cuando vuelve la luz. <strong>No es una falla</strong>, y no hay que hacer nada."],
     "hoy todos los sistemas son conectados a red. Cuando entren sistemas híbridos con baterías, hay que "
     "verificar en la ficha el tipo de sistema antes de contestar, y actualizar este tema.",
     None),

    (16, "E3", "La aplicación no muestra la generación",
     "\"no me aparece nada\", \"la aplicación está en cero\", \"dejó de mostrar datos\"",
     ["Casi siempre es <strong>conectividad</strong>, no generación. Preguntale qué luz tiene el inversor: "
      "<strong>si está verde, genera bien</strong>; sólo perdió internet, y no perdió generación.",
      "Preguntale si <strong>cambió la contraseña del wifi o el router</strong>: es la causa más común.",
      "Cuando se resuelve, enseñale a hacerlo solo: es de las consultas que más se repiten y que menos hace "
      "falta que pasen por Voltia."],
     "mandale el <strong>video de reconexión de su marca</strong> para que lo haga solo, si se anima, con "
     "<strong>Enlace para el cliente</strong>: así le queda en la pestaña Videos del portal. Si no, que "
     "abra un reclamo desde el portal de Voltia.",
     "si la luz no está verde, pasa al tema 17."),

    (17, "E3", "Falla del inversor (luz roja)",
     "\"el inversor tiene una luz roja\", \"me sale un error\", \"se apagó el inversor\"",
     ["Que <strong>se registra el caso y se le da seguimiento</strong>, y cuándo va a tener novedades.",
      "Cómo <strong>abrir un reclamo desde el portal de Voltia</strong>, para la próxima."],
     "es raro que lo reporte el cliente primero: con falla, el inversor sigue conectado y la reporta, así que "
     "<strong>Voltia debería enterarse antes y contactarlo</strong>. Para eso está la <strong>mesa de "
     "Soporte</strong> de Voltia PM (menú <strong>Soporte</strong>): cada media hora, de 6 a 20:30, revisa "
     "todas las plantas y abre un caso si una lleva una hora sin generar o sin comunicar mientras las demás sí "
     "generan, si el inversor está en falla con luz en los paneles (en la primera revisión, sin esperar la hora) o "
     "si lleva dos horas generando casi nada y parejo mientras las demás tienen buen sol (casi siempre, el inversor "
     "perdió el medidor). Cada caso explica qué pasa (\"el inversor no ve la red: casi siempre es la llave\", \"dejó de mandar datos a las "
     "16:23\"). Desde el caso, <strong>Avisar al cliente</strong> le manda un mensaje listo para revisar, que le "
     "llega a su portal y al celular. En dos casos Voltia PM le puede avisar solo, si ese aviso está activado: "
     "cuando la planta lleva <strong>2 horas parada por la llave</strong> y cuando lleva <strong>24 horas sin "
     "comunicar</strong>. Sale de 8 a 20, una vez por caso; mientras no está activado, Experiencia Solar recibe un "
     "ensayo de lo que se habría avisado. Las fallas del inversor y la generación baja las avisa siempre una "
     "persona. Si llama él primero, algo falló en el "
     "monitoreo. Se registra como caso técnico. Si el cliente no abre el ticket, lo abre Experiencia Solar, pero "
     "la meta es que lo haga solo.",
     "a Operaciones [A CONFIRMAR]"),

    (18, "E3", "Limpieza y mantenimiento",
     "\"¿cada cuánto los limpio?\", \"¿con qué los limpio?\", \"¿hacen mantenimiento?\", \"¿cuánto sale?\"",
     ["<strong>Limpieza por el cliente:</strong> sólo con agua, sin ningún producto. Puede usar hidrolavadora, "
      "cepillo, lampazo o trapo. Recomendado cada 6 meses. <strong>Si subir al techo no es seguro, que no "
      "suba.</strong>",
      "<strong>Mantenimiento de Voltia:</strong> recomendado una vez por año. Incluye limpieza, revisión "
      "estructural con reajuste de toda la tornillería —se afloja con el viento y el tiempo— y revisión "
      "preventiva de la parte eléctrica y del funcionamiento del inversor.",
      "<strong>Los dos primeros son gratis</strong>, al primer y al segundo año de la obra. Desde el tercero se "
      "cobran, del orden de USD 100 por visita según la distancia, y quedan a criterio del cliente.",
      "<strong>Si se vuelan paneles, Voltia se hace cargo</strong>, siempre que haya hecho un mantenimiento en "
      "el último año."],
     "la condición de la voladura existe porque, sin revisar la tornillería, no se puede responder años "
     "después. Los dos gratis <strong>los propone Voltia</strong>, sin esperar a que el cliente los pida, y la "
     "fecha se confirma con él. La condición se comunica al entregar el sistema y antes de que venza el "
     "segundo año.",
     "para agendar o cotizar, a Operaciones."),

    (19, "E3", "Granizo",
     "\"¿qué pasa si cae granizo?\", \"¿tienen seguro?\", \"¿cubren los paneles?\"",
     ["Voltia tiene el <strong>Plan de Protección contra Granizo</strong>: si el granizo le rompe paneles, "
      "se los repone con todo incluido (panel, traslado, mano de obra y puesta en marcha), sin deducible.",
      "Cuesta <strong>USD 12 por panel por año, IVA incluido</strong>, por adelantado y siempre por todos los paneles.",
      "Cubre <strong>sólo los paneles y sólo por granizo</strong>: no el inversor, la estructura ni el cableado, "
      "y no el viento, el rayo, los golpes ni el robo. Si eligió <strong>vandalismo</strong>, también los paneles "
      "rotos a propósito por terceros; el robo, nunca.",
      "Con la obra, cubre desde la puesta en marcha. Si ya tiene la instalación, 30 días después del primer pago.",
      "Si graniza: que no toque los paneles ni suba al techo, y que avise dentro de los 10 días hábiles con fotos."],
     "<strong>no es un seguro y no se le dice así</strong>: decís plan, condiciones, anualidad y daño por granizo. "
     "Se activa con el Anexo A firmado y la primera anualidad paga. Con más de 15 días de atraso queda suspendido "
     "y al pagar corre una nueva carencia. Un aviso de daño se registra en Voltia PM y se responde el mismo día hábil; "
     "inspección en 10 días hábiles y reposición en 30 días (60 si la tormenta pegó en muchas obras).",
     "quién inspecciona y repone está por definir; mientras tanto, a Operaciones."),

    (20, "E3", "Ampliación",
     "\"¿puedo agregar más paneles?\", \"compré un auto eléctrico, ¿me da para más?\", \"quiero ampliar\"",
     ["Que lo va a <strong>contactar el equipo de ventas</strong> para cotizarle.",
      "No hace falta explicarle nada técnico: si hay lugar, si el inversor da o si hay que tramitar con UTE, "
      "lo ve el vendedor con él."],
     "<strong>Experiencia Solar no evalúa ni promete nada técnico.</strong> Lo pasa a ventas cargándolo como "
     "cliente potencial en Voltia PM.",
     "directo a ventas."),
]

ETAPA_FAQ = {"E1": "E1 · DE LA VENTA A LA OBRA", "E2": "E2 · DE LA OBRA A LA HABILITACIÓN", "E3": "E3 · USO CONTINUO"}

def cita(clave, margen=20):
    """La plantilla `clave` citada entera, en su paso."""
    nombre, texto = PLANTILLAS[clave]
    return plantilla(nombre, texto, margen=margen)

# Las once páginas ya maquetadas a mano, en su lugar del orden final. El
# generador no las reescribe: solo les corrige el número de pie.
EXISTENTES = {
    "Main.dc.html": "1 · Portada",
    "PrincipioRector.dc.html": "4 · El principio rector",
    "QueSePromete.dc.html": "5 · Qué se promete y qué no",
    "Recorrido.dc.html": "6 · El recorrido del cliente",
    "QuienHabla.dc.html": "7 · Quién habla con el cliente",
    "ReglaAgenda.dc.html": "15 · Regla dura: si no está agendado",
    "PasoEncender.dc.html": "19 · Ya podés encender",
    "MediaHora.dc.html": "25 · La media hora de la mañana",
    "Senales.dc.html": "27 · Las dos señales",
    "ReglasDuras.dc.html": "33 · Las once reglas duras",
    "SaleMal.dc.html": "34 · Cuando algo sale mal",
}


def registro_del_md():
    """Las filas del anexo «Registro de cambios» del .md: [versión, fecha, qué cambió]."""
    md = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..",
                           "Manual-Posventa-Experiencia-Solar.md"), encoding="utf-8").read()
    anexo = re.split(r"^##\s+Anexo\s+·\s+Registro de cambios", md, flags=re.M)[1]
    filas = []
    for linea in anexo.splitlines():
        c = [x.strip() for x in linea.strip().strip("|").split("|")]
        if len(c) == 3 and c[0] and not c[0].startswith("-") and c[0].lower() != "versión":
            filas.append([c[0], c[1], md_a_html(c[2])])
        elif filas and not linea.strip().startswith("|") and linea.strip().startswith("#"):
            break
    return filas


def md_a_html(t):
    """Lo mínimo de markdown que aparece en el registro: negritas, cursivas y comillas."""
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    return re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", t)


def construir():
    """Devuelve la lista completa del manual: (archivo, título, html o None)."""
    P = []          # (archivo, titulo_board, html | None para las existentes)
    n = [0]         # número de página corriente

    def sig():
        n[0] += 1
        return n[0]

    def existente(archivo, titulo_board):
        sig()
        P.append((archivo, titulo_board, None))

    def nueva(archivo, titulo_board, hacer):
        P.append((archivo, titulo_board, hacer(sig())))

    # ── Apertura ─────────────────────────────────────────────────────────────
    existente("Main.dc.html", "1 · Portada")

    nueva("ComoUsar.dc.html", "2 · Cómo usar este manual", lambda p: pagina(
        "Cómo usar este manual",
        kicker("CAPÍTULO 0")
        + titulo("Cómo usar este manual")
        + bajada("No todo el manual es para todos. Cada rol tiene lo suyo, y dos capítulos son "
                 "para todos sin excepción.")
        + tabla(
            ["SI SOS…", "LEÉ SÍ O SÍ", "CONSULTÁ CUANDO LO NECESITES"],
            [["Experiencia Solar", "Todo", "—"],
             ["Capataz / Operaciones", "1, 4, 5 (obra), 13", "12 (Voltia PM)"],
             ["Comercial", "1, 4, 5.1 (la presentación del referente), 13", "—"],
             ["Ingeniería", "4, 13", "12"],
             ["Tramitación UTE", "4, 6, 13", "—"],
             ["Gerencia / Administración", "1, 8, 13, 14", "Todo"]],
            anchos=[None, 180, 210], margen=26)
        + aviso("Las secciones <strong>13 (Las reglas duras)</strong> y <strong>14 (Cuando algo "
                "sale mal)</strong> son las que hay que saber de memoria. El resto se consulta.",
                "clave", margen=26)
        + subtitulo("Qué es este documento", margen=34)
        + parrafo("Es <strong>el procedimiento y el manual de uso de Voltia PM, juntos</strong>. Cada paso "
                  "dice qué hay que hacer, quién lo hace, en qué plazo, y en qué pantalla de Voltia PM "
                  "se hace.")
        + parrafo("No hay un documento aparte para \"el proceso\" y otro para \"el sistema\": el sistema "
                  "existe para sostener el proceso, y separarlos es lo que hace que ninguno de los dos "
                  "se cumpla.")
        + aviso("<strong>Describe cómo se trabaja, no cómo está la cartera hoy.</strong> Acá no van "
                "cuántos clientes están en tal situación en tal momento: eso envejece en una semana. "
                "Los números del momento van a los informes.", "ojo", margen=24),
        p))

    nueva("PorQueExiste.dc.html", "3 · Por qué existe Experiencia Solar", lambda p: pagina(
        "Por qué existe Experiencia Solar",
        kicker("CAPÍTULO 1")
        + titulo("Por qué existe Experiencia Solar")
        + parrafo("Un cliente que compra energía solar entra en un proceso de varios meses donde la mayor "
                  "parte del tiempo <strong>no pasa nada visible para él</strong>. La obra dura un día o "
                  "dos; el trámite con UTE dura semanas y no depende de nosotros.", margen=20, tamano=16)
        + f'  <div style="margin-top: 26px; padding: 26px 28px; background: {AZUL}; border-radius: 12px">\n'
          f'    <p style="margin: 0; font-family: {SANS}; font-size: 25px; font-weight: 600; line-height: 1.35; '
          f'color: #ffffff; letter-spacing: -.3px">En ese silencio, el cliente no piensa "están trabajando": '
          f'piensa que se olvidaron de él.</p>\n  </div>\n'
        + parrafo("Experiencia Solar existe para que eso no pase. <strong>No es atención al cliente "
                  "reactiva</strong> —esperar a que llame— sino el acompañamiento activo de toda la "
                  "relación, desde que firma hasta años después de encender.", margen=24, tamano=16)
        + subtitulo("Qué cambia en la práctica", margen=32)
        + f'  <div style="display: flex; gap: 16px; margin-top: 16px">\n'
          f'    <div style="flex-grow: 1; flex-basis: 0; padding: 20px; background: #f7f8fb; border-radius: 10px">\n'
          f'      <div style="font-family: {SANS}; font-size: 11px; font-weight: 600; letter-spacing: 1.4px; '
          f'color: {GRIS_CLARO}">ANTES</div>\n'
          f'      <p style="margin: 10px 0 0; font-size: 14.5px; line-height: 1.55; color: {TEXTO}">'
          f'Cada área hablaba de lo suyo. Nadie miraba el conjunto. El cliente llamaba para saber en qué '
          f'andaba lo suyo y cada uno le contaba su pedazo.</p>\n'
          f'    </div>\n'
          f'    <div style="flex-grow: 1; flex-basis: 0; padding: 20px; background: {AZUL_FONDO}; border-radius: 10px">\n'
          f'      <div style="font-family: {SANS}; font-size: 11px; font-weight: 600; letter-spacing: 1.4px; '
          f'color: {AZUL}">AHORA</div>\n'
          f'      <p style="margin: 10px 0 0; font-size: 14.5px; line-height: 1.55; color: {TEXTO}">'
          f'Hay alguien que tiene la película completa y responde por cómo va todo. El cliente no tiene que '
          f'saber cómo estamos organizados por dentro.</p>\n'
          f'    </div>\n  </div>\n'
        + aviso("Todo esto arrancó por una queja concreta: una visita a la propiedad de un cliente que no "
                "estaba en el calendario y de la que nadie le avisó. Falló primero como registro, y por "
                "eso falló el aviso.", "ojo", margen=30),
        p))

    existente("PrincipioRector.dc.html", "4 · El principio rector")
    existente("QueSePromete.dc.html", "5 · Qué se promete y qué no")
    existente("Recorrido.dc.html", "6 · El recorrido del cliente")
    existente("QuienHabla.dc.html", "7 · Quién habla con el cliente")

    nueva("QueRegistra.dc.html", "8 · Qué registra cada área", lambda p: pagina(
        "Qué registra cada área",
        kicker("CAPÍTULO 4")
        + titulo("Qué registra cada área, y dónde")
        + bajada("La ficha del cliente es <strong>su historia clínica</strong>: quien la abre tiene que "
                 "poder entender qué pasó sin preguntarle a nadie.")
        + aviso("El registro se hace <strong>donde cada uno ya está trabajando</strong>; la lectura se "
                "consolida en la ficha del cliente. Nadie tiene que entrar a un módulo que no usa para "
                "dejar una nota.", "clave", margen=24)
        + tabla(
            ["ÁREA", "QUÉ REGISTRA", "DÓNDE"],
            [["Comercial", "Lo que le prometió al cliente en la venta: plazos, alcance, condiciones especiales",
              "Comentarios del lead y del proyecto"],
             ["Ingeniería", "Cambios de alcance o de diseño que el cliente tiene que saber",
              "<strong>Comentarios y archivos</strong> de su espacio de Ingeniería"],
             ["Capataz / Operaciones", "<strong>Todo intercambio con el cliente en la obra</strong> y cualquier "
              "incidente: algo que se rompió, un pedido, una queja al pasar",
              "Comentario en la etapa, <strong>desde el celular</strong>"],
             ["Tramitación UTE", "Novedades del trámite que cambian el plazo prometido",
              "<strong>Comentarios y archivos</strong> del trámite, en Trámites UTE"],
             ["Experiencia Solar", "Cada contacto con el cliente: el canal y qué se dijo. Y lo que no es un "
              "contacto (una nota interna, una captura que mandó el cliente)",
              "El formulario del historial; las notas y los archivos, en <strong>Comentarios y archivos</strong>, "
              "al pie de la ficha"],
             ["Finanzas", "Los cobros que entran, las facturas que se emiten y lo que se acordó con el cliente "
              "sobre los pagos",
              "Los cobros <strong>aparecen solos</strong>; lo demás, en <strong>Comentarios y archivos</strong> "
              "del cobro"]],
            anchos=[150, None, 190], margen=22)
        + parrafo("Todo llega al <strong>historial de la ficha</strong>, con el área y de dónde salió; los "
                  "archivos se abren desde ahí. Y al revés: lo que Experiencia Solar registra como contacto lo "
                  "ven las demás áreas en el proyecto, en la pestaña <strong>Contacto con el cliente</strong>. "
                  "Lo que comenta o registra <strong>Gerencia</strong> aparece con el rótulo "
                  "<strong>GERENCIA</strong>, no con el del área de la pantalla.", margen=16, tamano=14)
        + aviso("<strong>Todo se registra, aunque sean dos líneas.</strong> Un comentario de dos líneas desde el "
                "celular en la obra vale infinitamente más que un informe prolijo que nunca se llega a escribir.",
                "ojo", margen=22),
        p))

    nueva("QueRegistra2.dc.html", "8b · Lo que aparece solo", lambda p: pagina(
        "Lo que aparece solo",
        kicker("CAPÍTULO 4 · SIGUE")
        + subtitulo("Lo que aparece solo, sin que nadie lo escriba", margen=10, tamano=24)
        + numerados([
            "<strong>Los avances de etapa</strong> y los hitos del trámite UTE.",
            "<strong>Los documentos emitidos</strong>: propuestas, contratos, reportes.",
            "<strong>Los pagos del cliente</strong>, con la etiqueta Cobros. Solo los efectivos, no los "
            "previstos: un cobro planificado es trabajo nuestro, no algo que el cliente hizo. Los gastos "
            "de la obra no aparecen porque no son suyos.",
        ], margen=14),
        p))

    # ── Etapa 1 ──────────────────────────────────────────────────────────────
    nueva("PortadillaE1.dc.html", "9 · Etapa 1", lambda p: portadilla(
        "1", "De la venta a la obra", "la firma", "la obra terminada",
        "Expectativa y ansiedad. Compró algo que todavía no existe, y todo lo que ve es una promesa.",
        "5 días hábiles",
        ["Bienvenida y presentación", "Conversación de expectativa inicial", "Envío del acceso al portal",
         "Presentación del capataz", "Aviso de fecha de obra", "Aviso de reprogramación",
         "Aviso de visita a la propiedad", "Aviso de obra terminada", "Aviso de la encuesta de obra"],
        p, foto=IMG.PORTADILLA_E1))

    nueva("E1Bienvenida.dc.html", "10 · Bienvenida", lambda p: paso(
        "ETAPA 1 · PASO 1", "1 DÍA HÁBIL", "Bienvenida y presentación",
        "El primer mensaje después de firmar. Presenta a Experiencia Solar y explica el recorrido.",
        [ficha([("CUÁNDO", "Después de que el asesor le presentó al referente, como última tarea del "
                           "onboarding de venta"),
                ("QUIÉN", "Experiencia Solar: <strong>el referente del cliente</strong>"),
                ("PLAZO", "<strong>1 día hábil</strong> desde que el asesor cierra el onboarding, y "
                          "<strong>antes de cualquier otro contacto</strong>"),
                ("EN VOLTIA PM", "Ficha del cliente → Pasos → E1 → \"Bienvenida y presentación\""),
                ("QUÉ DECIR", "Plantilla <strong>\"Bienvenida y presentación\"</strong>")]),
         aviso("<strong>Antes, el asesor presenta al referente.</strong> La última tarea del onboarding de "
               "venta es que el asesor le presente al cliente a quien va a ser su referente, con el mensaje que "
               "copia desde el panel del lead. El cliente ya conoce al asesor: así la bienvenida es la "
               "continuación de una relación, no un contacto frío. Experiencia Solar no la manda hasta que el "
               "asesor hizo la presentación.",
               "clave"),
         cita("bienvenida"),
         aviso("<strong>Sin este paso, todo lo demás arranca mal.</strong> Es la que explica que no va a "
               "haber contacto semanal y por qué. Si no se manda, el cliente espera un ritmo que nunca va "
               "a llegar.", "ojo")],
        p))

    nueva("E1Expectativa.dc.html", "11 · Conversación de expectativa", lambda p: paso(
        "ETAPA 1 · PASO 2", "3 DÍAS HÁBILES", "Conversación de expectativa inicial",
        "El paso más importante de toda la etapa, y el que más se saltea.",
        [ficha([("CUÁNDO", "Junto con la bienvenida o inmediatamente después"),
                ("QUIÉN", "Experiencia Solar"),
                ("PLAZO", "<strong>3 días hábiles</strong> desde que el asesor cierra el onboarding. Es "
                          "<strong>obligatoria</strong>"),
                ("EN VOLTIA PM", "Ficha del cliente → E1 → \"Conversación de expectativa inicial\"")]),
         subtitulo("Hay que cubrir, explícitamente:", margen=20, tamano=18),
         numerados(["<strong>El recorrido completo</strong>, etapa por etapa.",
                    "<strong>Cuánto demora cada una</strong>, con números reales, no optimistas.",
                    "<strong>El trámite UTE y su plazo</strong>: son <strong>dos aprobaciones</strong>, la "
                    "consulta antes de la obra y la habilitación después. Entre las dos, el sistema queda "
                    "<strong>instalado pero apagado, con precinto</strong>.",
                    "<strong>Que no va a haber contacto de rutina, pero sí en cada hito.</strong>"],
                   margen=14),
         aviso("<strong>Es una conversación, no un mensaje suelto.</strong> Se hace por "
               "<strong>WhatsApp</strong>, el canal de siempre: se le mandan los cuatro temas y se espera que "
               "responda, hasta que pueda <strong>repetir con sus palabras</strong> cuánto va a demorar y por "
               "qué. No hace falta llamarlo; si prefiere hablar, se habla y se registra igual.",
               "clave", margen=18),
         aviso("<strong>En uno de los mensajes que siguen</strong>, mandale un ejemplo de la notificación "
               "que UTE le manda al aprobar la consulta: <strong>parece un pedido de aumento de "
               "potencia</strong> y, si no la espera, lo asusta.", "ojo", margen=18),
         aviso("Después se registra en el historial qué se le dijo: si meses después reclama que \"nadie "
               "le avisó\", la ficha tiene que poder responderlo.", "clave", margen=14)],
        p))

    nueva("E1Portal.dc.html", "12 · Acceso al portal", lambda p: paso(
        "ETAPA 1 · PASO 3", "2 DÍAS HÁBILES", "Envío del acceso al portal",
        "El paso que más rinde hacer temprano y el que más cuesta recuperar después.",
        [ficha([("CUÁNDO", "Apenas se crea el proyecto"),
                ("QUIÉN", "Experiencia Solar"),
                ("PLAZO", "<strong>2 días hábiles</strong> desde que el asesor cierra el onboarding. "
                          "<strong>Se da por hecho solo</strong> cuando se le crea el usuario del portal"),
                ("EN VOLTIA PM", "El ícono de crear usuario en el propio paso, <strong>Crear acceso al "
                                 "portal</strong> arriba en la ficha, o la columna de acceso del listado"),
                ("QUÉ DECIR", "Plantilla <strong>\"Acceso al portal\"</strong>, que sale con el usuario y la "
                              "contraseña reales")]),
         parrafo("<strong>Cómo se crea:</strong> con el ícono del propio paso o con <strong>Crear acceso al "
                 "portal</strong> en la ficha. La contraseña por defecto es "
                 "<strong>12345678</strong> y el sistema pide cambiarla al entrar; la plantilla sale con el "
                 "usuario y la contraseña ya adentro.", margen=18),
         aviso("Si el cliente <strong>ya tenía acceso</strong>, la plantilla trae su usuario pero deja la "
               "contraseña en blanco: no se puede recuperar. Para mandársela hay que resetearla con "
               "<strong>Reenviar acceso</strong>, arriba en la ficha. Al lado están <strong>Copiar enlace del "
               "portal</strong> y <strong>Ver como el cliente</strong>, que abre su portal tal como lo ve él.",
               "ojo", margen=16),
         parrafo("<strong>Si no tiene mail, igual se le crea el acceso</strong>: se usa su cédula o un usuario "
                 "con su nombre (<em>maria.fernandez</em>), que la pantalla muestra para dictárselo. Sin mail "
                 "no puede recuperar la contraseña solo.", margen=14, tamano=14),
         parrafo("<strong>Si se olvida la contraseña y tiene mail</strong>, no hace falta resetearla: en la "
                 "entrada del portal toca <strong>Entrar con un código por mail</strong> y entra con un código "
                 "de 6 números, que vence a los 10 minutos. Si no se acuerda de su mail, al errarlo la pantalla "
                 "le ofrece buscarlo por su nombre y apellido. La sesión dura mientras lo use: pide entrar de "
                 "nuevo recién después de 10 días sin abrirlo.", margen=12, tamano=14),
         ],
        p))

    nueva("E1Portal2.dc.html", "12a · Acceso al portal (sigue)", lambda p: pagina(
        "Envío del acceso al portal",
        kicker("ETAPA 1 · PASO 3 · SIGUE")
        + titulo("Envío del acceso al portal", tamano=30)
        + parrafo("<strong>Qué gana el cliente:</strong> ve el avance, la documentación y sus reportes, y "
                  "<strong>puede abrirnos un reclamo por ahí</strong> en vez de por WhatsApp. Lo primero que ve "
                  "al entrar cambia con la habilitación: antes, el avance del trámite UTE; después, <strong>su "
                  "planta</strong>, con lo que generan los paneles en ese momento, lo que consume la casa y lo que "
                  "le vende o le compra a UTE, y los gráficos de cada día, mes y año. El trámite le queda en el "
                  "menú, en <strong>Trámite UTE</strong>.", margen=18, tamano=15)
        + aviso("<strong>Que lo instale y active los avisos.</strong> El portal se instala en el celular como "
                "una aplicación más (queda el ícono \"Voltia\"), y el Inicio le ofrece <strong>Activar "
                "avisos</strong>: le llega un aviso cuando se le responde un reclamo o tiene una encuesta, aunque "
                "no tenga el portal abierto. En iPhone, primero Compartir → Agregar a inicio, y abrirlo desde el "
                "ícono. Vale la pena pedírselo al mandarle el acceso: es lo que lo hace volver al portal. "
                "Experiencia Solar también puede activarlos en su celular, desde el menú de su cuenta en Voltia "
                "PM → <em>Avisos en este dispositivo</em>.", "clave", margen=18)
        + cita("portal", margen=18)
        + aviso("<strong>Este paso arrastra a varios más.</strong> Sin acceso al portal el cliente no puede "
                "abrir reclamos ni responder encuestas. Al que se le pasó, nadie se lo crea seis meses "
                "más tarde.", "duro", margen=20),
        p))

    nueva("E1Contrato.dc.html", "12b · Contrato firmado", lambda p: paso(
        "ETAPA 1 · PASO 4", "5 DÍAS HÁBILES", "Contrato firmado, recabado y archivado",
        "Va al principio, no al final.",
        [ficha([("CUÁNDO", "Apenas el asesor manda el contrato"),
                ("QUIÉN", "El asesor que cerró la venta hace el intercambio; Experiencia Solar controla que "
                          "quede archivado"),
                ("PLAZO", "<strong>5 días hábiles</strong> desde que el asesor cierra el onboarding. "
                          "<strong>Se da por hecho solo</strong> cuando se sube el contrato firmado"),
                ("EN VOLTIA PM", "Ficha del cliente → <strong>E1</strong> → <em>\"Contrato firmado por las dos "
                                 "partes, recabado y archivado\"</em>")]),
         parrafo("<strong>El problema que resuelve:</strong> antes el contrato se mandaba y nadie lo recababa "
                 "firmado, así que <strong>no quedaba en ningún lado</strong>.", margen=18),
         parrafo("<strong>Cómo se firma.</strong> El asesor se lo manda al cliente cuando paga la seña. El "
                 "cliente lo firma con firma digital, o a mano y lo escanea (o lo entrega en papel el día de la "
                 "obra, lo menos cómodo). <strong>Voltia firma último</strong>, con firma digital, y se lo "
                 "devuelve: si firmara primero, la firma del cliente encima invalidaría la digital. Firma el "
                 "asesor; hasta que los asesores tengan poder y certificado de firma digital, firma la "
                 "Dirección.", margen=14, tamano=14),
         aviso("<strong>Lo que hace Experiencia Solar:</strong> controla que el contrato con las dos firmas "
               "esté <strong>archivado en la ficha del proyecto</strong>, no en el correo de quien lo recibió. "
               "Si no está, se lo pide al asesor. Un contrato firmado que vive en la bandeja de entrada de "
               "una persona no existe para la empresa.", "duro", margen=18)],
        p))

    nueva("E1Capataz.dc.html", "13 · Presentación del capataz", lambda p: pagina(
        "Presentación del capataz",
        kicker("ETAPA 1 · PASO 5")
        + titulo("Presentación del capataz", tamano=34)
        + ficha([("CUÁNDO", "Al arrancar la obra, o junto con la fecha confirmada"),
                 ("QUIÉN", "Experiencia Solar"),
                 ("PLAZO", "<strong>2 días hábiles</strong> desde que se confirma la fecha de obra"),
                 ("QUÉ DECIR", "Plantilla <strong>\"Presentación del capataz\"</strong>")], margen=20)
        + cita("capataz", margen=16)
        + aviso("<strong>Con el alcance explícito</strong>: obra con él, todo lo demás conmigo. Sin esa "
                "frase, el cliente asume que el capataz reemplazó a Experiencia Solar.", "clave", margen=16),
        p))

    nueva("E1Fecha.dc.html", "14 · Fecha de obra", lambda p: paso(
        "ETAPA 1 · PASO 6", "2 DÍAS HÁBILES", "Aviso de fecha de obra",
        "Un solo mensaje: cuando la fecha está confirmada.",
        [aviso("<strong>Al cliente la fecha de obra se le dice una sola vez: cuando ya se sabe.</strong> "
               "La fecha tentativa que agenda Operaciones es interna y no se le comunica: decirle una fecha "
               "y después otra confunde y le saca confianza. La plantilla \"Fecha de obra tentativa\" sigue "
               "en Voltia PM, pero no se usa. Al vender, el asesor le da al cliente solo una <strong>estimación "
               "por quincena</strong> (por ejemplo, \"la segunda quincena de noviembre\"), para que tenga una "
               "idea; no es una fecha.", "duro", margen=26),
         aviso("<strong>Cómo arranca el plazo.</strong> El reloj <strong>no</strong> empieza cuando se crea "
               "el proyecto, sino cuando alguien <strong>confirma la fecha en el calendario de obra</strong>. "
               "Ahí el paso pasa a tener vencimiento y aparece en el correo de la mañana si se pasa.",
               "clave", margen=24),
         aviso("Los dos días hábiles cuentan desde esa confirmación, <strong>no desde que se cerró la "
               "venta</strong>: entre una cosa y la otra pasan onboarding, pre-ingeniería y la "
               "validación de Operaciones.", "ojo", margen=16),
         cita("confirmada", margen=18)],
        p))

    nueva("E1Reprogramacion.dc.html", "14b · Reprogramación de la obra", lambda p: pagina(
        "Aviso de reprogramación",
        kicker("ETAPA 1 · PASO 7")
        + titulo("Aviso de reprogramación", tamano=34)
        + ficha([("CUÁNDO", "<strong>El mismo día</strong> en que se mueve la fecha"),
                 ("QUIÉN", "Experiencia Solar"),
                 ("PLAZO", "<strong>1 día hábil</strong>"),
                 ("QUÉ DECIR", "Plantilla <strong>\"Reprogramación de la obra\"</strong>")], margen=20)
        + parrafo("<strong>Mover una obra ya confirmada exige el motivo en el sistema</strong>: quien le "
                  "avisa al cliente necesita saber qué decirle. Si era tentativa no se pide motivo — nadie "
                  "prometió nada.", margen=16)
        + aviso("<strong>Mover una fecha confirmada es la excepción.</strong> Antes de moverla, las áreas "
                "buscan cómo recuperar el tiempo, y cada cambio rinde cuentas: el motivo dice qué etapa se "
                "atrasó, de qué área y qué se intentó, o qué causa ajena la movió (la lluvia, un cambio que "
                "pidió el cliente). Si la fecha se mueve por un pedido del cliente, Experiencia Solar lo deja "
                "así en el motivo, para que no cuente como atraso de un área. <strong>Al cliente se le da el "
                "motivo sin nombrar áreas</strong> (regla 1): «tuvimos una demora con un material», no "
                "«Logística se atrasó».", "duro", margen=18)
        + cita("reagenda", margen=18)
        + aviso("<strong>Cada reprogramación genera su propio pendiente</strong>, con el motivo adentro. Si "
                "a un cliente le mueven la fecha tres veces, quedan tres avisos, no uno.", "ojo", margen=16),
        p))

    existente("ReglaAgenda.dc.html", "15 · Regla dura: si no está agendado")

    nueva("E1Visita.dc.html", "16 · Visita a la propiedad", lambda p: pagina(
        "Visita a la propiedad",
        kicker("ETAPA 1 · PASO 8")
        + titulo("Aviso de visita a la propiedad", tamano=34)
        + ficha([("CUÁNDO", "<strong>Antes de cualquier visita</strong>: materiales, relevamiento o equipo"),
                 ("QUIÉN", "Quien agenda la visita, coordinado con Experiencia Solar"),
                 ("QUÉ DECIR", "Plantilla <strong>\"Visita a la propiedad\"</strong>")], margen=20)
        + aviso("La queja que originó todo este proceso empezó acá: una visita que no estaba en el "
                "calendario. <strong>Falló primero como registro</strong>, y por eso falló el aviso.",
                "duro", margen=16)
        + parrafo("<strong>Se pide confirmación del cliente</strong>, no se le informa y punto: hay que "
                  "saber si va a haber alguien y si el acceso está disponible.", margen=16)
        + cita("visita", margen=16),
        p))

    nueva("E1Encuesta.dc.html", "16a · Encuesta de obra", lambda p: pagina(
        "Aviso de la encuesta de obra",
        kicker("ETAPA 1 · PASO 10")
        + titulo("Aviso de la encuesta de obra", tamano=34)
        + ficha([("CUÁNDO", "Después del aviso de obra terminada, como <strong>contacto propio</strong>"),
                 ("QUIÉN", "Experiencia Solar"),
                 ("PLAZO", "<strong>2 días hábiles</strong> desde que el sistema genera la encuesta")], margen=16)
        + parrafo("<strong>La encuesta la genera el sistema solo</strong>, pero <strong>no le avisa al "
                  "cliente que la tiene</strong>. Por eso el paso no es \"encuesta enviada\" sino "
                  "\"le avisé al cliente que la tiene\".", margen=14)
        + cita("encuesta_obra", margen=16)
        + aviso("<strong>Nunca pegado a otro mensaje.</strong> Un pedido de encuesta al final de un mensaje "
                "sobre otra cosa se ignora.", "ojo", margen=16),
        p))

    nueva("E1ObraTerminada.dc.html", "17 · Obra terminada", lambda p: paso(
        "ETAPA 1 · PASO 9", "1 DÍA HÁBIL", "Aviso de obra terminada y qué sigue",
        "El mensaje que cierra la obra y abre la espera. Va antes que la encuesta.",
        [ficha([("CUÁNDO", "El mismo día que termina la instalación"),
                ("QUIÉN", "Experiencia Solar"),
                ("PLAZO", "<strong>1 día hábil</strong> desde que se cierra la etapa de obra"),
                ("EN VOLTIA PM", "Ficha del cliente → E1 → \"Aviso de obra terminada y qué sigue\""),
                ("QUÉ DECIR", "Plantilla <strong>\"Obra terminada y qué sigue\"</strong>")]),
         subtitulo("Tres cosas que no pueden faltar", margen=26, tamano=19),
         numerados(["Que <strong>terminó</strong> la instalación.",
                    "Que <strong>ahora arranca el trámite con UTE</strong>, con su plazo real.",
                    "Que <strong>todavía no puede encender</strong> hasta que UTE habilite."], margen=14),
         parrafo("El punto 3 es de seguridad y de expectativa a la vez.", margen=14),
         cita("obra_terminada", margen=18),
         aviso("<strong>Va antes que la encuesta.</strong> Primero se le cuenta cómo sigue, después se le "
               "pide que evalúe. Al revés parece que le pedimos una nota antes de terminar de explicarle "
               "qué pasó.", "ojo", margen=20)],
        p))

    # ── Etapa 2 ──────────────────────────────────────────────────────────────
    nueva("PortadillaE2.dc.html", "18 · Etapa 2", lambda p: portadilla(
        "2", "De la obra a la habilitación", "la obra terminada", "que UTE habilita",
        "La etapa más difícil de todo el recorrido: tiene los paneles instalados en su techo, ya pagó "
        "buena parte, y no puede usarlos. Todos los días los ve y no generan nada.",
        "5 días hábiles",
        ["Aviso de habilitación otorgada — la Regla de Oro", "Aviso de la encuesta de habilitación"],
        p, foto=IMG.PORTADILLA_E2))

    existente("PasoEncender.dc.html", "19 · Ya podés encender")

    nueva("E2Espera.dc.html", "20 · La espera de UTE", lambda p: pagina(
        "La espera de UTE",
        kicker("ETAPA 2")
        + titulo("La espera de UTE")
        + bajada("Semanas en las que no pasa nada que el cliente pueda ver, sobre una oficina que no "
                 "controlamos. Es donde se pierde la paciencia.")
        + aviso("<strong>Lo único que sostiene esta etapa es la expectativa que se fijó en la conversación "
                "inicial.</strong> Si al cliente se le explicó al principio que esto iba a llevar semanas, "
                "la espera es tolerable. Si no, cada día es una traición.", "clave", margen=24)
        + subtitulo("Qué se hace durante la espera", margen=30)
        + parrafo("No hay pasos con plazo entre la obra y la habilitación, pero <strong>la cadencia de 5 "
                  "días hábiles sigue corriendo</strong>. Un cliente de E2 que pasa más de una semana de "
                  "trabajo sin contacto aparece marcado, y eso es a propósito: es la etapa donde el "
                  "silencio más se nota.",
                  margen=12)
        + parrafo("<strong>No hace falta una novedad para escribir.</strong> Un \"te escribo para contarte "
                  "que tu trámite sigue en curso, sin novedades todavía; apenas haya algo te aviso\" vale "
                  "más que el silencio. Lo que no se puede es inventar un avance que no existe.", margen=14)
        + f'  <div style="margin-top: 32px; padding-top: 28px; border-top: 2px solid {BORDE}"></div>\n'
        + titulo("Aviso de la encuesta de habilitación", tamano=32)
        + parrafo("Contacto propio, unos días después de que encendió. Misma regla que la de obra: "
                  "<strong>nunca pegada a otro mensaje</strong>. Plazo: <strong>2 días hábiles</strong> desde "
                  "que el sistema genera la encuesta.", margen=16)
        + cita("encuesta_habilitacion", margen=16)
        + parrafo("En la ficha, el <strong>trámite UTE</strong> se despliega con todos sus hitos, y es "
                  "<strong>la misma vista que el cliente ve en su portal</strong>: si pregunta en qué anda, "
                  "se le lee de ahí sin pedirle nada a Tramitación.", margen=16)
        + parrafo("<strong>Con más de un suministro</strong> (una cuenta UTE por inversor), UTE habilita "
                  "cada una por separado: cuando sale una, se le avisa al cliente que ya puede encender "
                  "<strong>ese</strong> inversor. La Regla de Oro arranca con la última.", margen=12),
        p))

    # ── Etapa 3 ──────────────────────────────────────────────────────────────
    nueva("PortadillaE3.dc.html", "21 · Etapa 3", lambda p: portadilla(
        "3", "Post-habilitación", "que UTE habilita", "siempre",
        "El cliente ya está generando. Cambió lo que necesita: antes quería saber cuándo; ahora quiere "
        "entender lo que ve y saber que si algo falla nos enteramos.",
        "sin cadencia",
        ["Capacitación: material y videos", "Alta en reportes mensuales", "Recorrido por el portal"],
        p, foto=IMG.PORTADILLA_E3))

    nueva("E3Capacitacion.dc.html", "22 · Capacitación", lambda p: pagina(
        "Capacitación",
        kicker("ETAPA 3 · PASO 1")
        + titulo("Capacitación: material y videos", tamano=34)
        + ficha([("PLAZO", "15 días hábiles"),
                 ("QUÉ DECIR", "Plantilla <strong>\"Material de capacitación\"</strong>")], margen=20)
        + cita("capacitacion", margen=16)
        + aviso("<strong>No es una llamada: es el envío del material.</strong> El paso se tilda cuando se "
                "mandó, no cuando el cliente lo miró.", "clave", margen=16)
        + aviso("<strong>Los videos se mandan con el enlace del portal, no sueltos.</strong> Se abre el video "
                "en Voltia PM (menú del usuario → Capacitación) y se usa <strong>Enlace para el "
                "cliente</strong>: lo abre dentro de su portal, en la pestaña Videos, donde le quedan "
                "guardados. Vale para cualquier video que se le mande después.", "ojo", margen=14),
        p))

    nueva("E3Reportes.dc.html", "23 · Alta en reportes mensuales", lambda p: paso(
        "ETAPA 3 · PASO 2", "15 DÍAS HÁBILES", "Alta en reportes mensuales",
        "Vale la pena que el cliente lo sepa así: no es publicidad, es su resumen mensual.",
        [ficha([("PLAZO", "15 días hábiles. <strong>Se da por hecho solo</strong> cuando el reporte queda "
                          "habilitado y con alguien a quien mandárselo"),
                ("QUIÉN", "Experiencia Solar"),
                ("QUÉ DECIR", "Plantilla <strong>\"Alta en los reportes mensuales\"</strong>")]),
         subtitulo("Cuándo le llega", margen=20, tamano=19),
         parrafo("No es a fin de mes: <strong>cada generador tiene su fecha de corte</strong>, el día en que "
                 "UTE le cierra la factura, y su reporte sale cuando le toca a él. <strong>Voltia PM los manda "
                 "solo, todos los días a las 10</strong>: cada reporte sale el primer día después de que se "
                 "generó, sin revisión previa. <strong>Enviar pendientes</strong> sigue estando para lo que no "
                 "puede esperar, y <strong>Traer datos</strong>, dentro del reporte de un cliente, le pide los "
                 "datos solo a él (reemplaza lo cargado a mano; por eso pide confirmación).", margen=10),
         subtitulo("El reporte dice qué días cubre", margen=22, tamano=19),
         parrafo("Arriba de todo aparece el período exacto —del tal al tal, tantos días—, porque un ciclo de "
                 "UTE no arranca el 1 ni termina el 30. Es lo que le permite al cliente comparar contra su "
                 "factura y que los números le cierren.", margen=10),
         aviso("Si pregunta por qué un mes tiene 28 días y otro 33, la respuesta es esa: "
               "<strong>es el ciclo de su medidor, no un error</strong>.", "ojo", margen=16),
         cita("alta_reportes", margen=18)],
        p, plazo_rojo=False))

    nueva("E3Reportes2.dc.html", "23a · Alta en reportes (sigue)", lambda p: pagina(
        "Alta en reportes mensuales",
        kicker("ETAPA 3 · PASO 2 · SIGUE")
        + titulo("Alta en reportes mensuales", tamano=30)
        + aviso("<strong>No se le promete que sea el único correo que va a recibir.</strong> Voltia PM puede "
                "mandarle además los avisos automáticos de su proyecto (capítulo 9).", "ojo", margen=18)
        + subtitulo("El alumbrado público", margen=26, tamano=19)
        + parrafo("Algunos clientes pagan en la factura de UTE el alumbrado público, que UTE cobra por cuenta "
                  "de la intendencia. Es un <strong>monto fijo por mes</strong>, que no depende del consumo, no "
                  "lleva IVA y lo ajusta la intendencia dos veces por año. En Canelones hay dos valores: el pleno, "
                  "si la calle tiene alumbrado, y el 40 %, si solo hay alumbrado en la localidad; los padrones "
                  "rurales no pagan.", margen=10)
        + parrafo("Para que la factura estimada del reporte coincida con la de UTE, en la configuración del "
                  "reporte del cliente se marca <strong>Paga alumbrado público</strong> y se carga el monto que "
                  "figura en su factura. Se suma igual con y sin paneles, así que no cambia el ahorro.",
                  margen=12)
        + aviso("Hay que <strong>actualizarlo en enero y en julio</strong>, cuando cambia el valor.", "ojo",
                margen=16)
        + subtitulo("El cliente sin mail igual ve su reporte", margen=26, tamano=19)
        + parrafo("Si no tiene mail cargado, el reporte no le llega por correo, pero <strong>queda publicado en "
                  "su portal, en Reportes</strong>. Igual hay que conseguirle el mail: es lo que le hace llegar "
                  "el reporte todos los meses y lo que le permite entrar al portal con el código.", margen=10)
        + aviso("<strong>La factura se le explica al mes del encendido</strong>, con su factura real en la "
                "mano. Antes no hay nada que comparar, y la explicación en abstracto no se retiene (Anexo E, "
                "tema 12).", "clave", margen=22),
        p))

    nueva("E3Portal.dc.html", "24 · Recorrido por el portal", lambda p: paso(
        "ETAPA 3 · PASO 3", "15 DÍAS HÁBILES", "Recorrido por el portal",
        "El paso que convierte el portal de \"una cosa que me mandaron\" en una herramienta que va a usar.",
        [ficha([("PLAZO", "15 días hábiles"),
                ("QUIÉN", "Experiencia Solar"),
                ("QUÉ MOSTRAR", "Su planta, reclamos, encuestas, reportes, documentación y videos")]),
         subtitulo("Qué conviene que sepa usar", margen=26, tamano=19),
         numerados(["<strong>Abrir un reclamo</strong> desde el portal, en vez de mandarlo por WhatsApp a "
                    "quien tenga a mano.",
                    "<strong>Ver sus reportes</strong> de generación, todos, sin depender del correo.",
                    "<strong>Responder las encuestas</strong> que le van a ir llegando.",
                    "<strong>Buscar su documentación</strong>: contrato, planos, constancias del trámite.",
                    "<strong>La pestaña Videos</strong>: los que ya se le mandaron. Es el primer lugar donde "
                    "buscar antes de escribir por una duda de uso."],
                   margen=14),
         aviso("El reclamo por el portal es el que más nos conviene a los dos: <strong>queda registrado, se "
               "mide y nadie tiene que acordarse</strong>. Un reclamo por WhatsApp le llega a una persona; "
               "si esa persona está de licencia, el reclamo no existe.", "clave", margen=22),
         aviso("<strong>Tres cosas que tiene que aprender a hacer solo:</strong> cargar su <strong>fecha de "
               "corte</strong> (sin eso el reporte no coincide con la factura), cargar su <strong>tarifa</strong> "
               "y <strong>abrir un reclamo</strong> (<em>Mis reclamos</em> → <em>Abrir un reclamo</em>).",
               "clave", margen=18),
         aviso("<strong>Al entregarle el sistema</strong>, contale la condición de la cobertura de voladura: "
               "Voltia se hace cargo si se vuelan paneles, siempre que haya hecho un mantenimiento en el "
               "último año.", "ojo", margen=14)],
        p, plazo_rojo=False))

    # ── La rutina ────────────────────────────────────────────────────────────
    existente("MediaHora.dc.html", "25 · La media hora de la mañana")

    nueva("CorreoManana.dc.html", "26 · El correo de la mañana", lambda p: pagina(
        "El correo de la mañana",
        kicker("CAPÍTULO 8 · HERRAMIENTA 1")
        + titulo("El correo de la mañana")
        + bajada("Llega un correo diario con lo que está pendiente, con la misma estructura que la pantalla "
                 "del Recorrido. <strong>Si no hay nada pendiente, no llega</strong>: un correo vacío todos "
                 "los días enseña a ignorarlo.")
        + f'  <div style="margin-top: 26px; display: flex; flex-direction: column; gap: 12px">\n'
          f'    <div style="padding: 18px 20px; background: {ROJO_FONDO}; border-radius: 10px">\n'
          f'      <div style="display: flex; justify-content: space-between; align-items: baseline">\n'
          f'        <span style="font-family: {SANS}; font-size: 18px; font-weight: 700; color: {ROJO}">'
          f'1 · Pendientes</span>\n'
          f'        <span style="font-family: {SANS}; font-size: 12px; color: {ROJO}">tienen plazo y ya venció</span>\n'
          f'      </div>\n'
          f'      <p style="margin: 8px 0 0; font-size: 14.5px; line-height: 1.5; color: #5e2626">'
          f'Avisos de habilitación sin dar, pasos con el plazo pasado y reclamos del cliente sin responder. '
          f'Lo más arrastrado primero.</p>\n'
          f'    </div>\n'
          f'    <div style="padding: 18px 20px; background: {AZUL_FONDO}; border-radius: 10px">\n'
          f'      <div style="display: flex; justify-content: space-between; align-items: baseline">\n'
          f'        <span style="font-family: {SANS}; font-size: 18px; font-weight: 700; color: {AZUL}">'
          f'2 · Novedades</span>\n'
          f'        <span style="font-family: {SANS}; font-size: 12px; color: {AZUL}">por etapa</span>\n'
          f'      </div>\n'
          f'      <p style="margin: 8px 0 0; font-size: 14.5px; line-height: 1.5; color: {TEXTO}">'
          f'Pasó algo en el proyecto después de la última vez que le hablamos, así que hay algo que '
          f'contarle.</p>\n'
          f'    </div>\n'
          f'    <div style="padding: 18px 20px; background: #f7f8fb; border-radius: 10px">\n'
          f'      <div style="display: flex; justify-content: space-between; align-items: baseline">\n'
          f'        <span style="font-family: {SANS}; font-size: 18px; font-weight: 700; color: {NEGRO}">'
          f'3 · Fuera de cadencia</span>\n'
          f'        <span style="font-family: {SANS}; font-size: 12px; color: {GRIS_CLARO}">por etapa</span>\n'
          f'      </div>\n'
          f'      <p style="margin: 8px 0 0; font-size: 14.5px; line-height: 1.5; color: {TEXTO}">'
          f'Les debemos el contacto del período de su etapa.</p>\n'
          f'    </div>\n'
          f'    <div style="padding: 18px 20px; background: #fdf8ec; border-radius: 10px">\n'
          f'      <div style="display: flex; justify-content: space-between; align-items: baseline">\n'
          f'        <span style="font-family: {SANS}; font-size: 18px; font-weight: 700; color: #8a5a00">'
          f'4 · Para contactar hoy</span>\n'
          f'        <span style="font-family: {SANS}; font-size: 12px; color: #8a5a00">por etapa</span>\n'
          f'      </div>\n'
          f'      <p style="margin: 8px 0 0; font-size: 14.5px; line-height: 1.5; color: {TEXTO}">'
          f'Hoy se les cumple la cadencia: es el día de margen, "toca hoy", en amarillo. Escribiéndoles hoy '
          f'siguen al día; si no, mañana pasan a Fuera de cadencia, en rojo. Los días son hábiles: no cuentan '
          f'feriados no laborables, Carnaval ni Turismo.</p>\n'
          f'    </div>\n  </div>\n'
        + aviso("<strong>Los tres números no se suman.</strong> El asunto dice \"2 pendientes · 12 novedades · "
                "85 fuera de cadencia\". Antes venía un total único que asustaba y, peor, escondía las dos o "
                "tres cosas que de verdad hay que hacer hoy entre setenta que pueden esperar.", "clave",
                margen=22)
        + aviso("<strong>Un cliente aparece una sola vez.</strong> Si tiene novedad va en Novedades aunque "
                "además esté fuera de cadencia: escribirle por la novedad salda las dos cosas, y ahí mismo se "
                "le marcan los días sin contacto.", "ojo", margen=18)
        + parrafo("Quién lo recibe se configura por rol en <strong>Administración → Resumen diario</strong>, "
                  "opción \"Recorrido de Experiencia Solar\". Si alguien no lo recibe, es porque su rol no "
                  "lo tiene tildado.", margen=22, tamano=14),
        p))

    existente("Senales.dc.html", "27 · Las dos señales")

    nueva("FichaCliente.dc.html", "28 · La ficha del cliente", lambda p: pagina(
        "La ficha del cliente",
        kicker("CAPÍTULO 8 · HERRAMIENTA 3")
        + titulo("La ficha del cliente")
        + bajada("Es <strong>una sola pantalla</strong>, no cuatro pestañas: el recorrido arriba a la "
                 "izquierda, los pasos de la etapa elegida abajo, y todo el historial a la derecha.")
        + figura(IMG.FICHA_ENCABEZADO,
                 "Arriba de la ficha: los datos del cliente, el recorrido en tres etapas y los pasos de la "
                 "etapa abierta. La pantalla entera está en el <strong>Anexo F</strong>.", margen=22)
        + subtitulo("Qué hacés acá, en orden", margen=26)
        + numerados(["<strong>Leés</strong> el historial de arriba, que es lo que pasó desde la última vez.",
                     "<strong>Escribís</strong>, con la plantilla de la etapa si hay una que sirva.",
                     "<strong>Registrás el contacto.</strong> Si mandaste una plantilla ya queda registrado y "
                     "el paso hecho; si hablaste por teléfono, lo cargás a mano. <strong>Esto es lo que mueve las "
                     "señales</strong>: sin registro, para el sistema no pasó nada.",
                     "<strong>Tildás el paso</strong> que acabás de hacer."], margen=14)
        + aviso("<strong>\"Completar los N\" es para ponerse al día con lo que realmente se hizo</strong>, no "
                "para limpiar la lista. Un paso tildado dice \"esto se hizo\", y si no se hizo, el tilde "
                "miente a todos los que miren ese cliente después — incluido quien tenga que retomarlo "
                "cuando vos no estés. Si un paso nunca se va a hacer, no se tilda: se plantea sacarlo del "
                "recorrido.", "duro", margen=22)
        + parrafo("La fila de enlaces del encabezado —Ventas · Proyecto · Ingeniería · Trámite UTE · "
                  "Experiencia Solar— lleva al <strong>mismo cliente</strong> en el otro módulo, y solo "
                  "muestra los módulos que podés abrir.", margen=20, tamano=14),
        p))

    nueva("ClienteInstalado.dc.html", "28b · Nuevo cliente y ampliación", lambda p: pagina(
        "Nuevo cliente y ampliación",
        kicker("CAPÍTULO 8 · HERRAMIENTA 3")
        + titulo("Cargar un cliente ya instalado")
        + bajada("Con el botón <strong>Nuevo cliente</strong>, arriba del listado, o pidiéndoselo al chat de "
                 "Claude conectado a Voltia PM. Es para un cliente cuya planta ya está terminada y habilitada "
                 "por UTE: por ejemplo, uno de antes de Voltia PM que no estaba en la planilla.")
        + aviso("<strong>No es una venta nueva.</strong> No arma las etapas de la obra ni el trámite de UTE, no "
                "aparece en Proyectos y no cuenta en las métricas ni en los indicadores. Entra directo a la "
                "<strong>Post-Habilitación (E3)</strong>.", "ojo", margen=22)
        + subtitulo("Qué se carga", margen=26)
        + numerados(["El <strong>nombre</strong>, el <strong>departamento</strong> y la <strong>potencia</strong>.",
                     "<strong>La fecha de habilitación de UTE</strong>, que es la más importante: de ahí salen los "
                     "mantenimientos, las encuestas de aniversario, el plan de granizo y la vigilancia de Soporte. "
                     "Si no se sabe el día exacto, se carga uno aproximado y se marca «es aproximada».",
                     "Después, desde la ficha, <strong>la planta del inversor y los reportes mensuales</strong>, "
                     "como con cualquier cliente."], margen=14)
        + parrafo("Si ya hay un cliente con el mismo nombre o el mismo celular, Voltia PM avisa antes de crearlo.",
                  margen=18)
        + subtitulo("El botón Ampliación", margen=30)
        + parrafo("Está en el encabezado de la ficha. Sirve para que Ventas u Operaciones coticen o creen una "
                  "ampliación de esa planta, vinculada al cliente. Funciona también con los clientes cargados a "
                  "mano como ya instalados.", margen=12)
        + aviso("<strong>Experiencia Solar no cotiza: pasa el pedido a Ventas.</strong> El botón lo ven solo "
                "quienes tienen acceso a Operaciones.", "clave", margen=18),
        p))

    nueva("MensajesModelo.dc.html", "29 · Los mensajes modelo", lambda p: pagina(
        "Los mensajes modelo",
        kicker("CAPÍTULO 9")
        + titulo("Los mensajes modelo")
        + bajada("Están en Voltia PM: ficha del cliente → una etapa → botón <strong>Plantillas</strong>. Son "
                 "trece, y cada paso que tiene mensaje propio también lo abre directo.")
        + subtitulo("Tres cosas para saber", margen=28)
        + numerados(["<strong>Vienen con el nombre del cliente y el tuyo ya puestos.</strong> Lo que el "
                     "sistema no puede saber —la fecha, el motivo, el plazo, el nombre del capataz— queda "
                     "marcado a la vista, y abajo dice qué falta completar. Un hueco sin llenar se nota al "
                     "leer; uno inventado por el sistema se manda mal.",
                     "<strong>El texto se edita antes de mandarlo.</strong> Son un piso de tono y de "
                     "información, no un molde. Lo que no se puede perder es lo que el hito exige.",
                     "<strong>Se manda con un botón.</strong> <strong>Abrir en WhatsApp</strong> abre el chat "
                     "del cliente con el mensaje escrito; <strong>Copiar mensaje</strong> queda para pegarlo en "
                     "otro lado (sin un teléfono válido, solo se puede copiar).",
                     "<strong>Al mandarlo queda registrado el contacto y el paso queda hecho</strong> (se puede "
                     "destildar): no hace falta volver a tildarlo. Es la diferencia entre un historial que "
                     "refleja la relación y uno vacío."],
                    margen=16)
        + subtitulo("Los trece", margen=28, tamano=20)
        + f'  <p style="margin: 12px 0 0; font-size: 14.5px; line-height: 1.8; color: {TEXTO}">'
          f'bienvenida · acceso al portal · presentación del capataz · fecha tentativa · fecha confirmada · '
          f'reprogramación · visita a la propiedad · obra terminada · encuesta de instalación · ya podés '
          f'encender + capacitación · encuesta de habilitación · material de capacitación · alta en '
          f'reportes</p>\n'
        + aviso("<strong>Lo que todavía no hay:</strong> una plantilla para \"no hay novedad\", que es "
                "justamente el contacto que más se repite en la espera de UTE. Mientras tanto se escribe a "
                "mano, y lo importante es que salga igual: el trámite sigue en curso, sin novedades, y "
                "apenas haya algo se avisa.", "ojo", margen=26),
        p))

    nueva("AvisosAutomaticos.dc.html", "29a · Los avisos que salen solos", lambda p: pagina(
        "Los avisos que salen solos",
        kicker("CAPÍTULO 9 · SIGUE")
        + titulo("Los avisos que salen solos", tamano=34)
        + bajada("Además de los mensajes modelo, que manda una persona, Voltia PM puede mandarle <strong>avisos "
                 "automáticos</strong> al cliente, por WhatsApp o por mail, cuando pasa un hecho del proyecto: se "
                 "confirma la fecha de obra, faltan unos días para la obra, UTE aprobó un paso del trámite, UTE "
                 "habilitó.")
        + parrafo("Qué avisos hay y qué dicen lo define Gerencia en Voltia PM (Administración → Avisos "
                  "automáticos); en WhatsApp, cada texto lo aprueba antes Meta, la empresa dueña de WhatsApp.",
                  margen=14, tamano=14)
        + subtitulo("Lo que Experiencia Solar tiene que saber", margen=22, tamano=19)
        + numerados([
            "<strong>Queda en el historial del cliente</strong> como \"Aviso automático\", con el texto que le "
            "llegó. Antes de escribirle se mira el historial: si el aviso ya salió, no se le manda lo mismo a mano.",
            "<strong>Si el aviso deja hecho un paso del recorrido, ese paso aparece tildado solo.</strong> Por "
            "ejemplo, el de avisar la fecha confirmada, si ese aviso está activo.",
            "<strong>No reemplaza a la persona.</strong> Si el cliente contesta, contesta Experiencia Solar como "
            "siempre. Lo que no está en un aviso automático se sigue mandando con el mensaje modelo.",
            "<strong>Si al cliente le falta el celular o el mail en el proyecto, el aviso no sale.</strong> Queda "
            "registrado como \"no se mandó\" con el motivo: una razón más para tener los datos completos.",
        ], margen=12)
        + subtitulo("Los mensajes de WhatsApp que vienen", margen=24, tamano=19)
        + parrafo("El 15 de noviembre de 2026 la Dirección dejó definidos los textos de los avisos de todo el "
                  "recorrido, desde el acceso al portal hasta los mantenimientos. <strong>Todavía no están "
                  "activos</strong>: salen cuando se conecte el número de WhatsApp y se programen sus condiciones, "
                  "y cada uno se suma a este manual cuando se active. Lo que ya está decidido y cambia el trabajo "
                  "sigue en la hoja siguiente.", margen=10, tamano=14),
        p))

    nueva("AvisosAutomaticos2.dc.html", "29b · Los mensajes de WhatsApp que vienen", lambda p: pagina(
        "Los mensajes de WhatsApp que vienen",
        kicker("CAPÍTULO 9 · LOS AVISOS QUE SALEN SOLOS")
        + titulo("Los mensajes de WhatsApp que vienen", tamano=30)
        + bajada("Definidos el 15 de noviembre de 2026, <strong>todavía no activos</strong>. Lo que ya está "
                 "decidido y cambia el trabajo:")
        + numerados([
            "<strong>Ningún aviso automático sale antes de la bienvenida.</strong> La bienvenida la sigue mandando "
            "el responsable de Experiencia Solar, que es quien se presenta como la persona que acompaña al "
            "cliente. Lo que pase antes queda esperando.",
            "<strong>En lo que puede avisar una persona, la persona va primero.</strong> El recordatorio de la "
            "obra y los avisos de cambio de fecha salen solos solo si Experiencia Solar no le escribió antes al "
            "cliente: en un cambio de fecha tiene 24 horas para avisarle con el motivo.",
            "<strong>Los videos y las fotos van en un mensaje aparte</strong>, uno o dos minutos después del "
            "texto, para que el cliente entienda primero de qué se trata. Cada video queda además en la sección "
            "Videos del portal.",
            "<strong>El tono:</strong> en plural, de parte de Voltia; sin el signo de pregunta de apertura; \"la "
            "instalación\" y no \"tu casa\"; sin nombres internos como \"consulta\"; y solo lo que es cierto en "
            "cualquier caso, porque el aviso no sabe si la obra se hizo antes de que UTE aprobara.",
            "<strong>La alerta de la planta</strong> por WhatsApp queda en espera hasta afinar la mesa de Soporte.",
        ], margen=22),
        p))

    nueva("WhatsAppGeneral.dc.html", "29c · El WhatsApp general dentro de Voltia PM", lambda p: pagina(
        "El WhatsApp general dentro de Voltia PM",
        kicker("CAPÍTULO 9 · SIGUE")
        + titulo("El WhatsApp general dentro de Voltia PM", tamano=30)
        + bajada("El número general de Voltia, el que tiene el cliente para escribir, se usa también desde "
                 "Voltia PM, en <strong>Experiencia Solar → WhatsApp</strong>. El número sigue andando en el "
                 "celular como siempre; lo que se escribe en un lado aparece en el otro.")
        + aviso("<strong>Lo ve y lo usa solo el responsable de Experiencia Solar</strong> (y la Dirección, que "
                "puede entrar a cualquier número). Los demás del área no ven la pestaña WhatsApp ni la tarjeta de "
                "WhatsApp de la ficha. Si el responsable falta, lo cubre la Dirección.", "clave", margen=20)
        + subtitulo("La bandeja", margen=22, tamano=19)
        + parrafo("Se ve y se usa igual que WhatsApp Web. A la izquierda, las conversaciones, la más nueva "
                  "arriba, con el nombre del cliente y un círculo con sus iniciales cuando su celular está "
                  "cargado en la ficha; si no, solo el número. Un círculo verde dice cuántos mensajes sin leer "
                  "hay, y la marca roja <strong>Sin contestar</strong>, que el último del cliente no tuvo "
                  "respuesta. Arriba, los filtros <em>Todos</em>, <em>No leídos</em> y <em>Sin contestar</em>. A "
                  "la derecha, la conversación, con los tildes de entregado y leído. Para escribirle a alguien sin "
                  "conversación, se escribe su número en el buscador. En el celular, primero la lista y al tocar "
                  "un chat se abre a pantalla completa.", margen=8, tamano=14)
        + parrafo("<strong>Qué se le puede mandar.</strong> Si el cliente escribió en las últimas 24 horas, texto "
                  "libre, como en el celular. Si pasó más tiempo, WhatsApp solo deja mandar un <strong>mensaje "
                  "aprobado por Meta</strong> (lo que la pantalla llama \"plantilla\"): es una regla de WhatsApp, "
                  "no de Voltia.", margen=12, tamano=14)
        + parrafo("<strong>Cuando escribe desde otro número</strong> (un familiar, la empresa), la conversación "
                  "aparece solo con el número: con <strong>Asociar a un cliente</strong> (el ícono de enlace "
                  "arriba del chat) se elige de quién es, y desde ahí se ve en su ficha. <strong>Cuando no hace "
                  "falta contestar</strong> (un \"gracias\", un \"ok\"), <strong>No hace falta contestar</strong> "
                  "saca la marca roja; vuelve si el cliente escribe de nuevo.", margen=12, tamano=14),
        p))

    nueva("WhatsAppGeneral2.dc.html", "29d · El WhatsApp en la ficha", lambda p: pagina(
        "El WhatsApp en la ficha del cliente",
        kicker("CAPÍTULO 9 · EL WHATSAPP GENERAL")
        + titulo("El WhatsApp en la ficha del cliente", tamano=30)
        + numerados([
            "Al lado del teléfono hay un botón <strong>WhatsApp</strong> que abre su conversación.",
            "La tarjeta <strong>WhatsApp</strong> muestra los últimos mensajes.",
            "<strong>Si el cliente escribió y nadie le contestó</strong>, la tarjeta lo dice en rojo (\"Escribió "
            "hace 3 h y nadie le contestó\", con su mensaje) y arriba de la ficha aparece la marca "
            "<strong>WhatsApp sin contestar</strong>. Se contesta en el día, igual que un reclamo.",
        ], margen=22)
        + subtitulo("Lo que queda en el historial", margen=28, tamano=19)
        + parrafo("El primer mensaje del día que se le manda al cliente desde Voltia PM queda en su historial "
                  "como contacto, así que <strong>cuenta para la cadencia</strong>.", margen=10)
        + aviso("Lo que se le escribe <strong>desde el celular no queda en el historial</strong>: si fue un "
                "contacto importante, se registra a mano.", "ojo", margen=18)
        + aviso("<strong>Mandar un mensaje desde la bandeja no deja hecho ningún paso del recorrido.</strong> "
                "Para eso siguen los mensajes modelo.", "clave", margen=16),
        p))

    nueva("Reclamos.dc.html", "30 · Reclamos", lambda p: pagina(
        "Reclamos",
        kicker("CAPÍTULO 10")
        + titulo("Reclamos")
        + f'  <div style="margin-top: 24px; padding: 26px 28px; background: {ROJO}; border-radius: 12px">\n'
          f'    <p style="margin: 0; font-family: {SANS}; font-size: 30px; font-weight: 700; line-height: 1.2; '
          f'color: #ffffff; letter-spacing: -.6px">Respuesta el mismo día hábil, siempre.</p>\n'
          f'    <p style="margin: 12px 0 0; font-size: 16px; line-height: 1.55; color: #f6dad6">'
          f'Aunque sea "lo estoy viendo, te confirmo mañana". <strong style="color: #ffffff; font-weight: 600">'
          f'La solución puede demorar; el cliente nunca queda sin respuesta.</strong></p>\n  </div>\n'
        + subtitulo("Por dónde entran", margen=30)
        + tabla(["VÍA", "QUÉ PASA"],
                [["Portal del cliente", "Queda registrado, <strong>avisa a Experiencia Solar en el momento</strong> "
                  "en la campanita de Voltia PM y "
                  "<strong>aparece en el correo de la mañana</strong> si no se respondió"],
                 ["WhatsApp", "Es por donde entra la mayoría hoy. Lo que llega al número general se ve en "
                  "Voltia PM (Experiencia Solar → WhatsApp), y la ficha avisa si nadie le contestó; pero <strong>no "
                  "es un reclamo registrado</strong>: hay que abrirlo como ticket. Lo que llega al celular de "
                  "otra persona no se ve en ningún lado"]],
                anchos=[170, None], margen=16)
        + aviso("<strong>Un reclamo cuenta como sin responder</strong> cuando está abierto, lo abrió el "
                "cliente desde el portal y no tiene ningún comentario de alguien de Voltia. Eso es lo que "
                "mide el compromiso del mismo día — y por eso <strong>el reclamo que entra por WhatsApp y "
                "no se abre como ticket no se mide en ningún lado</strong>.", "ojo", margen=22)
        + subtitulo("Estados de un ticket", margen=26, tamano=20)
        + f'  <div style="display: flex; gap: 8px; align-items: center; margin-top: 14px; flex-wrap: wrap">\n'
        + "".join(
            f'    <span style="font-family: {SANS}; font-size: 13px; font-weight: 600; color: {NEGRO}; '
            f'background: {AZUL_FONDO}; padding: 8px 14px; border-radius: 6px">{e}</span>'
            f'{"<span style=\"color: " + GRIS_CLARO + "\">→</span>" if i < 4 else ""}\n'
            for i, e in enumerate(["Abierto", "Derivado", "En progreso", "Resuelto", "Cerrado"]))
        + "  </div>\n"
        + aviso("<strong>Derivar no es responder.</strong> Si un reclamo se deriva a Ingeniería, el cliente "
                "igual tiene que recibir una respuesta ese día: \"ya lo estamos viendo con el equipo "
                "técnico\".", "duro", margen=22),
        p))

    nueva("TicketsACargo.dc.html", "30b · Quién tiene cada ticket", lambda p: pagina(
        "Quién tiene cada ticket",
        kicker("CAPÍTULO 10")
        + titulo("Quién tiene cada ticket: el área y la persona")
        + bajada("Todo ticket está <strong>en un área</strong>, y dentro del área puede tener <strong>una persona "
                 "a cargo</strong> o quedar para toda el área hasta que alguien lo tome.")
        + tabla(["DATO", "CÓMO FUNCIONA"],
                [["El área", "Experiencia Solar mientras no se deriva, o Ingeniería u Operaciones"],
                 ["La persona", "Se cambia en el ticket, con <strong>Área</strong>, <strong>A cargo</strong> y "
                  "<strong>Asignar</strong>. Si se elige a alguien de otra área, el ticket pasa solo a esa área"],
                 ["El aviso", "A quien se lo asignan le llega un aviso"],
                 ["Los de cada uno", "En la lista de tickets, <strong>Asignados a mí</strong>"]],
                anchos=[150, None], margen=24)
        + parrafo("También se puede pedir desde el chat de Claude: <em>\"pasale el ticket de tal cliente a tal "
                  "persona, con prioridad alta\"</em>.", margen=22),
        p))

    nueva("Encuestas.dc.html", "31 · Encuestas de satisfacción", lambda p: pagina(
        "Encuestas de satisfacción",
        kicker("CAPÍTULO 11")
        + titulo("Encuestas de satisfacción")
        + bajada("Las genera el sistema solo y aparecen en el portal del cliente. Tres preguntas cada una, "
                 "y <strong>solo la primera es obligatoria</strong>: con una tasa de respuesta baja, sumar "
                 "fricción sería contraproducente.")
        + tabla(["ENCUESTA", "CUÁNDO SE DISPARA"],
                [["Instalación", "Al cerrarse la etapa de obra"],
                 ["Habilitación", "Al finalizar el trámite UTE"],
                 ["Aniversario", "En cada aniversario de la puesta en marcha"]],
                anchos=[170, None], margen=24)
        + subtitulo("Qué pregunta cada una", margen=26, tamano=20)
        + tabla(["", "INSTALACIÓN", "HABILITACIÓN", "ANIVERSARIO"],
                [["1", "Conformidad general", "Experiencia general", "Conformidad del año"],
                 ["2", "Claridad del proceso", "Acompañamiento en la espera", "Si nos recomendaría"],
                 ["3", "El equipo el día de la obra", "Claridad al encender", "Respuesta cuando necesitó algo"]],
                anchos=[26, None, None, None], margen=14)
        + aviso("La <strong>pregunta 2 de habilitación</strong> es la única de las nueve que evalúa el "
                "acompañamiento, o sea el trabajo de Experiencia Solar. Las otras evalúan a la empresa y al "
                "servicio.", "clave", margen=20)
        + subtitulo("Nota baja", margen=24, tamano=20)
        + parrafo("Es <strong>cualquiera</strong> de las tres en el umbral o por debajo (por defecto 3 "
                  "estrellas o menos, configurable). Genera un aviso a Experiencia Solar, y <strong>cada "
                  "nota baja genera el suyo</strong>: un cliente reiteradamente disconforme no se silencia "
                  "después del primero.", margen=10)
        + aviso("<strong>El sistema no le avisa al cliente que tiene una encuesta.</strong> Por eso hay un "
                "paso del recorrido para eso. Sin ese aviso, la encuesta se queda en el portal sin que "
                "nadie la vea — y si además no tiene el acceso creado, no puede ni entrar.", "duro",
                margen=22),
        p))

    nueva("Mantenimientos.dc.html", "32 · Mantenimientos", lambda p: pagina(
        "Mantenimientos y el acompañamiento largo",
        kicker("CAPÍTULO 12")
        + titulo("Mantenimientos y el acompañamiento largo")
        + bajada("El contrato incluye <strong>mantenimiento anual sin cargo los primeros 2 años</strong>.")
        + aviso("<strong>Los dos gratis los propone Voltia</strong>, sin esperar a que el cliente los pida: "
                "se le ofrece una fecha y se confirma con él, como cualquier visita. Experiencia Solar la coordina con el cliente y la visita la hace "
                "<strong>Operaciones</strong>, igual que las de soporte cuando algo falla. Y antes de que venza el "
                "segundo año se le recuerda la condición de la voladura: sin un mantenimiento en el último "
                "año, no hay cobertura.", "clave", margen=22)
        + subtitulo("Cómo funciona hoy", margen=26)
        + parrafo("El sistema calcula y muestra <strong>cuándo cumple años</strong> cada instalación (en la "
                  "ficha, \"Próximo mantenimiento\"), pero <strong>no agenda solo ni avisa cuando se "
                  "vence</strong>. Es una decisión: que agende solo visitas sin que nadie las confirme choca "
                  "con <strong>si no está agendado, no vamos</strong>. La iniciativa es de Voltia; la "
                  "confirmación, del cliente.", margen=10)
        + parrafo("A los clientes que se cargaron de la planilla anterior a Voltia PM, que no tienen fecha de "
                  "habilitación, <strong>el aniversario se les cuenta desde la fecha de entrega de la obra</strong>: "
                  "así también les aparece el próximo mantenimiento y les llega la encuesta de aniversario.",
                  margen=12, tamano=14)
        + aviso("<strong>Este es el capítulo más corto y el que cubre más tiempo.</strong> Las etapas 1 a 3 "
                "cubren unos meses; esto cubre los 25 años que siguen. Es donde hay más para construir.",
                "clave", margen=22),
        p))

    nueva("Monitoreo.dc.html", "32a · Monitoreo diario", lambda p: pagina(
        "Monitoreo diario",
        kicker("CAPÍTULO 12 · SIGUE")
        + titulo("Monitoreo diario", tamano=34)
        + parrafo("El sistema revisa todos los días que las plantas estén generando. Es lo que permite "
                  "prometerle al cliente que <strong>si su planta deja de generar nos enteramos "
                  "nosotros</strong>.", margen=10)
        + aviso("Y la promesa tiene una consecuencia: <strong>cuando el monitoreo detecta una falla, se "
                "contacta al cliente antes de que llame él</strong>. Si el primero en enterarse de la luz "
                "roja es el cliente, el monitoreo no sirvió.", "duro", margen=18)
        + parrafo("También avisa cuando <strong>el medidor quedó al revés o mal conectado</strong> (la planta "
                  "figura exportando más de lo que generó): desde afuera parece sana, pero sus reportes salen "
                  "mal. Ese aviso va a Operaciones.", margen=14, tamano=14)
        + parrafo("<strong>Analizar una planta desde el chat.</strong> En el chat de Claude conectado a Voltia "
                  "PM se pregunta en palabras comunes (<em>\"¿cómo viene la planta de…?\"</em>) y muestra la "
                  "generación día por día contra las demás plantas, la forma del día y el inversor y el "
                  "medidor en el momento. Sirve para contestarle al cliente con datos y darle a Operaciones "
                  "una pista antes de una visita: es una pista, no un diagnóstico.", margen=12, tamano=14)
        + parrafo("En los inversores Growatt, el chat trae además <strong>el registro de alarmas</strong> (qué "
                  "fallas tuvo en los últimos meses, cuántas veces y qué días) y <strong>el detalle cada 5 "
                  "minutos</strong>, con un Excel para bajar: las horas en falla habiendo sol, cuánto da cada "
                  "entrada de paneles, el aislamiento y la hora exacta en que dejó de comunicar. Así se explica, "
                  "por ejemplo, el cliente que dice \"arranca tarde a la mañana\": el inversor se queda en falla "
                  "por <strong>aislamiento bajo</strong> hasta que se seca el rocío.", margen=12, tamano=14)
        + parrafo("Si el cliente no tiene la planta asociada, el chat <strong>la busca entre las plantas sin "
                  "vincular y la vincula</strong>, con la confirmación de quien pregunta (cada 15 días Voltia PM "
                  "asocia sola las que se llaman exactamente igual que un cliente; las que no puede, le llegan "
                  "por mail a Gerencia). Y cuando hay que mandar a alguien, <strong>abre el ticket de "
                  "soporte</strong> y lo pasa a Operaciones: el título y la descripción los ve el cliente en el "
                  "portal, así que van en palabras para él; lo técnico va en la nota interna. Experiencia Solar "
                  "coordina la visita con el cliente.", margen=12, tamano=14),
        p))

    nueva("PlanGranizo.dc.html", "32b · Plan de Protección contra Granizo", lambda p: pagina(
        "Plan de Protección contra Granizo",
        kicker("CAPÍTULO 12.1")
        + titulo("El Plan de Protección contra Granizo", tamano=34)
        + bajada("USD 12 por panel por año, IVA incluido. Si el granizo le rompe paneles, Voltia se los repone "
                 "con todo incluido. Sólo paneles, siempre todos los paneles. El vandalismo se suma si el cliente "
                 "lo elige, al mismo precio.")
        + aviso("<strong>No es un seguro, y no se le dice así.</strong> Decís plan, condiciones del plan, "
                "anualidad y daño por granizo. Nunca seguro, póliza, prima, siniestro ni asegurado.", "duro",
                margen=18)
        + subtitulo("Cómo se adhiere", margen=22, tamano=20)
        + numerados([
            "Con <strong>Condiciones y Anexo A</strong> (ficha del cliente, o subetapa Contrato del Onboarding) "
            "sale un solo PDF con el Anexo A completo. Revisás los datos, generás y se lo mandás.",
            "Das de alta el plan: <strong>nueva</strong> si se adhiere con la obra (sin carencia) o "
            "<strong>existente</strong> (cubre 30 días después del primer pago).",
            "Se activa con <strong>el Anexo A firmado y la primera anualidad paga</strong>. Subís la hoja firmada "
            "y marcás el cobro con la fecha real del pago.",
            "Instalación existente: pedile <strong>fotos actuales de los paneles</strong> y subilas. Son la única "
            "prueba si aparece un daño previo.",
        ], margen=12)
        + subtitulo("Cómo se sigue", margen=22, tamano=20)
        + parrafo("<strong>El nombre en rojo es tu aviso:</strong> falta un mes o menos para vencer, venció sin "
                  "pago o quedó suspendido. La anualidad siguiente se genera sola 30 días antes; cuando se pone "
                  "en rojo, le avisás el vencimiento. Con más de <strong>15 días</strong> de atraso queda "
                  "suspendido, y si paga después corre una nueva carencia. Voltia PM te avisa por la campana y en el "
                  "correo de la mañana, pero <strong>al cliente le escribís vos</strong>: en la ficha está "
                  "<strong>Avisar al cliente</strong>, con el mensaje listo.", margen=8, tamano=14)
        + parrafo("<strong>El cliente ve su plan en el portal</strong>, en Documentos: el estado, desde y hasta "
                  "cuándo está protegido, cuántos paneles cubre, cuánto sale por año y el próximo pago, con el "
                  "Anexo A firmado y las condiciones. Sale de lo que se carga en la pestaña Plan granizo: si el "
                  "Anexo A no está subido, el portal le dice que todavía no está cargado. No reemplaza el aviso "
                  "de vencimiento.", margen=8, tamano=14)
        + parrafo("Las ampliaciones de Voltia se suman desde su puesta en marcha, con cobro proporcional. Si se "
                  "cambia el inversor, actualizás el número de serie. La baja no reintegra la anualidad en curso "
                  "y cubre hasta el fin del período pago.", margen=8, tamano=14),
        p))

    nueva("PlanGranizoDanio.dc.html", "32c · Cuando graniza", lambda p: pagina(
        "Cuando graniza",
        kicker("CAPÍTULO 12.1 · PLAN DE GRANIZO")
        + titulo("Cuando graniza", tamano=34)
        + bajada("El cliente avisa por WhatsApp o correo con el formulario del Anexo B y fotos.")
        + numerados([
            "<strong>Registrás el daño el mismo día</strong> (Registrar daño, en el plan) y le respondés ese "
            "mismo día hábil. Si la tormenta pegó en muchas obras, marcás <strong>evento masivo</strong>.",
            "<strong>Chequeo:</strong> Voltia PM te dice si ese día el plan cubría y si el aviso llegó fuera de "
            "plazo (más de 10 días hábiles).",
            "<strong>Inspección en sitio</strong> dentro de 10 días hábiles del aviso: fecha y lo que se vio.",
            "<strong>Confirmación por escrito</strong> al cliente: cuántos paneles se reponen y la fecha.",
            "<strong>Reposición</strong> dentro de 30 días de la inspección (60 si es evento masivo): fecha, "
            "paneles y costo real. Cada panel se repone una vez por año como máximo.",
            "<strong>Si algo no se repone</strong>, elegís la causal: cada una cita la sección de las "
            "condiciones, que es lo que le decís al cliente.",
        ], margen=16)
        + aviso("Cada daño muestra cuánto queda para inspeccionar o reponer, y se pone en rojo si se pasó el "
                "plazo.", "clave", margen=22)
        + aviso("<strong>La plata del plan no es ganancia:</strong> es la reserva para reponer cuando una tormenta "
                "pega en varias obras el mismo día. En Finanzas va en una línea propia.", "ojo", margen=16)
        + parrafo("<strong>Cuándo escalar:</strong> quién inspecciona y repone está por definir; mientras tanto, "
                  "a Operaciones.", margen=18, tamano=14),
        p))

    existente("ReglasDuras.dc.html", "33 · Las once reglas duras")
    existente("SaleMal.dc.html", "34 · Cuando algo sale mal")

    # ── Anexos ───────────────────────────────────────────────────────────────
    nueva("AnexoReferentes.dc.html", "35 · Anexo B · La tabla de referentes", lambda p: pagina(
        "Anexo B · La tabla de referentes",
        kicker("ANEXO B")
        + titulo("La tabla de referentes que ve el cliente")
        + bajada("Se entrega en la bienvenida. Se presenta como <strong>\"este es tu equipo\"</strong>, nunca "
                 "como \"estas son nuestras áreas\".")
        + f'  <div style="margin-top: 28px; padding: 28px 30px; border: 2px solid {AZUL}; border-radius: 12px">\n'
          f'    <div style="font-family: {SANS}; font-size: 22px; font-weight: 700; color: {NEGRO}; '
          f'margin-bottom: 18px">Tu equipo en Voltia</div>\n'
          f'    <table style="width: 100%; border-collapse: collapse">\n'
          f'      <tr><td style="padding: 12px 14px 12px 0; border-bottom: 1px solid {BORDE}; font-size: 15px; '
          f'line-height: 1.45; color: {TEXTO}">Horarios y accesos el día de la obra</td>'
          f'<td style="padding: 12px 0; border-bottom: 1px solid {BORDE}; font-size: 15px; font-weight: 600; '
          f'color: {NEGRO}; width: 230px">[capataz] — [teléfono]</td></tr>\n'
          f'      <tr><td style="padding: 12px 14px 12px 0; font-size: 15px; line-height: 1.45; color: {TEXTO}">'
          f'Todo lo demás: cómo viene tu instalación, fechas, el trámite, cualquier duda</td>'
          f'<td style="padding: 12px 0; font-size: 15px; font-weight: 600; color: {NEGRO}">'
          f'[referente] — [teléfono]</td></tr>\n'
          f'    </table>\n'
          f'    <p style="margin: 18px 0 0; font-size: 16px; font-weight: 600; color: {AZUL}">'
          f'Si no sabés a quién, escribile a [referente].</p>\n  </div>\n'
        + aviso("<strong>Esta tabla no puede usarse jamás para rebotar</strong> a un cliente que preguntó en "
                "el lugar equivocado. Si le escribe al capataz algo que no es de obra, el capataz lo "
                "resuelve internamente: no lo manda a otro lado.", "duro", margen=28)
        + parrafo("La tabla <strong>orienta</strong>, no reparte responsabilidades. Por eso cierra con \"ante "
                  "la duda, escribime a mí\": el cliente nunca tiene que adivinar de quién es su problema.",
                  margen=22),
        p))

    nueva("AnexoGlosario.dc.html", "36 · Anexo C · Glosario", lambda p: pagina(
        "Anexo C · Glosario",
        kicker("ANEXO C")
        + titulo("Glosario")
        + bajada("Las palabras que se usan en Voltia PM y en este manual, y que no siempre significan lo que "
                 "parece.")
        + tabla(["TÉRMINO", "QUÉ ES"],
                [["Generador", "El cliente, una vez que su instalación existe. Es como lo llama UTE y como "
                  "lo llama Voltia PM."],
                 ["E1 / E2 / E3", "Las tres etapas del recorrido del cliente. <strong>No son las etapas del "
                  "proyecto.</strong>"],
                 ["Cadencia", "Los días hábiles sin contacto a partir de los cuales un cliente se marca, con un "
                  "día de margen (\"toca hoy\"). "
                  "E1 y E2: 5; E3 no tiene. <strong>Es una alarma interna, no una promesa al cliente.</strong>"],
                 ["Paso", "Un hito de acompañamiento del recorrido. Algunos tienen plazo. "
                  "<strong>Vencer no bloquea.</strong>"],
                 ["Novedad", "Pasó algo en el proyecto después del último contacto registrado: hay algo "
                  "que contarle. No quiere decir que el cliente haya hecho algo."],
                 ["Pendiente", "En el correo de la mañana: tiene plazo y ya se venció. Lo único obligatorio "
                  "del día."],
                 ["Fuera de cadencia", "Más días hábiles sin contacto que los de su etapa. Solo E1 y E2: "
                  "los habilitados no entran. Puede tener novedad o no: son cosas independientes."],
                 ["\"Ya lo vi\"", "Apaga el punto de novedad cuando al cliente no le importa lo que pasó. "
                  "<strong>No cuenta como contacto.</strong>"],
                 ["Regla de Oro", "El aviso de habilitación dentro de 24-48 horas."],
                 ["Traspaso", "El pase formal de trabajo entre áreas dentro del sistema."],
                 ["Ticket", "Un reclamo o consulta registrado, con estado y responsable. En el portal, el "
                  "cliente lo ve como <strong>reclamo</strong> (<em>Mis reclamos</em>): con el cliente se dice "
                  "siempre \"reclamo\", nunca \"ticket\"."],
                 ["Portal", "La vista que tiene el cliente: su planta, el trámite, documentación, reportes, "
                  "reclamos y encuestas."]],
                anchos=[160, None], margen=26),
        p))

    nueva("AnexoDecisiones.dc.html", "37 · Anexo D · Qué se decidió no hacer", lambda p: pagina(
        "Anexo D · Qué se decidió no hacer",
        kicker("ANEXO D")
        + titulo("Qué se decidió no hacer")
        + bajada("Es la parte que más se consulta cuando algo no aparece donde uno lo busca: antes de pensar que falta, conviene ver si no se decidió así a propósito.")
        + numerados(["<strong>El sistema le escribe al cliente solo con los avisos automáticos que define "
                     "Gerencia</strong> (cap. 9, desde el 29-10-2026) y con el reporte mensual de generación. Toda "
                     "otra comunicación saliente la hace una persona; el sistema arma el mensaje y recuerda "
                     "cuándo. Hasta el 29-10-2026 la regla era que no le escribía nunca por su cuenta. Vale "
                     "también para el plan de granizo: el aviso de vencimiento lo manda Experiencia Solar.",
                     "<strong>El sistema no agenda los mantenimientos solo.</strong> La iniciativa es de "
                     "Voltia, pero la fecha la confirma una persona con el cliente.",
                     "<strong>No hay check de \"contacto semanal\".</strong> El cumplimiento se calcula "
                     "desde las interacciones registradas, no se declara tildando una casilla.",
                     "<strong>El acompañamiento salió del pipeline del proyecto.</strong> Nadie lo usaba: "
                     "eran casillas que se tildaban una vez y quedaban tildadas para siempre.",
                     "<strong>\"Ya lo vi\" no cuenta como contacto.</strong> Apaga el punto pero los días sin "
                     "contacto siguen corriendo: \"lo miré\" no es \"le hablé\".",
                     "<strong>Las señales son de todos.</strong> Si alguien apaga el punto, se apaga para "
                     "todos; quién hizo qué, está en el historial.",
                     "<strong>Se retiró el paso \"Repaso de garantías\" de E3.</strong> No se hacía: la "
                     "garantía ya está en el contrato firmado. Primero que funcione bien lo que ya está "
                     "definido."], margen=14),
        p))

    nueva("AnexoQueFalta.dc.html", "38 · Anexo D · Qué falta", lambda p: pagina(
        "Anexo D · Qué falta",
        kicker("ANEXO D, SEGUNDA PARTE")
        + titulo("Qué falta")
        + bajada("Lo que se sabe que no está, y que no se decidió dejar afuera: está pendiente.")
        + numerados(["<strong>Los accesos al portal de los clientes nuevos no se crean solos.</strong> Desde el "
                     "6 de noviembre de 2026 todos los clientes que ya estaban tienen el suyo; a los nuevos se les "
                     "crea uno por uno desde la ficha. Un cliente tiene un solo acceso: todavía no se puede sumar "
                     "el de otra persona de la familia o de la empresa.",
                     "<strong>Los mails que se le mandan al cliente no cuentan como contacto</strong> en el "
                     "historial: hay que registrarlos aparte.",
                     "<strong>Los mantenimientos no tienen alerta de próximo ni de vencido</strong>, solo la "
                     "cuenta de cuánto falta, y ningún aviso le propone al cliente el mantenimiento pago desde el "
                     "tercer año.",
                     "<strong>No hay métricas de satisfacción</strong> consolidadas ni antigüedad de reclamos.",
                     "<strong>El portal no muestra el estado ni la fecha de obra</strong>, que es lo primero "
                     "que el cliente querría ver ahí.",
                     "<strong>Ingeniería y Tramitación no tienen dónde comentar</strong>, y sólo la ficha del "
                     "cliente muestra el historial completo."], margen=14),
        p))


    # ── Anexo E · las preguntas de los clientes ──────────────────────────────
    nueva("AnexoFAQ.dc.html", "Anexo E · Preguntas frecuentes", lambda p: pagina(
        "Anexo E · Las preguntas que hacen los clientes",
        kicker("ANEXO E")
        + titulo("Las preguntas que hacen los clientes")
        + bajada("La respuesta oficial de Voltia a los temas que los clientes preguntan de verdad, para que "
                 "armes el mensaje <strong>sin inventar política</strong>. Si aparece un tema nuevo, se agrega.")
        + subtitulo("Cada tema tiene cuatro partes", margen=20, tamano=18)
        + numerados(["<strong>Cómo lo puede preguntar el cliente</strong> — las variantes, para reconocer el tema.",
                     "<strong>Qué explicar</strong> — los puntos clave. No hay mensaje armado.",
                     "<strong>Política</strong> — lo que Voltia hace y no hace. Es lo que manda.",
                     "<strong>Escalar</strong> — si no se resuelve en Experiencia Solar, a quién va."], margen=12)
        + aviso("<strong>Si el cliente pregunta, el proceso falló en avisarle a tiempo.</strong> Cada consulta se "
                "registra en su historial con el motivo <strong>Consulta</strong>, aunque se resuelva en el "
                "momento. La meta es que las consultas por instalación tiendan a cero.", "duro", margen=18)
        + subtitulo("Reglas generales", margen=20, tamano=18)
        + numerados(["Antes de contestar, mirá la ficha: etapa, trámite UTE, último contacto.",
                     "Si podría haberlo resuelto solo, <strong>enseñale el camino</strong>. Educar sin retar.",
                     "<strong>Nombres fijos:</strong> \"el portal de Voltia\" y \"la aplicación de tu inversor\". "
                     "Nunca \"la app\" a secas.",
                     "Con UTE, <strong>rangos, nunca fechas exactas</strong>. Canal por defecto: WhatsApp.",
                     "Si el caso no está acá, <strong>no se improvisa</strong>: se consulta y se agrega. Lo "
                     "marcado <strong>A CONFIRMAR</strong> todavía no es política cerrada."], margen=12),
        p))

    # Los veinte temas se reparten en hojas según lo que MIDE cada uno, dibujado
    # con las fuentes reales (alturas-temas.json, lo produce medir-temas.mjs). La
    # primera versión estimaba la altura y se equivocó: los temas desbordaron la
    # hoja y taparon el pie. Si se cambia el texto de un tema, hay que volver a
    # medir antes de regenerar.
    alturas = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "alturas-temas.json")))
    # Lo que queda libre en la hoja: 1123 menos los márgenes (72 + 56), el pie
    # (~34), el rótulo de arriba y su aire (~35), y un margen de seguridad.
    DISPONIBLE = 1123 - 72 - 56 - 34 - 35 - 30
    SEPARADOR = 37      # la línea y el aire entre dos temas de la misma hoja
    hojas, actual, usado = [], [], 0
    for t in TEMAS_FAQ:
        alto = alturas[str(t[0])] + (SEPARADOR if actual else 0)
        if actual and usado + alto > DISPONIBLE:
            hojas.append(actual)
            actual, usado = [], 0
            alto = alturas[str(t[0])]
        actual.append(t)
        usado += alto
    if actual:
        hojas.append(actual)

    for nro_hoja, grupo in enumerate(hojas, 1):
        etapas = sorted({g[1] for g in grupo})
        rotulo = "ANEXO E · " + " / ".join(ETAPA_FAQ[e] for e in etapas)
        def hacer(p, grupo=grupo, rotulo=rotulo):
            cuerpo = kicker(rotulo) + '  <div style="margin-top: 16px"></div>\n' + "".join(
                tema(x[0], x[2], x[3], x[4], x[5], x[6], primero=(k == 0)) for k, x in enumerate(grupo))
            return pagina(f"Anexo E · temas {grupo[0][0]} a {grupo[-1][0]}", cuerpo, p)
        rango = f"tema {grupo[0][0]}" if len(grupo) == 1 else f"temas {grupo[0][0]}–{grupo[-1][0]}"
        nueva(f"AnexoFAQ{nro_hoja}.dc.html", f"Anexo E · {rango}", hacer)

    # ── Anexo F · Las pantallas ──────────────────────────────────────────────
    # El manual se lee lejos de la computadora, así que las pantallas van todas
    # juntas al final: el que nunca entró a la app ve de qué se le está
    # hablando, y el que ya trabaja en ella puede saltearlo entero.
    for archivo, titulo_board, args in [
        ("AnexoPantallaFicha.dc.html", "Anexo F · La ficha del cliente", dict(
            titulo="La ficha del cliente",
            bajada="La pantalla donde pasa casi todo el trabajo de Experiencia Solar. Es <strong>una "
                   "sola</strong>: a la izquierda el recorrido y los pasos, a la derecha el historial y el "
                   "cuadro para registrar el contacto.",
            url=IMG.FICHA_CLIENTE,
            epigrafe="Se entra desde <strong>Experiencia Solar → Generadores</strong>, haciendo clic en el "
                     "nombre del cliente.")),
        ("AnexoPantallaPasos.dc.html", "Anexo F · Los pasos de la etapa", dict(
            titulo="Los pasos de la etapa",
            bajada="Cada etapa trae su lista de pasos. Los <strong>resaltados</strong> son los que tienen "
                   "plazo y mueven el semáforo; el resto se tildan igual, pero no vencen.",
            url=IMG.RECORRIDO_ETAPAS,
            epigrafe="El botón <strong>Plantillas</strong>, arriba a la derecha, abre los mensajes modelo de "
                     "esa etapa. <strong>Completar los N</strong> sirve para ponerse al día, no para saltear "
                     "trabajo.",
            ancho="88%")),
        ("AnexoPantallaReglaOro.dc.html", "Anexo F · La Regla de Oro", dict(
            titulo="El paso de la Regla de Oro",
            bajada="Así se ve la etapa 2 en la ficha de alguien que ya tiene la obra hecha y espera a UTE. "
                   "El paso resaltado es el que tiene <strong>plazo en horas</strong>.",
            url=IMG.PASOS_E2,
            epigrafe="La alerta se apaga sola al <strong>mandar la plantilla</strong> \"Ya podés encender\" o al "
                     "registrar el contacto de aviso de habilitación. También se puede tildar el paso; "
                     "destildarlo la vuelve a encender.")),
        ("AnexoPantallaPlantillas.dc.html", "Anexo F · Los mensajes modelo", dict(
            titulo="Los mensajes modelo",
            bajada="El texto ya escrito para cada paso. Se elige a la izquierda, se lee a la derecha y se "
                   "copia con el botón: <strong>es un piso de tono, no un texto obligatorio</strong>.",
            url=IMG.PLANTILLAS,
            epigrafe="Lo que está entre corchetes hay que completarlo antes de mandar. El tilde de "
                     "<strong>registrar el contacto en la bitácora</strong> viene marcado: si se deja, el "
                     "contacto queda anotado solo.")),
        ("AnexoPantallaUte.dc.html", "Anexo F · El trámite de UTE", dict(
            titulo="El trámite de UTE, hito por hito",
            bajada="Dentro de la ficha, el trámite se despliega con todos sus hitos y sus fechas. "
                   "<strong>Es exactamente lo que el cliente ve en su portal</strong>.",
            url=IMG.TRAMITE_UTE,
            epigrafe="Si el cliente pregunta en qué anda su trámite, se le lee de acá. No hace falta "
                     "consultarle nada a Tramitación.",
            ancho="86%")),
        ("AnexoPantallaPortal.dc.html", "Anexo F · El portal del cliente", dict(
            titulo="El portal, como lo ve el cliente",
            bajada="Conviene conocerlo de memoria: es lo que el cliente tiene abierto cuando escribe. Desde "
                   "el listado (el ojito) o desde la ficha (<strong>Ver como el cliente</strong>) se abre su "
                   "pantalla tal cual.",
            url=IMG.PORTAL_CLIENTE,
            epigrafe="El cliente ve su planta, el avance del trámite, sus reportes, sus reclamos y las encuestas. "
                     "<strong>No ve</strong> el historial interno ni los comentarios del equipo.")),
        ("AnexoPantallaReportes.dc.html", "Anexo F · Los reportes mensuales", dict(
            titulo="Los reportes mensuales",
            bajada="El tablero desde donde salen los reportes de generación. Cada generador tiene su fecha de "
                   "corte, así que no salen todos el mismo día. Voltia PM los manda solo a las 10; "
                   "<strong>Enviar pendientes</strong> queda para lo que no puede esperar.",
            url=IMG.REPORTES_FV,
            epigrafe="Los tres botones numerados marcan el orden: traer los datos, generar el PDF y recién "
                     "ahí enviar.")),
        ("AnexoPantallaListado.dc.html", "Anexo F · El listado de clientes", dict(
            titulo="El listado de clientes",
            bajada="La pantalla de la media hora de la mañana. Los clientes vienen <strong>agrupados por "
                   "etapa y ordenados por prioridad de contacto</strong>, no alfabéticamente.",
            url=IMG.LISTADO_CLIENTES,
            epigrafe="El triángulo de la izquierda marca al que tiene algo pendiente. La columna "
                     "<strong>último contacto</strong> dice hace cuántos días que nadie le escribe.")),
        ("AnexoPantallaCalendario.dc.html", "Anexo F · El calendario de obra", dict(
            titulo="El calendario de obra",
            bajada="Donde se agenda la instalación. Importa para el manual por una sola razón: "
                   "<strong>el plazo de avisar la fecha empieza a correr cuando la fecha se confirma acá</strong>.",
            url=IMG.CALENDARIO,
            epigrafe="La leyenda distingue la <strong>fecha tentativa</strong> de la <strong>confirmada</strong>. "
                     "La tentativa es interna: al cliente la fecha se le avisa recién cuando está confirmada.")),
    ]:
        nueva(archivo, titulo_board, lambda p, a=args: pagina_captura(numero=p, **a))

    # Registro de cambios: una entrada por versión, la más nueva arriba. Sale del
    # anexo del mismo nombre del .md (antes estaba copiado a mano acá y quedó
    # atrasado). Se reparte en hojas por largo del texto; la medición confirma.
    filas = registro_del_md()
    grupos, actual, usado = [], [], 0
    for f in filas:
        peso = 90 + len(f[2])  # el alto de una fila crece con su texto
        if actual and usado + peso > (2300 if not grupos else 2750):
            grupos.append(actual)
            actual, usado = [], 0
        actual.append(f)
        usado += peso
    if actual:
        grupos.append(actual)
    for k, grupo in enumerate(grupos):
        def hacer(p, grupo=grupo, k=k):
            cabeza = (kicker("ANEXO") + titulo("Registro de cambios")
                      + bajada("Qué se agregó o se modificó en cada versión del manual, la más nueva arriba.")
                      if k == 0 else kicker("ANEXO · REGISTRO DE CAMBIOS · CONTINÚA"))
            return pagina("Anexo · Registro de cambios", cabeza + tabla(
                ["VERSIÓN", "FECHA", "QUÉ SE AGREGÓ O MODIFICÓ"], grupo,
                anchos=[90, 130, None], margen=26 if k == 0 else 18), p)
        nueva(f"AnexoRegistro{'' if k == 0 else f'_{k + 1}'}.dc.html",
              "Anexo · Registro de cambios" + ("" if k == 0 else " (sigue)"), hacer)

    # La hoja de cierre está maquetada a mano, como la portada: la foto va a
    # sangre y no lleva el pie de las páginas de contenido.
    existente("Cierre.dc.html", "Cierre")

    return P


if __name__ == "__main__":
    destino = sys.argv[1] if len(sys.argv) > 1 else "."
    paginas = construir()
    carpeta = os.path.join(destino, "project")
    os.makedirs(carpeta, exist_ok=True)

    boards, orden, escritas = {}, [], 0
    for i, (archivo, titulo_board, html) in enumerate(paginas):
        if html is not None:
            with open(os.path.join(carpeta, archivo), "w", encoding="utf-8") as f:
                f.write(html)
            escritas += 1
        else:
            # Una hoja a mano: se copia de paginas-a-mano/ con el número del pie
            # corregido (el último <span>NN</span> de la hoja). Portada y cierre
            # no llevan número.
            origen = os.path.join(os.path.dirname(os.path.abspath(__file__)), "paginas-a-mano", archivo)
            if os.path.exists(origen):
                src = open(origen, encoding="utf-8").read()
                nums = list(re.finditer(r"<span>(\d{1,3})</span>", src))
                if nums:
                    m = nums[-1]
                    src = src[:m.start()] + f"<span>{i + 1}</span>" + src[m.end():]
                with open(os.path.join(carpeta, archivo), "w", encoding="utf-8") as f:
                    f.write(src)
        col, fila = i % 6, i // 6
        boards[archivo] = {"x": col * (ANCHO + 80), "y": fila * (ALTO + 120),
                           "w": ANCHO, "h": ALTO, "title": titulo_board, "paper": "a4"}
        orden.append(archivo)

    indice = {
        "v": 3,
        "createdOnFiles": {"v": 1, "at": "2026-09-25T02:40:00Z"},
        "title": "Manual de Posventa — Experiencia Solar",
        "launch": {"view": "canvas"},
        "pages": [],
        "designSystems": [],
        "boards": boards,
        "order": orden,
        "notes": {"muestra": {"x": 0, "y": -300,
                              "text": "Manual de Posventa — Experiencia Solar",
                              "kind": "title1", "maxW": 5164}},
    }
    with open(os.path.join(carpeta, "canvas.json"), "w", encoding="utf-8") as f:
        json.dump(indice, f, ensure_ascii=False, indent=2)

    print(f"{len(paginas)} páginas en el orden final · {escritas} generadas · "
          f"{len(paginas) - escritas} ya maquetadas a mano (solo se renumeran)")
