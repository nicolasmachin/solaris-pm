// Endpoints del módulo Experiencia de Clientes (Ola 1 / MVP).
//   - VIEW   (POSTVENTA, ADMIN, ASESOR_COMERCIAL): listado, ficha, export, bitácora
//   - CREATE (POSTVENTA, ADMIN, ASESOR_COMERCIAL): registrar interacción
//
// El "cliente" es una proyección sobre `Project` (relación 1:1). Toda la lógica
// vive en services/clientes/. Ver EXPERIENCIA_CLIENTES_SPEC.md.

import { Action, AuditAction, AuditEntityType, InteractionChannel, InteractionDirection, InteractionReason, Module, ProjectStatus } from "@prisma/client";
import type { FastifyInstance, FastifyRequest } from "fastify";
import { z } from "zod";

import { prisma } from "../lib/prisma.js";
import { SUMINISTRO_PRINCIPAL } from "../services/suministros.service.js";
import { vistaDelProyecto } from "../services/ute-sync.service.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize, authorizeAny } from "../middleware/authorize.middleware.js";
import { createAuditEntry } from "../services/audit.service.js";
import {
  buildClientesCsv,
  canModifyInteraction,
  createInteraction,
  getActiveInteraction,
  getClienteFicha,
  getClienteTimeline,
  getClienteListItem,
  marcarNovedadVista,
  getRecorrido,
  listClientes,
  listClientesForExport,
  listInteractions,
  projectExists,
  softDeleteInteraction,
  updateInteraction,
  type ClienteFiltros,
} from "../services/clientes/index.js";
import { updateProjectClientFields } from "../services/project-fields.service.js";
import { confirmImport, previewImport } from "../services/clientes/import.service.js";
import { crearClienteManual } from "../services/clientes/alta-manual.service.js";
import { createPortalUserForProject, resetPortalUserPassword } from "../services/clientes/portal-user.service.js";
import { completarCheck, listarChecks, responderSugerencia } from "../services/clientes/recorrido.service.js";
import { buildUteTimeline } from "../services/ute-timeline.service.js";
import { badRequest, forbidden, notFound, unauthorized } from "../utils/errors.js";
import { serializeDate } from "../utils/serialization.js";
import {
  addressValue,
  capacityValue,
  clienteEstadoValue,
  clientEmailValue,
  clientNameValue,
  clientPhoneValue,
  dateOnlyValue,
  provinceValue,
} from "../validators/projectFields.js";

// El "estado" del CRM mapea a ProjectStatus (ACTIVO cubre ACTIVE/PAUSED: al
// setearlo se escribe ACTIVE).
const ESTADO_TO_STATUS: Record<"ACTIVO" | "FINALIZADO" | "ARCHIVADO" | "PROSPECTO", ProjectStatus> = {
  ACTIVO: ProjectStatus.ACTIVE,
  FINALIZADO: ProjectStatus.COMPLETED,
  ARCHIVADO: ProjectStatus.ARCHIVED,
  PROSPECTO: ProjectStatus.PROSPECT,
};

function ensureUser(request: FastifyRequest) {
  if (!request.user) throw unauthorized("No autenticado");
  return request.user;
}

// Ownership compartido por PATCH y DELETE de interacciones: el autor puede tocar
// la suya; ADMIN puede tocar cualquiera. Caso contrario, 403.
function ensureCanModifyInteraction(user: { id: string; role: string }, authorId: string) {
  if (!canModifyInteraction(user, authorId)) {
    throw forbidden("No podés modificar una interacción de otro usuario");
  }
}

// Filtros compartidos por listado y export. `etapa` = recorrido del cliente
// (E1/E2/E3); `estado` cubre los 4 estados derivados de ProjectStatus.
const filtersSchema = z.object({
  search: z.string().trim().min(1).optional(),
  estado: z.enum(["ACTIVO", "FINALIZADO", "ARCHIVADO", "PROSPECTO"]).optional(),
  asesorId: z.string().min(1).optional(),
  departamento: z.string().min(1).optional(),
  etapa: z.enum(["E1", "E2", "E3"]).optional(),
  // Llegan como string por querystring. NO usar z.coerce.boolean(): convierte
  // cualquier string no vacío a true, incluido "false".
  avisoPendiente: z.enum(["true", "false"]).transform((v) => v === "true").optional(),
  fueraDeCadencia: z.enum(["true", "false"]).transform((v) => v === "true").optional(),
  sortBy: z.enum(["prioridad", "nombre", "fechaEntrega", "potenciaKwp", "etapa", "proximoMantenimiento"]).optional(),
  sortDir: z.enum(["asc", "desc"]).optional(),
});

const listQuerySchema = filtersSchema.extend({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(200).default(50),
});

function toFiltros(q: z.infer<typeof filtersSchema>): ClienteFiltros {
  return {
    search: q.search,
    estado: q.estado,
    asesorId: q.asesorId,
    departamento: q.departamento,
    etapa: q.etapa,
    avisoPendiente: q.avisoPendiente,
    fueraDeCadencia: q.fueraDeCadencia,
    sortBy: q.sortBy,
    sortDir: q.sortDir,
  };
}

// Edición inline desde el listado: SOLO mail / teléfono / fecha de entrega.
// .strict() → cualquier otro campo en el body es un error de validación. Los
// valores reusan los validadores compartidos con el módulo Proyectos.
const patchClienteBodySchema = z
  .object({
    mail: clientEmailValue.nullable().optional(),
    telefono: clientPhoneValue.nullable().optional(),
    fechaEntrega: dateOnlyValue.nullable().optional(),
    nombre: clientNameValue.optional(),
    departamento: provinceValue.optional(),
    potencia: capacityValue.optional(),
    asesor: z.string().min(1).nullable().optional(),
    estado: clienteEstadoValue.optional(),
    direccion: addressValue.nullable().optional(),
    fechaVenta: dateOnlyValue.nullable().optional(),
    etapa: z.enum(["E1", "E2", "E3"]).nullable().optional(),
  })
  .strict();

export async function registerClientesRoutes(app: FastifyInstance) {
  app.addHook("preHandler", authenticate);

  // ─── Listado filtrable + paginado ────────────────────────────────────────
  app.get(
    "/clientes",
    { preHandler: authorize(Module.EXPERIENCIA_CLIENTES, Action.VIEW) },
    async (request) => {
      const q = listQuerySchema.parse(request.query);
      return listClientes(toFiltros(q), q.page, q.pageSize);
    },
  );

  // ─── Recorrido: la cartera en los tres bloques del proceso ───────────────
  app.get(
    "/clientes/recorrido",
    { preHandler: authorize(Module.EXPERIENCIA_CLIENTES, Action.VIEW) },
    async (request) => {
      const q = filtersSchema.parse(request.query);
      return { bloques: await getRecorrido(toFiltros(q)) };
    },
  );

  // ─── Checks del recorrido de Experiencia Solar ───────────────────────────
  app.get(
    "/clientes/:projectId/checks",
    { preHandler: authorize(Module.EXPERIENCIA_CLIENTES, Action.VIEW) },
    async (request) => {
      const { projectId } = z.object({ projectId: z.string() }).parse(request.params);
      if (!(await projectExists(projectId))) throw notFound("PROJECT_NOT_FOUND", "El proyecto no existe");
      return { checks: await listarChecks(projectId) };
    },
  );

  // ─── "Ya lo vi": apaga el punto de novedad sin inventar un contacto ───────
  // EDIT y no CREATE: no crea nada en la bitácora, marca un campo del proyecto.
  app.post(
    "/clientes/:projectId/novedad-vista",
    { preHandler: authorize(Module.EXPERIENCIA_CLIENTES, Action.EDIT) },
    async (request) => {
      const user = ensureUser(request);
      const { projectId } = z.object({ projectId: z.string().min(1) }).parse(request.params);
      // Sin body se entiende "marcar como vista"; `{ vista: false }` lo revierte.
      const { vista } = z
        .object({ vista: z.boolean().default(true) })
        .parse(request.body ?? {});
      const item = await marcarNovedadVista(projectId, user.id, vista);
      if (!item) throw notFound("CLIENTE_NOT_FOUND", "Cliente no encontrado");
      return item;
    },
  );

  app.patch(
    "/clientes/checks/:checkId",
    { preHandler: authorize(Module.EXPERIENCIA_CLIENTES, Action.EDIT) },
    async (request) => {
      const user = ensureUser(request);
      const { checkId } = z.object({ checkId: z.string() }).parse(request.params);
      const { completado } = z.object({ completado: z.boolean() }).parse(request.body);
      return completarCheck({ checkId, userId: user.id, completado });
    },
  );

  // La IA sugirió que una conversación de WhatsApp cumplió el paso: confirmar o descartar.
  app.post(
    "/clientes/checks/:checkId/sugerencia",
    { preHandler: authorize(Module.EXPERIENCIA_CLIENTES, Action.EDIT) },
    async (request) => {
      const user = ensureUser(request);
      const { checkId } = z.object({ checkId: z.string() }).parse(request.params);
      const { aceptar } = z.object({ aceptar: z.boolean() }).parse(request.body);
      return responderSugerencia({ checkId, userId: user.id, aceptar });
    },
  );

  // ─── Export CSV (respeta filtros, sin paginación) ────────────────────────
  // Registrada antes de /clientes/:projectId — Fastify igual prioriza la ruta
  // estática, pero lo dejamos explícito.
  app.get(
    "/clientes/export",
    { preHandler: authorize(Module.EXPERIENCIA_CLIENTES, Action.VIEW) },
    async (request, reply) => {
      const q = filtersSchema.parse(request.query);
      const items = await listClientesForExport(toFiltros(q));
      const csv = buildClientesCsv(items);
      const fecha = new Date().toISOString().slice(0, 10);
      reply
        .header("Content-Type", "text/csv; charset=utf-8")
        .header("Content-Disposition", `attachment; filename="clientes_voltia_${fecha}.csv"`);
      return reply.send(csv);
    },
  );

  // ─── Importación desde CSV (registros livianos, sin pipeline) ────────────
  app.post(
    "/clientes/import/preview",
    { preHandler: authorize(Module.EXPERIENCIA_CLIENTES, Action.CREATE) },
    async (request) => {
      const parts = request.parts();
      let text: string | null = null;
      for await (const part of parts) {
        if (part.type === "file") {
          const buf = await part.toBuffer();
          text = buf.toString("utf-8");
          break;
        }
      }
      if (text === null) throw badRequest("NO_FILE", "Subí un archivo CSV");
      const result = await previewImport(text);
      if ("error" in result) throw badRequest("CSV_PARSE_ERROR", result.error ?? "CSV inválido");
      return result;
    },
  );

  const importConfirmSchema = z.object({
    rows: z
      .array(
        z.object({
          nombre: z.string().min(1),
          mail: z.string().nullable().optional(),
          telefono: z.string().nullable().optional(),
          departamento: z.string().nullable().optional(),
          potenciaKwp: z.number().nullable().optional(),
          status: z.nativeEnum(ProjectStatus).optional(),
          fechaEntrega: z.string().nullable().optional(),
          asesorId: z.string().nullable().optional(),
        }),
      )
      .min(1)
      .max(2000),
  });

  app.post(
    "/clientes/import/confirm",
    { preHandler: authorize(Module.EXPERIENCIA_CLIENTES, Action.CREATE) },
    async (request) => {
      const user = ensureUser(request);
      const body = importConfirmSchema.parse(request.body);
      return confirmImport(body.rows, user.id);
    },
  );

  // ─── Alta a mano de un cliente ya instalado y habilitado ─────────────────
  // Mismo permiso que la importación por planilla. Ver alta-manual.service.ts.
  const altaManualSchema = z.object({
    nombre: z.string().trim().min(1).max(200),
    departamento: z.string().trim().min(1).max(60),
    ciudad: z.string().trim().max(120).nullable().optional(),
    direccion: z.string().trim().max(300).nullable().optional(),
    telefono: z.string().trim().max(50).nullable().optional(),
    mail: z.union([z.string().trim().email(), z.literal("")]).nullable().optional(),
    potenciaKwp: z.number().positive().max(10000),
    fechaHabilitacion: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    habilitacionAproximada: z.boolean().optional(),
    fechaFinObra: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
    asesorId: z.string().nullable().optional(),
    confirmarDuplicado: z.boolean().optional(),
  });
  app.post(
    "/clientes/manual",
    { preHandler: authorize(Module.EXPERIENCIA_CLIENTES, Action.CREATE) },
    async (request, reply) => {
      const user = ensureUser(request);
      const body = altaManualSchema.parse(request.body);
      const project = await crearClienteManual(body, user.id);
      reply.code(201);
      return project;
    },
  );

  // ─── Crear (o vincular) el usuario de portal del cliente ─────────────────
  // Acceso rápido: crea el Generador con la password temporal generada en el
  // front y lo vincula al proyecto. Gateado por EXPERIENCIA_CLIENTES.CREATE.
  // El mail es OPCIONAL: la mayoría de los Generadores no lo tiene cargado, y
  // exigirlo era lo que dejaba a 72 de 95 sin acceso al portal. Sin mail, el
  // service arma el usuario con la cédula del proyecto o con un alias del nombre.
  const crearPortalUserSchema = z.object({
    name: z.string().min(1).max(200),
    email: z.union([z.string().email(), z.literal("")]).nullable().optional(),
    username: z.string().max(32).nullable().optional(),
    temporaryPassword: z.string().min(8),
    phone: z.string().max(50).nullable().optional(),
  });
  app.post(
    "/clientes/:projectId/portal-user",
    { preHandler: authorize(Module.EXPERIENCIA_CLIENTES, Action.CREATE) },
    async (request, reply) => {
      const user = ensureUser(request);
      const { projectId } = z.object({ projectId: z.string() }).parse(request.params);
      const body = crearPortalUserSchema.parse(request.body);
      const result = await createPortalUserForProject({
        projectId,
        name: body.name,
        email: body.email || null,
        username: body.username || null,
        temporaryPassword: body.temporaryPassword,
        phone: body.phone ?? null,
        actorUserId: user.id,
      });
      reply.code(201);
      return result;
    },
  );

  // Reenviar acceso: resetea la contraseña del usuario de portal del proyecto a
  // una nueva temporal. Gateado por EXPERIENCIA_CLIENTES.CREATE (igual que crear).
  const resetPortalUserSchema = z.object({ temporaryPassword: z.string().min(8) });
  app.post(
    "/clientes/:projectId/portal-user/reset",
    { preHandler: authorize(Module.EXPERIENCIA_CLIENTES, Action.CREATE) },
    async (request) => {
      const user = ensureUser(request);
      const { projectId } = z.object({ projectId: z.string() }).parse(request.params);
      const body = resetPortalUserSchema.parse(request.body);
      return resetPortalUserPassword({
        projectId,
        newPassword: body.temporaryPassword,
        actorUserId: user.id,
      });
    },
  );

  // El mismo timeline del trámite que ve el cliente en su portal. Es a propósito
  // el mismo armado (`buildUteTimeline`): si Experiencia Solar viera una versión
  // distinta de la que ve el cliente, no podría responder por lo que él tiene
  // delante cuando llama a preguntar.
  app.get(
    "/clientes/:projectId/ute",
    { preHandler: authorize(Module.EXPERIENCIA_CLIENTES, Action.VIEW) },
    async (request) => {
      const { projectId } = z.object({ projectId: z.string() }).parse(request.params);
      const project = await prisma.project.findFirst({
        where: { id: projectId, deletedAt: null },
        select: {
          uteProcesses: {
            where: { deletedAt: null },
            orderBy: { suministro: "asc" },
          },
          uteDocumentConfigs: { select: { suministro: true, cuentaUte: true } },
        },
      });
      if (!project) throw notFound("PROJECT_NOT_FOUND", "El proyecto no existe o está borrado");

      // Lo mismo que ve el cliente en su portal: el trámite principal, que da la
      // obra por finalizada recién cuando terminaron todos sus suministros.
      const principal = project.uteProcesses.find((u) => u.suministro === SUMINISTRO_PRINCIPAL) ?? null;
      const ute = principal ? vistaDelProyecto(principal, project.uteProcesses) : null;
      return {
        caseNumber: ute?.caseNumber ?? null,
        currentStage: ute?.currentStage ?? null,
        finalizedAt: serializeDate(ute?.finalizedAt ?? null),
        timeline: buildUteTimeline(ute),
        // Con varios suministros, dónde está cada cuenta: sirve para avisarle al
        // cliente qué inversor ya puede encender.
        suministros:
          project.uteProcesses.length > 1
            ? project.uteProcesses.map((u) => ({
                numero: u.suministro,
                cuentaUte: project.uteDocumentConfigs.find((c) => c.suministro === u.suministro)?.cuentaUte || null,
                currentStage: u.currentStage,
                finalizedAt: serializeDate(u.finalizedAt),
              }))
            : [],
      };
    },
  );

  // ─── Ficha 360 ───────────────────────────────────────────────────────────
  app.get(
    "/clientes/:projectId",
    { preHandler: authorize(Module.EXPERIENCIA_CLIENTES, Action.VIEW) },
    async (request) => {
      const { projectId } = z.object({ projectId: z.string().min(1) }).parse(request.params);
      const ficha = await getClienteFicha(projectId);
      if (!ficha) throw notFound("CLIENTE_NOT_FOUND", "Cliente no encontrado");
      return ficha;
    },
  );

  // ─── Timeline unificado (Ventas + Proyecto + Cliente), solo lectura ───────
  app.get(
    "/clientes/:projectId/timeline",
    { preHandler: authorize(Module.EXPERIENCIA_CLIENTES, Action.VIEW) },
    async (request) => {
      const { projectId } = z.object({ projectId: z.string().min(1) }).parse(request.params);
      return getClienteTimeline(projectId);
    },
  );

  // ─── Edición inline de mail / teléfono / fecha de entrega ─────────────────
  // Escribe el dato canónico en Project (clientEmail / clientPhone /
  // plannedEndDate) reusando validadores y auditoría del módulo Proyectos.
  app.patch(
    "/clientes/:projectId",
    { preHandler: authorize(Module.EXPERIENCIA_CLIENTES, Action.EDIT) },
    async (request) => {
      const user = ensureUser(request);
      const { projectId } = z.object({ projectId: z.string().min(1) }).parse(request.params);
      const body = patchClienteBodySchema.parse(request.body);

      // Validar que el asesor exista (si se está asignando uno).
      if (body.asesor) {
        const asesor = await prisma.user.findFirst({
          where: { id: body.asesor, deletedAt: null },
          select: { id: true },
        });
        if (!asesor) throw badRequest("ASESOR_NOT_FOUND", "El asesor seleccionado no existe");
      }

      const updated = await updateProjectClientFields(
        projectId,
        {
          clientEmail: body.mail,
          clientPhone: body.telefono,
          plannedEndDate: body.fechaEntrega,
          clientName: body.nombre,
          locationProvince: body.departamento,
          capacityKwp: body.potencia,
          salespersonId: body.asesor,
          status: body.estado ? ESTADO_TO_STATUS[body.estado] : undefined,
          clientAddress: body.direccion,
          saleDate: body.fechaVenta,
          recorridoManual: body.etapa,
        },
        user.id,
        "experiencia_clientes",
      );
      if (!updated) throw notFound("CLIENTE_NOT_FOUND", "Cliente no encontrado");

      return getClienteListItem(projectId);
    },
  );

  // ─── Borrar Generador (soft delete del Project) ───────────────────────────
  // Borrado lógico: marca deletedAt y desaparece de todas las listas de la app,
  // pero la fila queda en la base (recuperable a mano). No es hard delete.
  app.delete(
    "/clientes/:projectId",
    { preHandler: authorize(Module.EXPERIENCIA_CLIENTES, Action.DELETE) },
    async (request, reply) => {
      const user = ensureUser(request);
      const { projectId } = z.object({ projectId: z.string().min(1) }).parse(request.params);

      // Idempotente: solo actúa sobre un proyecto vivo.
      const existing = await prisma.project.findFirst({
        where: { id: projectId, deletedAt: null },
        select: { id: true, code: true, clientName: true },
      });
      if (!existing) throw notFound("CLIENTE_NOT_FOUND", "Cliente no encontrado");

      await prisma.project.update({
        where: { id: projectId },
        data: { deletedAt: new Date() },
      });

      await createAuditEntry({
        entityType: AuditEntityType.project,
        entityId: projectId,
        projectId,
        userId: user.id,
        action: AuditAction.deleted,
        description: `Eliminó lógicamente el Generador ${existing.code} (${existing.clientName}) desde Experiencia Solar`,
      });

      reply.code(204);
      return null;
    },
  );

  // ─── Bitácora: listar ────────────────────────────────────────────────────
  // Lectura abierta a las áreas que trabajan el proyecto: lo que se habló con
  // el cliente se ve desde la pantalla del proyecto (pestaña "Contacto con el
  // cliente"), no solo desde la ficha. Registrar sigue siendo de Experiencia Solar.
  app.get(
    "/clientes/:projectId/interacciones",
    {
      preHandler: authorizeAny([
        { module: Module.EXPERIENCIA_CLIENTES, action: Action.VIEW },
        { module: Module.OPERACIONES, action: Action.VIEW },
        { module: Module.INGENIERIA, action: Action.VIEW },
        { module: Module.TRAMITES_UTE, action: Action.VIEW },
        { module: Module.FINANZAS, action: Action.VIEW },
      ]),
    },
    async (request) => {
      const { projectId } = z.object({ projectId: z.string().min(1) }).parse(request.params);
      if (!(await projectExists(projectId))) throw notFound("CLIENTE_NOT_FOUND", "Cliente no encontrado");
      return listInteractions(projectId);
    },
  );

  // ─── Bitácora: registrar interacción ─────────────────────────────────────
  app.post(
    "/clientes/:projectId/interacciones",
    { preHandler: authorize(Module.EXPERIENCIA_CLIENTES, Action.CREATE) },
    async (request, reply) => {
      const user = ensureUser(request);
      const { projectId } = z.object({ projectId: z.string().min(1) }).parse(request.params);
      const body = z
        .object({
          channel: z.nativeEnum(InteractionChannel),
          content: z.string().trim().min(1).max(2000),
          direction: z.nativeEnum(InteractionDirection).optional(),
          reason: z.nativeEnum(InteractionReason).optional(),
          // Pasos del recorrido que resuelve el mensaje (los de la plantilla usada).
          checks: z.array(z.string().max(60)).max(10).optional(),
        })
        .parse(request.body);

      if (!(await projectExists(projectId))) throw notFound("CLIENTE_NOT_FOUND", "Cliente no encontrado");

      const interaction = await createInteraction(projectId, body.channel, body.content, user.id, {
        direction: body.direction,
        reason: body.reason,
        checks: body.checks,
      });

      await createAuditEntry({
        entityType: AuditEntityType.client_interaction,
        entityId: interaction.id,
        projectId,
        userId: user.id,
        action: AuditAction.created,
        description: `Registró una interacción (${body.channel}) en Experiencia Solar`,
      });

      reply.code(201);
      return interaction;
    },
  );

  // ─── Bitácora: editar interacción ─────────────────────────────────────────
  app.patch(
    "/clientes/interacciones/:id",
    { preHandler: authorize(Module.EXPERIENCIA_CLIENTES, Action.EDIT) },
    async (request) => {
      const user = ensureUser(request);
      const { id } = z.object({ id: z.string().min(1) }).parse(request.params);
      const body = z
        .object({
          content: z.string().trim().min(1).max(2000),
          channel: z.nativeEnum(InteractionChannel).optional(),
        })
        .parse(request.body);

      const existing = await getActiveInteraction(id);
      if (!existing) throw notFound("INTERACTION_NOT_FOUND", "Interacción no encontrada");
      ensureCanModifyInteraction(user, existing.authorId);

      const updated = await updateInteraction(id, body.content, body.channel);

      await createAuditEntry({
        entityType: AuditEntityType.client_interaction,
        entityId: id,
        projectId: existing.projectId,
        userId: user.id,
        action: AuditAction.updated,
        fieldChanged: "content",
        oldValue: existing.content,
        newValue: body.content,
        description: `Editó una interacción en Experiencia Solar`,
      });

      return updated;
    },
  );

  // ─── Bitácora: borrar interacción (soft delete) ───────────────────────────
  app.delete(
    "/clientes/interacciones/:id",
    { preHandler: authorize(Module.EXPERIENCIA_CLIENTES, Action.DELETE) },
    async (request, reply) => {
      const user = ensureUser(request);
      const { id } = z.object({ id: z.string().min(1) }).parse(request.params);

      // Idempotente: si no existe o ya estaba borrada → 404.
      const existing = await getActiveInteraction(id);
      if (!existing) throw notFound("INTERACTION_NOT_FOUND", "Interacción no encontrada");
      ensureCanModifyInteraction(user, existing.authorId);

      await softDeleteInteraction(id, user.id);

      await createAuditEntry({
        entityType: AuditEntityType.client_interaction,
        entityId: id,
        projectId: existing.projectId,
        userId: user.id,
        action: AuditAction.deleted,
        description: `Borró una interacción en Experiencia Solar`,
      });

      reply.code(204);
      return null;
    },
  );
}
