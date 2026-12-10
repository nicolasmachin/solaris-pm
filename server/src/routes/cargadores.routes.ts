// Agenda de instalación de cargadores de autos eléctricos. Prefijo /api.
//
// Dos caras:
//   - /publico/cargadores/*: la página /carga, sin login. Solo lee
//     días libres y crea reservas (con su video); nunca devuelve datos de
//     otras reservas.
//   - /cargadores/*: la gestión interna (configuración, lista de reservas,
//     aprobar, rechazar, cancelar), con los permisos del calendario
//     (OPERACIONES), que es donde caen las aprobadas.

import { Action, Module } from "@prisma/client";
import type { FastifyInstance, FastifyRequest } from "fastify";
import { z } from "zod";

import fs from "node:fs";

import { env } from "../config/env.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/authorize.middleware.js";
import { saveProjectVideoUpload } from "../services/file-storage.service.js";
import {
  aprobarReserva,
  calcularDisponibilidad,
  cancelarReserva,
  configPublica,
  configSchema,
  crearReserva,
  guardarConfig,
  leerConfig,
  listarReservas,
  rechazarReserva,
  reservasDeLead,
  reservaInputSchema,
  VIDEO_TMP_DIR,
} from "../services/cargadores/agenda-cargadores.service.js";
import { estadoGoogle } from "../services/cargadores/google-calendar.service.js";
import { AppError, badRequest, unauthorized } from "../utils/errors.js";

function ensureUser(request: FastifyRequest) {
  if (!request.user) throw unauthorized("No autenticado");
  return request.user;
}

/**
 * IP del cliente. En prod el server está detrás de Caddy, que pone la IP real
 * en X-Forwarded-For (y reemplaza la que mande el cliente); sin esto todas las
 * reservas compartirían la IP del proxy y el límite frenaría a todo el mundo.
 */
function ipCliente(request: FastifyRequest): string {
  const xff = request.headers["x-forwarded-for"];
  const primera = (Array.isArray(xff) ? xff[0] : xff)?.split(",")[0]?.trim();
  return primera || request.ip;
}

export async function registerCargadoresPublicoRoutes(app: FastifyInstance) {
  app.get("/publico/cargadores/config", async () => {
    return { config: configPublica(await leerConfig()) };
  });

  app.get("/publico/cargadores/disponibilidad", async () => {
    return { dias: await calcularDisponibilidad(await leerConfig()) };
  });

  // Multipart: primero el campo "datos" (el JSON del formulario) y después el
  // archivo "video". En ese orden los datos ya están leídos cuando llega el
  // video, que puede pesar cientos de MB.
  app.post("/publico/cargadores/reservas", async (request) => {
    const ip = ipCliente(request);
    const { tooManyAttempts } = await import("./mcp/rate-limit.js");
    if (tooManyAttempts(`cargadores:${ip}`)) {
      throw new AppError(429, "DEMASIADOS_PEDIDOS", "Ya recibimos tus pedidos. Te vamos a escribir.");
    }

    const file = await request.file({ limits: { fileSize: env.maxVideoSizeMb * 1024 * 1024 } });
    if (!file) throw badRequest("SIN_VIDEO", "Falta el video del recorrido.");
    const campo = file.fields.datos;
    const texto = campo && !Array.isArray(campo) && campo.type === "field" ? String(campo.value) : "";
    let raw: Record<string, unknown>;
    try {
      raw = JSON.parse(texto) as Record<string, unknown>;
    } catch {
      file.file.resume();
      throw badRequest("DATOS_INVALIDOS", "No llegaron los datos del formulario.");
    }

    // Trampa para bots: un campo oculto que una persona nunca completa. Se
    // contesta como si hubiera salido bien para no darles pistas.
    if (typeof raw.web === "string" && raw.web.trim() !== "") {
      file.file.resume();
      return { ok: true, estado: "A_CONFIRMAR", fecha: null, horario: null };
    }
    const parsed = reservaInputSchema.safeParse(raw);
    if (!parsed.success) {
      file.file.resume();
      throw parsed.error;
    }

    const video = await saveProjectVideoUpload(file, `${VIDEO_TMP_DIR}`);
    if (file.file.truncated) {
      await fs.promises.unlink(video.absolutePath).catch(() => undefined);
      throw badRequest("FILE_TOO_LARGE", `El video supera el límite de ${env.maxVideoSizeMb} MB. Probá con un clip más corto.`);
    }
    try {
      const r = await crearReserva(parsed.data, video, ip);
      return { ok: true, estado: r.estado, fecha: r.fecha?.toISOString().slice(0, 10) ?? null, horario: r.horario };
    } catch (err) {
      // Sin reserva (p. ej. se ocupó el lugar) el video no le sirve a nadie.
      await fs.promises.unlink(video.absolutePath).catch(() => undefined);
      throw err;
    }
  });
}

export async function registerCargadoresRoutes(app: FastifyInstance) {
  const guardVer = [authenticate, authorize(Module.OPERACIONES, Action.VIEW)];
  const guardEditar = [authenticate, authorize(Module.OPERACIONES, Action.EDIT)];

  app.get("/cargadores/config", { preHandler: guardVer }, async () => {
    const [config, dias, google] = await Promise.all([
      leerConfig(),
      leerConfig().then((c) => calcularDisponibilidad(c)),
      estadoGoogle(),
    ]);
    return { config, diasLibres: dias.length, google };
  });

  app.put("/cargadores/config", { preHandler: guardEditar }, async (request) => {
    const user = ensureUser(request);
    const body = configSchema.parse(request.body);
    return { config: await guardarConfig(body, user.id) };
  });

  app.get("/cargadores/reservas", { preHandler: guardVer }, async (request) => {
    const q = z.object({ cerradas: z.enum(["0", "1"]).optional() }).parse(request.query);
    return { reservas: await listarReservas({ incluirCerradas: q.cerradas === "1" }) };
  });

  // Para el panel del lead en Ventas: quien ve el lead ve su pedido. Aprobar y
  // rechazar siguen pidiendo OPERACIONES · EDIT.
  app.get(
    "/cargadores/reservas/del-lead/:leadId",
    { preHandler: [authenticate, authorize(Module.VENTAS, Action.VIEW)] },
    async (request) => {
      const { leadId } = z.object({ leadId: z.string().min(1) }).parse(request.params);
      return { reservas: await reservasDeLead(leadId) };
    },
  );

  app.post("/cargadores/reservas/:id/aprobar", { preHandler: guardEditar }, async (request) => {
    const user = ensureUser(request);
    const { id } = z.object({ id: z.string().min(1) }).parse(request.params);
    const r = await aprobarReserva(id, user);
    return { ok: true, estado: r.estado };
  });

  app.post("/cargadores/reservas/:id/rechazar", { preHandler: guardEditar }, async (request) => {
    const user = ensureUser(request);
    const { id } = z.object({ id: z.string().min(1) }).parse(request.params);
    const { motivo } = z.object({ motivo: z.string().trim().max(500).nullish() }).parse(request.body ?? {});
    const r = await rechazarReserva(id, motivo ?? null, user);
    return { ok: true, estado: r.estado };
  });

  app.post("/cargadores/reservas/:id/cancelar", { preHandler: guardEditar }, async (request) => {
    const user = ensureUser(request);
    const { id } = z.object({ id: z.string().min(1) }).parse(request.params);
    const r = await cancelarReserva(id, user);
    return { ok: true, estado: r.estado };
  });
}
