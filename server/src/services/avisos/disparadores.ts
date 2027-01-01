/**
 * Catálogo de disparadores de los avisos automáticos al cliente: los hechos del
 * flujo de Voltia PM que pueden mandarle un mensaje.
 *
 * Cada disparador se engancha en UN punto del código (el que se nombra en
 * `dondeSeDispara`), llamando a `emitirHecho()`. Agregar uno nuevo es sumarlo
 * acá y llamar a `emitirHecho()` en ese punto; la pantalla lo lista sola.
 */

import { StageType } from "@prisma/client";

import { STAGE_LABELS } from "../pipeline-definitions.js";
import { UTE_HITO_LABEL } from "../ute-timeline.service.js";

export type Disparador = {
  clave: string;
  grupo: "Venta" | "Experiencia Solar" | "Obra" | "Etapas" | "UTE" | "Encuestas y reportes" | "Agenda" | "Soporte";
  etiqueta: string;
  /** Cuándo pasa, en palabras del usuario. */
  cuando: string;
  /** Las variables que tienen dato con este disparador (además de las de siempre). */
  variables: string[];
  /** Si el disparador lleva "N días antes". */
  conDias?: boolean;
};

/** Etapas del pipeline que se pueden usar como "etapa completada". */
const ETAPAS: StageType[] = [
  StageType.ONBOARDING,
  StageType.PRE_INGENIERIA,
  StageType.VALIDACION_OPERACIONES,
  StageType.INGENIERIA_FINAL,
  StageType.COMPRAS,
  StageType.EJECUCION_OBRA,
  StageType.TRAMITACION_UTE,
];

/** Hitos de UTE como disparador. `finalizedAt` no va: la habilitación es su propio disparador. */
const HITOS_UTE = [
  "consultaSentAt",
  "caseOpenedAt",
  "consultaApprovedAt",
  "solicitudSentAt",
  "proyectoApprovedAt",
  "docs1SentAt",
  "docs1ApprovedAt",
  "ensayosSentAt",
  "ensayosApprovedAt",
  "docs2SentAt",
] as const;

const OBRA = ["obra.fecha", "obra.fechaFin"];

/** La bienvenida de Experiencia Solar: ningún otro aviso sale antes (ver emitir.ts). */
export const DISPARADOR_BIENVENIDA = "es.bienvenida";

/** Condiciones que se revisan al momento de salir. */
export const CONDICIONES: Record<string, string> = {
  SIN_CONTACTO: "Solo si Experiencia Solar no le escribió al cliente desde el hecho",
  PORTAL_CON_MAIL: "Clientes con mail (entran con el código por mail). Si no tiene usuario del portal, se lo crea",
  MANTENIMIENTO_SIN_COSTO: "Solo los dos mantenimientos sin costo (el 1.º y el 2.º, dentro de los dos primeros años de habilitada)",
  PORTAL_SIN_MAIL: "Clientes sin mail (entran con usuario y contraseña). Si no tiene usuario del portal, se lo crea",
};

export const DISPARADORES: Disparador[] = [
  {
    clave: "proyecto.creado",
    grupo: "Venta",
    etiqueta: "Venta cerrada",
    cuando: "Cuando el asesor convierte el lead ganado en proyecto.",
    variables: [],
  },
  {
    clave: DISPARADOR_BIENVENIDA,
    grupo: "Experiencia Solar",
    etiqueta: "Bienvenida hecha",
    cuando: "Cuando Experiencia Solar deja hecho el paso «Bienvenida y presentación» del recorrido.",
    variables: [],
  },
  {
    clave: "obra.fecha_confirmada",
    grupo: "Obra",
    etiqueta: "Fecha de obra confirmada",
    cuando: "Cuando Operaciones confirma la fecha de la obra en el calendario. No sale si el cliente esperaba fecha nueva tras una suspensión (sale «Fecha nueva tras una suspensión»).",
    variables: OBRA,
  },
  {
    clave: "obra.reprogramada",
    grupo: "Obra",
    etiqueta: "Obra reprogramada",
    cuando: "Cuando se cambia la fecha de una obra que ya estaba confirmada.",
    variables: OBRA,
  },
  {
    clave: "obra.suspendida",
    grupo: "Obra",
    etiqueta: "Obra suspendida, sin fecha nueva",
    cuando: "Cuando Operaciones suspende una obra confirmada sin ponerle otra fecha. {{obra.fecha}} es la fecha que se canceló. El cliente queda esperando fecha nueva.",
    variables: OBRA,
  },
  {
    clave: "obra.fecha_nueva_tras_suspension",
    grupo: "Obra",
    etiqueta: "Fecha nueva tras una suspensión",
    cuando: "Cuando se confirma la fecha de un cliente que esperaba fecha nueva. En su lugar no sale «Fecha de obra confirmada».",
    variables: OBRA,
  },
  {
    clave: "obra.proxima",
    grupo: "Obra",
    etiqueta: "Faltan N días para la obra",
    cuando: "Se revisa todas las mañanas: sale cuando faltan los días elegidos para el primer día de obra confirmada.",
    variables: OBRA,
    conDias: true,
  },
  {
    clave: "etapa.completada:EJECUCION_OBRA",
    grupo: "Obra",
    etiqueta: "Obra terminada",
    cuando: "Cuando se completa la etapa Ejecución de Obra.",
    variables: OBRA,
  },
  ...ETAPAS.filter((e) => e !== StageType.EJECUCION_OBRA).map(
    (e): Disparador => ({
      clave: `etapa.completada:${e}`,
      grupo: "Etapas",
      etiqueta: `Etapa completada: ${STAGE_LABELS[e]}`,
      cuando: `Cuando se completa la etapa ${STAGE_LABELS[e]} del proyecto.`,
      variables: [],
    }),
  ),
  ...HITOS_UTE.map(
    (h): Disparador => ({
      clave: `ute.hito:${h}`,
      grupo: "UTE",
      etiqueta: `UTE: ${UTE_HITO_LABEL[h]}`,
      cuando: `Cuando Tramitación UTE carga la fecha de "${UTE_HITO_LABEL[h]}".`,
      variables: ["evento.fecha"],
    }),
  ),
  {
    clave: "ute.habilitado",
    grupo: "UTE",
    etiqueta: "UTE habilitó la instalación",
    cuando: "Cuando termina el trámite de UTE (con varios suministros, cuando terminan todos).",
    variables: ["evento.fecha"],
  },
  {
    clave: "encuesta.creada:OBRA",
    grupo: "Encuestas y reportes",
    etiqueta: "Encuesta de la instalación creada",
    cuando: "Cuando se genera la encuesta de la instalación (al cerrar la etapa de obra).",
    variables: [],
  },
  {
    clave: "encuesta.creada:HABILITACION",
    grupo: "Encuestas y reportes",
    etiqueta: "Encuesta de la habilitación creada",
    cuando: "Cuando se genera la encuesta de la habilitación (al terminar el trámite de UTE).",
    variables: [],
  },
  {
    clave: "encuesta.creada:ANIVERSARIO",
    grupo: "Encuestas y reportes",
    etiqueta: "Encuesta de aniversario creada",
    cuando: "Cuando se genera la encuesta de cada aniversario de la puesta en marcha.",
    variables: [],
  },
  {
    clave: "reporte.publicado",
    grupo: "Encuestas y reportes",
    etiqueta: "Reporte del mes publicado",
    cuando: "Cuando el reporte fotovoltaico del mes se manda por mail o, si el cliente no tiene mail, se publica en el portal.",
    variables: [],
  },
  {
    clave: "reporte.primero",
    grupo: "Encuestas y reportes",
    etiqueta: "Primer reporte publicado",
    cuando: "Cuando se publica el primer reporte fotovoltaico del cliente. Una sola vez por proyecto.",
    variables: [],
  },
  {
    clave: "mantenimiento.anio",
    grupo: "Agenda",
    etiqueta: "Un año desde el último mantenimiento",
    cuando: "Se revisa todas las mañanas: sale al año del último mantenimiento hecho, solo a quien ya usó los dos sin costo. {{evento.fecha}} es la fecha de ese mantenimiento.",
    variables: ["evento.fecha"],
  },
  {
    clave: "agenda.creado:VISITA_TECNICA",
    grupo: "Agenda",
    etiqueta: "Visita técnica agendada",
    cuando: "Cuando se agenda una visita técnica del proyecto en el calendario.",
    variables: ["evento.fecha"],
  },
  {
    clave: "agenda.creado:MANTENIMIENTO",
    grupo: "Agenda",
    etiqueta: "Mantenimiento agendado",
    cuando: "Cuando se agenda un mantenimiento del proyecto en el calendario.",
    variables: ["evento.fecha"],
  },
];

// Los emite el vigía de Soporte (services/soporte/aviso-cliente.ts), con sus
// reglas: horario de 8 a 20, uno por caso, no si se repite en 7 días, no ante
// un corte general, no con la planta en obra o silenciada. Si la planta vuelve
// antes de que salga, no sale.
DISPARADORES.push(
  {
    clave: "soporte.llave",
    grupo: "Soporte",
    etiqueta: "La planta se paró por la llave del cliente",
    cuando:
      "Cuando el inversor lleva 2 horas sin ver la red de UTE con sol (casi siempre, la llave de microgeneración bajada o saltada). Solo de 8 a 20, una vez por caso.",
    variables: [],
  },
  {
    clave: "soporte.ticket_abierto",
    grupo: "Soporte",
    etiqueta: "Se le abrió un ticket de soporte",
    cuando:
      "Cuando alguien del equipo abre un ticket (reclamo) para su instalación, desde Voltia PM o desde la mesa de Soporte. No sale si el ticket lo abrió el cliente desde el portal: ya lo sabe.",
    variables: ["ticket.titulo", "ticket.link"],
  },
  {
    clave: "soporte.sin_comunicacion",
    grupo: "Soporte",
    etiqueta: "La planta lleva 24 horas sin comunicar",
    cuando:
      "Cuando la planta lleva 24 horas sin mandar datos (casi siempre, el wifi de la casa). Solo de 8 a 20, una vez por caso.",
    variables: [],
  },
);

export const DISPARADOR_POR_CLAVE = new Map(DISPARADORES.map((d) => [d.clave, d]));

/** Variables que se pueden usar en un mensaje, con un ejemplo (Meta pide uno por hueco). */
export const VARIABLES: Record<string, { etiqueta: string; ejemplo: string }> = {
  "cliente.nombre": { etiqueta: "Primer nombre del cliente", ejemplo: "María" },
  "cliente.nombreCompleto": { etiqueta: "Nombre completo del cliente", ejemplo: "María Pérez" },
  "obra.fecha": { etiqueta: "Primer día de obra", ejemplo: "martes 3 de noviembre" },
  "obra.fechaFin": { etiqueta: "Último día de obra", ejemplo: "jueves 5 de noviembre" },
  "evento.fecha": { etiqueta: "Fecha del hecho (el hito, la visita)", ejemplo: "miércoles 4 de noviembre" },
  "portal.link": { etiqueta: "Link al portal de Voltia", ejemplo: "https://app.voltia.com.uy/portal" },
  "portal.usuario": { etiqueta: "Usuario del portal (el mail o el alias)", ejemplo: "maria.perez" },
  "portal.acceso": {
    etiqueta: "Link para entrar, con el usuario ya escrito",
    ejemplo: "https://app.voltia.com.uy/login?usuario=maria.perez",
  },
  "ticket.titulo": { etiqueta: "Título del ticket (ojo: el de la mesa de Soporte es técnico)", ejemplo: "La planta no genera" },
  "ticket.link": { etiqueta: "Link al ticket en el portal", ejemplo: "https://app.voltia.com.uy/portal/tickets/abc123" },
};

/** Las que tienen dato con cualquier disparador. */
export const VARIABLES_SIEMPRE = ["cliente.nombre", "cliente.nombreCompleto", "portal.link", "portal.usuario", "portal.acceso"];

export function variablesDe(disparador: string): string[] {
  const d = DISPARADOR_POR_CLAVE.get(disparador);
  return [...VARIABLES_SIEMPRE, ...(d?.variables ?? [])];
}
