// Casos de Soporte: abrir, actualizar, cerrar y avisar. Ver vigia.service.ts.

import { Action, Module, NotificationType, SoporteCasoEstado, SoporteCasoTipo } from "@prisma/client";

import { prisma } from "../../lib/prisma.js";
import { badRequest, notFound } from "../../utils/errors.js";
import { createNotification } from "../notification.service.js";
import { alarmasPlanta, webConfigurada } from "../reportesFv/growatt/web.client.js";

/**
 * "La planta está caída": una sola abierta por proyecto entre estas tres. Si
 * pasa de "no genera" a "falla con código" es el mismo problema mejor
 * explicado, no un caso nuevo.
 */
export const TIPOS_CAIDA: SoporteCasoTipo[] = [
  SoporteCasoTipo.SIN_GENERACION,
  SoporteCasoTipo.SIN_COMUNICACION,
  SoporteCasoTipo.FALLA_INVERSOR,
];

const grupo = (t: SoporteCasoTipo) => (TIPOS_CAIDA.includes(t) ? TIPOS_CAIDA : [t]);

/** Quién recibe las alertas: los roles con SOPORTE:VIEW (por ahora, ADMIN). */
async function equipoSoporte(): Promise<string[]> {
  const perms = await prisma.permission.findMany({
    where: { module: Module.SOPORTE, action: Action.VIEW },
    select: { roleId: true },
  });
  const users = await prisma.user.findMany({
    where: { deletedAt: null, roleId: { in: perms.map((p) => p.roleId) } },
    select: { id: true },
  });
  return users.map((u) => u.id);
}

export type NuevoCaso = {
  projectId: string;
  growattPlantId?: bigint | null;
  huaweiPlantCode?: string | null;
  tipo: SoporteCasoTipo;
  titulo: string;
  detalle: string;
  codigoFalla?: number | null;
  llaveDelCliente?: boolean;
};

/**
 * Mail a la guardia de Soporte (encargo del 2-dic-2026: las notificaciones de
 * la app no las leía nadie). Por ahora solo a Nicolás (decidido el 17-dic);
 * `SOPORTE_GUARDIA_MAILS` (separados por coma) lo cambia sin tocar código, y
 * vacío lo apaga. Tienen que ser usuarios de Voltia PM (mail interno).
 * Sale al abrir un caso de planta parada (no genera o falla) y cuando un "no
 * comunica" pasa a serlo; "no comunica" solo no sale (suele ser el wifi y
 * se arregla solo). Uno por caso, salvo ese cambio.
 */
function guardiaMails(): string[] {
  const v = process.env.SOPORTE_GUARDIA_MAILS ?? "nicolas@voltia.com.uy";
  return v.split(",").map((x) => x.trim()).filter(Boolean);
}

async function avisarGuardia(projectId: string, cliente: string, c: NuevoCaso) {
  const to = guardiaMails();
  if (!to.length) return;
  const { sendEmail } = await import("../email.service.js");
  const { renderEmailLayout } = await import("../email/layout.js");
  const app = process.env.PUBLIC_APP_URL || "https://app.voltia.com.uy";
  const hora = new Date().toLocaleTimeString("es-UY", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "America/Montevideo" });
  const asunto = `Soporte: ${cliente} — ${c.titulo}`;
  const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const texto = `${c.detalle}\n\nDetectado a las ${hora}. Mesa de Soporte: ${app}/soporte`;
  await sendEmail({
    to,
    type: "internal",
    subject: asunto,
    text: texto,
    html: renderEmailLayout({
      title: `${cliente}: ${c.titulo}`,
      kicker: "Soporte",
      contentHtml: `<p>${esc(c.detalle)}</p><p>Detectado a las ${hora}.</p><p><a href="${app}/soporte">Abrir la Mesa de Soporte</a></p>`,
      footerNote: "Aviso automático del vigía de Soporte de Voltia PM.",
    }),
  }).catch((e) => console.error("[soporte] mail a la guardia:", e));
}

/** Abre el caso, o actualiza el abierto del mismo grupo. Avisa al equipo solo al abrir. */
export async function abrirOActualizar(c: NuevoCaso): Promise<{ id: string; nuevo: boolean }> {
  const abierto = await prisma.soporteCaso.findFirst({
    where: { projectId: c.projectId, estado: SoporteCasoEstado.ABIERTO, tipo: { in: grupo(c.tipo) } },
  });
  if (abierto) {
    // Un caso que se repite conserva su texto (con las fechas en que pasó)
    // mientras le pase lo mismo. Si cambia lo que le pasa (falla → no
    // comunica), cambia de tipo y de texto y sigue marcado: si no, la mesa lo
    // mostraba como falla con la planta sin comunicar (Brondo, 17-nov-2026).
    if (abierto.recurrente) {
      if (abierto.tipo === c.tipo) {
        await prisma.soporteCaso.update({ where: { id: abierto.id }, data: { ultimaVezEn: new Date() } });
        return { id: abierto.id, nuevo: false };
      }
      const antes = abierto.titulo.replace(/^Se repite:\s*/, "");
      await prisma.soporteCaso.update({
        where: { id: abierto.id },
        data: {
          tipo: c.tipo,
          titulo: `Se repite: ${c.titulo}`,
          detalle: `${c.detalle} Antes figuraba como "${antes}", que se venía repitiendo.`,
          codigoFalla: c.codigoFalla ?? null,
          llaveDelCliente: c.llaveDelCliente ?? false,
          ultimaVezEn: new Date(),
        },
      });
      return { id: abierto.id, nuevo: false };
    }
    if (abierto.tipo === SoporteCasoTipo.SIN_COMUNICACION && c.tipo !== SoporteCasoTipo.SIN_COMUNICACION) {
      const p = await prisma.project.findUnique({ where: { id: c.projectId }, select: { clientName: true } });
      void avisarGuardia(c.projectId, p?.clientName ?? "", c);
    }
    await prisma.soporteCaso.update({
      where: { id: abierto.id },
      data: {
        tipo: c.tipo,
        titulo: c.titulo,
        detalle: c.detalle,
        codigoFalla: c.codigoFalla ?? abierto.codigoFalla,
        llaveDelCliente: c.llaveDelCliente ?? abierto.llaveDelCliente,
        ultimaVezEn: new Date(),
      },
    });
    return { id: abierto.id, nuevo: false };
  }
  const caso = await prisma.soporteCaso.create({
    data: {
      projectId: c.projectId,
      growattPlantId: c.growattPlantId ?? null,
      huaweiPlantCode: c.huaweiPlantCode ?? null,
      tipo: c.tipo,
      titulo: c.titulo,
      detalle: c.detalle,
      codigoFalla: c.codigoFalla ?? null,
      llaveDelCliente: c.llaveDelCliente ?? false,
    },
    include: { project: { select: { clientName: true } } },
  });
  if (c.tipo === SoporteCasoTipo.SIN_GENERACION || c.tipo === SoporteCasoTipo.FALLA_INVERSOR) {
    void avisarGuardia(c.projectId, caso.project.clientName, c);
  }
  for (const userId of await equipoSoporte()) {
    await createNotification({
      userId,
      projectId: c.projectId,
      type: NotificationType.soporte_alerta,
      title: `${caso.project.clientName}: ${c.titulo}`,
      message: c.detalle,
      link: "/soporte",
    }).catch((e) => console.error("[soporte] no se pudo avisar al equipo:", e));
  }
  return { id: caso.id, nuevo: true };
}

/**
 * Cierra solos los casos abiertos de esos tipos (la planta volvió), también los
 * que se repiten. Quedan sin `vistoEn`: la mesa los muestra en "Se arreglaron
 * solas" hasta que alguien los marca como vistos. Si vuelve a caer, se abre un
 * caso nuevo y `marcarSiSeRepite` lo marca otra vez.
 */
export async function cerrarAutomatico(projectId: string, tipos: SoporteCasoTipo[], motivo: string) {
  const r = await prisma.soporteCaso.updateMany({
    where: { projectId, estado: SoporteCasoEstado.ABIERTO, tipo: { in: tipos } },
    data: { estado: SoporteCasoEstado.RESUELTO, resueltoEn: new Date(), motivoCierre: motivo },
  });
  return r.count;
}

export async function cerrarManual(id: string, userId: string, estado: "RESUELTO" | "DESCARTADO", motivo: string) {
  const caso = await prisma.soporteCaso.findUnique({ where: { id } });
  if (!caso) throw notFound("CASO_NO_ENCONTRADO", "El caso no existe");
  if (caso.estado !== SoporteCasoEstado.ABIERTO) throw badRequest("CASO_CERRADO", "El caso ya está cerrado");
  return prisma.soporteCaso.update({
    where: { id },
    data: {
      estado,
      resueltoEn: new Date(),
      resueltoPorId: userId,
      motivoCierre: motivo.trim() || null,
      // Lo cerró una persona: ya lo vio.
      vistoEn: new Date(),
      vistoPorId: userId,
    },
  });
}

/**
 * "Visto" en "Se arreglaron solas": marca todos los cerrados solos y sin ver
 * de la planta (si se cayó y volvió dos veces, con uno alcanza).
 */
export async function marcarVisto(id: string, userId: string) {
  const caso = await prisma.soporteCaso.findUnique({ where: { id }, select: { projectId: true } });
  if (!caso) throw notFound("CASO_NO_ENCONTRADO", "El caso no existe");
  const r = await prisma.soporteCaso.updateMany({
    where: { projectId: caso.projectId, estado: SoporteCasoEstado.RESUELTO, resueltoPorId: null, vistoEn: null },
    data: { vistoEn: new Date(), vistoPorId: userId },
  });
  return { vistos: r.count };
}

/** El mensaje que se le propone al cliente. Se puede editar antes de mandarlo. */
export function mensajeSugerido(tipo: SoporteCasoTipo, llaveDelCliente: boolean): string {
  switch (tipo) {
    case SoporteCasoTipo.SIN_GENERACION:
    case SoporteCasoTipo.FALLA_INVERSOR:
      return llaveDelCliente
        ? "Detectamos que tu planta no está generando: el inversor no ve la red de UTE. Lo más común es que la llave de microgeneración del tablero esté bajada o haya saltado. ¿Podés fijarte y subirla? Si está arriba o vuelve a saltar, avisanos y coordinamos una visita."
        : "Detectamos que tu planta no está generando. Ya lo estamos revisando y te escribimos en cuanto sepamos qué pasa.";
    case SoporteCasoTipo.SIN_COMUNICACION:
      return "Tu planta dejó de mandarnos datos. Suele ser el wifi de la casa (un corte, o cambio de router o de clave). ¿Podés fijarte si el wifi anda? Si cambiaste algo, avisanos y te ayudamos a reconectarla.";
    case SoporteCasoTipo.BAJO_RENDIMIENTO:
      return "Vimos que en los últimos días tu planta generó bastante menos de lo normal para ella. Lo estamos revisando y te avisamos qué encontramos.";
  }
}

/**
 * Avisa al cliente (todos los usuarios de portal del proyecto): campanita del
 * portal y aviso al celular si lo activó. Lo dispara una persona: el vigía
 * nunca le escribe solo al cliente.
 */
export async function avisarCliente(id: string, userId: string, mensaje: string) {
  const texto = mensaje.trim();
  if (texto.length < 10) throw badRequest("MENSAJE_CORTO", "Escribí el mensaje para el cliente");
  const caso = await prisma.soporteCaso.findUnique({
    where: { id },
    include: { project: { select: { clients: { select: { userId: true } } } } },
  });
  if (!caso) throw notFound("CASO_NO_ENCONTRADO", "El caso no existe");
  const clientes = caso.project.clients.map((c) => c.userId);
  if (clientes.length === 0) {
    throw badRequest("SIN_USUARIO_PORTAL", "El cliente no tiene usuario del portal: avisale por WhatsApp.");
  }
  for (const u of clientes) {
    await createNotification({
      userId: u,
      projectId: caso.projectId,
      type: NotificationType.soporte_aviso_cliente,
      title: "Aviso sobre tu planta",
      message: texto,
      link: "/portal",
    });
  }
  await prisma.soporteCaso.update({
    where: { id },
    data: { clienteAvisadoEn: new Date(), clienteAvisadoPorId: userId, mensajeCliente: texto },
  });
  return { avisados: clientes.length };
}

const ddmm = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;

/**
 * ¿Es una falla que se repite? Se mira al abrir el caso, una sola vez:
 *  - casos de caída de la misma planta en los últimos 7 días, y
 *  - si hay código y credenciales de la web de Growatt, las alarmas del
 *    inversor del último mes (una consulta, solo de esta planta).
 * Si se repite, el caso queda marcado (el título dice "Se repite").
 */
export async function marcarSiSeRepite(
  casoId: string,
  projectId: string,
  growattPlantId: bigint | null,
  codigo: number | null,
): Promise<boolean> {
  const notas: string[] = [];
  const hace7 = new Date(Date.now() - 7 * 86_400_000);
  const previos = await prisma.soporteCaso.findMany({
    where: {
      projectId,
      id: { not: casoId },
      tipo: { in: [SoporteCasoTipo.FALLA_INVERSOR, SoporteCasoTipo.SIN_GENERACION] },
      detectadoEn: { gte: hace7 },
    },
    select: { detectadoEn: true },
  });
  if (previos.length) {
    notas.push(`Ya se cayó ${previos.length === 1 ? "otra vez" : `${previos.length} veces más`} en los últimos 7 días.`);
  }

  if (codigo && growattPlantId != null && webConfigurada()) {
    try {
      const hoy = new Date().toLocaleDateString("en-CA", { timeZone: "America/Montevideo" });
      const desde = new Date(Date.now() - 30 * 86_400_000).toLocaleDateString("en-CA", { timeZone: "America/Montevideo" });
      const alarmas = (await alarmasPlanta(String(growattPlantId), desde, hoy)).filter((a) =>
        new RegExp(`\\b${codigo}\\b`).test(a.codigo),
      );
      const dias = [...new Set(alarmas.map((a) => a.time.slice(0, 10)))].sort();
      if (dias.length >= 3) {
        const horas = alarmas.map((a) => a.time.slice(11, 16)).sort();
        notas.push(
          `El inversor dio esta falla ${dias.length} días en el último mes (${dias.map(ddmm).join(", ")}), alrededor de las ${horas[Math.floor(horas.length / 2)]}.`,
        );
      }
    } catch (err) {
      console.error("[soporte] no se pudieron leer las alarmas:", (err as Error).message);
    }
  }

  if (!notas.length) return false;
  const caso = await prisma.soporteCaso.findUnique({ where: { id: casoId }, select: { titulo: true, detalle: true } });
  if (!caso) return false;
  await prisma.soporteCaso.update({
    where: { id: casoId },
    data: {
      recurrente: true,
      titulo: `Se repite: ${caso.titulo}`,
      detalle: `${notas.join(" ")} ${caso.detalle} Si vuelve a generar se cierra solo, pero queda en "Se arreglaron solas" para que alguien lo mire.`,
    },
  });
  return true;
}
