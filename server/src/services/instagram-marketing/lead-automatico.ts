// El lead se crea solo desde la conversación de Instagram, a nombre del asesor
// que la atiende (Martín). Encargo de Tabaré del 13-dic-2026, por lo que pidió
// Nicolás: "internamente tenemos que canalizar la consulta para que le llegue
// a Martín", en vez de mandar a la persona a escribirle. Caso que lo motivó:
// Marcela Tiznado (10-dic) dejó su celular y el lead no se creó; se lo pasó
// Nicolás a mano dos días después.
//
// Corre también con el asistente en sombra: no le escribe a nadie, solo deja
// el lead en Voltia PM.

import { prisma } from "../../lib/prisma.js";
import { comentarLead, editarLead } from "../sales/leads.service.js";
import { crearLeadDesdeConversacion } from "./bandeja.service.js";
import { asistenteConfig } from "./config.js";

/** ¿Corresponde crear el lead? Lógica pura. */
export function correspondeLead(c: {
  leadId: string | null;
  telefono: string | null;
  /** Potencial cliente (le interesa instalar) o lead (mandó la factura o el techo). */
  potencial: boolean;
  /** Mandó la factura o los datos del techo. */
  lead: boolean;
  nombre: string | null;
}): boolean {
  if (c.leadId) return false;
  if (!c.potencial && !c.lead) return false;
  // Con el celular alcanza; sin él, la factura y un nombre para el lead.
  return Boolean(c.telefono) || (c.lead && Boolean(c.nombre?.trim()));
}

const hora = (d: Date) =>
  d.toLocaleString("es-UY", { timeZone: "America/Montevideo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

/** La conversación, para el comentario del lead. */
export function conversacionComoTexto(
  quien: string,
  mensajes: Array<{ autor: string; texto: string | null; enviadoEn: Date }>,
): string {
  const nombres: Record<string, string> = { CLIENTE: quien, ASISTENTE: "Asistente", PERSONA: "Voltia", OTRO: "Voltia" };
  return mensajes
    .slice(-40)
    .map((m) => `${hora(m.enviadoEn)} ${nombres[m.autor] ?? m.autor}: ${m.texto ?? ""}`)
    .join("\n");
}

/** El usuario a cuyo nombre se crea: el primer ADMIN (como los avisos automáticos). */
async function usuarioSistema() {
  return prisma.user.findFirst({
    where: { deletedAt: null, role: { name: "ADMIN" } },
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true },
  });
}

/**
 * Crea el lead (o, si ya hay uno con ese celular, comenta en él) y deja la
 * conversación vinculada. Devuelve el código del lead, o null si no
 * correspondía. Nunca tira error hacia el asistente: un lead que no se pudo
 * crear no puede frenar la respuesta.
 */
export async function canalizarLead(conversacionId: string, lead: boolean): Promise<string | null> {
  try {
    const conv = await prisma.instagramConversacion.findUnique({
      where: { id: conversacionId },
      include: { mensajes: { orderBy: { enviadoEn: "asc" } } },
    });
    if (!conv) return null;
    // Ya tiene lead (se creó con la factura) y ahora dejó el celular: se le carga.
    if (conv.leadId && conv.telefono) return await completarTelefono(conv.leadId, conv.telefono, conv.id);
    const potencial = Boolean(conv.potencialEn) || lead;
    if (!correspondeLead({ leadId: conv.leadId, telefono: conv.telefono, potencial, lead, nombre: conv.nombre })) return null;

    const sistema = await usuarioSistema();
    if (!sistema) return null;
    const c = asistenteConfig();
    const asesor = await prisma.user.findFirst({ where: { email: c.derivarMail, deletedAt: null }, select: { id: true } });
    const quien = conv.usuario ? `@${conv.usuario}` : conv.nombre ?? "la persona";
    const charla = `Conversación de Instagram (${quien}${conv.desdeAnuncio ? ", escribió desde un anuncio" : ""}):\n\n${conversacionComoTexto(quien, conv.mensajes)}`;

    // ¿Ya hay un lead con ese celular? Se comenta ahí en vez de duplicarlo.
    if (conv.telefono) {
      const ultimos8 = conv.telefono.replace(/\D/g, "").slice(-8);
      const [existente] = await prisma.$queryRaw<Array<{ id: string; code: string }>>`
        SELECT "id", "code" FROM "sales_leads"
        WHERE "deletedAt" IS NULL AND right(regexp_replace(coalesce("clientPhone", ''), '\\D', '', 'g'), 8) = ${ultimos8}
        ORDER BY "createdAt" DESC LIMIT 1`;
      if (existente) {
        await prisma.instagramConversacion.update({ where: { id: conv.id }, data: { leadId: existente.id } });
        await comentarLead({
          leadId: existente.id,
          content: `Volvió a escribir por Instagram y dejó el mismo celular.\n\n${charla}`,
          actor: sistema,
          metadata: { instagramConversacionId: conv.id },
        });
        return existente.code;
      }
    }

    const nombre = conv.nombre?.trim() || (conv.usuario ? `@${conv.usuario}` : `Instagram ${conv.telefono}`);
    const creado = await crearLeadDesdeConversacion(
      conv.id,
      { clientName: nombre, clientPhone: conv.telefono },
      sistema,
      // Sin el usuario del asesor, queda sin vendedor (bandeja de leads sin tomar).
      asesor ? { asignarA: asesor.id } : {},
    );
    await comentarLead({ leadId: creado.id, content: charla, actor: sistema, metadata: { instagramConversacionId: conv.id } });
    return creado.code;
  } catch (err) {
    console.error("[instagram] no se pudo crear el lead:", err instanceof Error ? err.message : err);
    return null;
  }
}

/** Carga el celular en el lead de la conversación, si no tenía. Una sola vez. */
async function completarTelefono(leadId: string, telefono: string, conversacionId: string): Promise<string | null> {
  const l = await prisma.salesLead.findUnique({ where: { id: leadId }, select: { code: true, clientPhone: true, deletedAt: true } });
  if (!l || l.deletedAt) return null;
  if (l.clientPhone?.trim()) return l.code;
  const sistema = await usuarioSistema();
  if (!sistema) return l.code;
  await editarLead({ leadId, data: { clientPhone: telefono }, actor: sistema, metadata: { instagramConversacionId: conversacionId } });
  await comentarLead({
    leadId,
    content: `Dejó su celular por Instagram: ${telefono}. Escribile por WhatsApp.`,
    actor: sistema,
    metadata: { instagramConversacionId: conversacionId },
  });
  return l.code;
}
