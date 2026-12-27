// Consulta de proyectos: obra, etapas, trámite UTE, materiales, documentos e
// historial. Todo lectura, salvo comentar y crear un proyecto desde cero.
//
// Se lee de los modelos con los mismos servicios que usa la aplicación
// (getCurrentStage, countdownForStage, serializeUteProcess…) y no de las rutas
// HTTP: dos de ellas piden OPERACIONES:EDIT para leer, y una consulta no
// debería exigir permiso de escritura.

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import {
  Action,
  AuditAction,
  AuditEntityType,
  Module,
  ProjectStatus,
  StageStatus,
  TaskStatus,
} from "@prisma/client";
import { z } from "zod";

import { prisma } from "../../../lib/prisma.js";
import { UTE_PRINCIPAL } from "../../../services/suministros.service.js";
import { createAuditEntry } from "../../../services/audit.service.js";
import { getClienteTimeline } from "../../../services/clientes/index.js";
import { getCurrentStage, getDisplayStage } from "../../../services/project.service.js";
import { getSlaMap } from "../../../services/stage-sla.service.js";
import { vencimientoEtapaActual } from "../../../services/ops-panel.service.js";
import { getStageLabel } from "../../../services/pipeline-definitions.js";
import { serializeUteProcess, UTE_PROCESS_INCLUDE } from "../../../services/uteProcess.service.js";

import { requirePermission, type McpUser } from "../context.js";
import { buildDownloadUrl } from "../descargas.routes.js";
import { campos, ETAPA_LABEL, fechaCorta, fechaLarga, texto, usd, gps } from "../format.js";
import { crearProyectoDesdeCero } from "../../../services/proyecto-alta.service.js";
import { crearClienteManual, normalizarAltaManual } from "../../../services/clientes/alta-manual.service.js";
import { resolverAsesor } from "./ventas.js";
import {
  describirFacturacion,
  FACTURACION_INPUT,
  FECHA,
  facturacionDesdeMcp,
  mismoCliente,
  normalizarNombre,
} from "./alta-proyecto.logic.js";

const EN_MANOS_DE: Record<string, string> = { VOLTIA: "Voltia", UTE: "UTE", OBRA: "esperando que se termine la obra" };

function auditMeta(tool: string) {
  return { source: "mcp", tool };
}

const TOPE_DOCUMENTOS = 100;
/** Con más documentos que esto, los enlaces se piden aparte. */
const TOPE_ENLACES = 20;
const TOPE_BUSQUEDA = 15;

const ESTADO_LABEL: Record<ProjectStatus, string> = {
  PROSPECT: "Prospecto",
  ACTIVE: "Activo",
  COMPLETED: "Terminado",
  PAUSED: "Pausado",
  ARCHIVED: "Archivado",
};

/** El semáforo de plazo de la etapa, en palabras. */
function semaforo(c: { status: string; remainingBusinessDays: number } | null): string | null {
  if (!c) return null;
  if (c.status === "overdue") {
    return `atrasada ${Math.abs(c.remainingBusinessDays)} días hábiles`;
  }
  const quedan = `quedan ${c.remainingBusinessDays} días hábiles`;
  return c.status === "warning" ? `${quedan} (al límite)` : quedan;
}

/**
 * Proyectos y leads con un nombre parecido, para no duplicar un cliente al
 * crear un proyecto a mano. Una línea legible por cada uno.
 */
async function buscarParecidos(nombre: string): Promise<string[]> {
  const palabras = normalizarNombre(nombre).split(" ").filter((w) => w.length >= 3);
  if (palabras.length === 0) return [];
  // La palabra más larga es la más selectiva para traer candidatos; el filtro
  // fino lo hace mismoCliente (ignora tildes y orden).
  const clave = palabras.reduce((a, b) => (b.length > a.length ? b : a));
  const [proyectos, leads] = await Promise.all([
    prisma.project.findMany({
      where: { deletedAt: null, clientName: { contains: clave, mode: "insensitive" } },
      select: { code: true, clientName: true, status: true },
      take: 50,
    }),
    prisma.salesLead.findMany({
      where: { deletedAt: null, clientName: { contains: clave, mode: "insensitive" } },
      select: { id: true, code: true, clientName: true, stage: true, convertedToProjectId: true },
      take: 50,
    }),
  ]);
  return [
    ...proyectos
      .filter((p) => mismoCliente(nombre, p.clientName))
      .map((p) => `- Proyecto ${p.clientName} [${p.code}] · ${ESTADO_LABEL[p.status]}`),
    ...leads
      .filter((l) => !l.convertedToProjectId && mismoCliente(nombre, l.clientName))
      .map((l) => `- Lead ${l.clientName} [${l.code}] (id: ${l.id}) · ${ETAPA_LABEL[l.stage] ?? l.stage}`),
  ].slice(0, 10);
}

export function registerProyectosTools(server: McpServer, user: McpUser) {
  // ── Alta ─────────────────────────────────────────────────────────────────

  server.registerTool(
    "cargar_cliente_instalado",
    {
      title: "Cargar un cliente ya instalado (Experiencia Solar)",
      description:
        "Carga en Experiencia Solar un cliente cuya planta YA está terminada y habilitada por UTE, igual " +
        "que \"Nuevo cliente\" en la pantalla de Experiencia Solar. No es una venta nueva: no arma etapas " +
        "ni trámite UTE, no aparece en Proyectos y no cuenta en las métricas ni en los indicadores. Queda " +
        "en la post-habilitación (E3). Pide la fecha de habilitación de UTE (de ahí salen los mantenimientos, " +
        "las encuestas de aniversario, el plan de granizo y la vigilancia de Soporte): si el usuario no la " +
        "sabe exacta, pasar el día aproximado con `habilitacion_aproximada: true`; no inventarla. Si avisa " +
        "que hay un cliente parecido, confirmarlo con el usuario y volver a llamar con `no_es_duplicado: true`. " +
        "Sin `confirmar` solo devuelve la vista previa. Para una venta nueva, crear_proyecto o " +
        "convertir_lead_en_proyecto.",
      inputSchema: {
        nombre_cliente: z.string().min(1),
        departamento: z.string().min(1).describe("Departamento (Montevideo, Canelones…)"),
        ciudad: z.string().optional().describe("Ciudad o localidad. Por defecto, el departamento."),
        direccion: z.string().optional(),
        telefono: z.string().optional(),
        email: z.string().email().optional(),
        potencia_kwp: z.number().positive(),
        fecha_habilitacion: FECHA.describe("YYYY-MM-DD: cuándo UTE habilitó la planta"),
        habilitacion_aproximada: z.boolean().optional().describe("true si no se sabe el día exacto"),
        fecha_fin_obra: FECHA.optional().describe("YYYY-MM-DD. Por defecto, la de habilitación."),
        asesor: z.string().optional().describe("Nombre o mail del asesor que lo vendió. Opcional."),
        no_es_duplicado: z
          .literal(true)
          .optional()
          .describe("Pasar solo si ya se avisó de un parecido y el usuario confirmó que es otro cliente."),
        confirmar: z
          .literal(true)
          .optional()
          .describe("Solo después de que el usuario vio la vista previa y aprobó. Sin esto no se crea nada."),
      },
    },
    async (args) => {
      // Mismo permiso que "Nuevo cliente" e "Importar" en Experiencia Solar.
      await requirePermission(user, Module.EXPERIENCIA_CLIENTES, Action.CREATE);

      let asesor: { id: string; name: string } | null = null;
      if (args.asesor) {
        const r = await resolverAsesor(args.asesor);
        if (!r.ok) return texto(`No cargué el cliente. ${r.error}`);
        asesor = r.asesor;
      }
      const input = {
        nombre: args.nombre_cliente,
        departamento: args.departamento,
        ciudad: args.ciudad ?? null,
        direccion: args.direccion ?? null,
        telefono: args.telefono ?? null,
        mail: args.email ?? null,
        potenciaKwp: args.potencia_kwp,
        fechaHabilitacion: args.fecha_habilitacion,
        habilitacionAproximada: args.habilitacion_aproximada ?? false,
        fechaFinObra: args.fecha_fin_obra ?? null,
        asesorId: asesor?.id ?? null,
        confirmarDuplicado: args.no_es_duplicado ?? false,
      };
      let d;
      try {
        d = normalizarAltaManual(input);
      } catch (err) {
        return texto(`No cargué el cliente: ${(err as Error).message}.`);
      }
      const resumen = campos([
        ["Cliente", d.nombre],
        ["Ubicación", `${d.ciudad}, ${d.departamento}`],
        ["Dirección", d.direccion],
        ["Celular", d.telefono],
        ["Mail", d.mail],
        ["Potencia", `${d.potenciaKwp} kWp`],
        ["Habilitada por UTE", `${fechaCorta(d.habilitacion)}${d.habilitacionAproximada ? " (aproximada)" : ""}`],
        ["Fin de obra", fechaCorta(d.finObra)],
        ["Asesor", asesor?.name ?? null],
      ]);

      if (!args.confirmar) {
        return texto(
          "Vista previa — todavía NO se cargó nada. Así quedaría el cliente en Experiencia Solar (en la post-habilitación, sin etapas ni trámite, fuera de las métricas):",
          resumen,
          "Si el usuario está de acuerdo, volvé a llamar con los mismos datos y confirmar: true.",
        );
      }

      try {
        const p = await crearClienteManual(input, user.id);
        return texto(
          `Listo. Cargué a ${p.clientName} en Experiencia Solar con el código ${p.code} (id: ${p.id}).`,
          resumen,
          "La planta del inversor y los reportes mensuales se vinculan después, como con cualquier cliente (plantas_sin_vincular → vincular_planta).",
        );
      } catch (err) {
        const e = err as { code?: string; message?: string };
        if (e.code === "POSIBLE_DUPLICADO") {
          return texto(`No cargué el cliente. ${e.message} Confirmalo con el usuario y, si es otro, volvé a llamar con no_es_duplicado: true.`);
        }
        throw err;
      }
    },
  );

  server.registerTool(
    "crear_proyecto",
    {
      title: "Crear proyecto desde cero",
      description:
        "Crea un proyecto sin cliente potencial detrás, igual que \"Nuevo proyecto\" en Voltia PM: " +
        "arma las etapas de obra y el trámite UTE. Si el cliente vino por Ventas y su lead está " +
        "ganado, NO usar esta: usar convertir_lead_en_proyecto, que además pasa la propuesta, " +
        "los adjuntos y los comentarios. Antes de crear busca proyectos y leads con un nombre " +
        "parecido y, si hay, no crea nada y los lista. Sin `confirmar` solo devuelve la vista " +
        "previa; pasá `confirmar: true` recién después de que el usuario la vio y dijo que sí. " +
        "Si el cliente YA está instalado y habilitado (se quiere cargar para la posventa), NO usar " +
        "esta: usar cargar_cliente_instalado, que no arma etapas ni trámite ni cuenta como venta.",
      inputSchema: {
        nombre_cliente: z.string().min(1),
        potencia_kwp: z.number().positive(),
        ciudad: z.string().min(1).describe("Ciudad o localidad de la obra"),
        departamento: z.string().min(1).describe("Departamento de la obra (Montevideo, Canelones…)"),
        facturacion: FACTURACION_INPUT.optional(),
        monto_usd: z.number().positive().optional().describe("Precio de venta con IVA"),
        telefono: z.string().optional(),
        email: z.string().email().optional(),
        direccion: z.string().optional(),
        asesor: z
          .string()
          .optional()
          .describe("Nombre o email del vendedor. Si no se pasa, queda sin vendedor."),
        fecha_venta: FECHA.optional().describe("YYYY-MM-DD. Por defecto, hoy."),
        fecha_inicio: FECHA.optional().describe("YYYY-MM-DD. Por defecto, hoy."),
        fecha_fin_prevista: FECHA.optional().describe("YYYY-MM-DD. Opcional."),
        modalidad_pago: z.enum(["DIRECTO_50_50", "FINANCIACION_BANCARIA"]).optional(),
        no_es_duplicado: z
          .literal(true)
          .optional()
          .describe("Pasar solo si ya se avisó de un parecido y el usuario confirmó que es otro cliente."),
        confirmar: z
          .literal(true)
          .optional()
          .describe("Solo después de que el usuario vio la vista previa y aprobó. Sin esto no se crea nada."),
      },
    },
    async (args) => {
      // Mismo permiso que el botón "Nuevo proyecto" de la pantalla.
      await requirePermission(user, Module.OPERACIONES, Action.VIEW);

      const facturacion = args.facturacion ? facturacionDesdeMcp(args.facturacion) : undefined;

      let salespersonId: string | undefined;
      let asesorNombre: string | null = null;
      if (args.asesor) {
        const q = args.asesor.trim();
        const candidatos = await prisma.user.findMany({
          where: {
            deletedAt: null,
            OR: [
              { email: { equals: q, mode: "insensitive" } },
              { name: { contains: q, mode: "insensitive" } },
            ],
          },
          select: { id: true, name: true, email: true },
          take: 5,
        });
        if (candidatos.length !== 1) {
          return texto(
            candidatos.length === 0
              ? `No encontré ningún usuario "${q}" para poner de vendedor. No creé el proyecto.`
              : `Hay más de un usuario que coincide con "${q}": ` +
                  candidatos.map((c) => `${c.name} (${c.email})`).join(", ") +
                  ". Pasame el email. No creé el proyecto.",
          );
        }
        salespersonId = candidatos[0].id;
        asesorNombre = candidatos[0].name;
      }

      if (!args.no_es_duplicado) {
        const parecidos = await buscarParecidos(args.nombre_cliente);
        if (parecidos.length > 0) {
          return texto(
            `No creé el proyecto: ya hay clientes con un nombre parecido a "${args.nombre_cliente}".`,
            parecidos.join("\n"),
            "Si es un lead ganado sin proyecto, conviene convertir_lead_en_proyecto. Si es otro " +
              "cliente, confirmalo con el usuario y volvé a llamar con no_es_duplicado: true.",
          );
        }
      }

      const usdTexto = (n: number) => usd(n) ?? "—";
      const resumen = (p: { monto: number | null; fechaVenta: string }) =>
        campos([
          ["Cliente", args.nombre_cliente.trim()],
          ["Potencia", `${args.potencia_kwp} kWp`],
          ["Monto", p.monto != null ? usd(p.monto) : null],
          ["Ubicación", `${args.ciudad.trim()}, ${args.departamento.trim()}`],
          ["Teléfono", args.telefono ?? null],
          ["Email", args.email ?? null],
          ["Vendedor", asesorNombre],
          ["Fecha de venta", p.fechaVenta],
          ["Modalidad de pago", args.modalidad_pago ?? null],
          [
            "Facturación",
            facturacion ? describirFacturacion(facturacion, usdTexto) : "A definir (no lleva factura hasta que se cargue)",
          ],
        ]);

      if (!args.confirmar) {
        return texto(
          "Vista previa — todavía NO se creó nada. Así quedaría el proyecto:",
          resumen({ monto: args.monto_usd ?? null, fechaVenta: args.fecha_venta ?? "hoy" }),
          "Si el usuario está de acuerdo, volvé a llamar con los mismos datos y confirmar: true.",
        );
      }

      const project = await crearProyectoDesdeCero({
        body: {
          clientName: args.nombre_cliente.trim(),
          capacityKwp: args.potencia_kwp,
          locationCity: args.ciudad.trim(),
          locationProvince: args.departamento.trim(),
          // Mismo factor que el modal de "Nuevo proyecto".
          estimatedMwhYear: Math.round(args.potencia_kwp * 1.478 * 100) / 100,
          budgetUsd: args.monto_usd ?? null,
          clientPhone: args.telefono ?? null,
          clientEmail: args.email ?? null,
          clientAddress: args.direccion ?? null,
          salespersonId,
          saleDate: args.fecha_venta,
          startDate: args.fecha_inicio,
          plannedEndDate: args.fecha_fin_prevista ?? null,
          modalidadPago: args.modalidad_pago,
          facturacion,
        },
        userId: user.id,
        auditMetadata: auditMeta("crear_proyecto"),
      });

      return texto(
        `Listo. Creé el proyecto ${project.code} de ${project.clientName} (id: ${project.id}).`,
        resumen({
          monto: project.budgetUsd != null ? Number(project.budgetUsd) : null,
          fechaVenta: project.saleDate ? (fechaCorta(project.saleDate) ?? "—") : "—",
        }),
        "Se armaron las etapas de obra y el trámite UTE. Equipos, paneles e inversor se cargan " +
          "después desde la ficha del proyecto en Voltia PM.",
      );
    },
  );

  // ── Búsqueda y ficha ─────────────────────────────────────────────────────

  server.registerTool(
    "buscar_proyecto",
    {
      title: "Buscar proyecto",
      description:
        "Busca obras por nombre del cliente o por código de proyecto. Devuelve estado, " +
        "etapa actual y avance. Para clientes ya entregados que se cargaron por planilla " +
        "y no tienen obra, usar buscar_generador.",
      inputSchema: {
        busqueda: z.string().min(2).describe("Nombre del cliente o código del proyecto"),
        incluir_terminados: z
          .boolean()
          .optional()
          .describe("Incluir terminados y archivados. Por defecto no."),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ busqueda, incluir_terminados }) => {
      await requirePermission(user, Module.OPERACIONES, Action.VIEW);

      const proyectos = await prisma.project.findMany({
        where: {
          deletedAt: null,
          // Los importados por planilla no tienen obra: viven en Experiencia
          // Solar y se buscan con buscar_generador.
          importedFromCsv: false,
          ...(incluir_terminados
            ? {}
            : { status: { notIn: [ProjectStatus.ARCHIVED, ProjectStatus.COMPLETED] } }),
          OR: [
            { clientName: { contains: busqueda, mode: "insensitive" } },
            { code: { contains: busqueda, mode: "insensitive" } },
          ],
        },
        orderBy: { createdAt: "desc" },
        take: TOPE_BUSQUEDA,
        select: {
          id: true,
          code: true,
          clientName: true,
          status: true,
          locationCity: true,
          capacityKwp: true,
          stageOverride: true,
          stages: {
            where: { deletedAt: null },
            select: { name: true, status: true, order: true },
          },
        },
      });

      if (proyectos.length === 0) {
        return texto(
          `No encontré proyectos que coincidan con "${busqueda}"` +
            (incluir_terminados ? "." : ", entre los que están en curso. Probá incluyendo los terminados."),
        );
      }

      const lista = proyectos.map((p) => {
        const etapa = getDisplayStage(p.stages, p.stageOverride);
        const detalle = [
          ESTADO_LABEL[p.status],
          etapa ? getStageLabel(etapa.name) : null,
          p.capacityKwp ? `${Number(p.capacityKwp)} kWp` : null,
          p.locationCity,
        ]
          .filter(Boolean)
          .join(" · ");
        return `- ${p.clientName} [${p.code}] (id: ${p.id})\n  ${detalle}`;
      });

      return texto(
        `${proyectos.length} resultado${proyectos.length > 1 ? "s" : ""} para "${busqueda}":`,
        lista.join("\n"),
      );
    },
  );

  server.registerTool(
    "ficha_proyecto",
    {
      title: "Ficha del proyecto",
      description:
        "Estado general de una obra: en qué etapa está y si va en plazo, avance, " +
        "potencia, fechas, cuándo se instala y con qué cuadrilla, y cómo viene el " +
        "trámite de UTE. Es la herramienta para saber 'cómo viene' un proyecto. " +
        "Para el detalle de subetapas usar detalle_etapas.",
      inputSchema: { project_id: z.string().min(1) },
      annotations: { readOnlyHint: true },
    },
    async ({ project_id }) => {
      await requirePermission(user, Module.OPERACIONES, Action.VIEW);

      const p = await prisma.project.findFirst({
        where: { id: project_id, deletedAt: null },
        include: {
          salesperson: { select: { name: true } },
          installationSchedule: { include: { segments: { orderBy: { startDate: "asc" } } } },
          stages: {
            where: { deletedAt: null },
            orderBy: { order: "asc" },
            select: {
              name: true,
              status: true,
              order: true,
              progressPercent: true,
              actualStartDate: true,
              actualEndDate: true,
              delayDays: true,
              responsibleUser: { select: { name: true } },
            },
          },
          uteProcesses: {
            where: { deletedAt: null, ...UTE_PRINCIPAL },
            orderBy: { createdAt: "desc" },
            take: 1,
            include: UTE_PROCESS_INCLUDE,
          },
        },
      });

      if (!p) return texto(`No encontré ningún proyecto con el id ${project_id}.`);

      // Mismo vencimiento que el listado de proyectos y el panel de operaciones:
      // la cuenta arranca cuando la etapa se recibió, no al inicio del proyecto.
      const slaMap = await getSlaMap();
      const { etapa: actual, countdown } = vencimientoEtapaActual(p, slaMap);

      const completadas = p.stages.filter((s) => s.status === StageStatus.COMPLETED).length;
      const atraso = p.stages.reduce((acc, s) => acc + (s.delayDays ?? 0), 0);

      const general = campos([
        ["Código", p.code],
        ["Estado", ESTADO_LABEL[p.status]],
        [
          "Etapa actual",
          actual
            ? `${getStageLabel(actual.name)}${semaforo(countdown) ? ` — ${semaforo(countdown)}` : ""}`
            : null,
        ],
        ["Responsable de la etapa", actual ? (actual as { responsibleUser?: { name: string } | null }).responsibleUser?.name : null],
        ["Avance", `${completadas} de ${p.stages.length} etapas terminadas`],
        ["Atraso acumulado", atraso > 0 ? `${atraso} días` : null],
        ["Potencia", p.capacityKwp ? `${Number(p.capacityKwp)} kWp` : null],
        ["Ubicación", [p.locationCity, p.locationProvince].filter(Boolean).join(", ")],
        ["Ubicación GPS", gps(p)],
        ["Vendedor", p.salesperson?.name],
        ["Presupuesto", p.budgetUsd ? usd(Number(p.budgetUsd)) : null],
      ]);

      const fechas = campos([
        ["Venta", fechaLarga(p.saleDate)],
        ["Inicio", fechaLarga(p.startDate)],
        ["Entrega prevista", fechaLarga(p.plannedEndDate)],
        ["Entrega real", fechaLarga(p.actualEndDate)],
        ["Habilitación UTE", fechaLarga(p.actualUteEnd)],
      ]);

      const sched = p.installationSchedule;
      const obra = sched
        ? campos([
            ["Cuadrilla", `${sched.teamName ?? "sin asignar"}${sched.teamType ? ` (${sched.teamType.toLowerCase()})` : ""}`],
            [
              "Fechas de obra",
              sched.segments.length > 0
                ? sched.segments
                    .map((s) => `${fechaCorta(s.startDate)} a ${fechaCorta(s.endDate)}`)
                    .join(", ")
                : null,
            ],
            ["Confirmada", sched.confirmedAt ? fechaCorta(sched.confirmedAt) : "sin confirmar"],
          ])
        : null;

      const ute = p.uteProcesses[0] ? serializeUteProcess(p.uteProcesses[0]) : null;
      const bloqueUte = ute
        ? campos([
            ["Etapa", ute.currentStage],
            ["Estado", ute.currentStatus],
            ["Expediente", ute.caseNumber],
            ["Días de Voltia", ute.ourTimeDays],
            ["Días de UTE", ute.uteTimeDays],
            ["Ahora lo tiene", ute.enManosDe ? EN_MANOS_DE[ute.enManosDe] : null],
          ])
        : null;

      return texto(
        `${p.clientName}`,
        general,
        fechas ? `FECHAS\n${fechas}` : null,
        obra ? `INSTALACIÓN\n${obra}` : null,
        bloqueUte ? `TRÁMITE UTE\n${bloqueUte}` : null,
      );
    },
  );

  server.registerTool(
    "detalle_etapas",
    {
      title: "Etapas y subetapas del proyecto",
      description:
        "El desglose completo del pipeline de una obra: cada etapa con sus subetapas, " +
        "quién es responsable, qué está hecho y qué falta. Usar cuando se pregunta qué " +
        "falta para avanzar o quién tiene una tarea trabada.",
      inputSchema: {
        project_id: z.string().min(1),
        solo_pendientes: z
          .boolean()
          .optional()
          .describe("Mostrar solo lo que falta. Por defecto muestra todo."),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ project_id, solo_pendientes }) => {
      await requirePermission(user, Module.OPERACIONES, Action.VIEW);

      const p = await prisma.project.findFirst({
        where: { id: project_id, deletedAt: null },
        select: {
          clientName: true,
          code: true,
          stages: {
            where: { deletedAt: null },
            orderBy: { order: "asc" },
            select: {
              name: true,
              status: true,
              progressPercent: true,
              responsibleUser: { select: { name: true } },
              substages: {
                where: { deletedAt: null, isActive: true },
                orderBy: { order: "asc" },
                select: {
                  name: true,
                  status: true,
                  user: { select: { name: true } },
                  deadline: true,
                },
              },
            },
          },
        },
      });

      if (!p) return texto(`No encontré ningún proyecto con el id ${project_id}.`);

      const bloques = p.stages
        .filter((s) => !solo_pendientes || s.status !== StageStatus.COMPLETED)
        .map((s) => {
          const subs = s.substages
            .filter((x) => !solo_pendientes || x.status !== "COMPLETED")
            .map((x) => {
              const marca =
                x.status === "COMPLETED" ? "✓" : x.status === "BLOCKED" ? "⨯" : x.status === "NO_APLICA" ? "–" : "·";
              const extra = [
                x.user?.name,
                x.deadline ? `vence ${fechaCorta(x.deadline)}` : null,
              ]
                .filter(Boolean)
                .join(", ");
              return `  ${marca} ${x.name}${extra ? ` (${extra})` : ""}`;
            });
          const cabecera =
            `${getStageLabel(s.name)} — ${s.progressPercent}%` +
            (s.responsibleUser?.name ? ` · ${s.responsibleUser.name}` : "");
          return subs.length > 0 ? `${cabecera}\n${subs.join("\n")}` : cabecera;
        });

      if (bloques.length === 0) {
        return texto(`${p.clientName} [${p.code}]: no queda nada pendiente.`);
      }

      return texto(
        `${p.clientName} [${p.code}]${solo_pendientes ? " — lo que falta" : ""}:`,
        bloques.join("\n\n"),
        "(✓ hecho · · pendiente · ⨯ bloqueado · – no aplica)",
      );
    },
  );

  // ── Trámite UTE ──────────────────────────────────────────────────────────

  server.registerTool(
    "tramite_ute",
    {
      title: "Trámite de habilitación UTE",
      description:
        "Estado del trámite ante UTE de un proyecto: en qué etapa está, los hitos con " +
        "sus fechas, y los días de cada tramo: 4 de Voltia (desde la obra terminada hasta " +
        "mandar la solicitud, y lo que tarda en mandar cada tanda después de cada aprobación) " +
        "y 5 de UTE (cada envío hasta su aprobación). La espera de la obra no cuenta para nadie.",
      inputSchema: { project_id: z.string().min(1) },
      annotations: { readOnlyHint: true },
    },
    async ({ project_id }) => {
      await requirePermission(user, Module.TRAMITES_UTE, Action.VIEW);

      const row = await prisma.uteProcess.findFirst({
        where: { projectId: project_id, deletedAt: null, ...UTE_PRINCIPAL },
        orderBy: { createdAt: "desc" },
        include: UTE_PROCESS_INCLUDE,
      });
      if (!row) return texto("Ese proyecto no tiene trámite de UTE iniciado.");

      const u = serializeUteProcess(row);

      const estado = campos([
        ["Etapa", u.currentStage],
        ["Estado", u.currentStatus],
        ["Expediente", u.caseNumber],
        ["Código PS", u.project.uteCodigoPS],
        ["Código AS", u.project.uteCodigoAS],
        ["Última acción", u.lastActionAt],
      ]);

      const hitos = campos([
        ["Consulta enviada", u.consultaSentAt],
        ["Expediente abierto", u.caseOpenedAt],
        ["Consulta aprobada", u.consultaApprovedAt],
        ["Solicitud enviada", u.solicitudSentAt],
        ["Proyecto aprobado", u.proyectoApprovedAt],
        ["Documentación 1 enviada", u.docs1SentAt],
        ["Documentación 1 aprobada", u.docs1ApprovedAt],
        ["Ensayos enviados", u.ensayosSentAt],
        ["Ensayos aprobados", u.ensayosApprovedAt],
        ["Documentación 2 enviada", u.docs2SentAt],
        ["Finalizado", u.finalizedAt],
      ]);

      const tramo = (dueno: string) =>
        u.tramos
          .filter((t) => t.dueno === dueno)
          .map((t) => `- ${t.label}: ${t.dias == null ? "—" : `${t.dias} días${t.enCurso ? " (en curso)" : ""}`}`)
          .join("\n");
      const tiempos = campos([
        ["Días de Voltia", u.ourTimeDays],
        ["Días de UTE", u.uteTimeDays],
        ["Total (sin la espera de la obra)", u.totalDays],
        ["Ahora lo tiene", u.enManosDe ? EN_MANOS_DE[u.enManosDe] : null],
      ]);

      return texto(
        `Trámite UTE de ${u.project.clientName} [${u.project.code}]`,
        estado,
        `HITOS\n${hitos}`,
        `TIEMPOS\n${tiempos}`,
        `TRAMOS DE VOLTIA\n${tramo("VOLTIA")}`,
        `TRAMOS DE UTE\n${tramo("UTE")}`,
      );
    },
  );

  // ── Obra y materiales ────────────────────────────────────────────────────

  server.registerTool(
    "obra_y_materiales",
    {
      title: "Obra y materiales del proyecto",
      description:
        "Los materiales de una obra con su estado de compra, el costo previsto, y las " +
        "fotos y videos con enlace para verlos. Usar para saber si llegó el material o " +
        "qué se registró de la obra.",
      inputSchema: { project_id: z.string().min(1) },
      annotations: { readOnlyHint: true },
    },
    async ({ project_id }) => {
      await requirePermission(user, Module.OPERACIONES, Action.VIEW);

      const p = await prisma.project.findFirst({
        where: { id: project_id, deletedAt: null },
        select: { id: true, clientName: true, code: true },
      });
      if (!p) return texto(`No encontré ningún proyecto con el id ${project_id}.`);

      const materiales = await prisma.projectMaterial.findMany({
        where: { projectId: p.id },
        select: {
          quantity: true,
          unitPrice: true,
          moneda: true,
          status: true,
          materialItem: { select: { nombre: true, unidad: true } },
          supplier: { select: { nombre: true } },
        },
        orderBy: { createdAt: "asc" },
        take: 60,
      });

      const porEstado = new Map<string, number>();
      for (const m of materiales) porEstado.set(m.status, (porEstado.get(m.status) ?? 0) + 1);

      const listaMateriales =
        materiales.length > 0
          ? materiales
              .map((m) => {
                const precio = m.unitPrice ? ` · ${Number(m.unitPrice)} ${m.moneda ?? ""}`.trim() : "";
                return `- ${m.materialItem?.nombre ?? "?"} × ${Number(m.quantity)} — ${m.status}${precio}`;
              })
              .join("\n")
          : null;

      const fotos = await prisma.fileAttachment.count({
        where: { projectId: p.id, deletedAt: null, toolSource: "obra-fotos" },
      });

      const videos = await prisma.projectVideo.findMany({
        where: { projectId: p.id, deletedAt: null },
        select: { id: true, tipoVideo: true, descripcion: true, processingStatus: true },
        take: 10,
      });

      return texto(
        `Obra de ${p.clientName} [${p.code}]`,
        materiales.length > 0
          ? `MATERIALES (${materiales.length}) — ${[...porEstado].map(([k, v]) => `${k}: ${v}`).join(" · ")}\n${listaMateriales}`
          : "Todavía no se cargaron materiales.",
        fotos > 0 ? `FOTOS DE OBRA\n${fotos} foto${fotos === 1 ? "" : "s"} cargadas.` : null,
        videos.length > 0
          ? `VIDEOS\n${videos.map((v) => `- ${v.tipoVideo}${v.descripcion ? `: ${v.descripcion}` : ""} (${v.processingStatus})`).join("\n")}`
          : null,
      );
    },
  );

  server.registerTool(
    "documentos_proyecto",
    {
      title: "Documentos del proyecto",
      description:
        "Lista los adjuntos de un proyecto: unifilar, pre-ingeniería, memoria, proyecto " +
        "final, listas de materiales, presupuestos, documentación de UTE y lo que se haya " +
        "subido a mano. De cada uno da el id y un enlace de 15 minutos. Para LEER el " +
        "contenido de uno o varios, pasarle esos ids a leer_documentos. Las fotos de obra " +
        "no vienen salvo que se pidan.",
      inputSchema: {
        project_id: z.string().min(1),
        busqueda: z
          .string()
          .optional()
          .describe("Parte del nombre del archivo, por ejemplo \"memoria\" o \"unifilar\"."),
        incluir_fotos: z
          .boolean()
          .optional()
          .describe("Incluir las fotos de obra, que son cientos. Por defecto no."),
        incluir_enlaces: z
          .boolean()
          .optional()
          .describe(
            "Enlaces de descarga. Vienen solos cuando son pocos documentos; con muchos hay que pedirlos.",
          ),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ project_id, busqueda, incluir_fotos, incluir_enlaces }) => {
      await requirePermission(user, Module.OPERACIONES, Action.VIEW);

      const p = await prisma.project.findFirst({
        where: { id: project_id, deletedAt: null },
        select: { id: true, clientName: true, code: true },
      });
      if (!p) return texto(`No encontré ningún proyecto con el id ${project_id}.`);

      const archivos = await prisma.fileAttachment.findMany({
        where: {
          projectId: p.id,
          deletedAt: null,
          // Las fotos de obra se cuentan aparte en obra_y_materiales: son
          // cientos y ahogarían la lista.
          ...(incluir_fotos ? {} : { NOT: { toolSource: "obra-fotos" } }),
          ...(busqueda ? { filename: { contains: busqueda, mode: "insensitive" as const } } : {}),
        },
        select: {
          id: true,
          filename: true,
          mimeType: true,
          sizeBytes: true,
          tipo: true,
          toolSource: true,
          toolVersion: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
        take: TOPE_DOCUMENTOS,
      });

      if (archivos.length === 0) {
        return texto(
          busqueda
            ? `${p.clientName} [${p.code}] no tiene documentos que coincidan con "${busqueda}".`
            : `${p.clientName} [${p.code}] no tiene documentos cargados todavía.`,
        );
      }

      const fotosOcultas = incluir_fotos
        ? 0
        : await prisma.fileAttachment.count({
            where: { projectId: p.id, deletedAt: null, toolSource: "obra-fotos" },
          });

      // Cada enlace son cuatro renglones de token: con muchos documentos tapan
      // la lista, y lo que se suele querer es leerlos, no abrirlos.
      const conEnlaces = incluir_enlaces ?? archivos.length <= TOPE_ENLACES;
      const lista = archivos.map((a) => {
        const origen = a.toolSource
          ? ` · ${a.toolSource}${a.toolVersion ? ` v${a.toolVersion}` : ""}`
          : "";
        const peso = a.sizeBytes ? ` · ${Math.round(a.sizeBytes / 1024)} KB` : "";
        return (
          `- ${a.filename} (${fechaCorta(a.createdAt)})${origen}${peso}\n` +
          `  id: ${a.id}` +
          (conEnlaces ? `\n  ${buildDownloadUrl(user.id, "project-file", a.id, a.filename)}` : "")
        );
      });

      return texto(
        `${archivos.length} documento${archivos.length > 1 ? "s" : ""} de ${p.clientName} [${p.code}]` +
          (archivos.length === TOPE_DOCUMENTOS ? " (los más nuevos)" : "") +
          (conEnlaces ? " — los enlaces vencen en 15 minutos:" : ":"),
        lista.join("\n"),
        fotosOcultas > 0
          ? `Además hay ${fotosOcultas} foto${fotosOcultas > 1 ? "s" : ""} de obra, que no se listan acá: pedilas con incluir_fotos.`
          : null,
        conEnlaces
          ? "Para leer el contenido de uno o varios: leer_documentos con esos ids."
          : "Para leer el contenido: leer_documentos con esos ids. Para los enlaces de descarga: incluir_enlaces.",
      );
    },
  );

  // ── Historial ────────────────────────────────────────────────────────────

  server.registerTool(
    "historial_proyecto",
    {
      title: "Historial del proyecto",
      description:
        "La historia completa del cliente en orden: avances de etapa, comentarios, " +
        "llamadas y mensajes registrados, traspasos entre áreas, tickets y encuestas. " +
        "Usar para ponerse al día con un cliente antes de llamarlo.",
      inputSchema: {
        project_id: z.string().min(1),
        limite: z.number().int().min(1).max(50).optional().describe("Cuántos eventos. Por defecto 20."),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ project_id, limite }) => {
      await requirePermission(user, Module.OPERACIONES, Action.VIEW);

      const p = await prisma.project.findFirst({
        where: { id: project_id, deletedAt: null },
        select: { clientName: true, code: true },
      });
      if (!p) return texto(`No encontré ningún proyecto con el id ${project_id}.`);

      const items = await getClienteTimeline(project_id);
      if (items.length === 0) return texto(`${p.clientName} no tiene historial registrado.`);

      const lineas = items
        .slice(0, limite ?? 20)
        .map((i) => `- ${fechaCorta(i.createdAt)}${i.autor ? ` · ${i.autor.nombre}` : ""}: ${i.text}`);

      return texto(
        `Historial de ${p.clientName} [${p.code}] (${items.length} eventos, se muestran ${lineas.length}):`,
        lineas.join("\n"),
      );
    },
  );

  // ── Escritura ────────────────────────────────────────────────────────────

  server.registerTool(
    "comentar_proyecto",
    {
      title: "Comentar en un proyecto",
      description:
        "Deja un comentario en el historial de una obra. Es la forma de registrar algo " +
        "desde la obra misma sin abrir la aplicación.",
      inputSchema: {
        project_id: z.string().min(1),
        comentario: z.string().min(1),
      },
    },
    async ({ project_id, comentario }) => {
      await requirePermission(user, Module.OPERACIONES, Action.COMMENT);

      const p = await prisma.project.findFirst({
        where: { id: project_id, deletedAt: null },
        select: { id: true, clientName: true },
      });
      if (!p) return texto(`No encontré ningún proyecto con el id ${project_id}.`);

      const comment = await prisma.comment.create({
        data: { content: comentario, authorId: user.id, projectId: p.id },
      });

      await createAuditEntry({
        entityType: AuditEntityType.comment,
        entityId: comment.id,
        projectId: p.id,
        userId: user.id,
        action: AuditAction.comment_added,
        description: `Comentó en el proyecto '${p.clientName}'`,
        metadata: auditMeta("comentar_proyecto"),
      });

      return texto(`Comentario guardado en ${p.clientName}:`, comentario);
    },
  );

  // Las tareas del proyecto se listan acá y no en listar_pendientes porque esa
  // solo trae las propias: en una obra importa lo que quedó pendiente sea de
  // quien sea.
  server.registerTool(
    "pendientes_proyecto",
    {
      title: "Pendientes del proyecto",
      description:
        "Los pendientes abiertos de una obra, de todo el equipo (no solo los propios). " +
        "Para crear uno nuevo usar crear_pendiente con el project_id.",
      inputSchema: { project_id: z.string().min(1) },
      annotations: { readOnlyHint: true },
    },
    async ({ project_id }) => {
      await requirePermission(user, Module.OPERACIONES, Action.VIEW);

      const tasks = await prisma.task.findMany({
        where: {
          projectId: project_id,
          deletedAt: null,
          status: { not: TaskStatus.COMPLETED },
        },
        select: {
          title: true,
          status: true,
          dueDate: true,
          waitingReason: true,
          followUpAt: true,
          assignees: { select: { user: { select: { name: true } } } },
        },
        orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
        take: 30,
      });

      if (tasks.length === 0) return texto("Ese proyecto no tiene pendientes abiertos.");

      const lineas = tasks.map((t) => {
        const quien = t.assignees.map((a) => a.user.name).join(", ");
        const estado =
          t.status === TaskStatus.WAITING
            ? `en espera${t.waitingReason ? `: ${t.waitingReason}` : ""}${t.followUpAt ? ` (reconsultar ${fechaCorta(t.followUpAt)})` : ""}`
            : t.dueDate
              ? `vence ${fechaCorta(t.dueDate)}`
              : "sin fecha";
        return `- ${t.title} — ${estado}${quien ? ` · ${quien}` : ""}`;
      });

      return texto(`${tasks.length} pendiente${tasks.length > 1 ? "s" : ""} en la obra:`, lineas.join("\n"));
    },
  );
}
