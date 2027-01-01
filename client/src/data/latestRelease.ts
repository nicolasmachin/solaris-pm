/**
 * Última release publicada — alimenta el cuadro "Novedades" del Dashboard.
 *
 * IMPORTANTE: actualizar este archivo a la par del CHANGELOG.md en cada
 * bump de versión (mismas secciones, mismos bullets, mismo lenguaje de
 * usuario). Ambos son fuente de verdad: CHANGELOG.md para devs/git, este
 * para la UI del Dashboard.
 *
 * Por qué no se importa CHANGELOG.md directo: el container Docker del
 * cliente sólo monta ./client, no la raíz del repo, y un import raw de
 * `../../../CHANGELOG.md` no resuelve sin modificar docker-compose.yml.
 */

export type ReleaseSection = {
  title: string;
  items: string[];
};

export type Release = {
  version: string;
  date: string;
  sections: ReleaseSection[];
};

const RELEASE_14_2: Release = {
  version: "14.2",
  date: "7 de noviembre de 2026",
  sections: [
    {
      title: "Reportes: alumbrado público",
      items: [
        "En la configuración del reporte hay una casilla \"Paga alumbrado público\" con el monto mensual de la factura: la factura estimada lo suma y coincide con la de UTE.",
      ],
    },
    {
      title: "Reportes para clientes sin mail",
      items: [
        "Los clientes que no tienen mail cargado ahora ven su reporte mensual en el portal.",
        "Cambiar el día de corte de un cliente con reportes emitidos ya no da error al regenerarlos.",
      ],
    },
    {
      title: "Clientes importados de la planilla: aniversario y mantenimiento",
      items: [
        "Los clientes que vinieron de la planilla ahora muestran su próximo mantenimiento y reciben la encuesta de aniversario, contando desde la fecha de entrega.",
      ],
    },
  ],
};

const RELEASE_14_3: Release = {
  version: "14.3",
  date: "10 de noviembre de 2026",
  sections: [
    {
      title: "Facturación: detalle de una facturación parcial",
      items: [
        "En «¿Qué se le factura?», cuando se factura solo una parte, «Ver detalle» muestra la parte con factura y su IVA, el restante sin IVA, el total que paga el cliente y el descuento de IVA, y se puede copiar para WhatsApp.",
        "El porcentaje y el detalle parten del precio de la propuesta, así el presupuesto puede quedar como lo que paga el cliente.",
      ],
    },
    {
      title: "Arreglos",
      items: [
        "El aviso de obra terminada ahora también le llega a Ingeniería, que es quien hace el trámite ante UTE.",
      ],
    },
  ],
};

const RELEASE_14_4: Release = {
  version: "14.4",
  date: "11 de noviembre de 2026",
  sections: [
    {
      title: "Arreglos",
      items: [
        "Propuestas B2B: el saludo de la carta va dirigido al contacto de la empresa; sin contacto, empieza con «Estimados,».",
        "Cotizadores: al cerrar y volver a abrir aparecen los últimos valores cargados, y lo escrito justo antes de cerrar también se guarda.",
      ],
    },
  ],
};

const RELEASE_14_5: Release = {
  version: "14.5",
  date: "12 de noviembre de 2026",
  sections: [
    {
      title: "Registro de problemas técnicos resueltos",
      items: [
        "Las conversaciones con Claude conectadas a Voltia PM ahora tienen un registro común de problemas técnicos ya resueltos: qué equipos había, qué se vio, qué era y cómo se arregló.",
        "Antes de diagnosticar, Claude busca si el problema ya pasó; y cuando uno se resuelve en la conversación, lo anota solo y avisa. Lo ve todo el equipo, desde cualquier conversación, y también el asistente de Voltia PM.",
      ],
    },
  ],
};

const RELEASE_15_4: Release = {
  version: "15.4",
  date: "27 de noviembre de 2026",
  sections: [
    {
      title: "Agenda de cargadores de autos eléctricos",
      items: [
        "Hay una página pública para que el cliente agende la instalación de su cargador: elige el día en un calendario (en verde los días con lugar, en rojo los que no) y el horario (mañana o tarde) y deja sus datos, sin llamar.",
        "En Montevideo y la zona metropolitana reserva directo; si está más lejos, deja su pedido y se le confirma la fecha después.",
        "Cada reserva crea el lead en Ventas.",
        "En Admin → Agenda de cargadores se ven las reservas, se cancelan, y se configura qué días y horarios se ofrecen, qué fechas se bloquean, la zona y a quién avisar.",
        "Es una agenda aparte del Calendario de obras: las reservas no aparecen ahí y las obras no le sacan lugares.",
        "Tiene su propio Google Calendar (\"Cargadores Voltia\"): cada reserva aparece ahí con los datos del cliente, y lo que se agenda a mano en ese calendario bloquea el día entero o el horario que pisa.",
      ],
    },
  ],
};

const RELEASE_16_2: Release = {
  version: "16.2",
  date: "20 de diciembre de 2026",
  sections: [
    {
      title: "Tickets: área y persona a cargo",
      items: [
        "Cada ticket está en un área (Experiencia Solar, Ingeniería u Operaciones) y, si se quiere, a cargo de una persona de esa área. Si se elige a alguien de otra área, el ticket pasa solo a su área. Sin persona, lo ve toda el área.",
        "En el ticket, Área y A cargo con el botón Asignar reemplazan a «Derivar». A quien se lo asignan le llega un aviso.",
        "En la lista de tickets se ve el área y quién lo tiene, y hay un filtro nuevo: Asignados a mí («Míos» pasa a llamarse Creados por mí).",
        "Desde el chat de Claude se puede editar un ticket: la prioridad, el título, la descripción, el estado, el área y la persona a cargo.",
      ],
    },
  ],
};

const RELEASE_16_4: Release = {
  version: "16.4",
  date: "23 de diciembre de 2026",
  sections: [
    {
      title: "Propuestas a empresas: microgeneración o suscriptor con generación",
      items: [
        "En el Cotizador B2B se elige el régimen de conexión: microgeneración o suscriptor con generación. Viene sugerido por la tarifa y la potencia, y se puede cambiar.",
        "Con suscriptor, la propuesta explica la autorización ante el MIEM y el convenio con UTE, y el plazo de entrega queda a coordinar según esa autorización.",
        "El régimen, la tarifa y los demás datos nuevos también se pueden cargar desde el chat de Claude.",
      ],
    },
    {
      title: "Propuestas a empresas: ahorro con la tarifa real",
      items: [
        "Se elige la tarifa de UTE que tiene la empresa (General, Medianos o Grandes Consumidores) en lugar de las residenciales. Hace falta para publicar.",
        "El ahorro se calcula por la energía que genera el sistema: la que la empresa usa en el momento vale el precio de su tarifa, y la que sobra, el precio al que se inyecta a la red. La propuesta muestra esos supuestos.",
        "Si se carga el consumo anual, la propuesta dice qué parte cubre el sistema.",
      ],
    },
    {
      title: "Propuestas a empresas: precio, pagos y presentación",
      items: [
        "El precio se destaca sin IVA.",
        "Los pagos pasan a ser 5 % al firmar, 45 % un mes antes de la obra, 30 % al terminarla y 20 % con la habilitación de UTE. Ya no se ofrece la financiación del BBVA.",
        "Se puede sumar una página opcional de baterías.",
        "Sin un contacto cargado, la carta saluda al directorio de la empresa.",
      ],
    },
    {
      title: "Arreglos",
      items: [
        "Los costos ajustados a mano en una propuesta ya no se pierden al corregir otro dato.",
        "Desde el chat de Claude, corregir una propuesta ya no vuelve a uno la cantidad de inversores.",
      ],
    },
  ],
};

const RELEASE_16_5: Release = {
  version: "16.5",
  date: "24 de diciembre de 2026",
  sections: [
    {
      title: "Empresas: contrato y cobros con las condiciones de la propuesta",
      items: [
        "El contrato de una empresa ya sale con 5 % al firmar, 45 % un mes antes de la obra, 30 % al terminarla y 20 % con la habilitación de UTE. En el formulario del contrato se puede cambiar, en «Condiciones de pago».",
        "El plan de pagos de una empresa ya viene sugerido con esos porcentajes, sin corregirlo a mano.",
        "La cuota del 45 % aparece como lista para cobrar 40 días antes de la obra y vence un mes antes.",
        "Los contratos ya emitidos no cambian.",
      ],
    },
    {
      title: "Propuestas a empresas: financiación del BBVA opcional",
      items: [
        "En el Cotizador B2B se elige si la propuesta muestra o no la financiación del BBVA en 24, 36 y 60 cuotas. Viene sin mostrar. También se puede pedir desde el chat de Claude.",
      ],
    },
    {
      title: "Propuestas desde el chat de Claude",
      items: [
        "Desde el chat de Claude ya se puede pedir todo lo que tiene el cotizador, en residencial y en empresa: se suman los ítems adicionales, la fecha, el nombre del cliente en la propuesta y la cotización del dólar.",
        "Si administración fijó la cotización del dólar, el chat no la cambia y lo avisa.",
      ],
    },
  ],
};

const RELEASE_16_6: Release = {
  version: "16.6",
  date: "26 de diciembre de 2026",
  sections: [
    {
      title: "Arreglos",
      items: [
        "Al archivar, restaurar o eliminar un proyecto, el Dashboard y el resto de las pantallas se actualizan en el momento. Antes el proyecto archivado podía seguir en «Sin fecha de instalación» hasta recargar la página.",
        "El cuadro de trámites UTE del Dashboard ya no cuenta los proyectos archivados.",
      ],
    },
  ],
};

const RELEASE_16_7: Release = {
  version: "16.7",
  date: "27 de diciembre de 2026",
  sections: [
    {
      title: "Trámites UTE: tiempos de Voltia y de UTE por tramo",
      items: [
        "Los tiempos del trámite se reparten en tramos. Voltia tiene cuatro: desde que la obra se marca como terminada hasta mandar la solicitud, y lo que se tarda en mandar los documentos 1, los ensayos y los documentos finales después de cada aprobación. UTE tiene cinco: de cada envío hasta su aprobación, y de los documentos finales a la habilitación.",
        "La espera entre la consulta aprobada y la obra terminada ya no se le cuenta a Voltia: es la agenda de la obra. Por eso los días de Voltia bajan en los trámites que esperaban su fecha de obra.",
        "En Métricas se ven los nueve tramos, cada uno con su promedio, y la suma de los de Voltia y la de los de UTE.",
        "En el Dashboard, cada trámite sin habilitar dice si lo tiene Voltia, UTE o si espera la obra, y se ve el promedio de cada tramo.",
        "En Trámites UTE, al abrir un trámite se ven sus tramos y quién lo tiene ahora. Arriba de la lista hay un enlace a los promedios en Métricas.",
        "El portal del cliente sigue mostrando solo las fechas de cada etapa del trámite.",
      ],
    },
    {
      title: "Métricas: evolución de los tiempos de UTE",
      items: [
        "En Métricas, la evolución de los tiempos de UTE pasa a ser un gráfico por trimestre con tres líneas: Voltia, UTE y el total. Cada tramo cuenta en el trimestre en que se cerró.",
        "El gráfico marca con una línea punteada cuándo Luna se hizo cargo de la tramitación, para ver cómo cambiaron los tiempos desde entonces. La misma marca aparece en los gráficos de cada tramo.",
      ],
    },
    {
      title: "Arreglos",
      items: [
        "En el Dashboard, «Trámites UTE sin avance» ya no muestra trámites habilitados ni de proyectos archivados, ni los que solo esperan la obra. Dice si lo tiene Voltia o UTE con el mismo cálculo de Métricas, y en el celular la etiqueta ya no se sale de la tarjeta.",
      ],
    },
  ],
};

export const LATEST_RELEASE: Release = {
  version: "16.8",
  date: "31 de diciembre de 2026",
  sections: [
    {
      title: "Más velocidad",
      items: [
        "Voltia PM y el portal cargan más rápido, sobre todo en el celular: la aplicación se baja en pocos archivos comprimidos en vez de cientos.",
        "La curva del día (pestaña Hora, en la ficha y en el portal) se muestra enseguida con lo último guardado y se pone al día por detrás, en vez de dejar la pantalla esperando unos segundos.",
      ],
    },
    {
      title: "Soporte: reclamos ligados al caso y avisos en el celular",
      items: [
        "Cuando alguien del equipo le abre un ticket a un cliente, Voltia PM le puede mandar un mail con el link para seguirlo en el portal, si tiene mail cargado. Se configura y se activa en Administración → Avisos automáticos (grupo Soporte, «Se le abrió un ticket de soporte»). Si el ticket lo abrió el cliente, no sale.",
        "En la mesa de Soporte, el reclamo creado desde un caso queda ligado a ese caso, y el reclamo muestra de qué caso nació.",
        "La mesa de Soporte ofrece activar los avisos en el celular o la computadora, si no están prendidos: los casos nuevos avisan por ahí.",
        "Las plantas Huawei también marcan «Se repite» cuando se cayeron otra vez en la semana.",
      ],
    },
    {
      title: "Ampliaciones con el cotizador solar",
      items: [
        "En «Crear ampliación» (en la ficha del proyecto y en la de Experiencia Solar), «Con el cotizador solar» abre un lead de ampliación con los datos del cliente. El cotizador muestra arriba lo que ya tiene instalado y arranca sin inversor en el costeo, porque se usa el que ya tiene.",
        "La propuesta en PDF de una ampliación dice «ampliación» y muestra que se usa el inversor instalado. Al ganar el lead, el proyecto nace como ampliación de la obra original, sin tener que marcarlo.",
        "Los leads de ampliación no cuentan como clientes nuevos en los indicadores, las métricas ni las metas.",
        "Desde el chat de Claude se puede crear el lead de ampliación y también una ampliación directa, sin cotizar.",
      ],
    },
    {
      title: "Arreglos",
      items: [
        "En el celular, si se estaba en «Ver como el cliente» y la aplicación se cerraba sola, al volver a abrirla quedaba en el portal sin el cartel para salir y con «No pudimos cargar el proyecto». Ahora vuelve al panel de Voltia PM.",
        "Un análisis con IA de un caso que quedaba «Mirando la planta…» para siempre, porque el servidor se reinició a mitad, vuelve a ofrecer «Analizar».",
        "La mesa de Soporte ya no abre «Genera casi nada, y parejo» cuando una planta genera poco por sombra o poco sol: mira la tensión de los paneles y, si cayó, no es un límite del inversor. El aviso con el inversor limitado sigue igual.",
        "Cuando una planta genera poco y parejo, el caso dice la última hora en que generó bien, y ya no «generó por última vez a las 07:30» en una planta que generó todo el día.",
      ],
    },
  ],
};

const RELEASE_16_3: Release = {
  version: "16.3",
  date: "21 de diciembre de 2026",
  sections: [
    {
      title: "Ampliaciones: cotizar primero y crear después",
      items: [
        "En «Crear ampliación» hay un botón nuevo, «Cotizar primero»: abre una cotización con el proyecto del cliente ya elegido.",
        "Cuando el cliente acepta y la cotización pasa a «Aceptada», desde ahí mismo se crea la ampliación, vinculada al proyecto original, con el monto de la cotización, sus etapas y su trámite UTE.",
        "Si la ampliación ya está vendida, se sigue creando directo, sin cotizar.",
      ],
    },
    {
      title: "Ampliaciones siempre vinculadas a la obra original",
      items: [
        "La ficha del cliente en Experiencia Solar tiene el botón «Ampliación», también para los clientes cargados a mano o importados de la planilla.",
        "Al pasar un lead ganado a proyecto se puede marcar «Es una ampliación de una obra que ya existe» y elegir la obra: queda vinculado en vez de quedar como un proyecto nuevo. También desde el chat de Claude.",
        "Si el lead no tiene propuesta pero sí una cotización a medida en dólares, el presupuesto del proyecto sale de esa cotización.",
      ],
    },
  ],
};

const RELEASE_16_1: Release = {
  version: "16.1",
  date: "19 de diciembre de 2026",
  sections: [
    {
      title: "Plantas Huawei: curva del día y flujo de energía",
      items: [
        "Las plantas Huawei ya muestran la pestaña Hora, cada 5 minutos, con la producción, el consumo y lo que se compra y se vende a UTE (si la planta tiene medidor). Antes solo tenían días, meses y años.",
        "El flujo de energía (de dónde viene y a dónde va la energía ahora) también aparece en las plantas Huawei, en la ficha del cliente y en su portal.",
        "Si un día Huawei no entrega los datos cada 5 minutos, la curva se arma hora por hora con la producción, para que no quede vacía.",
      ],
    },
    {
      title: "Arreglos",
      items: [
        "«Ver como el cliente» (el ojito de Experiencia Solar y el botón de la ficha) abría la página del trámite de UTE, aunque el cliente estuviera habilitado. Ahora abre el Inicio, igual que cuando entra el cliente: su planta, si está habilitado.",
      ],
    },
  ],
};

const RELEASE_16_0: Release = {
  version: "16.0",
  date: "18 de diciembre de 2026",
  sections: [
    {
      title: "Experiencia Solar: cargar un cliente ya instalado",
      items: [
        "En Experiencia Solar hay un botón nuevo, Nuevo cliente, para cargar a mano un cliente cuya planta ya está terminada y habilitada por UTE, sin pasar por la planilla.",
        "No es una venta nueva: no arma las etapas de la obra ni el trámite de UTE, no aparece en Proyectos y no cuenta en las métricas ni en los indicadores. Entra directo a la Post-Habilitación.",
        "Pide la fecha de habilitación (se puede marcar como aproximada): de ahí salen los mantenimientos, las encuestas de aniversario, el plan de granizo y la vigilancia de Soporte. Si ya hay un cliente con el mismo nombre o celular, avisa antes.",
        "También se puede hacer desde el chat de Claude: «cargá a tal cliente, instalado y habilitado en tal fecha».",
      ],
    },
  ],
};

const RELEASE_15_9: Release = {
  version: "15.9",
  date: "17 de diciembre de 2026",
  sections: [
    {
      title: "Pagos a instaladores: aviso cuando el pago queda en cero",
      items: [
        "Si una obra se agenda con un instalador tercerizado y su pago queda en cero, porque la cotización no tiene la mano de obra (pasa con las cotizadas con el sistema viejo), les llega un aviso y un mail a Finanzas y al gerente de Operaciones para que carguen el monto.",
      ],
    },
    {
      title: "Instagram: se canaliza por dentro",
      items: [
        "El asistente de Instagram ya no le dice a la persona que le escriba a Martín por WhatsApp: le pide el celular y le dice que Martín le escribe.",
        "Cuando la persona deja el celular, o manda la factura y se sabe su nombre, el lead se crea solo a nombre de Martín, con la factura y las fotos en los adjuntos y la conversación como comentario. Si ya había un lead con ese celular, se comenta ese. El mail a Martín dice qué lead quedó.",
      ],
    },
    {
      title: "Facturas de proveedores, con su detalle, desde Claude",
      items: [
        "Desde el chat de Claude se pueden leer las facturas de los proveedores con todo su detalle: cada artículo con la cantidad, el precio unitario, el descuento y el IVA. También se puede buscar un artículo en todas las facturas, por ejemplo «¿a cuánto compramos los conectores MC4?».",
        "Las ven Finanzas, Compras y Logística. Para Compras y Logística hay un permiso nuevo, «Facturas de proveedores», que no les abre el resto de Finanzas.",
        "El detalle está en las facturas que el proveedor mandó a la casilla de facturas; las que solo están registradas en DGI tienen los totales.",
      ],
    },
    {
      title: "Soporte: el vigía ve antes y ve más",
      items: [
        "Una planta con el inversor en falla se detecta en la primera revisión, sin esperar una hora, si el inversor muestra que hay luz en los paneles. La revisión arranca a las 6 en vez de a las 7.",
        "Una planta que genera casi nada y parejo durante dos horas, con buen sol en las demás, abre un caso. Si el inversor perdió el medidor, el caso lo dice: «El inversor perdió el medidor», con qué revisar.",
        "Un caso de planta caída ya no se cierra solo porque la planta vuelve a comunicar: tiene que volver a generar de verdad.",
        "Cuando el vigía abre un caso de planta que no genera o está en falla, además de la notificación sale un mail a la guardia de Soporte, con el cliente, qué pasa y el enlace a la Mesa.",
        "Al mirar un día de generación baja, el caso ya no culpa a una entrada de paneles que nunca se usó: solo nombra un string cortado si esa entrada producía los días anteriores, y dice desde cuándo.",
        "Ese análisis ahora también ve la advertencia del medidor y la generación plana, y no le echa la culpa a la sombra.",
      ],
    },
  ],
};

const RELEASE_15_8: Release = {
  version: "15.8",
  date: "16 de diciembre de 2026",
  sections: [
    {
      title: "Modo claro con colores nuevos",
      items: [
        "El modo claro (el del sol, arriba a la derecha) cambió de colores en todo Voltia PM: fondo gris azulado, tarjetas blancas, y botones, pestañas y encabezados de tabla en azul marino, como en el Control de stock. El modo oscuro queda igual.",
      ],
    },
    {
      title: "Ventas: origen «Prospección»",
      items: [
        "En «¿Cómo nos conoció?» hay una respuesta nueva: Prospección (salimos a buscarlo), para los clientes que Voltia sale a buscar, como los mails a empresas.",
        "Los leads de prospección que estaban cargados como «Otro» pasaron a esta respuesta, y el reporte por origen los cuenta aparte.",
      ],
    },
    {
      title: "Soporte: aviso automático al cliente",
      items: [
        "Voltia PM le puede avisar solo al cliente cuando su planta lleva 2 horas parada por la llave o 24 horas sin comunicar. Se arma y se activa en Administración → Avisos automáticos, en el grupo nuevo Soporte, por mail o por WhatsApp.",
        "Sale solo de 8 a 20 y una vez por caso. No sale si la planta volvió antes, si alguien ya le avisó, si está en obra o silenciada, si ya recibió uno igual en la última semana, o si varias plantas quedaron sin red a la vez (un corte de UTE).",
        "Mientras no está activado, el equipo recibe «Ensayo: a tal cliente se le habría avisado», para controlarlo antes de prenderlo. La Mesa muestra en cada caso si se le avisó solo o por qué no.",
      ],
    },
    {
      title: "Ventas: el asesor desde Claude",
      items: [
        "Al crear un lead desde el chat de Claude se puede decir de qué asesor es (por ejemplo, «este es de Martín»); antes quedaba siempre a nombre de quien lo cargaba. También se puede reasignar un lead que ya existe.",
        "En el historial del lead, el cambio de asesor ahora dice el nombre de quién lo tenía y de quién pasa a ser.",
      ],
    },
    {
      title: "Arreglos",
      items: [
        "En las conversaciones de WhatsApp anteriores a conectar el número, los mensajes que mandó Voltia aparecían como si los hubiera mandado el cliente. Ahora cada uno está de su lado.",
        "Las fotos y archivos de esas conversaciones viejas, que WhatsApp no deja recuperar, dicen «Foto o archivo anterior a la conexión, no disponible».",
        "La lectura en vivo de los inversores Huawei residenciales (los monofásicos) decía que la planta no tenía inversor. Ahora los lee.",
      ],
    },
  ],
};

const RELEASE_15_7: Release = {
  version: "15.7",
  date: "14 de diciembre de 2026",
  sections: [
    {
      title: "Arreglos",
      items: [
        "Los proyectos sin presupuesto cargado daban \"Error interno del servidor\" al guardar cualquier cambio (por ejemplo, el mail del cliente). Ya se guardan bien.",
      ],
    },
  ],
};

const RELEASE_15_6: Release = {
  version: "15.6",
  date: "9 de diciembre de 2026",
  sections: [
    {
      title: "Agenda de cargadores: aviso al aprobar",
      items: [
        "Cuando alguien aprueba un pedido de cargador, a todos los que reciben el aviso de pedidos nuevos les llega un mail «Cargador aprobado» con quién lo aprobó, el día y el horario.",
      ],
    },
    {
      title: "Ventas: los cargadores aparte de lo fotovoltaico",
      items: [
        "Cada lead tiene una línea de negocio: fotovoltaica o movilidad eléctrica (cargadores). Los de la agenda de cargadores ya vienen marcados.",
        "Los cargadores llevan la etiqueta ⚡ Cargador y hay un selector para ver todas las líneas, solo fotovoltaica o solo cargadores.",
        "No cuentan en indicadores, métricas, metas ni reportes: esos números son solo de lo fotovoltaico.",
      ],
    },
    {
      title: "Cargadores: aprobar desde el lead",
      items: [
        "El lead de un pedido de cargador muestra la caja «Pedido de instalación de cargador» con el día, el horario y el estado, y desde ahí se aprueba o se rechaza.",
      ],
    },
  ],
};

const RELEASE_15_5: Release = {
  version: "15.5",
  date: "6 de diciembre de 2026",
  sections: [
    {
      title: "Agenda de cargadores: franjas a medida, video y aprobación",
      items: [
        "Los horarios se arman como franjas con su horario, sus días y su cupo (por ejemplo, de lunes a viernes de 17 a 20 h).",
        "El cliente tiene que subir un video del recorrido, del tablero a donde quiere el cargador.",
        "El pedido entra como \"Para aprobar\" y al cliente le llega un mail de solicitud recibida.",
        "Al aprobarlo le llega la confirmación y la instalación aparece en el Calendario de obras; al rechazarlo, un mail avisando.",
      ],
    },
    {
      title: "Soporte: la Mesa solo vigila plantas habilitadas",
      items: [
        "La revisión automática de la Mesa de Soporte mira solo las plantas ya habilitadas por UTE: las que están en trámite (con la llave baja a propósito) ya no aparecen como \"falla del inversor\".",
        "Los casos que ya estaban abiertos sobre plantas en trámite se descartan solos.",
        "Cuando UTE habilita la planta, la Mesa empieza a vigilarla sola.",
      ],
    },
    {
      title: "Soporte: la Mesa más fácil de leer",
      items: [
        "\"No genera\" y \"No comunica\" van en una sola columna; las que no comunican llevan el ícono del wifi tachado.",
        "Si la planta tiene un reclamo abierto, su tarjeta lo muestra con un ícono; al tocarlo se abre el reclamo directo.",
        "El detalle de una alerta con mucho texto baja con scroll y se ve completo.",
      ],
    },
    {
      title: "Ventas en el celular",
      items: [
        "En el celular, el lead se abre a pantalla completa con cuatro pestañas: Datos, Propuestas, Archivos y Seguimiento.",
        "Cada propuesta trae botones grandes con nombre (Ver, descargar el PDF, compartir) y cada adjunto es una tarjeta con su botón Descargar.",
        "Al tocar un campo para escribir, la pantalla ya no se agranda sola.",
      ],
    },
  ],
};

const RELEASE_15_3: Release = {
  version: "15.3",
  date: "23 de noviembre de 2026",
  sections: [
    {
      title: "Finanzas",
      items: [
        "En Finanzas → Facturación aparecen todos los proyectos vendidos desde el 23 de noviembre, aunque no se haya marcado que requieren factura.",
      ],
    },
    {
      title: "WhatsApp en la ficha del cliente",
      items: [
        "Cada día con conversación por WhatsApp queda una sola entrada en las Novedades del cliente, también lo que se contesta desde el celular.",
      ],
    },
    {
      title: "Arreglos",
      items: [
        "El asistente que contesta el primer mensaje en el WhatsApp de Ventas ahora manda siempre el speech completo, con el precio estimado (para una casa normal, desde 8.500 dólares), también cuando el cliente escribe solo «quiero cotizar».",
        "El asistente ya no le ofrece al cliente hablar con otro asesor ni le pasa otro número.",
        "Si el asistente no logra armar el speech completo, no manda nada y le pasa el chat al asesor con un aviso.",
      ],
    },
  ],
};

const RELEASE_15_1: Release = {
  version: "15.1",
  date: "18 de noviembre de 2026",
  sections: [
    {
      title: "Trámites UTE — Comercial",
      items: [
        "Trámites UTE tiene dos secciones: Habilitación (la de siempre) y Comercial, en violeta.",
        "En Comercial se siguen los aumentos de potencia, suministros nuevos, reducciones, provisorios y todo lo que se le pide a UTE Comercial. Un proyecto puede tener varios.",
        "Los que se mandan con el formulario de UTE desde Onboarding aparecen solos; los pedidos por otro lado se cargan con «Nuevo trámite comercial».",
        "Cada trámite tiene estado (a pedir, pedido, observado, resuelto, cancelado), número de caso, notas y cuántos días lleva con UTE.",
      ],
    },
  ],
};

const RELEASE_15_2: Release = {
  version: "15.2",
  date: "19 de noviembre de 2026",
  sections: [
    {
      title: "Propuestas desde el chat de Claude",
      items: [
        "Desde el chat de Claude se pueden cambiar los costos de una propuesta, residencial o de empresa, como en el panel Costeo: paneles, estructuras, eléctrica, inversor, meter, costos fijos y variables, y mano de obra.",
        "El cambio vale solo para esa propuesta y se puede volver al valor original de un ítem o de todos.",
        "Se le puede pedir que muestre el costeo, con lo que valía cada ítem cambiado a mano.",
      ],
    },
    {
      title: "Proyectos desde el chat de Claude",
      items: [
        "Desde el chat de Claude se puede convertir en proyecto un lead ganado, con la ciudad, el departamento y qué se le factura.",
        "También se puede crear un proyecto desde cero; si ya hay un proyecto o un lead con ese nombre, avisa y no lo crea.",
        "Claude muestra antes qué va a crear y lo crea solo cuando se le confirma.",
      ],
    },
    {
      title: "Facturación desde el chat de Claude",
      items: [
        "Desde el chat de Claude se puede emitir la factura de un proyecto: primero muestra todos los datos que van a salir y emite solo cuando se le confirma.",
        "Si el cliente tiene mail, le llega el PDF solo; a pedido, Claude también se lo manda por WhatsApp (si el cliente escribió en las últimas 24 horas).",
      ],
    },
    {
      title: "Ubicación GPS del cliente",
      items: [
        "El lead y el proyecto guardan la ubicación GPS de la obra y la abren con un toque en Google Maps o en Waze.",
        "Llega sola cuando el cliente la manda por WhatsApp o cuando se manda en el bot de minutas; también se puede pegar a mano (coordenadas o link de Google Maps).",
      ],
    },
  ],
};

const RELEASE_15_0: Release = {
  version: "15.0",
  date: "17 de noviembre de 2026",
  sections: [
    {
      title: "WhatsApp",
      items: [
        "Nueva bandeja Dirección: el número se lee desde el chat de Claude, no desde Voltia PM.",
        "Desde el chat de Claude: a quién no le contestaste, leer un chat con los audios escritos, buscar en todas las conversaciones y mandar un mensaje cuando se lo pedís.",
        "El alta de un número de Voltia que Meta corta en el último paso se termina desde Administración → WhatsApp.",
      ],
    },
    {
      title: "Ventas",
      items: ["Las secciones de Ventas pasan a un menú a la izquierda, igual al de Administración."],
    },
    {
      title: "Soporte",
      items: [
        "Soporte tiene tres pestañas: Mesa, Tickets (se mudaron de Mis tareas) y Evolución.",
        "Nueva columna «Se arreglaron solas» y fallas del inversor que llegan ya analizadas con IA.",
      ],
    },
  ],
};

const RELEASE_14_9: Release = {
  version: "14.9",
  date: "16 de noviembre de 2026",
  sections: [
    {
      title: "Contactos y empresas",
      items: [
        "Ventas tiene un submenú: Pipeline, Contactos, Empresas y WhatsApp.",
        "Nueva sección Contactos: cada persona con su teléfono, mail y cédula, y una ficha con sus empresas, leads y proyectos.",
        "Nueva sección Empresas: razón social, RUT y datos, con sus contactos (cargo y principal), leads y proyectos.",
        "Un contacto se vincula a una o más empresas desde la ficha de cualquiera de los dos.",
        "Un teléfono es de un solo contacto: si ya lo tiene otro, avisa de quién es.",
        "Los contactos y empresas se arman a partir de los leads y proyectos que ya existían.",
        "Tarjeta Cliente en el panel del lead y en el proyecto: el contacto y la empresa, y «Cambiar» para elegir otros o crear el contacto.",
        "Un lead nuevo queda vinculado solo a su contacto (por el teléfono) y, si es una empresa, a la empresa.",
        "Al ganar el lead, el proyecto queda con el mismo contacto y empresa; las ampliaciones los heredan.",
      ],
    },
    {
      title: "WhatsApp",
      items: [
        "Cada chat se reconoce por el contacto y lleva a su lead o cliente; si no tiene, a su ficha.",
        "Los números del equipo de Voltia aparecen con nombre y rol, y no cuentan como sin contestar.",
        "Si el número no es de nadie, se ve el nombre que la persona tiene en su WhatsApp.",
        "Al asociar un chat se busca entre leads o clientes, contactos y equipo, y se crea el contacto desde el chat.",
        "Fotos, audios (con lo que dicen, escrito), videos y documentos se ven dentro del chat.",
        "Se mandan fotos, videos, audios y documentos con el clip, y notas de voz con el micrófono.",
        "Asistente del primer mensaje: le contesta el speech al cliente nuevo en nombre del asesor, como una persona; punto verde al mandarlo y rojo con el motivo cuando necesita al asesor.",
        "Quien no tiene número propio entra directo a la bandeja del primer asesor; «Mi número» aparece solo para quien tiene uno.",
      ],
    },
  ],
};

const RELEASE_14_8: Release = {
  version: "14.8",
  date: "15 de noviembre de 2026",
  sections: [
    {
      title: "WhatsApp en Ventas",
      items: [
        "Nueva pantalla Ventas → WhatsApp: cada asesor con número propio ve y contesta las conversaciones de su número, con la misma apariencia de WhatsApp Web.",
        "Las conversaciones se reconocen solas con el lead por el teléfono cargado; si escribe desde otro número, se asocia a mano.",
        "En el panel del lead aparece su WhatsApp: los últimos mensajes, la alerta si escribió y nadie le contestó, y el botón para abrir la conversación.",
        "El primer mensaje del día a un lead queda en su historial de actividad.",
        "Cada número lo ve y lo usa solo su responsable; la administración puede elegir cualquier asesor y usar su número.",
        "El WhatsApp de Experiencia Solar (pestaña y tarjeta de la ficha) lo ve solo el responsable del número general y la administración.",
      ],
    },
    {
      title: "Avisos automáticos",
      items: [
        "Un aviso puede salir N horas o días después del hecho.",
        "Opción para que no salga si Experiencia Solar ya le escribió al cliente.",
        "Ningún aviso sale antes de la bienvenida de Experiencia Solar: queda esperando.",
        "Nuevo disparador «Bienvenida hecha» y los envíos programados en el registro.",
        "Nuevos disparadores: encuesta creada, reporte del mes publicado y primer reporte publicado.",
        "Al convertir la venta, se crea solo el usuario del portal del cliente: con su mail o, si no tiene, con su nombre y apellido.",
        "«¿No podés entrar? Pedinos ayuda» en el ingreso: le llega a Experiencia Solar como pendiente con plazo.",
        "Agregar otro acceso al portal para otra persona de la familia o de la empresa.",
      ],
    },
    {
      title: "Calendario de obras",
      items: [
        "Suspender obra (sin fecha nueva): pide el motivo, le saca la fecha y el cliente queda esperando la nueva.",
        "Avisos automáticos de obra suspendida y de fecha nueva tras una suspensión.",
      ],
    },
    {
      title: "Mantenimientos",
      items: [
        "Alerta en la lista de Experiencia Solar cuando un mantenimiento sin costo está por vencer o se venció sin agendar.",
        "Avisos automáticos: solo los dos mantenimientos sin costo, y un año desde el último mantenimiento.",
      ],
    },
    {
      title: "Avisos con video o foto",
      items: [
        "Un aviso de WhatsApp puede llevar un video o una foto, que sale en un segundo mensaje un par de minutos después del texto.",
        "Opción «solo la primera vez por cliente», para el video del primer reporte.",
      ],
    },
  ],
};

const RELEASE_14_7: Release = {
  version: "14.7",
  date: "14 de noviembre de 2026",
  sections: [
    {
      title: "WhatsApp con la apariencia de WhatsApp Web",
      items: [
        "La bandeja de Experiencia Solar → WhatsApp se ve y se usa como WhatsApp Web: lista de chats con iniciales, hora y no leídos en verde; el chat con burbujas, tildes y separadores de día.",
        "Filtros Todos, No leídos y Sin contestar arriba de la lista.",
        "Enter manda el mensaje; las plantillas se abren desde la caja y se ve cómo va a quedar antes de mandarlo.",
        "En el celular, primero la lista y al tocar un chat se abre a pantalla completa, con flecha para volver.",
      ],
    },
  ],
};

const RELEASE_14_6: Release = {
  version: "14.6",
  date: "13 de noviembre de 2026",
  sections: [
    {
      title: "Propuestas de empresa desde el chat",
      items: [
        "Desde una conversación con Claude conectada a Voltia PM se pueden armar y emitir propuestas de empresa (B2B), además de las residenciales.",
        "Para la de empresa se pasan la razón social y el RUT, y si se quiere el contacto, que arma el saludo de la carta.",
        "Antes de emitir se ve también la comisión del asesor, igual que en el cotizador B2B.",
      ],
    },
  ],
};

const RELEASE_14_1: Release = {
  version: "14.1",
  date: "5 de noviembre de 2026",
  sections: [
    {
      title: "Portal: más fácil entrar sin acordarse de nada",
      items: [
        "Si un cliente escribe un mail que no reconocemos, la pantalla le ofrece buscar por su nombre y apellido y le muestra el comienzo de su mail.",
        "Quien entra con el código por mail ya no queda trabado pidiéndole la contraseña temporal.",
      ],
    },
    {
      title: "Asesores",
      items: ["Se puede responder dentro de un ticket desde el chat conectado a Voltia PM, con nota interna o visible para el cliente."],
    },
    {
      title: "Generación y consumo: ahora se ve la noche",
      items: [
        "En los inversores que se apagan sin sol, la curva muestra el consumo de la noche en una línea punteada, y el consumo y la compra a UTE de cada día ya incluyen la noche.",
      ],
    },
  ],
};

const RELEASE_14_0: Release = {
  version: "14.0",
  date: "3 de noviembre de 2026",
  sections: [
    {
      title: "Instagram: más potenciales clientes para Ventas, y el celular siempre",
      items: [
        "El asistente pide el celular apenas la persona muestra interés, sin esperar la factura, y en Ventas → Instagram aparecen todos los interesados en instalar, no solo los que mandaron la factura.",
      ],
    },
    {
      title: "Onboarding: plazos de garantía en el contrato",
      items: [
        "El contrato tiene una sección Garantías con los plazos de paneles, inversor, componentes y mano de obra: vienen con los vigentes y se cambian solo si se acordó otra cosa con el cliente.",
      ],
    },
    {
      title: "Arreglos",
      items: [
        "Instagram: las fotos y los archivos que manda el cliente se ven en el chat, también los que llegaron antes del 1 de noviembre (mientras Instagram los siga teniendo).",
      ],
    },
  ],
};

const RELEASE_13_9: Release = {
  version: "13.9",
  date: "2 de noviembre de 2026",
  sections: [
    {
      title: "Peso de las obras desde el chat",
      items: [
        "Desde el chat de Claude conectado a Voltia PM se puede consultar cuánto vale cada obra en las obras ponderadas, y un administrador lo puede cambiar.",
      ],
    },
  ],
};

const RELEASE_13_8: Release = {
  version: "13.8",
  date: "1 de noviembre de 2026",
  sections: [
    {
      title: "Instagram: no mandamos a nadie a otro lado",
      items: [
        "Cuando alguien manda la factura por Instagram, el asistente le pide el celular para que Martín le escriba por WhatsApp; escribirle directo a Martín queda como opción para ir más rápido. Si deja el número, a Martín le llega por mail y se ve en la conversación.",
      ],
    },
    {
      title: "Ventas → Instagram",
      items: [
        "Las conversaciones de Instagram de potenciales clientes se contestan desde Voltia PM, sin usar Instagram. Arriba de Ventas se ve quién espera respuesta y cuánto queda para contestarle.",
        "La factura y las fotos que mandan por Instagram llegan adjuntas en el mail, se ven en la conversación y quedan en los adjuntos del lead.",
      ],
    },
  ],
};

const RELEASE_13_7: Release = {
  version: "13.7",
  date: "30 de octubre de 2026",
  sections: [
    {
      title: "Ventas: leads sin tomar",
      items: [
        "Los leads que entran sin vendedor (los que crea Marketing desde Instagram) aparecen en violeta arriba de Ventas y en el tablero. El primero que toca «Tomar» se lo queda, y a los comerciales les llega un aviso cuando entra uno.",
      ],
    },
  ],
};

const RELEASE_13_6: Release = {
  version: "13.6",
  date: "29 de octubre de 2026",
  sections: [
    {
      title: "Los movimientos del BROU entran solos",
      items: [
        "El lector del banco lee las dos cuentas del BROU de lunes a viernes a las 8 y a las 18, con el asunto de cada movimiento. En Finanzas → Banco se ve el saldo del banco y qué falta cargar.",
      ],
    },
    {
      title: "Qué es cada movimiento del banco",
      items: [
        "Sugerencias por monto, fecha y asunto (gasto sin cuenta, factura a pagar, costo fijo, cobro previsto, factura recibida), la IA para los que quedan y «Es este» para resolver de un toque.",
      ],
    },
    {
      title: "Costos fijos: lo que falta pagar",
      items: ["Arriba de Costos fijos, la lista del mes con «Pagar»: al pagarlo, sale de la lista."],
    },
    {
      title: "Cobros: cuánto hay que cobrar ahora",
      items: ["La columna «A cobrar ahora» y abajo el total listo y vencido."],
    },
    {
      title: "Marketing: los privados de Instagram dentro de Voltia PM",
      items: [
        "Menú nuevo Marketing con la bandeja de mensajes de @voltia_uy: lo que escribió el cliente y lo que contestó el asistente, contestar desde ahí, «Tomo yo» para que el asistente se calle y crear el lead.",
      ],
    },
  ],
};

const RELEASE_13_5: Release = {
  version: "13.5",
  date: "28 de octubre de 2026",
  sections: [
    {
      title: "Portal: el Inicio pasa a ser la planta del cliente",
      items: [
        "Una vez habilitado, el cliente entra directo a su planta: un dibujo del flujo de energía de ahora (paneles, casa y UTE, con flechas que muestran hacia dónde va) y su generación y consumo por hora, día, mes y año.",
        "Antes de la habilitación sigue viendo el trámite UTE, que después queda en el menú.",
        "Nueva sección Documentos: el contrato y los papeles de UTE firmados, y el Plan de Protección contra Granizo con su estado, sus fechas y el próximo pago.",
        "Tickets pasa a llamarse Reclamos, y el portal aprovecha todo el ancho en la computadora.",
      ],
    },
    {
      title: "Soporte: la mesa que vigila las plantas",
      items: [
        "Cada media hora con sol se revisan todas las plantas (Growatt y Huawei): si una lleva una hora sin generar o sin comunicar mientras el resto sí, se abre un caso explicado en criollo (la llave, el wifi, los paneles).",
        "Una vez por día, las plantas que generan menos de lo normal para ellas. Con un toque se le avisa al cliente, que lo ve en su portal y en el celular.",
      ],
    },
    {
      title: "Voltia en el celular, con avisos",
      items: [
        "Voltia PM y el portal se instalan en el celular como una aplicación, sin tiendas.",
        "Avisos en el celular aunque esté cerrada: al cliente cuando le responden un reclamo o tiene una encuesta; al equipo, lo mismo que la campanita. Se activan en el menú de la cuenta → Avisos en este dispositivo.",
      ],
    },
    {
      title: "WhatsApp: conectar los números del equipo",
      items: [
        "En Administración → WhatsApp, la sección Números conectados para sumar los WhatsApp del equipo escaneando un QR (todavía espera la habilitación de Meta).",
      ],
    },
  ],
};

const RELEASE_13_4: Release = {
  version: "13.4",
  date: "27 de octubre de 2026",
  sections: [
    {
      title: "Diagnosticar una planta desde el chat, a fondo",
      items: [
        "Desde el chat de Claude conectado a Voltia PM se puede pedir el detalle del inversor cada 5 minutos: cada entrada de paneles, la red, la temperatura y las fallas, con un Excel para bajar.",
        "Avisa solo lo que se ve raro: una entrada sin nada conectado, dos grupos de paneles en la misma entrada, cortes de comunicación y tensión de red alta.",
      ],
    },
    {
      title: "Plantas sin vincular y tickets desde el chat",
      items: [
        "El chat muestra las plantas de monitoreo que no están asociadas a ningún cliente, sugiere a cuál corresponden y las vincula.",
        "También abre un ticket de soporte, con una nota interna para el equipo, y lo pasa a Operaciones.",
      ],
    },
  ],
};

const RELEASE_13_3: Release = {
  version: "13.3",
  date: "26 de octubre de 2026",
  sections: [
    {
      title: "Documentación: los manuales del equipo, siempre en su última versión",
      items: [
        "Nueva sección Documentación (menú de tu usuario): el Procedimiento General de Trabajo y los manuales de cada área, en PDF.",
        "Siempre la versión vigente, con qué cambió; las anteriores quedan en el historial.",
        "Se actualizan solos con cada versión nueva, sin mandar avisos: cada uno los consulta ahí cuando los necesita.",
      ],
    },
    {
      title: "Mi legajo y Recursos Humanos",
      items: [
        "Mi legajo: tus datos, tus recibos de sueldo y tus documentos (carné de salud, licencia, cursos), con aviso antes de que venzan.",
        "Lo que cargás lo revisa administración; si hay que volver a subirlo, te llega el motivo.",
        "Para gerencia y finanzas: legajos completos, tablero de vencimientos y carga de recibos del mes en lote.",
      ],
    },
    {
      title: "Licencias",
      items: [
        "En Mi legajo: los días que te corresponden, los tomados y los disponibles, y el botón para pedir licencia.",
        "Recursos Humanos responde los pedidos y ve quién está de licencia o sale en los próximos 30 días.",
      ],
    },
    {
      title: "Entrega de materiales con firma",
      items: [
        "Ropa de trabajo, equipos de protección y herramientas: se registra qué se entregó y la persona lo firma en la pantalla.",
        "La constancia en PDF queda sola en el legajo.",
      ],
    },
    {
      title: "Movimientos más claros",
      items: [
        "Una factura de proveedor ya pagada se ve dentro de su pago, en un solo renglón.",
      ],
    },
  ],
};

const RELEASE_13_2: Release = {
  version: "13.2",
  date: "23 de octubre de 2026",
  sections: [
    {
      title: "Arreglos",
      items: [
        "Calendario: las semanas con varias obras y un evento ya no cortan el último bloque; si no entra todo, el mes se desplaza hacia abajo.",
      ],
    },
  ],
};

const RELEASE_13_1: Release = {
  version: "13.1",
  date: "22 de octubre de 2026",
  sections: [
    {
      title: "Finanzas con menú lateral",
      items: [
        "El menú de Finanzas pasa a la izquierda, ordenado en grupos con un ícono por pantalla; junto a Inicio, cuántas cosas hay para hoy.",
        "En el celular, el menú es un desplegable.",
        "Comisiones se suma al menú de Finanzas, dentro de Compras.",
      ],
    },
    {
      title: "Cobros que avisan solos cuándo cobrar",
      items: [
        "Las cuotas del plan de pagos ya no tienen fecha: seña, cuota 1 previo a la obra, cuota 2 con la obra finalizada y cuota 3 con la habilitación finalizada. La fecha se completa al cobrar.",
        "Cada cuota queda lista para cobrar sola cuando llega su momento (la 1, diez días antes del primer día de obra) y vence a los diez días; lo pactado distinto se pone en una fecha fija.",
        "Cobros avisa arriba cuántos clientes están listos para cobrar y los marca en la lista; al entrar ya no aparecen los que pagaron todo.",
        "Los listos para cobrar aparecen también en «Para hacer hoy» y en el mail de cada mañana de Finanzas.",
      ],
    },
    {
      title: "Qué se le factura a cada cliente",
      items: [
        "Al ganar un lead, el asesor tiene que decir qué se le factura: «Facturación normal» (todo el presupuesto) o el monto y el motivo. Sin eso no se crea el proyecto.",
        "El monto se escribe sin IVA, con IVA o como porcentaje del presupuesto, y los otros se calculan solos; con 0, no lleva factura.",
        "Facturación muestra por separado el presupuesto, lo que hay que facturar, lo ya facturado y lo que falta; al emitir se propone lo que falta.",
      ],
    },
    {
      title: "Facturas que no van como deuda",
      items: [
        "«Ya está registrada»: elegir a mano el gasto al que corresponde, crear el gasto pagado desde la factura o marcarla ya contemplada.",
      ],
    },
    {
      title: "Ver qué movimientos tienen factura",
      items: [
        "En Movimientos, una columna dice si cada gasto tiene factura (electrónica, adjunta, solo número o sin factura), con un filtro para ver solo los que no tienen.",
      ],
    },
    {
      title: "Las facturas recibidas sugieren el gasto ya cargado",
      items: [
        "En las facturas por revisar se ven los gastos ya cargados más parecidos, también los cargados sin proveedor, con el porqué. Un toque y quedan vinculados.",
      ],
    },
    {
      title: "Pagar desde una cuenta de otra moneda",
      items: [
        "Una deuda en pesos se puede pagar desde una cuenta en dólares, y al revés, con la cotización del día.",
      ],
    },
    {
      title: "Filtros en las facturas recibidas",
      items: [
        "En Finanzas → Facturas, las facturas recibidas se filtran por proveedor, por tipo, por fecha y buscando por número, RUT o razón social.",
      ],
    },
    {
      title: "Arreglos",
      items: [
        "«Arrancar cuenta» ahora deja también en cero lo que había quedado a favor por pagos viejos.",
        "En «Para hacer hoy», los avisos de comisiones y de costos fijos vencidos ahora abren su pantalla; los que se resuelven en el Inicio bajan hasta «Por conciliar».",
        "Al emitir una factura con un porcentaje, el monto con decimales se leía mal y salía 100 veces más grande; ahora se lee bien (no se emitió ninguna con el error).",
      ],
    },
  ],
};

const RELEASE_13_0: Release = {
  version: "13.0",
  date: "21 de octubre de 2026",
  sections: [
    {
      title: "Finanzas, ordenada como un programa de contabilidad",
      items: [
        "Menú en cinco grupos: Inicio, Ventas, Compras, Bancos e Informes.",
        "Inicio junta la posición, lo que falta conciliar y los pendientes.",
      ],
    },
    {
      title: "Por conciliar: facturas, movimientos y banco se encuentran",
      items: [
        "Una sola lista con lo que el banco muestra y no está cargado, lo cargado que el banco no muestra, facturas por revisar y posibles duplicados.",
        "Nueva pantalla Banco: lo que coincide se confirma con un clic y queda fijo.",
      ],
    },
    {
      title: "Proveedores al día con su estado de cuenta",
      items: [
        "Arrancar cuenta y Ajustar: la deuda queda igual a la del estado de cuenta, sin tocar la caja.",
        "Las facturas de proveedores con cuenta corriente entran solas a la deuda; las notas de crédito se descuentan con un botón.",
      ],
    },
    {
      title: "Tarjetas, cuenta del socio y adelantos",
      items: [
        "Cada gasto de la tarjeta se marca de Voltia o personal; lo personal no cuenta como gasto de la empresa.",
      ],
    },
    {
      title: "Cierre de mes",
      items: [
        "Lista de control, archivo en Excel para la contadora y cierre: un mes cerrado no se cambia.",
      ],
    },
    {
      title: "Facturas de proveedores: el proveedor se elige una sola vez",
      items: [
        "En la bandeja de facturas recibidas, al elegir de qué proveedor es una factura, se asigna a todas las que tienen el mismo RUT.",
        "El proveedor queda con ese RUT guardado, así las facturas que lleguen después entran ya con su proveedor.",
      ],
    },
    {
      title: "Operaciones desde el chat de Claude",
      items: [
        "Calendario de obras por cuadrilla, con fechas confirmadas o tentativas y los días libres de cada equipo.",
        "Entregables de una obra: fotos, videos de ensayo, documentos de UTE firmados y qué falta.",
        "Tickets abiertos, mantenimientos que vienen, informe del capataz y datos técnicos de la obra.",
        "Cambiar el estado de una subetapa: muestra qué cambia y lo hace solo cuando se confirma.",
      ],
    },
  ],
};

const RELEASE_12_9: Release = {
  version: "12.9",
  date: "19 de octubre de 2026",
  sections: [
    {
      title: "Al entrar, el aviso dice qué está mal",
      items: [
        "Si el usuario no existe, el aviso lo dice y recuerda que va el email completo o el usuario; si el usuario existe y la contraseña no es, dice eso.",
        "Cada intento de entrar queda registrado, para ayudar a quien no puede entrar.",
      ],
    },
    {
      title: "Entrar con un código por mail, sin contraseña",
      items: [
        "Nueva opción en la entrada: llega un código de 6 números al mail y se entra con él. Para el equipo y para los clientes del portal.",
        "Vence a los 10 minutos, sirve una vez y no crea usuarios.",
      ],
    },
    {
      title: "La sesión ya no se cierra a la semana",
      items: [
        "Se renueva sola con el uso: pide entrar de nuevo solo si pasan 10 días sin abrir Voltia PM.",
      ],
    },
    {
      title: "Pre-ingeniería: la minuta, sin copias repetidas",
      items: [
        "Al completar la pre-ingeniería desde la minuta, se ofrecen las que ya están en el proyecto con el botón Usar esta: no hace falta volver a subirla.",
        "Si igual se sube un PDF que el proyecto ya tiene, se usa ese y no se guarda otra copia.",
      ],
    },
    {
      title: "Arreglos",
      items: ["Al cambiar la contraseña, errar la actual ya no cierra la sesión."],
    },
  ],
};

const RELEASE_12_8: Release = {
  version: "12.8",
  date: "17 de octubre de 2026",
  sections: [
    {
      title: "Experiencia Solar: los pasos se dan por hechos solos",
      items: [
        "Al mandar un mensaje modelo y registrar el contacto, el paso que resuelve queda hecho: no hace falta tildarlo aparte. También el aviso de habilitación.",
        "El acceso al portal, el contrato firmado y el alta en reportes se dan por hechos solos cuando Voltia PM ve que pasaron.",
      ],
    },
    {
      title: "Abrir en WhatsApp",
      items: [
        "Los mensajes modelo tienen un botón que abre el chat del cliente con el mensaje ya escrito y registra el contacto.",
      ],
    },
    {
      title: "Todos los pasos del recorrido tienen plazo",
      items: [
        "Cada paso tiene su plazo desde lo que lo dispara: el cierre del onboarding, la fecha de obra confirmada, el fin de la obra o la encuesta.",
        "El aviso de habilitación se mide en horas: 48 horas desde que UTE habilitó.",
      ],
    },
    {
      title: "Cadencia de contacto: un día de margen",
      items: [
        "El día en que se cumple la cadencia el cliente aparece como \"toca hoy\", en amarillo; recién al día siguiente cuenta como fuera de cadencia.",
        "Operaciones y Experiencia Solar muestran la misma cuenta de clientes sin comunicación.",
      ],
    },
    {
      title: "Resumen diario, reclamos y feriados",
      items: [
        "El resumen de Experiencia Solar suma la sección Para contactar hoy y cuenta en días hábiles.",
        "Un reclamo nuevo desde el portal avisa a Experiencia Solar en el momento.",
        "Los plazos en días hábiles ya no cuentan los feriados no laborables, el Carnaval ni la Semana de Turismo.",
      ],
    },
  ],
};

const RELEASE_12_7: Release = {
  version: "12.7",
  date: "16 de octubre de 2026",
  sections: [
    {
      title: "Traer los datos de un solo generador",
      items: [
        "En el reporte de cada generador hay un botón Traer datos que pide a Growatt o Huawei los datos del período solo de ese cliente, sin esperar a los demás.",
        "Vuelve a traer el período entero aunque ya estuviera completo, y reemplaza lo cargado a mano: por eso pide confirmación.",
      ],
    },
    {
      title: "Reportes mensuales: salen solos",
      items: [
        "Los reportes de generación se mandan solos todos los días a las 10, apenas están listos, sin tener que apretar Enviar pendientes.",
      ],
    },
    {
      title: "Pagos a instaladores: solo las obras agendadas",
      items: [
        "En Instaladores y en Mis cobros solo aparecen las obras agendadas en el calendario con un equipo tercerizado.",
        "Las ventas sin agendar o con equipo propio ya no figuran sin asignar ni cuentan como deuda.",
      ],
    },
    {
      title: "Comentarios de Gerencia",
      items: [
        "Lo que comenta Gerencia, desde cualquier pantalla, aparece con el rótulo GERENCIA destacado y el nombre, en vez del área de esa pantalla.",
        "Lo mismo con los contactos con el cliente que registra Gerencia.",
      ],
    },
  ],
};

const RELEASE_12_6: Release = {
  version: "12.6",
  date: "14 de octubre de 2026",
  sections: [
    {
      title: "Reportes de generación para comercios y empresas",
      items: [
        "Nueva tarifa General Simple de UTE, la de comercios y empresas, para los generadores marcados como empresa.",
        "Las plantas Huawei con día de corte traen los datos de su ciclo de lectura de UTE y no los del mes calendario.",
      ],
    },
    {
      title: "Paneles, red y montaje a la vista para agendar",
      items: [
        "En Datos técnicos de cada proyecto y en el espacio de Ingeniería: cuántos paneles, mono o trifásica, el tipo de techo y si van coplanares o inclinados.",
        "Salen del formulario de pre-ingeniería, que suma la opción Suelo y la pregunta coplanar o inclinado.",
        "Se comparan con el unifilar y con los datos del sistema; si algo no coincide, aparece un aviso con las diferencias.",
        "Los datos del sistema los carga solo Ingeniería: en la ficha ya no se editan, y los suministros se agregan desde el unifilar.",
        "La Pre-Ingeniería no se puede cerrar sin la pre-ingeniería completa, el unifilar y todo coincidiendo.",
        "Al guardar un unifilar, los datos del sistema del proyecto se actualizan solos.",
      ],
    },
  ],
};

const RELEASE_12_5: Release = {
  version: "12.5",
  date: "13 de octubre de 2026",
  sections: [
    {
      title: "Generación y consumo, como en la aplicación de Growatt",
      items: [
        "En la ficha del cliente, la sección Generación y consumo con las pestañas Hora (curva del día cada 5 minutos), Día, Mes y Año.",
        "El resumen del período: autoconsumo, exportado e importado de la red.",
        "La misma vista en el portal de Voltia, para que el cliente no necesite la aplicación del inversor.",
        "Si la planta no mide el consumo, se muestra solo la producción. Huawei: Día, Mes y Año.",
      ],
    },
  ],
};

const RELEASE_12_4: Release = {
  version: "12.4",
  date: "12 de octubre de 2026",
  sections: [
    {
      title: "Cada área comenta y adjunta desde su pantalla",
      items: [
        "Ingeniería, Tramitación UTE, Experiencia Solar (en la ficha) y Finanzas (en el cobro) tienen su bloque Comentarios y archivos, sin ir a la pantalla del proyecto.",
        "Todo queda en el mismo proyecto y aparece en la ficha del cliente marcado con el área que lo hizo.",
        "Nueva pestaña Contacto con el cliente en el proyecto, y en la ficha los archivos se abren desde el historial.",
        "Lo que se adjunta en un lead después de ganado pasa también al proyecto.",
      ],
    },
    {
      title: "Videos para clientes en el portal",
      items: [
        "El portal de Voltia tiene una pestaña nueva, Videos: el cliente encuentra ahí los videos que le vamos mandando durante el proceso, para volver a verlos cuando quiera, con su material de apoyo.",
        "Se cargan desde Capacitación → Gestionar, igual que los del equipo: se crea un área y se le tilda \"Clientes (portal de Voltia)\".",
        "En el reproductor de Capacitación, los videos de esas áreas tienen un botón nuevo, Enlace para el cliente: copia un enlace que abre el video en su portal, para mandárselo por WhatsApp.",
        "En Seguimiento se ve qué clientes vieron cada video.",
      ],
    },
    {
      title: "El acceso al portal, también en la ficha del cliente",
      items: [
        "En la ficha de cada cliente de Experiencia Solar, arriba a la derecha, están ahora las acciones del portal que antes estaban solo en el listado: Ver como el cliente (el ojito), Reenviar acceso, Copiar enlace del portal y, si todavía no tiene usuario, Crear acceso al portal.",
      ],
    },
    {
      title: "El menú del portal, abajo en el celular",
      items: [
        "En el celular, las secciones del portal ya no quedan cortadas arriba: pasaron a una barra fija abajo, con ícono y nombre, como en las aplicaciones del teléfono. En la computadora siguen las pestañas de arriba.",
      ],
    },
  ],
};

const RELEASE_12_3: Release = {
  version: "12.3",
  date: "11 de octubre de 2026",
  sections: [
    {
      title: "La seña, más clara en el contrato",
      items: [
        "Los contratos nuevos dicen que la seña no se devuelve si el cliente desiste por decisión propia (compensa el trabajo de ingeniería y la reserva de fecha), y que sí se devuelve si el banco no aprueba el crédito o si UTE no aprueba la instalación. Los contratos ya generados no cambian.",
      ],
    },
    {
      title: "Contrato, proforma y Plan de Protección en Documentos del proyecto",
      items: [
        "Al generar el contrato, la proforma o las condiciones del Plan de Protección contra Granizo, el PDF aparece también en Documentos del proyecto, rotulado \"Contrato v2\", \"Proforma v1\" o \"Plan de Protección v1\". Así lo encuentra cualquiera que vea el proyecto, sin entrar a la herramienta.",
        "Queda a la vista la versión vigente: si se genera una nueva, reemplaza a la anterior; si se descarta, vuelve a mostrarse la anterior.",
        "En Documentos hay un filtro nuevo, Comercial, que junta estos documentos y el contrato firmado.",
      ],
    },
    {
      title: "Contrato firmado, a la vista en el proyecto",
      items: [
        "En la ficha del proyecto hay un bloque nuevo, Contrato firmado, que dice si ya está cargado o si falta. Desde ahí se ve, se sube (PDF o foto, también las del iPhone) y se reemplaza.",
        "No frena ninguna etapa. En cambio, el resumen diario por mail le suma a cada asesor la sección Contratos pendientes de firma: sus clientes con contrato generado y sin el firmado cargado, con cuántos días hace que se mandó el contrato y el link al proyecto. Cuando se sube, el cliente sale de la lista.",
      ],
    },
    {
      title: "Presentación de Experiencia Solar",
      items: [
        "En el panel del lead ganado hay un mensaje listo para copiar con el que el asesor le presenta al cliente a la persona de Experiencia Solar, que desde ahí es su contacto. Ya sale con el nombre del cliente y el de la responsable de Experiencia Solar, y se puede retocar antes de copiar.",
      ],
    },
    {
      title: "Arreglos",
      items: [
        "En el panel del lead se sacó el botón viejo Generar propuesta comercial. Las propuestas se arman con Armar propuesta (casas) o Cotizador B2B (empresas).",
      ],
    },
  ],
};

const RELEASE_12_2: Release = {
  version: "12.2",
  date: "10 de octubre de 2026",
  sections: [
    {
      title: "El pago al instalador se genera al agendar la obra",
      items: [
        "La primera vez que una obra se agenda con un equipo tercerizado, el pago de la mano de obra aparece solo en Pagos a instaladores, a nombre de quien cobra por ese equipo. Ya no hay que asignarlo a mano.",
        "Las obras de equipos propios ya no quedan como pagos pendientes de asignar.",
        "Después el pago ya no cambia solo: si la obra se reagenda o cambia de equipo, se corrige a mano si hace falta.",
        "En Admin → Equipos, cada equipo tercerizado tiene quién cobra la mano de obra.",
      ],
    },
  ],
};

const RELEASE_12_1: Release = {
  version: "12.1",
  date: "9 de octubre de 2026",
  sections: [
    {
      title: "Los proyectos archivados salen del listado",
      items: [
        "En Proyectos, los archivados ya no aparecen en el listado: archivar pasa a ser sacarlo de la vista.",
        "Para verlos o recuperarlos está el botón Archivados (N), al lado de los filtros.",
      ],
    },
    {
      title: "Cobros muestra a todos los clientes",
      items: [
        "En Cobros, en Finanzas y en Experiencia Solar, se saca el filtro Activos / Todos, que dejaba afuera a los clientes con la obra habilitada aunque debieran plata.",
        "Para acotar queda el filtro por estado del pago, igual que antes.",
      ],
    },
  ],
};

const RELEASE_12_0: Release = {
  version: "12.0",
  date: "8 de octubre de 2026",
  sections: [
    {
      title: "El inversor entra en la plantilla de materiales",
      items: [
        "La plantilla Base trae el inversor Growatt de 6 kW, en cero como el resto. Si la obra lleva otro, se cambia con ⇄.",
        "Al cargar cantidades, Enter guarda y pasa directo a la siguiente: la lista se completa de corrido, sin el mouse.",
        "Inversores, medidores, dongles y el Shine pasan al rubro Inversor y monitoreo, con dos grupos: Inversores (mono y trifásicos juntos) y Monitoreo y medición.",
      ],
    },
    {
      title: "Arreglos",
      items: [
        "El teléfono del cliente ya no exige el formato de celular uruguayo: se puede cargar un número de Argentina u otro país, un fijo, o escribirlo con +, espacios, guiones o paréntesis.",
      ],
    },
  ],
};

const RELEASE_11_9: Release = {
  version: "11.9",
  date: "7 de octubre de 2026",
  sections: [
    {
      title: "El catálogo de materiales se ordena en subgrupos",
      items: [
        "Eléctrica tenía adentro 175 de los 307 ítems del catálogo: cables, caños, bandejas, térmicas, tableros y jabalinas, todo junto. Buscar un cable obligaba a recorrer el rubro entero.",
        "Ahora el catálogo tiene dos niveles. Eléctrica quedó abierta en Cables · Canalización · Protecciones · Terminales y conexionado · Tableros y gabinetes · Puesta a tierra · Fijación y varios.",
        'Al agregar un ítem a la lista de un proyecto, los grupos se abren por subgrupo y muestran de qué rubro son ("Eléctrica › Cables").',
        "En Administración → Materiales las subcategorías se ven debajo de su rubro, y al crear una categoría se elige de qué rubro cuelga.",
      ],
    },
    {
      title: "Las plantillas de materiales las configura Ingeniería",
      items: [
        "Administrar las plantillas de lista de materiales ya no es solo del administrador: también lo puede hacer Ingeniería, que es quien las usa.",
        "Las categorías del catálogo siguen siendo del administrador: definen la estructura del catálogo y de los PDF.",
      ],
    },
    {
      title: "Una sola plantilla de materiales: la lista se arma completando cantidades",
      items: [
        'Las tres plantillas por tipo de conexión se reemplazan por una sola, "Base", con todo lo que va en casi todas las obras y la cantidad en cero.',
        'Lo que cambia según la obra se resuelve en el mismo renglón con el botón ⇄: diferencial de 2 o 4 polos, caño de 1" o 1¼", medidor mono o trifásico.',
        "La lista se ve por secciones, cada una con su + Agregar que abre el catálogo directo ahí.",
        "Los materiales en cero se resaltan, no salen en el PDF ni en compras, y hay un botón para quitar los que no van en esa obra.",
      ],
    },
  ],
};

const RELEASE_11_8: Release = {
  version: "11.8",
  date: "5 de octubre de 2026",
  sections: [
    {
      title: "Los documentos del proyecto se pueden leer desde el chat de Claude",
      items: [
        "Claude lee los adjuntos de una obra —memorias, informes, listas de materiales, propuestas, reportes y planillas— sin que haya que descargarlos ni adjuntarlos a mano.",
        "Los planos se ven: el unifilar y la lámina del gabinete se vuelven a dibujar y se muestran como imagen. Las fotos de obra también.",
        "La lista de documentos del proyecto ya no se corta en 25 y se puede buscar por nombre.",
      ],
    },
  ],
};

const RELEASE_11_7: Release = {
  version: "11.7",
  date: "2 de octubre de 2026",
  sections: [
    {
      title: "Plan de Protección: vandalismo opcional",
      items: [
        "Casilla nueva «Incluye vandalismo» en las Condiciones y Anexo A: el plan también repone paneles dañados a propósito por terceros, al mismo precio y con el mismo trámite que el granizo.",
        "El documento pasa a llamarse «contra Granizo y Vandalismo»; el robo y los demás equipos siguen sin cubrirse.",
      ],
    },
  ],
};

const RELEASE_11_6: Release = {
  version: "11.6",
  date: "1 de octubre de 2026",
  sections: [
    {
      title: "Administración: cuánto se gasta en inteligencia artificial",
      items: [
        "Nueva pestaña «Gasto de IA» en Administración: lo que gasta Voltia PM en inteligencia artificial, por mes, por función y por modelo, en dólares.",
        "Se mide todo: el asistente de preguntas, el Proyecto Final, los informes y audios de las visitas técnicas, la lectura de minutas, de cédulas y de facturas, y el mail de novedades.",
      ],
    },
    {
      title: "Reporte mensual de indicadores por correo",
      items: [
        "El día 1 de cada mes llega por correo el reporte de indicadores del mes que terminó, con el mismo formato que el de los lunes.",
        "Cada número viene con el del mes anterior para comparar.",
      ],
    },
  ],
};

const RELEASE_11_5: Release = {
  version: "11.5",
  date: "30 de septiembre de 2026",
  sections: [
    {
      title: "Ventas con más de un inversor: un suministro por inversor",
      items: [
        "Cada inversor es un suministro: una cuenta UTE aparte, con su consulta y su trámite, y puede ser de otro titular.",
        "Al convertir el lead, el proyecto nace con un sistema por inversor, con los paneles de la propuesta.",
        "En Onboarding, una pestaña por suministro para mandar una consulta a UTE por cada cuenta.",
        "Documentos UTE, unifilar y Trámites UTE: un juego de papeles, un plano y una tarjeta por suministro.",
        "La obra queda habilitada cuando salen todas las cuentas; con cada una, aviso para encender ese inversor.",
        "El contrato y la proforma siguen siendo uno solo y nombran todos los inversores.",
      ],
    },
  ],
};

const RELEASE_11_4: Release = {
  version: "11.4",
  date: "29 de septiembre de 2026",
  sections: [
    {
      title: "Cotizador: varios inversores en una misma propuesta, también de distinta marca o potencia",
      items: [
        "Con + Agregar inversor aparece una fila por inversor, cada una con su marca, su potencia y sus paneles.",
        "Los paneles se reparten solos según la potencia de cada inversor, o se cargan a mano.",
        "Cada inversor se cotiza por separado, con su instalación eléctrica.",
        "En la propuesta se describen uno por uno: \"1 Growatt de 8 kW + 1 Huawei de 6 kW\".",
      ],
    },
    {
      title: "Cadencia de contacto: una semana hábil, y los habilitados salen del semáforo",
      items: [
        "La cadencia se cuenta en días hábiles, y los días de Último contacto también.",
        "E1 y E2 quedan en 5 días hábiles. Antes E1 estaba en 3.",
        "La etapa 3 deja de tener cadencia: los habilitados ya no figuran en rojo sin tener nada pendiente.",
        "Siguen apareciendo cuando pasa algo: una encuesta con nota baja, un reclamo, una novedad.",
      ],
    },
    {
      title: "Gabinete metálico: el plano para el fabricante se arma solo",
      items: [
        "Herramienta nueva en Ingeniería → Gabinete metálico: se cargan las medidas y sale la lámina para el fabricante.",
        "Todo chapa plegada, sin herrajes y sin perforar; ninguna medida queda librada al criterio del taller.",
        "La vista previa se actualiza mientras se cargan las medidas, y con Ampliar se ve a pantalla completa.",
        "Cada emisión se guarda como v1, v2, v3… en los documentos del proyecto, sin pisar las anteriores.",
      ],
    },
    {
      title: "Plan de Protección contra Granizo",
      items: [
        "Nueva pestaña Plan granizo en Experiencia Solar, con el estado de cada plan, vencimientos y cobros.",
        "El nombre del cliente sale en rojo cuando el plan está por vencer, venció sin pago o quedó suspendido.",
        "En la ficha del cliente se da de alta el plan, se carga el Anexo A, las fotos y los cobros, y se siguen los daños por granizo.",
        "Las condiciones y el Anexo A se generan desde la ficha o desde la subetapa Contrato del Onboarding.",
        "Ocho mensajes modelo del plan, listos para copiar.",
      ],
    },
    {
      title: "\"La aplicación de tu inversor\", no \"la app\"",
      items: [
        "El mensaje \"Ya podés encender + capacitación\" ahora dice \"la aplicación de tu inversor\".",
      ],
    },
  ],
};

const RELEASE_11_3: Release = {
  version: "11.3",
  date: "25 de septiembre de 2026",
  sections: [
    {
      title: "La factura del cliente se puede adjuntar",
      items: [
        "En Finanzas → Facturación al cliente hay una columna nueva, Factura, con un ícono por fila.",
        "Si el proyecto no tiene la factura adjunta aparece el ícono de subir; si ya la tiene, uno para verla y otro para descargarla.",
        "Hay una sola factura por proyecto: si se sube otra, reemplaza a la anterior.",
      ],
    },
    {
      title: "La modalidad de pago se elige, y lo que exige se hace",
      items: [
        "La subetapa \"Modalidad de pago definida\" pregunta primero cómo paga el cliente: financiación bancaria, pago directo u otro.",
        "Cada opción pide lo suyo ahí mismo: la proforma, el plan de pagos o la explicación de qué se acordó.",
        "El plan de pagos ahora lo crea el asesor desde esa subetapa, y lo puede editar.",
        "La subetapa no se puede completar sin elegir la modalidad, y los ítems no se pueden tildar sin que el documento exista: se marcan solos cuando aparece.",
      ],
    },
    {
      title: "Contrato firmado por las dos partes",
      items: [
        "El recorrido de Experiencia Solar tiene un paso nuevo en la etapa 1: contrato firmado por las dos partes, recabado y archivado.",
        "Si el cliente está en Montevideo, que pase a firmarlo; si es del interior, por correo, con ida y vuelta.",
      ],
    },
  ],
};

const RELEASE_11_2: Release = {
  version: "11.2",
  date: "24 de septiembre de 2026",
  sections: [
    {
      title: "El resumen diario de Experiencia Solar, en tres secciones",
      items: [
        "El correo del recorrido separa lo que antes venía mezclado en un solo número: Pendientes (tienen plazo y ya venció), Novedades (pasó algo en el proyecto después de la última vez que le hablamos) y Fuera de cadencia (les debemos el contacto del período).",
        "El asunto lo dice de entrada: \"2 pendientes · 12 novedades · 85 fuera de cadencia\". Antes sumaba todo y decía \"85 pendientes\", que asustaba y tapaba las pocas cosas con plazo vencido.",
        "Un cliente no se repite: si tiene novedad se lista arriba, con los días sin contacto marcados ahí mismo.",
      ],
    },
    {
      title: "Botón \"Ya lo vi\" para apagar el punto de novedad",
      items: [
        "En la ficha del cliente, arriba del historial, aparece cuando el cliente tiene el punto amarillo encendido: lo apaga sin registrar un contacto que no existió.",
        "Apaga el punto para todos, igual que el resto de las señales, y no lo silencia para siempre: si después pasa algo nuevo, el punto vuelve.",
        "No cuenta como contacto: los días sin contacto siguen corriendo. \"Lo miré\" no es \"le hablé\".",
      ],
    },
    {
      title: "El reporte mensual ya no enciende la luz de novedad",
      items: [
        "El envío del reporte fotovoltaico toca a todos los generadores el mismo día y prendía el punto amarillo en todos a la vez, con lo cual dejaba de señalar lo que hay que mirar.",
        "Ahora el envío sigue quedando en el historial del cliente, pero no prende el punto.",
      ],
    },
    {
      title: "Se saca el paso \"Repaso de garantías\" de Post-habilitación",
      items: [
        "La etapa 3 del recorrido pasa de cinco pasos a cuatro: capacitación, acceso al inversor, alta en reportes y recorrido por el portal.",
        "Se retiró porque no se hacía: la garantía ya está en el contrato firmado y el paso no producía ningún documento nuevo.",
        "También se retiró la plantilla \"Garantías y cierre\", que se ofrecía desde ese paso. Las plantillas del recorrido pasan de 15 a 14.",
      ],
    },
  ],
};

const RELEASE_11_1: Release = {
  version: "11.1",
  date: "23 de septiembre de 2026",
  sections: [
    {
      title: "Cotizar varias instalaciones en una sola propuesta",
      items: [
        "El cotizador tiene un campo nuevo, Cantidad de inversores: poniendo más de uno se cotizan varias instalaciones juntas en una sola propuesta.",
        "La potencia que se carga es la de un inversor y los paneles van sumados entre todas las instalaciones.",
        "El costo del inversor y el de la instalación eléctrica se multiplican por la cantidad; el resto no. La eléctrica se calcula por instalación, así que dos de 12 paneles cuestan como dos de 12 y no como una de 24.",
        "La propuesta lo muestra en las especificaciones y en la línea de cotización. Con un solo inversor el documento queda exactamente como antes.",
      ],
    },
  ],
};

const RELEASE_11_0: Release = {
  version: "11.0",
  date: "21 de septiembre de 2026",
  sections: [
    {
      title: "Los pagos del cliente ahora aparecen en su historial",
      items: [
        "Cuando un cliente paga —la seña, una cuota, el saldo—, queda registrado en el historial de su ficha con la etiqueta Cobros: qué pagó, cuánto y cuándo. Antes había que ir a Finanzas a buscarlo.",
        "Se muestran solo los cobros efectivos, no los previstos: un cobro planificado es trabajo nuestro, no algo que el cliente hizo.",
        "Los gastos de la obra no aparecen: los costos de materiales y las comisiones no son del cliente.",
      ],
    },
  ],
};

const RELEASE_10_9: Release = {
  version: "10.9",
  date: "19 de septiembre de 2026",
  sections: [
    {
      title: "Indicadores y metas desde el chat de Claude",
      items: [
        "Los indicadores del mail de los lunes se pueden pedir en el chat para cualquier período (semana, mes, trimestre, año o rango de fechas): leads, propuestas, visitas, ventas con su monto, conversión, tiempos del embudo, obras y kWp.",
        "Se puede comparar contra el período anterior, ver el desglose por vendedor y la lista de ventas, visitas y obras.",
        "Avance de las metas del trimestre y del año, y cuánto duran en la realidad las etapas de obra frente a su plazo.",
      ],
    },
    {
      title: "Control de etapas y operaciones desde el chat de Claude",
      items: [
        "Qué obras tienen la etapa vencida o por vencer, con su responsable, como en el panel de operaciones del dashboard.",
        "Clientes sin comunicación según la cadencia de su recorrido, obras vendidas sin fecha de instalación y el panel de trámites UTE.",
      ],
    },
    {
      title: "Fechas del lead desde el chat de Claude",
      items: [
        "Las fechas del proceso de un cliente potencial (alta, propuesta, visita agendada, visita realizada, cierre) se pueden corregir desde el chat. Siguen completándose solas.",
        "Todo cambio de fecha queda en el historial, y una fecha cargada a mano se ve el mismo día en el panel, el listado y las métricas.",
      ],
    },
    {
      title: "Finanzas desde el chat de Claude",
      items: [
        "Estado de resultados de un mes, trimestre, año o cualquier rango de fechas, con los mismos números que la pestaña Estado de resultados.",
        "Cobros a clientes con y sin plan de pagos, cuotas vencidas y por vencer.",
        "Comisiones pendientes de los asesores y pagos pendientes a los instaladores tercerizados.",
      ],
    },
  ],
};

const RELEASE_10_8: Release = {
  version: "10.8",
  date: "18 de septiembre de 2026",
  sections: [
    {
      title: "Reportes fotovoltaicos: el reporte dice qué días cubre",
      items: [
        "El reporte ya no dice solo el mes: muestra el período medido, de qué día a qué día. Sin día de corte es el mes completo (1 al 31 de agosto); con día de corte es el ciclo del medidor de UTE (7 de julio al 6 de agosto).",
        "El asunto y el texto del mail al cliente dicen el mismo período que el PDF.",
        "La pantalla de Reportes FV abre siempre en el mes anterior, que es el que se reporta.",
      ],
    },
    {
      title: "Reportes fotovoltaicos: el envío deja de ser por mes",
      items: [
        "\"Enviar pendientes\" manda todo reporte generado que el cliente todavía no recibió, hasta una fecha de corte, sea del mes que sea. Si a alguien le quedó un mes sin mandar, recibe los dos.",
        "Desde la misma pantalla se pueden regenerar todos los PDF pendientes antes de enviar.",
        "Los clientes con día de corte tienen su reporte listo solos a los 7 días de cerrar su ciclo, sin esperar al mes siguiente.",
      ],
    },
  ],
};

const RELEASE_10_7: Release = {
  version: "10.7",
  date: "17 de septiembre de 2026",
  sections: [
    {
      title: "La comisión se registra sola al ganar la venta",
      items: [
        "Al marcar un lead como ganado, la comisión queda registrada sin confirmar nada, tomando el precio de la última propuesta publicada. Antes, si se cerraba el modal sin confirmar, la venta quedaba sin monto para siempre.",
        "El modal sigue apareciendo, pero ahora es para cambiar la propuesta elegida si el cliente aceptó otra versión: se recalcula la comisión y el pendiente en Finanzas.",
        "En los informes, el monto de cada venta sale de la propuesta y no de la comisión.",
      ],
    },
    {
      title: "El reporte semanal de indicadores llega al correo de la empresa",
      items: [
        "El mail de indicadores que sale los lunes a la madrugada pasa a llegar a la casilla de Voltia, la misma donde llegan el resto de los avisos del sistema. Antes iba a una casilla personal.",
      ],
    },
  ],
};

const RELEASE_10_6: Release = {
  version: "10.6",
  date: "16 de septiembre de 2026",
  sections: [
    {
      title: "El calendario ya no es solo de obras",
      items: [
        'Además de las instalaciones se pueden agendar mantenimientos, soportes/reclamos y visitas técnicas, con el botón "+ Agendar otra cosa".',
        "Se agendan en un día y se le pueden sumar días sueltos, que no tienen por qué ser seguidos: un mantenimiento puede quedar el lunes y el jueves sin tocar el miércoles.",
        "Cada tipo se distingue por una barra de color a la izquierda y un ícono. El fondo sigue siendo el color del equipo y el rayado sigue marcando las fechas sin confirmar.",
        "Filtro para elegir qué ver, y cada uno guarda su propia combinación para la próxima vez.",
        "Si el evento se asigna a un cliente, queda en la ficha del proyecto y aparece en sus novedades. Los de soporte pueden engancharse a un ticket.",
      ],
    },
    {
      title: "Equipos",
      items: [
        "Se dio de baja el equipo Leo: ya no se puede asignar a nada nuevo, pero las obras que hizo siguen mostrando su nombre para no perder el histórico.",
      ],
    },
  ],
};

const RELEASE_10_4: Release = {
  version: "10.4",
  date: "15 de septiembre de 2026",
  sections: [
    {
      title: "Capacitación: videos y documentos para el equipo",
      items: [
        "Nueva sección Capacitación en el menú de tu usuario (arriba a la derecha): videos y documentos para aprender a usar la app y trabajar mejor.",
        "Está dividida por áreas —Ventas, Ingeniería y Tramitación, Operaciones, Experiencia Solar, Finanzas y Otros—, y cada persona ve solo las de su rol.",
        "Los videos se miran dentro de la app, con una lista de reproducción al costado: marca cuáles ya viste, recuerda por dónde ibas y pasa solo al siguiente.",
        "Cada área tiene también sus documentos, que se ven o se descargan.",
        "Botón Copiar enlace para pasarle a un compañero el link a un video puntual.",
        "Quien administra tiene Gestionar: arma las áreas y elige qué roles ven cada una, crea listas, agrega videos de la biblioteca de Voltia eligiéndolos con su miniatura, sube documentos y ve en una tabla quién completó qué.",
      ],
    },
  ],
};

const RELEASE_10_3: Release = {
  version: "10.3",
  date: "13 de septiembre de 2026",
  sections: [
    {
      title: "Ingeniería ya puede dar de alta materiales",
      items: [
        "Quien hace ingeniería entra a Administración y crea ítems nuevos del catálogo sin depender de un administrador.",
        "Dentro de Administración solo ve la sección Materiales: el resto no le aparece.",
        "Puede crear, editar y desactivar ítems. Eliminar y administrar las categorías siguen siendo del administrador.",
      ],
    },
  ],
};

const RELEASE_10_2: Release = {
  version: "10.2",
  date: "9 de septiembre de 2026",
  sections: [
    {
      title: "La etapa del proyecto: quién puede moverla y cómo",
      items: [
        "Fijar la etapa a mano pasó a ser un permiso propio: antes lo podía hacer cualquiera con permiso de edición sobre Operaciones (13 roles, incluidos asesores comerciales, logística e instaladores tercerizados). Ahora solo el Administrador y el Gerente de Operaciones.",
        "Ya se puede retroceder la etapa, no solo avanzarla: si una obra se pospone, se la baja a donde realmente está. Antes el desplegable solo ofrecía avanzar y el sistema ignoraba en silencio cualquier intento de bajarla.",
        'La etapa fijada a mano manda siempre, para adelante y para atrás. Sigue con la marca "manual" al lado y la opción "Volver a automático" devuelve el cálculo por subetapas.',
        "La etapa automática ya no se adelanta por el trámite de UTE: ahora es siempre la primera etapa sin completar. Como el trámite arranca al principio y va en paralelo, antes tapaba cualquier etapa anterior que hubiera quedado abierta.",
      ],
    },
  ],
};

const RELEASE_9_9: Release = {
  version: "9.9",
  date: "27 de agosto de 2026",
  sections: [
    {
      title: "Pagos a instaladores — corregir y anular entregas",
      items: [
        "Ahora se puede corregir o anular una entrega ya registrada a un instalador (por ejemplo, si cargaste un monto que no era), desde el botón de pagos del trabajo, incluso cuando ya está saldado.",
        "La corrección o anulación se refleja al instante en Finanzas: la entrega es un movimiento, así que se actualizan Movimientos, el flujo de fondos y el estado de resultados.",
        "En el listado, el nombre de cada instalador se muestra con su propio color, para identificarlos de un vistazo.",
        "El resumen para WhatsApp ahora muestra las últimas tres obras saldadas (ordenadas por fecha de obra), en vez de solo la última.",
      ],
    },
  ],
};

/** Versiones anteriores para mostrar en el sidebar de novedades. */
export type OldRelease = {
  version: string;
  shortDate: string;
  highlights: string[];
};

export const OLDER_RELEASES: OldRelease[] = [
  {
    version: "16.7",
    shortDate: "27 dic",
    highlights: RELEASE_16_7.sections.map((sec) => sec.title),
  },
  {
    version: "16.6",
    shortDate: "26 dic",
    highlights: RELEASE_16_6.sections.map((sec) => sec.title),
  },
  {
    version: "16.5",
    shortDate: "24 dic",
    highlights: RELEASE_16_5.sections.map((sec) => sec.title),
  },
  {
    version: "16.4",
    shortDate: "23 dic",
    highlights: RELEASE_16_4.sections.map((sec) => sec.title),
  },
  {
    version: "16.3",
    shortDate: "21 dic",
    highlights: RELEASE_16_3.sections.map((sec) => sec.title),
  },
  {
    version: "16.2",
    shortDate: "20 dic",
    highlights: RELEASE_16_2.sections.map((sec) => sec.title),
  },
  {
    version: "16.1",
    shortDate: "19 dic",
    highlights: RELEASE_16_1.sections.map((sec) => sec.title),
  },
  {
    version: "16.0",
    shortDate: "18 dic",
    highlights: RELEASE_16_0.sections.map((sec) => sec.title),
  },
  {
    version: "15.9",
    shortDate: "17 dic",
    highlights: RELEASE_15_9.sections.map((sec) => sec.title),
  },
  {
    version: "15.8",
    shortDate: "16 dic",
    highlights: RELEASE_15_8.sections.map((sec) => sec.title),
  },
  {
    version: "15.7",
    shortDate: "14 dic",
    highlights: RELEASE_15_7.sections.map((sec) => sec.title),
  },
  {
    version: "15.6",
    shortDate: "10 dic",
    highlights: RELEASE_15_6.sections.map((sec) => sec.title),
  },
  {
    version: "15.5",
    shortDate: "8 dic",
    highlights: RELEASE_15_5.sections.map((sec) => sec.title),
  },
  {
    version: "15.4",
    shortDate: "27 nov",
    highlights: RELEASE_15_4.sections.map((sec) => sec.title),
  },
  {
    version: "15.3",
    shortDate: "23 nov",
    highlights: RELEASE_15_3.sections.map((sec) => sec.title),
  },
  {
    version: "15.2",
    shortDate: "20 nov",
    highlights: RELEASE_15_2.sections.map((sec) => sec.title),
  },
  {
    version: "15.1",
    shortDate: "18 nov",
    highlights: RELEASE_15_1.sections.map((sec) => sec.title),
  },
  {
    version: "15.0",
    shortDate: "17 nov",
    highlights: RELEASE_15_0.sections.map((sec) => sec.title),
  },
  {
    version: "14.9",
    shortDate: "16 nov",
    highlights: RELEASE_14_9.sections.map((sec) => sec.title),
  },
  {
    version: "14.8",
    shortDate: "15 nov",
    highlights: RELEASE_14_8.sections.map((sec) => sec.title),
  },
  {
    version: "14.7",
    shortDate: "14 nov",
    highlights: RELEASE_14_7.sections.map((sec) => sec.title),
  },
  {
    version: "14.6",
    shortDate: "13 nov",
    highlights: RELEASE_14_6.sections.map((sec) => sec.title),
  },
  {
    version: "14.5",
    shortDate: "12 nov",
    highlights: RELEASE_14_5.sections.map((sec) => sec.title),
  },
  {
    version: "14.4",
    shortDate: "11 nov",
    highlights: RELEASE_14_4.sections.map((sec) => sec.title),
  },
  {
    version: "14.3",
    shortDate: "10 nov",
    highlights: RELEASE_14_3.sections.map((sec) => sec.title),
  },
  {
    version: "14.2",
    shortDate: "7 nov",
    highlights: RELEASE_14_2.sections.map((sec) => sec.title),
  },
  {
    version: "14.1",
    shortDate: "5 nov",
    highlights: RELEASE_14_1.sections.map((sec) => sec.title),
  },
  {
    version: "14.0",
    shortDate: "3 nov",
    highlights: RELEASE_14_0.sections.map((sec) => sec.title),
  },
  {
    version: "13.9",
    shortDate: "2 nov",
    highlights: RELEASE_13_9.sections.map((sec) => sec.title),
  },
  {
    version: "13.8",
    shortDate: "1 nov",
    highlights: RELEASE_13_8.sections.map((sec) => sec.title),
  },
  {
    version: "13.7",
    shortDate: "30 oct",
    highlights: RELEASE_13_7.sections.map((sec) => sec.title),
  },
  {
    version: "13.6",
    shortDate: "29 oct",
    highlights: RELEASE_13_6.sections.map((sec) => sec.title),
  },
  {
    version: "13.5",
    shortDate: "28 oct",
    highlights: RELEASE_13_5.sections.map((sec) => sec.title),
  },
  {
    version: "13.4",
    shortDate: "27 oct",
    highlights: RELEASE_13_4.sections.map((sec) => sec.title),
  },
  {
    version: "13.3",
    shortDate: "26 oct",
    highlights: RELEASE_13_3.sections.map((sec) => sec.title),
  },
  {
    version: "13.2",
    shortDate: "23 oct",
    highlights: RELEASE_13_2.sections.map((sec) => sec.title),
  },
  {
    version: "13.1",
    shortDate: "22 oct",
    highlights: RELEASE_13_1.sections.map((sec) => sec.title),
  },
  {
    version: "13.0",
    shortDate: "21 oct",
    highlights: RELEASE_13_0.sections.map((sec) => sec.title),
  },
  {
    version: "12.9",
    shortDate: "19 oct",
    highlights: RELEASE_12_9.sections.map((sec) => sec.title),
  },
  {
    version: "12.8",
    shortDate: "17 oct",
    highlights: RELEASE_12_8.sections.map((sec) => sec.title),
  },
  {
    version: "12.7",
    shortDate: "16 oct",
    highlights: RELEASE_12_7.sections.map((sec) => sec.title),
  },
  {
    version: "12.6",
    shortDate: "15 oct",
    highlights: RELEASE_12_6.sections.map((sec) => sec.title),
  },
  {
    version: "12.5",
    shortDate: "13 oct",
    highlights: RELEASE_12_5.sections.map((sec) => sec.title),
  },
  {
    version: "12.4",
    shortDate: "12 oct",
    highlights: RELEASE_12_4.sections.map((sec) => sec.title),
  },
  {
    version: "12.3",
    shortDate: "11 oct",
    highlights: RELEASE_12_3.sections.map((sec) => sec.title),
  },
  {
    version: "12.2",
    shortDate: "10 oct",
    highlights: RELEASE_12_2.sections.map((sec) => sec.title),
  },
  {
    version: "12.1",
    shortDate: "9 oct",
    highlights: RELEASE_12_1.sections.map((sec) => sec.title),
  },
  {
    version: "12.0",
    shortDate: "8 oct",
    highlights: RELEASE_12_0.sections.map((sec) => sec.title),
  },
  {
    version: "11.9",
    shortDate: "7 oct",
    highlights: RELEASE_11_9.sections.map((sec) => sec.title),
  },
  {
    version: "11.8",
    shortDate: "5 oct",
    highlights: RELEASE_11_8.sections.map((sec) => sec.title),
  },
  {
    version: "11.7",
    shortDate: "2 oct",
    highlights: RELEASE_11_7.sections.map((sec) => sec.title),
  },
  {
    version: "11.6",
    shortDate: "1 oct",
    highlights: RELEASE_11_6.sections.map((sec) => sec.title),
  },
  {
    version: "11.5",
    shortDate: "30 sep",
    highlights: RELEASE_11_5.sections.map((sec) => sec.title),
  },
  {
    version: "11.4",
    shortDate: "29 sep",
    highlights: RELEASE_11_4.sections.map((sec) => sec.title),
  },
  {
    version: "11.3",
    shortDate: "25 sep",
    highlights: RELEASE_11_3.sections.map((sec) => sec.title),
  },
  {
    version: "11.2",
    shortDate: "24 sep",
    highlights: RELEASE_11_2.sections.map((sec) => sec.title),
  },
  {
    version: "11.1",
    shortDate: "23 sep",
    highlights: RELEASE_11_1.sections.map((sec) => sec.title),
  },
  {
    version: "11.0",
    shortDate: "21 sep",
    highlights: RELEASE_11_0.sections.map((sec) => sec.title),
  },
  {
    version: "10.9",
    shortDate: "19 sep",
    highlights: RELEASE_10_9.sections.map((sec) => sec.title),
  },
  {
    version: "10.8",
    shortDate: "18 sep",
    highlights: RELEASE_10_8.sections.map((sec) => sec.title),
  },
  {
    version: "10.7",
    shortDate: "17 sep",
    highlights: RELEASE_10_7.sections.map((sec) => sec.title),
  },
  {
    version: "10.6",
    shortDate: "16 sep",
    highlights: RELEASE_10_6.sections.map((sec) => sec.title),
  },
  {
    version: "10.5",
    shortDate: "15 sep",
    highlights: [
      "Cotizador: costear a medida y números más realistas.",
      "Capacitación: reproductor más cómodo y enlaces con vista previa.",
      "Preguntas en los videos de capacitación.",
    ],
  },
  {
    version: "10.4",
    shortDate: "15 sep",
    highlights: RELEASE_10_4.sections.map((sec) => sec.title),
  },
  {
    version: "10.3",
    shortDate: "13 sep",
    highlights: RELEASE_10_3.sections.map((sec) => sec.title),
  },
  {
    version: "10.2",
    shortDate: "9 sep",
    highlights: RELEASE_10_2.sections.map((sec) => sec.title),
  },
  {
    version: "10.1",
    shortDate: "8 sep",
    highlights: [
      "Experiencia Solar: la ficha del cliente es una sola pantalla, con el recorrido a la izquierda y todo el historial a la derecha.",
      "Una sola fila de enlaces entre módulos (Ventas · Proyecto · Ingeniería · Trámite UTE · Experiencia Solar), igual en todas las pantallas.",
    ],
  },
  {
    version: "10.0",
    shortDate: "28 ago",
    highlights: [
      "El Historial de la ficha del cliente muestra también los comentarios dejados dentro de una etapa, una subetapa o una tarea del proyecto, indicando de dónde salió cada uno.",
    ],
  },
  {
    version: "9.9",
    shortDate: "27 ago",
    highlights: RELEASE_9_9.sections.map((sec) => sec.title),
  },
  {
    version: "9.8",
    shortDate: "21 ago",
    highlights: [
      "Panel de operaciones en el Dashboard (Tiempos & SLA): quién está en riesgo, sin fecha de instalación, sin comunicación y dónde se traba el proceso, con la banda de trámites UTE.",
      "Plan de pagos: se puede armar de una sola cuota por el total, y las cuotas por defecto vienen con nombres más claros (pago previo 50%, obra terminada 30%, obra habilitada 20%).",
      "Aumento de potencia contratada a UTE desde Onboarding, con el formulario oficial adjunto ya completo.",
    ],
  },
  {
    version: "9.7",
    shortDate: "19 ago",
    highlights: [
      "La propuesta ya sale con la fecha del día en que se emite, incluso al hacer una versión nueva sobre un cliente cotizado días antes.",
    ],
  },
  {
    version: "9.6",
    shortDate: "17 ago",
    highlights: [
      "Al ganar un proyecto, la app calcula sola cuánto hay que pagarle al instalador tercerizado, con el IVA incluido.",
      'En Finanzas, pestaña "Instaladores" con el total de cada obra, lo pagado y el saldo, filtro por instalador y "Resumen WhatsApp".',
      'Rol nuevo "Instalador tercerizado", que entra a "Mis cobros" y ve solo sus trabajos.',
    ],
  },
  {
    version: "9.5",
    shortDate: "17 ago",
    highlights: [
      "El chat lee las minutas de visita completas: medidas del techo, instalación eléctrica, recorrido de la bajada, sombras y observaciones.",
      "La ficha del cliente trae el relevamiento (tipo de techo, superficie, montaje, suministro, potencia contratada, tarifa y factura mensual) y los datos de contacto.",
      "Consultar el borrador de una propuesta ya no lo modifica.",
    ],
  },
  {
    version: "9.4",
    shortDate: "15 ago",
    highlights: [
      "Foto de referencia por material en las listas y en el PDF, para no confundir ítems parecidos.",
    ],
  },
  {
    version: "9.3",
    shortDate: "13 ago",
    highlights: [
      "Se puede cotizar una propuesta residencial conversando con Claude desde el celular: dicta los datos que faltan, muestra precio, ahorro y cuotas, y emite el PDF recién con la confirmación.",
      "El chat contesta sobre obras y clientes instalados: qué tengo hoy, en qué etapa va una obra y si está en plazo, trámite de UTE, materiales, documentos e historial.",
      "Al conectarse, el chat avisa si está apuntando a producción o a un entorno de prueba.",
      "Arreglos en el cotizador: el guardado automático ya no falla al abrir una propuesta nueva y las propuestas armadas de noche ya no salen fechadas al día siguiente.",
    ],
  },
  {
    version: "9.2",
    shortDate: "12 ago",
    highlights: [
      "Cotizador B2B: propuestas para empresas, con su propio borrador, datos fiscales, tapa propia y una carta escrita para una empresa y no para una casa.",
      "En las propuestas a empresas la comisión del asesor suma una parte del markup que consiga por encima del de referencia.",
      "El ahorro de los reportes se calcula con la tarifa que tiene contratada el cliente, no siempre con Simple.",
      "El saludo de la carta de la propuesta se escribe solo a partir del nombre del cliente.",
    ],
  },
  {
    version: "9.1",
    shortDate: "10 ago",
    highlights: [
      "Cronómetro en vivo de la etapa en la ficha del proyecto, que se pausa los fines de semana.",
      "El consolidador de materiales ahora funciona con un solo proyecto.",
    ],
  },
  {
    version: "9.0",
    shortDate: "9 ago",
    highlights: [
      "Cada proyecto muestra una cuenta regresiva de la etapa en la que está, con semáforo verde/amarillo/rojo, en la ficha, el pipeline y el listado.",
      "Nueva pantalla Administración → Plazos por etapa para definir en días hábiles cuánto debería durar cada etapa.",
      "En Métricas, cada etapa muestra el porcentaje de proyectos cerrados en plazo y el desvío promedio.",
      "Los mails por cada movimiento se reemplazaron por un único resumen diario por persona; la campana sigue avisando al instante.",
      "Nueva pantalla Administración → Resumen diario (mails) para elegir qué recibe cada rol y a qué hora.",
    ],
  },
  {
    version: "8.9",
    shortDate: "8 ago",
    highlights: [
      'Al subir la minuta desde el bot de Telegram, el cliente potencial pasa solo a "Visitado" con la fecha de la visita cargada.',
      "Todo reporte fotovoltaico enviado al cliente llega también en copia oculta a nmachin@voltia.com.uy.",
      "Se destrabó el envío de reportes al cliente (estaba bloqueado para todos los roles) y quedó habilitado para Administrador y Experiencia Solar.",
      'Botón "Enviar todos" en Reportes FV, columna de retorno de la inversión y botones del cierre mensual ordenados por el flujo real.',
      "El monitoreo diario ahora también vigila las 6 plantas Huawei, que además traen sus datos solas cada mes.",
    ],
  },
  {
    version: "8.8",
    shortDate: "7 ago",
    highlights: [
      "Control diario de las plantas: todas las mañanas se revisa que cada una haya generado, y se avisa por mail solo cuando un problema empieza o se resuelve.",
      "Pestaña nueva Monitoreo en Experiencia Solar, con el estado de cada planta y su historial.",
      "El cliente ve en su portal cuánta energía generó cada día del mes.",
      "Botón para ver el portal tal como lo ve el cliente, desde el listado de Generadores.",
    ],
  },
  {
    version: "8.7",
    shortDate: "6 ago",
    highlights: [
      'La ficha de un cliente potencial tiene una sección "Pendientes" con las tareas de todo el equipo que cuelgan de ese cliente.',
      "Desde ahí se crean, completan y reabren pendientes, que quedan atados al cliente automáticamente.",
    ],
  },
  {
    version: "8.6",
    shortDate: "6 ago",
    highlights: [
      "Voltia PM desde el chat de Claude: consultar y cargar información de ventas conversando, con tu usuario y tus permisos, solo para los usuarios habilitados a mano.",
      "En Ventas, el buscador encuentra también por teléfono, email y código, no solo por nombre y dirección.",
      'Estado nuevo "En espera" para las tareas que dependen de un tercero, con el motivo y la fecha de recontacto, y su propia pestaña en "Mis tareas".',
      "Una tarea puede colgar de un cliente potencial, no solo de un proyecto.",
    ],
  },
  {
    version: "8.5",
    shortDate: "5 ago",
    highlights: [
      "Ya se pueden subir las fotos tal como salen del iPhone (HEIC) en todos los lugares donde se suben fotos: la app las convierte solas a JPG al recibirlas.",
      'Ampliaciones de instalaciones existentes: desde el proyecto original, el botón "Crear ampliación" hereda todo lo del cliente y arranca una obra nueva linkeada a la original.',
      'Videos de obra y de visita técnica, con compresión automática, y fotos y videos en la visita de ventas que pasan solos al proyecto al ganar el lead.',
      'En Fotos de Obra, el "Checklist de fotos" con las 23 fotos obligatorias para la entrega.',
    ],
  },
  {
    version: "8.4",
    shortDate: "3 ago",
    highlights: [
      "Reporte semanal de indicadores por email todos los lunes, con ventas y visitas listadas una por una y el avance de las metas del trimestre.",
      'En Métricas, pestaña "Reporte semanal" para verlo en pantalla y enviarlo del momento.',
      "Comisiones: editar y borrar desde el listado, ajustando la fecha vendida, la de pago prevista y el monto.",
    ],
  },
  {
    version: "8.3",
    shortDate: "31 jul",
    highlights: [
      "Reportes fotovoltaicos mensuales: datos automáticos desde Growatt, preparación mensual automática, envío al cliente y portal con historial por año.",
      'Experiencia Solar: columna "Usuario" y botón "Crear usuario" para dar acceso al portal (también a los cargados por planilla).',
      "Tickets: editar título/descripción/prioridad y eliminar; abrir tickets a generadores de Experiencia Solar.",
      "Tarifas de UTE configurables (cargo fijo, potencia, tramos y franjas) y nuevos roles de Gerencia y Logística.",
    ],
  },
  {
    version: "8.2",
    shortDate: "22 jul",
    highlights: [
      'Ventas: pipeline más simple (menos etapas), vista "Priorizada" y contador de reclamos "xR".',
      'Métricas de Operaciones: se corrigió el conteo de "Instalaciones realizadas" (kWp instalados y obras ponderadas).',
      "Correos automáticos unificados con el diseño de marca Voltia.",
      "Proyecto: subir adjuntos desde la vista general. Documentos UTE con autoguardado.",
    ],
  },
  {
    version: "8.1",
    shortDate: "17 jul",
    highlights: [
      'Ingeniería: plantillas de lista de materiales (Monofásico / Trifásico 230 / Trifásico 400) y panel "Control de costos" en vivo.',
      'Etapa del proyecto modificable a mano ("empujón" hacia adelante) y traspasos que muestran a quiénes se notifica.',
      "Tickets del Generador y encuestas de satisfacción por hitos y aniversario.",
      "Dashboard y filtros de proyecto actualizados a las 8 etapas / áreas nuevas.",
    ],
  },
  {
    version: "8.0",
    shortDate: "10 jul",
    highlights: [
      'Experiencia Solar: "Atención al Cliente" pasó a llamarse Experiencia Solar y los clientes son "Generadores".',
      "Pipeline del proyecto expandido a 8 etapas con Experiencia Solar en paralelo.",
      "Traspasos entre áreas al cerrar cada etapa, con confirmación desde Pendientes.",
      "Importar y editar Generadores; aviso de habilitación al Generador con recordatorio.",
    ],
  },
  {
    version: "7.1",
    shortDate: "8 jul",
    highlights: [
      "Onboarding: generador de contrato y generador de proforma bancaria (BBVA) en PDF, con datos precargados y vista previa en vivo.",
      "Cotizador: el costo de instalación eléctrica escala con el tamaño del sistema (tabla de multiplicadores editable) y muestra el precio final con IVA.",
      'Propuestas: el PDF/Excel se descarga con nombre claro "Propuesta Comercial Voltia - {cliente} - V{n}".',
    ],
  },
  {
    version: "7.0",
    shortDate: "28 jun",
    highlights: [
      "Nueva sección Clientes: cartera completa con búsqueda, filtros, recorrido E1/E2/E3 y bitácora de interacciones.",
      'Renombre de la etapa final del recorrido y del pipeline: "Postventa" pasó a llamarse "Post-Habilitación".',
      "Voltia PM se instala como app en el celular (Android/iPhone), con ícono propio y a pantalla completa.",
      "Ventas con kanban táctil y Finanzas con tablas como tarjetas en el celular.",
    ],
  },
  {
    version: "6.2",
    shortDate: "31 may",
    highlights: [
      "Finanzas: Estado de resultados en dólares (USD).",
      "Finanzas: Flujo de fondos con fix de costos fijos de fin de mes y filtro por tipo de movimiento.",
    ],
  },
  {
    version: "6.1",
    shortDate: "27 may",
    highlights: [
      "Mis Tareas: tareas sueltas (sin proyecto) + vista calendario (semana/mes) con pills por tipo.",
      "Tareas: modal de detalle unificado con comentarios en markdown.",
      "Ventas: fechas del proceso automáticas (alta comercial, visita agendada, cierre).",
      "Unifilares: calibres de protección AC/DC editables y fix de inputs.",
      "Privacidad: fix de notificaciones que llegaban a clientes + guardrail de destinatarios internos.",
    ],
  },
  {
    version: "6.0",
    shortDate: "13 may",
    highlights: [
      "Finanzas: asistente de plan de pagos (4 cuotas pre-cargadas, edición libre, suma en vivo, indicador verde/rojo).",
      "Proyecto Final de Ingeniería: rediseño completo del PDF con paleta Voltia y fusión real de anexos.",
      "Materiales: lista colaborativa con estado de compra, colores, filtros multi-select persistentes en URL, tab Compras.",
      "Finanzas: pendientes en 2 niveles, facturas a pagar a proveedor con cuenta corriente integrada, pagos parciales.",
      "Ventas: generador de PDF de propuesta comercial integrado, con versionado automático por lead.",
    ],
  },
  {
    version: "5.4",
    shortDate: "10 may",
    highlights: [
      "Finanzas: 7 pestañas (Movimientos, Pendientes, Proveedores, Cobros, Flujo de fondos, P&L, Cuentas).",
      "Flujo de fondos con histórico (3 meses atrás + 3 adelante) y línea \"Hoy\" centrada.",
      "Costos fijos predefinidos: sugerencias en formulario según los que faltan pagar este mes.",
      "EFP: borrador con IA apuntando a 6-10 páginas, 3× más rápido y un tercio del costo.",
    ],
  },
  {
    version: "5.2",
    shortDate: "6 may",
    highlights: [
      "Proyecto Final de Ingeniería: documento integrador con 7 secciones, borrador con IA y edición inline con auto-save.",
      "Aviso automático a Operaciones cuando Ingeniería termina un proyecto (in-app + email).",
      "Visita técnica: FAB de audio en pantallas de proyecto e informe único por visita (update in-place).",
    ],
  },
  {
    version: "5.1",
    shortDate: "4 may",
    highlights: [
      "Visita técnica con IA: operario carga audios/fotos/notas y se genera informe automático.",
      "Atajo en dashboard del operario y panel \"Visita técnica (operario)\" en módulo Ingeniería.",
    ],
  },
  {
    version: "5.0",
    shortDate: "3 may",
    highlights: [
      "Módulo Ingeniería completo: workspace por proyecto + sidebar.",
      "Generador de unifilar inline + Pre-ingeniería + Consolidador de materiales + extracción de minuta con IA.",
    ],
  },
  {
    version: "4.9",
    shortDate: "1 may",
    highlights: [
      "Trámites UTE: fix en cálculo de tiempos por la fecha de \"Caso abierto\".",
      "Métricas: \"Duración real por etapa\" arreglada y nueva sección \"Evolución de tiempos UTE\" con últimos 8 trimestres.",
    ],
  },
  {
    version: "4.8",
    shortDate: "30 abr",
    highlights: [
      "Asistente IA con Text-to-SQL (sólo ADMIN): preguntá en lenguaje natural sobre tus datos.",
      "Indicador visual de Movement pagado vía Payment + detalle de movimientos expandible en P&L mensual.",
    ],
  },
  {
    version: "4.7",
    shortDate: "30 abr",
    highlights: [
      "Estado de resultado (P&L) mensual y anual con planilla mes a mes y bar chart.",
      "Detalle de movimientos por categoría expandible. Click en celda anual lleva a movimientos filtrados.",
    ],
  },
  {
    version: "4.6",
    shortDate: "30 abr",
    highlights: [
      "Saldo a favor del proveedor: aplicación FIFO automática a facturas nuevas.",
      "Lista unificada Movements + Payments. Cobros por proyecto. Fix doble descuento en facturas parciales.",
    ],
  },
  {
    version: "4.5",
    shortDate: "30 abr",
    highlights: [
      "Fix: doble descuento al conciliar con movimientos del mismo día.",
      "Semántica nueva: fechaSaldoInicial = saldo al cierre del día.",
    ],
  },
  {
    version: "4.4",
    shortDate: "30 abr",
    highlights: [
      "Conciliación simple: el banco dice la verdad, sin movimientos de ajuste.",
      "Conciliaciones legacy preservadas con badge separado.",
    ],
  },
  {
    version: "4.3",
    shortDate: "29 abr",
    highlights: [
      "Regla de oro: saldo cuentas == flujo unificado de PAGADOS/COBRADOS.",
      "fechaSaldoInicial funcional, validación de fechas, widget de salud y banner de descalce.",
    ],
  },
  {
    version: "4.2",
    shortDate: "29 abr",
    highlights: [
      "Aplicar pago a facturas pendientes desde \"Nuevo movimiento\" GASTO PAGADO.",
      "Modal de distribución entre facturas + movimiento nuevo.",
    ],
  },
  {
    version: "4.1",
    shortDate: "29 abr",
    highlights: [
      "Fix saldo de cuentas: KPI vs columna saldo USD ahora siempre coinciden.",
      "Sin doble conteo: GASTO PAGADO con Auto-Payment ya no se descuenta dos veces.",
    ],
  },
  {
    version: "4.0",
    shortDate: "29 abr",
    highlights: [
      "Fix sistémico de zonas horarias: las fechas date-only ahora se muestran siempre correctamente.",
      "Helper `formatDate` que trabaja sobre strings, sin shifts de zona en 65+ usos.",
    ],
  },
  {
    version: "3.9",
    shortDate: "29 abr",
    highlights: [
      "Conciliación bancaria de cuentas con generación opcional de movimiento de ajuste.",
      "Historial de conciliaciones por cuenta y banner global en Finanzas.",
    ],
  },
  {
    version: "3.8",
    shortDate: "29 abr",
    highlights: [
      "Auto-Payment al crear gastos directamente PAGADOS (con proveedor + cuenta).",
      "Backfill de movimientos PAGADOS legacy sin Payment asociado.",
      "Badge \"Auto\" en pagos generados automáticamente.",
    ],
  },
  {
    version: "3.7",
    shortDate: "28 abr",
    highlights: [
      "IVA en KPIs y saldos de Finanzas: la proyección de saldo se calcula con IVA, con sin IVA como referencia.",
      "Componente reutilizable AmountWithIva.",
    ],
  },
  {
    version: "3.6",
    shortDate: "28 abr",
    highlights: [
      "Monitoreo de liquidez en Movimientos: saldo actual, proyectado final, punto mínimo con fecha y badge de riesgo.",
    ],
  },
  {
    version: "3.5",
    shortDate: "28 abr",
    highlights: [
      "Tasa de IVA por material y columnas \"con IVA\" en Ingeniería, Costos, Finanzas y catálogo.",
      "Total con IVA al pie del PDF de lista de materiales.",
    ],
  },
  {
    version: "3.4",
    shortDate: "28 abr",
    highlights: [
      "Previstos agrupados por categoría (con detalle de ítems como InvoiceItems).",
      "Regenerar previstos preservando movimientos avanzados (A pagar / Pagado).",
      "Tolerancia $1 en validación del desglose de factura.",
    ],
  },
  {
    version: "3.3",
    shortDate: "28 abr",
    highlights: [
      "Fechas reales automáticas en subetapas (primera actividad → actualStartDate).",
      "Notificaciones por usuario: deadline 3 días antes + subetapa anterior completada (in-app, email, WhatsApp).",
      "Widget Deadlines próximos en el Dashboard.",
    ],
  },
  {
    version: "3.2",
    shortDate: "28 abr",
    highlights: [
      "Sistema de deadlines automáticos por subetapa (reglas en Admin + cálculo automático).",
      "Calculadora de triángulos de aluminio en Ingeniería.",
      "Lista de materiales colapsable.",
    ],
  },
  {
    version: "3.1",
    shortDate: "27 abr",
    highlights: [
      'PDF de materiales en dos versiones: "Sin precios" y "Con precios".',
    ],
  },
  {
    version: "3.0",
    shortDate: "27 abr",
    highlights: [
      "Cuentas (caja/bancos), Pagos, Costos previsto vs. real, Saldo USD proyectado.",
      "Mis Tareas con alertas de vencimiento y badges por severidad.",
    ],
  },
  {
    version: "2.1",
    shortDate: "25 abr",
    highlights: [
      "Modo claro renovado con identidad Voltia.",
      "Trámites UTE: vista tabla más legible y fixes en calendario mensual.",
    ],
  },
  {
    version: "2.0",
    shortDate: "24 abr",
    highlights: [
      "Nuevo módulo Trámites UTE con tabla y kanban.",
      "Cálculo automático de tiempo nuestro vs UTE por trámite.",
    ],
  },
];
