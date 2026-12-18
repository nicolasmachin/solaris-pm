// Alta a mano de un cliente ya instalado (Experiencia Solar → Nuevo cliente).
//
// Pedido de Nicolás (18-dic-2026): cargar a mano un cliente con la planta ya
// terminada y habilitada, sin la planilla. Es el mismo Project "liviano" que
// crea la importación por CSV (`importedFromCsv`: sin etapas, sin obra, sin
// trámite UTE, fuera de la lista de Proyectos), con dos diferencias:
//
//  - **Fuera de las métricas** (`excludedFromMetrics`): no es una venta nueva ni
//    una obra de este período. Los de planilla sí suman como obra realizada en el
//    año de su entrega; estos no suman en ningún lado.
//  - **Con la fecha de habilitación**, que la planilla no trae. Es lo que la
//    posventa saca del proyecto: con ella el cliente queda en E3 (post-
//    habilitación, sin cadencia), entra al vigía de Soporte y a los reportes, y
//    toma de ahí los mantenimientos, las encuestas de aniversario y el plan de
//    granizo. El aviso de "ya puede encender" (Regla de Oro) se da por hecho en
//    esa fecha: si no, saltaría la alarma de 24/48 h de un cliente que genera
//    hace años.

import { AuditAction, AuditEntityType, Prisma, ProjectStatus } from "@prisma/client";

import { prisma } from "../../lib/prisma.js";
import { badRequest, conflict } from "../../utils/errors.js";
import { createAuditEntry } from "../audit.service.js";
import { generateProjectCode } from "../project.service.js";

export type AltaManualInput = {
  nombre: string;
  departamento: string;
  ciudad?: string | null;
  direccion?: string | null;
  telefono?: string | null;
  mail?: string | null;
  potenciaKwp: number;
  /** AAAA-MM-DD: cuándo UTE habilitó la planta. */
  fechaHabilitacion: string;
  /** No se sabe el día exacto (se cargó el mes, por ejemplo). */
  habilitacionAproximada?: boolean;
  /** AAAA-MM-DD: cuándo se terminó la obra. Por defecto, la habilitación. */
  fechaFinObra?: string | null;
  asesorId?: string | null;
  /** Ya se avisó que hay uno parecido y se quiere crear igual. */
  confirmarDuplicado?: boolean;
};

const dia = (s: string) => new Date(`${s}T00:00:00.000Z`);

/** Valida y normaliza. Lógica pura: tira error con el mensaje para la pantalla. */
export function normalizarAltaManual(input: AltaManualInput, hoy = new Date()) {
  const nombre = input.nombre.trim();
  if (!nombre) throw badRequest("NOMBRE_REQUERIDO", "Falta el nombre del cliente");
  const departamento = input.departamento.trim();
  if (!departamento) throw badRequest("DEPARTAMENTO_REQUERIDO", "Falta el departamento");
  if (!(input.potenciaKwp > 0)) throw badRequest("POTENCIA_REQUERIDA", "Falta la potencia instalada (kWp)");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.fechaHabilitacion)) {
    throw badRequest("HABILITACION_REQUERIDA", "Falta la fecha de habilitación de UTE");
  }
  const habilitacion = dia(input.fechaHabilitacion);
  if (habilitacion > hoy) throw badRequest("HABILITACION_FUTURA", "La fecha de habilitación no puede ser futura: es para clientes ya habilitados");
  const finObra = input.fechaFinObra ? dia(input.fechaFinObra) : habilitacion;
  if (finObra > habilitacion) {
    throw badRequest("FIN_OBRA_DESPUES", "La obra no puede terminar después de la habilitación");
  }
  const limpio = (v?: string | null) => v?.trim() || null;
  return {
    nombre,
    departamento,
    ciudad: limpio(input.ciudad) ?? departamento,
    direccion: limpio(input.direccion),
    telefono: limpio(input.telefono),
    mail: limpio(input.mail),
    potenciaKwp: input.potenciaKwp,
    habilitacion,
    habilitacionAproximada: Boolean(input.habilitacionAproximada),
    finObra,
    asesorId: limpio(input.asesorId),
  };
}

/** ¿Ya hay un cliente con ese nombre o ese teléfono? (proyectos no borrados) */
async function parecidos(nombre: string, telefono: string | null) {
  const ultimos8 = telefono?.replace(/\D/g, "").slice(-8) ?? "";
  const porNombre = await prisma.project.findMany({
    where: { deletedAt: null, clientName: { equals: nombre, mode: "insensitive" } },
    select: { code: true, clientName: true },
    take: 3,
  });
  const porTelefono =
    ultimos8.length === 8
      ? await prisma.$queryRaw<Array<{ code: string; clientName: string }>>`
          SELECT "code", "clientName" FROM "projects"
          WHERE "deletedAt" IS NULL AND right(regexp_replace(coalesce("clientPhone", ''), '\\D', '', 'g'), 8) = ${ultimos8}
          LIMIT 3`
      : [];
  const vistos = new Map([...porNombre, ...porTelefono].map((p) => [p.code, p]));
  return [...vistos.values()];
}

export async function crearClienteManual(input: AltaManualInput, userId: string) {
  const d = normalizarAltaManual(input);

  if (!input.confirmarDuplicado) {
    const ya = await parecidos(d.nombre, d.telefono);
    if (ya.length) {
      throw conflict(
        "POSIBLE_DUPLICADO",
        `Ya hay ${ya.length === 1 ? "un cliente parecido" : "clientes parecidos"}: ${ya.map((p) => `${p.clientName} (${p.code})`).join(", ")}. Si es otro cliente, confirmá para crearlo igual.`,
      );
    }
  }

  const code = await generateProjectCode();
  const project = await prisma.project.create({
    data: {
      code,
      clientName: d.nombre,
      nombreCliente: d.nombre,
      capacityKwp: new Prisma.Decimal(d.potenciaKwp),
      locationCity: d.ciudad,
      locationProvince: d.departamento,
      clientAddress: d.direccion,
      clientPhone: d.telefono,
      clientEmail: d.mail,
      salespersonId: d.asesorId,
      // Terminado y habilitado: no tiene venta, etapas ni trámite.
      status: ProjectStatus.COMPLETED,
      startDate: d.finObra,
      saleDate: null,
      plannedEndDate: d.finObra,
      actualEndDate: d.finObra,
      actualUteEnd: d.habilitacion,
      postHabilitacionInicioEn: d.habilitacion,
      postHabilitacionFechaAproximada: d.habilitacionAproximada,
      avisoHabilitacionEn: d.habilitacion,
      executedUsd: new Prisma.Decimal(0),
      importedFromCsv: true,
      excludedFromMetrics: true,
      createdById: userId,
    },
    select: { id: true, code: true, clientName: true },
  });

  await createAuditEntry({
    entityType: AuditEntityType.project,
    entityId: project.id,
    projectId: project.id,
    userId,
    action: AuditAction.created,
    description: `Cargó a mano el cliente "${d.nombre}" en Experiencia Solar (${project.code}): ya instalado y habilitado el ${input.fechaHabilitacion}${d.habilitacionAproximada ? " (fecha aproximada)" : ""}, sin etapas y fuera de las métricas`,
    metadata: { source: "alta_manual" },
  });

  return project;
}
