// Pagos de mano de obra a instaladores tercerizados.
//
// Espejo de `commission.service.ts` del lado del gasto. Cuánto hay que pagarle
// al instalador se congela de la propuesta ganadora —la mano de obra MÁS IVA,
// porque el instalador factura—.
//
// El pago lo crea el CALENDARIO (desde el 10-oct-2026): la primera vez que la
// obra se agenda con un equipo TERCERIZADO, asignado a quien cobra por ese
// equipo (`Team.installerUserId`). Ver `crearPagoAlAgendar()`. Antes se creaba
// al ganar la venta, para todas las obras y sin instalador, y quedaban "sin
// asignar" también las de equipo propio, que no se pagan aparte.
//
// Dos diferencias con las comisiones, ambas pedidas por negocio:
//
//  1. Admite pagos PARCIALES. El saldo se deriva de los movimientos, no se
//     guarda: `saldo = montoUsd − Σ(movimientos)`. Guardarlo sería una segunda
//     fuente de verdad que se desincroniza en cuanto alguien edita un movimiento
//     desde Finanzas.
//  2. El instalador sale del equipo del calendario. Se puede corregir a mano
//     (y la carga manual sin proyecto sigue existiendo), pero el camino normal
//     es agendar la obra con el equipo.
//
// Sobre el flujo de fondos: solo se crean movimientos por los pagos REALMENTE
// entregados (status PAGADO). El saldo pendiente se ve en la pantalla de
// instaladores pero no genera un movimiento PREVISTO. Es deliberado: un previsto
// por el total más un pagado por cada entrega contaría el gasto dos veces.

import {
  Action,
  AuditAction,
  AuditEntityType,
  CategoriaPrincipal,
  FinanceMovementStatus,
  InstallerPaymentStatus,
  Module,
  Moneda,
  NotificationType,
  Prisma,
  TipoMovimiento,
} from "@prisma/client";

import { prisma } from "../../lib/prisma.js";
import type { ProposalV2Snapshot } from "../proposal/schemas/snapshot.schema.js";
import { createAuditEntry } from "../audit.service.js";
import { badRequest, notFound } from "../../utils/errors.js";

/**
 * IVA uruguayo. Duplicado a propósito del cotizador (`proposal/calculator.ts`):
 * importarlo desde ahí acoplaría el módulo de pagos al motor de propuestas por
 * una constante. Si algún día cambia la tasa, hay que tocar los dos.
 */
const IVA = 0.22;

/** Subcategoría de Finanzas donde caen estos pagos. Ya existía, no se crea. */
const SUBCAT_NOMBRE = "Mano de obra";
const SUBCAT_CATEGORIA = CategoriaPrincipal.PROYECTO_SALIDA;

// ─── Snapshot ────────────────────────────────────────────────────────────────

/**
 * Monto a pagarle al instalador según la propuesta ganadora: la mano de obra del
 * cotizador más IVA.
 *
 * Devuelve `null` cuando el snapshot no la trae (propuestas viejas, o proyectos
 * cargados a mano sin propuesta v2). En ese caso el pago nace en 0 y marcado como
 * `origenManual`, para que se note que hay que cargarlo.
 */
export function readManoDeObraFromSnapshot(snapshot: Prisma.JsonValue): number | null {
  const snap = snapshot as unknown as ProposalV2Snapshot;
  const calc = snap?.calc as { manoDeObraUsdSinIva?: number } | undefined;
  const sinIva = calc?.manoDeObraUsdSinIva;
  if (typeof sinIva !== "number" || !Number.isFinite(sinIva) || sinIva <= 0) return null;
  return Math.round(sinIva * (1 + IVA) * 100) / 100;
}

// ─── Saldo y estado ──────────────────────────────────────────────────────────

export interface SaldoInstallerPayment {
  montoUsd: number;
  pagadoUsd: number;
  saldoUsd: number;
  status: InstallerPaymentStatus;
}

/**
 * Estado derivado de lo entregado. Único lugar donde se decide
 * PENDIENTE/PARCIAL/PAGADO — si esto se duplica, los estados divergen.
 *
 * Se compara con una tolerancia de un centavo: los montos son Decimal(14,2) pero
 * pasan por `Number` para sumarse, y sin margen un pago que salda exactamente el
 * total podía quedar en PARCIAL por un error de coma flotante.
 */
export function calcularSaldo(montoUsd: number, movimientos: Array<{ monto: Prisma.Decimal | number }>): SaldoInstallerPayment {
  const pagadoUsd = movimientos.reduce((acc, m) => acc + Number(m.monto), 0);
  const saldoUsd = redondear(montoUsd - pagadoUsd);

  let status: InstallerPaymentStatus;
  if (pagadoUsd <= 0.005) status = InstallerPaymentStatus.PENDIENTE;
  else if (saldoUsd <= 0.005) status = InstallerPaymentStatus.PAGADO;
  else status = InstallerPaymentStatus.PARCIAL;

  return {
    montoUsd,
    pagadoUsd: redondear(pagadoUsd),
    saldoUsd,
    status,
  };
}

/**
 * Redondeo a centavos. El `+ 0` no es decorativo: cuando el saldo da un
 * negativo infinitesimal (0.1 + 0.2 !== 0.3), `Math.round` devuelve `-0`, que se
 * imprimiría como "-US$ 0,00".
 */
function redondear(v: number): number {
  return Math.round(v * 100) / 100 + 0;
}

/** Relee los movimientos del pago y sincroniza `status` + `paidAt`. */
export async function recalcularStatus(paymentId: string): Promise<SaldoInstallerPayment> {
  const payment = await prisma.installerPayment.findUnique({
    where: { id: paymentId },
    select: {
      id: true,
      montoUsd: true,
      paidAt: true,
      movimientos: { where: { deletedAt: null }, select: { monto: true, fecha: true } },
    },
  });
  if (!payment) throw notFound("INSTALLER_PAYMENT_NOT_FOUND", "El pago no existe");

  const saldo = calcularSaldo(Number(payment.montoUsd), payment.movimientos);

  // paidAt = fecha del último movimiento que lo dejó saldado. Se limpia si deja
  // de estar saldado (ej. se borró un pago o se subió el monto).
  const ultimaFecha = payment.movimientos.reduce<Date | null>(
    (max, m) => (max === null || m.fecha > max ? m.fecha : max),
    null,
  );
  const paidAt = saldo.status === InstallerPaymentStatus.PAGADO ? (ultimaFecha ?? new Date()) : null;

  await prisma.installerPayment.update({
    where: { id: paymentId },
    data: { status: saldo.status, paidAt },
  });

  return saldo;
}

// ─── Serialización ───────────────────────────────────────────────────────────

export interface SerializedInstallerPayment {
  id: string;
  projectId: string | null;
  projectCode: string | null;
  clientName: string;
  concepto: string | null;
  installerId: string | null;
  installerName: string | null;
  montoUsd: number;
  pagadoUsd: number;
  saldoUsd: number;
  origenManual: boolean;
  montoEditado: boolean;
  fechaTrabajo: string;
  dueDate: string;
  status: InstallerPaymentStatus;
  paidAt: string | null;
  notas: string | null;
  pagos: Array<{
    id: string;
    fecha: string;
    montoUsd: number;
    descripcion: string;
  }>;
  createdAt: string;
}

type PaymentWithRelations = Prisma.InstallerPaymentGetPayload<{
  include: {
    project: { select: { code: true; clientName: true } };
    installer: { select: { name: true } };
    movimientos: true;
  };
}>;

export function serializeInstallerPayment(p: PaymentWithRelations): SerializedInstallerPayment {
  const vivos = p.movimientos.filter((m) => m.deletedAt === null);
  const saldo = calcularSaldo(Number(p.montoUsd), vivos);

  return {
    id: p.id,
    projectId: p.projectId,
    projectCode: p.project?.code ?? null,
    // Para los pagos manuales (sin proyecto) se muestra el concepto, igual que
    // hacen las comisiones manuales con su etiqueta libre.
    clientName: p.project?.clientName ?? p.concepto ?? "Pago manual",
    concepto: p.concepto,
    installerId: p.installerId,
    installerName: p.installer?.name ?? null,
    montoUsd: saldo.montoUsd,
    pagadoUsd: saldo.pagadoUsd,
    saldoUsd: saldo.saldoUsd,
    origenManual: p.origenManual,
    montoEditado: p.montoEditado,
    fechaTrabajo: p.fechaTrabajo.toISOString(),
    dueDate: p.dueDate.toISOString(),
    status: p.status,
    paidAt: p.paidAt ? p.paidAt.toISOString() : null,
    notas: p.notas,
    pagos: vivos
      .sort((a, b) => a.fecha.getTime() - b.fecha.getTime())
      .map((m) => ({
        id: m.id,
        fecha: m.fecha.toISOString(),
        montoUsd: Number(m.monto),
        descripcion: m.descripcion,
      })),
    createdAt: p.createdAt.toISOString(),
  };
}

const INCLUDE_FULL = {
  project: { select: { code: true, clientName: true } },
  installer: { select: { name: true } },
  movimientos: true,
} satisfies Prisma.InstallerPaymentInclude;

// ─── Congelamiento al ganar el proyecto ──────────────────────────────────────

/** Primer día del mes siguiente, con aritmética de meses (no rompe en día 31). */
function firstDayOfNextMonth(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1));
}

export interface CreateForProjectResult {
  payment: SerializedInstallerPayment;
  created: boolean;
}

/**
 * Crea el pago al instalador de un proyecto, con el monto congelado de la
 * propuesta ganadora. **Idempotente**: si ya existe uno (aunque esté quitado) lo
 * devuelve sin tocarlo.
 *
 * Nace sin instalador; quien lo llama (`crearPagoAlAgendar`) le pone el del
 * equipo agendado.
 */
/**
 * Mano de obra (con IVA) de la última propuesta publicada del lead que originó
 * el proyecto. `null` si no hay lead, propuesta o monto.
 */
async function buscarManoDeObraPropuesta(
  projectId: string,
  leadIdDado?: string | null,
): Promise<{ montoUsd: number; proposalVersionId: string; versionNumber: number } | null> {
  const leadId =
    leadIdDado ??
    (
      await prisma.salesLead.findFirst({
        where: { convertedToProjectId: projectId },
        orderBy: { createdAt: "asc" },
        select: { id: true },
      })
    )?.id ??
    null;
  if (!leadId) return null;

  const version = await prisma.proposalV2Version.findFirst({
    where: { leadId, status: "PUBLISHED" },
    orderBy: { versionNumber: "desc" },
    select: { id: true, snapshot: true, versionNumber: true },
  });
  const monto = version ? readManoDeObraFromSnapshot(version.snapshot) : null;
  if (monto == null || !version) return null;
  return { montoUsd: monto, proposalVersionId: version.id, versionNumber: version.versionNumber };
}

/**
 * El presupuesto de mano de obra que el gerente de Operaciones le informa al
 * instalador tercerizado ANTES de agendar la obra (subetapa
 * "Presupuesto al instalador tercerizado" de Validación de Operaciones).
 *
 * Si el pago ya existe (la obra ya se agendó con un tercerizado), manda el monto
 * congelado del pago, que es lo que se le va a pagar —puede estar corregido a
 * mano—. Si no, el de la propuesta ganadora, calculado en el momento.
 */
export async function presupuestoManoDeObra(projectId: string): Promise<{
  montoUsd: number | null;
  origen: "PAGO" | "PROPUESTA" | null;
  versionNumber: number | null;
}> {
  const pago = await prisma.installerPayment.findUnique({
    where: { projectId },
    select: { montoUsd: true },
  });
  if (pago && Number(pago.montoUsd) > 0) {
    return { montoUsd: Number(pago.montoUsd), origen: "PAGO", versionNumber: null };
  }
  const propuesta = await buscarManoDeObraPropuesta(projectId);
  if (!propuesta) return { montoUsd: null, origen: null, versionNumber: null };
  return { montoUsd: propuesta.montoUsd, origen: "PROPUESTA", versionNumber: propuesta.versionNumber };
}

export async function createInstallerPaymentForProject(input: {
  projectId: string;
  userId: string;
  leadId?: string | null;
}): Promise<CreateForProjectResult> {
  const { projectId, userId } = input;

  const existing = await prisma.installerPayment.findUnique({
    where: { projectId },
    include: INCLUDE_FULL,
  });
  if (existing) return { payment: serializeInstallerPayment(existing), created: false };

  const project = await prisma.project.findFirst({
    where: { id: projectId, deletedAt: null },
    select: { id: true, clientName: true, saleDate: true, startDate: true },
  });
  if (!project) throw notFound("PROJECT_NOT_FOUND", "El proyecto no existe");

  // Monto congelado de la propuesta ganadora. Se busca la última publicada del
  // lead que originó el proyecto.
  let montoUsd = 0;
  let proposalVersionId: string | null = null;
  let origenManual = true;

  const propuesta = await buscarManoDeObraPropuesta(projectId, input.leadId);
  if (propuesta) {
    montoUsd = propuesta.montoUsd;
    proposalVersionId = propuesta.proposalVersionId;
    origenManual = false;
  }

  const fechaTrabajo = project.saleDate ?? project.startDate ?? new Date();

  const payment = await prisma.installerPayment.create({
    data: {
      projectId,
      montoUsd: new Prisma.Decimal(montoUsd),
      proposalVersionId,
      origenManual,
      fechaTrabajo,
      dueDate: firstDayOfNextMonth(fechaTrabajo),
      status: InstallerPaymentStatus.PENDIENTE,
      createdById: userId,
    },
    include: INCLUDE_FULL,
  });

  await createAuditEntry({
    entityType: AuditEntityType.installer_payment,
    entityId: payment.id,
    projectId,
    userId,
    action: AuditAction.created,
    description: origenManual
      ? `Pago a instalador creado para ${project.clientName} — sin monto (la propuesta no tiene mano de obra)`
      : `Pago a instalador congelado para ${project.clientName} (USD ${montoUsd.toFixed(2)} con IVA)`,
    metadata: { origenManual, proposalVersionId },
  });

  return { payment: serializeInstallerPayment(payment), created: true };
}

// ─── Alta desde el calendario ────────────────────────────────────────────────

export type PagoAlAgendarResult = "creado" | "ya_tenia_pago" | "no_es_tercerizado";

/** Desde esta fecha el pago lo crea el calendario; antes nacía al ganar la venta. */
const INICIO_PAGO_POR_CALENDARIO = new Date("2026-10-10T00:00:00-03:00");

/**
 * ¿Es un pago borrado de la regla vieja? Los que nacieron con el calendario y
 * después alguien borró a mano no vuelven solos: esa decisión se respeta.
 */
export function pagoBorradoRecuperable(p: { deletedAt: Date | null; createdAt: Date }): boolean {
  return p.deletedAt !== null && p.createdAt < INICIO_PAGO_POR_CALENDARIO;
}

/**
 * La PRIMERA vez que una obra queda agendada con un equipo TERCERIZADO se crea
 * su pago, asignado a quien cobra por ese equipo (`Team.installerUserId`; sin
 * asignar si el equipo no tiene a nadie) y con `fechaTrabajo` = primer día de
 * obra. Se llama al agendar y al cambiar de equipo.
 *
 * **Después no se toca más** (decisión de Nicolás, 10-oct-2026): reagendar,
 * cambiar de equipo o borrar la agenda no mueve ni quita el pago; si hay que
 * corregirlo, se corrige a mano en Pagos a instaladores. Por eso si el proyecto
 * ya tuvo un pago alguna vez —aunque esté borrado— no se crea otro.
 *
 * La excepción son los pagos de la regla vieja que se borraron en la limpieza
 * del 16-oct-2026 (`pagoBorradoRecuperable`): nacieron al ganar la venta, no por
 * agendar, así que esa obra nunca se agendó con pago. Como `projectId` es único,
 * no se crea otro: se recupera ese, con los datos de hoy.
 */
export async function crearPagoAlAgendar(input: {
  projectId: string;
  userId: string;
  /** Solo devuelve qué haría, sin escribir (lo usa el script de backfill). */
  dryRun?: boolean;
}): Promise<PagoAlAgendarResult> {
  const { projectId, userId, dryRun } = input;

  const [schedule, payment] = await Promise.all([
    prisma.installationSchedule.findFirst({
      where: { projectId, deletedAt: null },
      include: {
        team: { select: { type: true, installerUserId: true } },
        segments: { orderBy: { startDate: "asc" }, take: 1, select: { startDate: true } },
      },
    }),
    prisma.installerPayment.findUnique({ where: { projectId }, select: { id: true, deletedAt: true, createdAt: true } }),
  ]);

  const recuperable = payment !== null && pagoBorradoRecuperable(payment);
  if (payment && !recuperable) return "ya_tenia_pago";
  if (!schedule || (schedule.team?.type ?? schedule.teamType) !== "TERCERIZADO") return "no_es_tercerizado";
  if (dryRun) return "creado";

  const installerId = schedule.team?.installerUserId ?? null;
  const fechaTrabajo = schedule.segments[0]?.startDate ?? new Date();
  if (payment) {
    const propuesta = await buscarManoDeObraPropuesta(projectId);
    await prisma.installerPayment.update({
      where: { id: payment.id },
      data: {
        deletedAt: null,
        installerId,
        fechaTrabajo,
        dueDate: firstDayOfNextMonth(fechaTrabajo),
        montoUsd: propuesta?.montoUsd ?? 0,
        proposalVersionId: propuesta?.proposalVersionId ?? null,
        origenManual: propuesta === null,
      },
    });
    await recalcularStatus(payment.id);
    if (!propuesta) await avisarPagoSinMonto(projectId, schedule.teamName);
    await createAuditEntry({
      entityType: AuditEntityType.installer_payment,
      entityId: payment.id,
      projectId,
      userId,
      action: AuditAction.updated,
      description: `Pago a instalador recuperado al agendar la obra con el equipo ${schedule.teamName}`,
      metadata: { installerId, montoUsd: propuesta?.montoUsd ?? 0 },
    });
    return "creado";
  }
  const { payment: creado } = await createInstallerPaymentForProject({ projectId, userId });
  if (Number(creado.montoUsd) === 0) await avisarPagoSinMonto(projectId, schedule.teamName);
  await prisma.installerPayment.update({
    where: { id: creado.id },
    data: { installerId, fechaTrabajo, dueDate: firstDayOfNextMonth(fechaTrabajo) },
  });
  await createAuditEntry({
    entityType: AuditEntityType.installer_payment,
    entityId: creado.id,
    projectId,
    userId,
    action: AuditAction.updated,
    description: `Pago a instalador asignado al agendar la obra con el equipo ${schedule.teamName}`,
    metadata: { installerId },
  });
  return "creado";
}

/**
 * El pago nació en 0 porque la obra no tiene una propuesta nueva con la mano de
 * obra (se cotizó con el sistema viejo, o la propuesta no la tiene). Caso Dario
 * Carrato, 17-dic-2026: quedó en 0 dos semanas sin que nadie lo viera. Se avisa
 * a quien carga el monto (FINANZAS:EDIT, como la pantalla) y al gerente de
 * Operaciones, que le informa el presupuesto al instalador. Notificación y
 * mail; nunca frena el agendado.
 */
async function avisarPagoSinMonto(projectId: string, equipo: string | null) {
  try {
    const p = await prisma.project.findUnique({ where: { id: projectId }, select: { code: true, clientName: true } });
    if (!p) return;
    const usuarios = await prisma.user.findMany({
      where: {
        deletedAt: null,
        OR: [
          { role: { permissions: { some: { module: Module.FINANZAS, action: Action.EDIT } } } },
          { role: { name: "GERENTE_OPERACIONES" } },
        ],
      },
      select: { id: true, email: true },
    });
    const titulo = `Pago al instalador sin monto: ${p.clientName}`;
    const mensaje = `${p.code} se agendó con ${equipo ?? "un equipo tercerizado"} y el pago quedó en 0: la cotización no tiene la mano de obra (se hizo con el cotizador viejo o no la incluye). Cargá el monto con IVA en Pagos a instaladores.`;
    const { createNotification } = await import("../notification.service.js");
    await Promise.all(
      usuarios.map((u) =>
        createNotification({ userId: u.id, projectId, type: NotificationType.pago_instalador_sin_monto, title: titulo, message: mensaje, link: "/pagos-instalador" }),
      ),
    );
    const mails = usuarios.map((u) => u.email).filter((e): e is string => Boolean(e));
    if (mails.length) {
      const { sendEmail } = await import("../email.service.js");
      await sendEmail({ to: mails, type: "internal", subject: titulo, text: mensaje, html: `<p>${mensaje}</p>` });
    }
  } catch (err) {
    console.error("[pagos-instalador] no se pudo avisar el pago sin monto:", err);
  }
}

/**
 * Se configuró quién cobra por un equipo: los pagos de sus obras que nacieron
 * SIN instalador (porque el equipo no tenía a nadie) pasan a esa persona. Los
 * que ya tienen instalador no se tocan.
 */
export async function asignarPagosSinInstaladorDelEquipo(input: { teamId: string; userId: string }) {
  const team = await prisma.team.findUnique({ where: { id: input.teamId }, select: { installerUserId: true, name: true } });
  if (!team?.installerUserId) return 0;
  const schedules = await prisma.installationSchedule.findMany({
    where: { teamId: input.teamId, deletedAt: null },
    select: { projectId: true },
  });
  const { count } = await prisma.installerPayment.updateMany({
    where: { projectId: { in: schedules.map((s) => s.projectId) }, installerId: null, deletedAt: null },
    data: { installerId: team.installerUserId },
  });
  return count;
}

// ─── Carga manual (admin) ────────────────────────────────────────────────────

export async function createManualInstallerPayment(input: {
  installerId: string | null;
  projectId?: string | null;
  concepto?: string | null;
  montoUsd: number;
  fechaTrabajo: Date;
  userId: string;
}): Promise<SerializedInstallerPayment> {
  if (!(input.montoUsd > 0)) {
    throw badRequest("MONTO_INVALIDO", "El monto tiene que ser mayor a 0.");
  }
  if (!input.projectId && !input.concepto?.trim()) {
    throw badRequest("CONCEPTO_REQUERIDO", "Sin proyecto hay que poner un concepto.");
  }
  if (input.projectId) {
    const yaHay = await prisma.installerPayment.findUnique({ where: { projectId: input.projectId } });
    if (yaHay) {
      throw badRequest("YA_EXISTE", "Ese proyecto ya tiene un pago a instalador cargado.");
    }
  }

  const payment = await prisma.installerPayment.create({
    data: {
      projectId: input.projectId ?? null,
      concepto: input.concepto?.trim() || null,
      installerId: input.installerId,
      montoUsd: new Prisma.Decimal(input.montoUsd),
      origenManual: true,
      fechaTrabajo: input.fechaTrabajo,
      dueDate: firstDayOfNextMonth(input.fechaTrabajo),
      status: InstallerPaymentStatus.PENDIENTE,
      createdById: input.userId,
    },
    include: INCLUDE_FULL,
  });

  await createAuditEntry({
    entityType: AuditEntityType.installer_payment,
    entityId: payment.id,
    projectId: input.projectId ?? undefined,
    userId: input.userId,
    action: AuditAction.created,
    description: `Pago a instalador cargado a mano (USD ${input.montoUsd.toFixed(2)})`,
  });

  return serializeInstallerPayment(payment);
}

// ─── Asignación y edición ────────────────────────────────────────────────────

export async function updateInstallerPayment(input: {
  paymentId: string;
  userId: string;
  installerId?: string | null;
  montoUsd?: number;
  fechaTrabajo?: Date;
  dueDate?: Date;
  notas?: string;
}): Promise<SerializedInstallerPayment> {
  const actual = await prisma.installerPayment.findFirst({
    where: { id: input.paymentId, deletedAt: null },
    include: INCLUDE_FULL,
  });
  if (!actual) throw notFound("INSTALLER_PAYMENT_NOT_FOUND", "El pago no existe");

  if (input.montoUsd != null && !(input.montoUsd > 0)) {
    throw badRequest("MONTO_INVALIDO", "El monto tiene que ser mayor a 0.");
  }

  // Bajar el monto por debajo de lo ya entregado dejaría un saldo negativo.
  if (input.montoUsd != null) {
    const pagado = actual.movimientos
      .filter((m) => m.deletedAt === null)
      .reduce((a, m) => a + Number(m.monto), 0);
    if (input.montoUsd + 0.005 < pagado) {
      throw badRequest(
        "MONTO_MENOR_A_PAGADO",
        `El monto no puede ser menor a lo ya pagado (USD ${pagado.toFixed(2)}).`,
      );
    }
  }

  if (input.installerId) {
    const installer = await prisma.user.findFirst({
      where: { id: input.installerId, deletedAt: null },
      select: { id: true },
    });
    if (!installer) throw badRequest("INSTALLER_NOT_FOUND", "El instalador no existe.");
  }

  const montoCambio = input.montoUsd != null && input.montoUsd !== Number(actual.montoUsd);

  await prisma.installerPayment.update({
    where: { id: input.paymentId },
    data: {
      ...(input.installerId !== undefined ? { installerId: input.installerId } : {}),
      ...(input.montoUsd != null
        ? { montoUsd: new Prisma.Decimal(input.montoUsd), montoEditado: true }
        : {}),
      ...(input.fechaTrabajo ? { fechaTrabajo: input.fechaTrabajo } : {}),
      ...(input.dueDate ? { dueDate: input.dueDate } : {}),
      ...(input.notas !== undefined ? { notas: input.notas.trim() || null } : {}),
    },
  });

  // Cambiar el monto puede cambiar el estado (ej. subirlo deja de estar saldado).
  await recalcularStatus(input.paymentId);

  const cambios: string[] = [];
  if (input.installerId !== undefined) cambios.push("instalador asignado");
  if (montoCambio) cambios.push(`monto → USD ${input.montoUsd!.toFixed(2)}`);
  if (input.fechaTrabajo) cambios.push("fecha de trabajo");
  if (input.dueDate) cambios.push("fecha de pago");

  await createAuditEntry({
    entityType: AuditEntityType.installer_payment,
    entityId: input.paymentId,
    projectId: actual.projectId ?? undefined,
    userId: input.userId,
    action: AuditAction.updated,
    description: `Pago a instalador actualizado${cambios.length ? `: ${cambios.join(", ")}` : ""}`,
  });

  const fresh = await prisma.installerPayment.findUniqueOrThrow({
    where: { id: input.paymentId },
    include: INCLUDE_FULL,
  });
  return serializeInstallerPayment(fresh);
}

// ─── Pagos parciales ─────────────────────────────────────────────────────────

export async function registrarPago(input: {
  paymentId: string;
  montoUsd: number;
  fecha: Date;
  accountId?: string | null;
  notas?: string | null;
  userId: string;
}): Promise<SerializedInstallerPayment> {
  const payment = await prisma.installerPayment.findFirst({
    where: { id: input.paymentId, deletedAt: null },
    include: { ...INCLUDE_FULL, project: { select: { code: true, clientName: true } } },
  });
  if (!payment) throw notFound("INSTALLER_PAYMENT_NOT_FOUND", "El pago no existe");
  if (!payment.installerId) {
    throw badRequest("SIN_INSTALADOR", "Asigná primero a qué instalador se le paga.");
  }
  if (!(input.montoUsd > 0)) {
    throw badRequest("MONTO_INVALIDO", "El monto tiene que ser mayor a 0.");
  }

  const vivos = payment.movimientos.filter((m) => m.deletedAt === null);
  const saldoActual = calcularSaldo(Number(payment.montoUsd), vivos).saldoUsd;
  if (input.montoUsd > saldoActual + 0.005) {
    throw badRequest(
      "SUPERA_EL_SALDO",
      `El pago supera el saldo pendiente (USD ${saldoActual.toFixed(2)}).`,
    );
  }

  const subcat = await prisma.financeSubcategory.upsert({
    where: { nombre_categoria: { nombre: SUBCAT_NOMBRE, categoria: SUBCAT_CATEGORIA } },
    create: { nombre: SUBCAT_NOMBRE, categoria: SUBCAT_CATEGORIA },
    update: {},
  });

  const quien = payment.installer?.name ?? "instalador";
  const obra = payment.project?.clientName ?? payment.concepto ?? "trabajo";

  await prisma.financeMovement.create({
    data: {
      fecha: input.fecha,
      mes: input.fecha.getUTCMonth() + 1,
      anio: input.fecha.getUTCFullYear(),
      tipoMovimiento: TipoMovimiento.GASTO,
      categoriaPrincipal: SUBCAT_CATEGORIA,
      subcategoriaId: subcat.id,
      descripcion: `Mano de obra ${obra} — ${quien}`,
      monto: new Prisma.Decimal(input.montoUsd),
      moneda: Moneda.USD,
      // El movimiento representa plata que YA salió, no una previsión.
      status: FinanceMovementStatus.PAGADO,
      pagado: true,
      impactaFlujo: true,
      accountId: input.accountId ?? null,
      projectId: payment.projectId,
      installerPaymentId: payment.id,
      creadoPorId: input.userId,
      observaciones: input.notas?.trim() || null,
    },
  });

  const saldo = await recalcularStatus(payment.id);

  await createAuditEntry({
    entityType: AuditEntityType.installer_payment,
    entityId: payment.id,
    projectId: payment.projectId ?? undefined,
    userId: input.userId,
    action: AuditAction.updated,
    description: `Pago de USD ${input.montoUsd.toFixed(2)} a ${quien} — saldo USD ${saldo.saldoUsd.toFixed(2)}`,
    metadata: { montoUsd: input.montoUsd, saldoUsd: saldo.saldoUsd, status: saldo.status },
  });

  const fresh = await prisma.installerPayment.findUniqueOrThrow({
    where: { id: payment.id },
    include: INCLUDE_FULL,
  });
  return serializeInstallerPayment(fresh);
}

// ─── Editar / borrar una entrega registrada ──────────────────────────────────
//
// Una "entrega" es el FinanceMovement que generó `registrarPago`. Corregir o
// anular una entrega opera DIRECTAMENTE sobre ese movimiento, así el cambio se
// refleja en Finanzas (Movimientos, flujo, estado de resultados) sin duplicar
// lógica, y `recalcularStatus` reajusta el saldo/estado del pago al instalador.

/** Busca la entrega (movimiento vivo) que pertenece a este pago, o tira 404. */
async function findEntregaOrThrow(paymentId: string, movementId: string) {
  const payment = await prisma.installerPayment.findFirst({
    where: { id: paymentId, deletedAt: null },
    include: INCLUDE_FULL,
  });
  if (!payment) throw notFound("INSTALLER_PAYMENT_NOT_FOUND", "El pago no existe");
  const mov = payment.movimientos.find((m) => m.id === movementId && m.deletedAt === null);
  if (!mov) {
    throw notFound("ENTREGA_NOT_FOUND", "La entrega no existe o no pertenece a este pago.");
  }
  return { payment, mov };
}

export async function editarEntrega(input: {
  paymentId: string;
  movementId: string;
  userId: string;
  montoUsd?: number;
  fecha?: Date;
  notas?: string;
}): Promise<SerializedInstallerPayment> {
  const { payment, mov } = await findEntregaOrThrow(input.paymentId, input.movementId);

  if (input.montoUsd != null && !(input.montoUsd > 0)) {
    throw badRequest("MONTO_INVALIDO", "El monto tiene que ser mayor a 0.");
  }
  // La suma de todas las entregas no puede superar el monto del trabajo.
  if (input.montoUsd != null) {
    const otras = payment.movimientos
      .filter((m) => m.deletedAt === null && m.id !== mov.id)
      .reduce((a, m) => a + Number(m.monto), 0);
    if (otras + input.montoUsd > Number(payment.montoUsd) + 0.005) {
      throw badRequest(
        "SUPERA_EL_MONTO",
        `El total entregado no puede superar el monto del trabajo (USD ${Number(payment.montoUsd).toFixed(2)}).`,
      );
    }
  }

  const data: Prisma.FinanceMovementUpdateInput = {};
  if (input.montoUsd != null) data.monto = new Prisma.Decimal(input.montoUsd);
  if (input.fecha) {
    data.fecha = input.fecha;
    data.mes = input.fecha.getUTCMonth() + 1;
    data.anio = input.fecha.getUTCFullYear();
  }
  if (input.notas !== undefined) data.observaciones = input.notas.trim() || null;

  await prisma.financeMovement.update({ where: { id: mov.id }, data });
  await recalcularStatus(payment.id);

  await createAuditEntry({
    entityType: AuditEntityType.installer_payment,
    entityId: payment.id,
    projectId: payment.projectId ?? undefined,
    userId: input.userId,
    action: AuditAction.updated,
    description:
      input.montoUsd != null
        ? `Entrega a instalador corregida → USD ${input.montoUsd.toFixed(2)}`
        : "Entrega a instalador corregida",
  });

  const fresh = await prisma.installerPayment.findUniqueOrThrow({
    where: { id: payment.id },
    include: INCLUDE_FULL,
  });
  return serializeInstallerPayment(fresh);
}

export async function borrarEntrega(input: {
  paymentId: string;
  movementId: string;
  userId: string;
}): Promise<SerializedInstallerPayment> {
  const { payment, mov } = await findEntregaOrThrow(input.paymentId, input.movementId);

  // Soft-delete del movimiento: sale de Finanzas y el saldo del pago se recalcula.
  await prisma.financeMovement.update({
    where: { id: mov.id },
    data: { deletedAt: new Date() },
  });
  await recalcularStatus(payment.id);

  await createAuditEntry({
    entityType: AuditEntityType.installer_payment,
    entityId: payment.id,
    projectId: payment.projectId ?? undefined,
    userId: input.userId,
    action: AuditAction.deleted,
    description: `Entrega a instalador anulada (USD ${Number(mov.monto).toFixed(2)})`,
  });

  const fresh = await prisma.installerPayment.findUniqueOrThrow({
    where: { id: payment.id },
    include: INCLUDE_FULL,
  });
  return serializeInstallerPayment(fresh);
}

// ─── Listado y métricas ──────────────────────────────────────────────────────

export interface ListFilter {
  installerId?: string;
  status?: InstallerPaymentStatus;
  year?: number;
  /** true = solo los que todavía no tienen instalador (vista del admin). */
  sinAsignar?: boolean;
}

/**
 * Qué pagos se muestran (listado, métricas y lo que se debe en Finanzas): los de
 * obras agendadas en el calendario con un equipo tercerizado, que es de donde
 * toman el cargo. Decidido el 16-oct-2026: los que nacieron con la regla vieja
 * (al ganar la venta, sin agenda o con equipo propio) no son deuda con nadie.
 * Se siguen viendo los cargados a mano sin obra y los que ya tienen algo pagado,
 * para no perder la historia.
 */
export const PAGO_VISIBLE_WHERE: Prisma.InstallerPaymentWhereInput = {
  OR: [
    { projectId: null },
    { movimientos: { some: { deletedAt: null } } },
    {
      project: {
        installationSchedule: {
          deletedAt: null,
          OR: [
            { team: { type: "TERCERIZADO" } },
            { teamId: null, teamType: "TERCERIZADO" },
          ],
        },
      },
    },
  ],
};

export async function listInstallerPayments(filter: ListFilter): Promise<SerializedInstallerPayment[]> {
  const where: Prisma.InstallerPaymentWhereInput = { deletedAt: null, AND: [PAGO_VISIBLE_WHERE] };
  if (filter.installerId) where.installerId = filter.installerId;
  if (filter.sinAsignar) where.installerId = null;
  if (filter.status) where.status = filter.status;
  if (filter.year) {
    where.fechaTrabajo = {
      gte: new Date(Date.UTC(filter.year, 0, 1)),
      lt: new Date(Date.UTC(filter.year + 1, 0, 1)),
    };
  }

  const rows = await prisma.installerPayment.findMany({
    where,
    orderBy: { fechaTrabajo: "desc" },
    include: INCLUDE_FULL,
  });
  return rows.map(serializeInstallerPayment);
}

export interface InstallerPaymentMetrics {
  totalUsd: number;
  pagadoUsd: number;
  saldoUsd: number;
  trabajos: number;
  sinAsignar: number;
}

export async function installerPaymentMetrics(filter: {
  installerId?: string;
  year: number;
}): Promise<InstallerPaymentMetrics> {
  const where: Prisma.InstallerPaymentWhereInput = {
    deletedAt: null,
    AND: [PAGO_VISIBLE_WHERE],
    fechaTrabajo: {
      gte: new Date(Date.UTC(filter.year, 0, 1)),
      lt: new Date(Date.UTC(filter.year + 1, 0, 1)),
    },
  };
  if (filter.installerId) where.installerId = filter.installerId;

  const rows = await prisma.installerPayment.findMany({
    where,
    select: {
      montoUsd: true,
      installerId: true,
      movimientos: { where: { deletedAt: null }, select: { monto: true } },
    },
  });

  let totalUsd = 0;
  let pagadoUsd = 0;
  let sinAsignar = 0;
  for (const r of rows) {
    const saldo = calcularSaldo(Number(r.montoUsd), r.movimientos);
    totalUsd += saldo.montoUsd;
    pagadoUsd += saldo.pagadoUsd;
    if (!r.installerId) sinAsignar++;
  }

  return {
    totalUsd: Math.round(totalUsd * 100) / 100,
    pagadoUsd: Math.round(pagadoUsd * 100) / 100,
    saldoUsd: Math.round((totalUsd - pagadoUsd) * 100) / 100,
    trabajos: rows.length,
    sinAsignar,
  };
}

// ─── Borrado ─────────────────────────────────────────────────────────────────

/**
 * Borrado suave. Los movimientos de Finanzas **no se tocan**: son plata que
 * realmente salió y borrarlos descuadraría las cuentas. Si hay que revertir un
 * pago, se hace desde Finanzas.
 */
export async function deleteInstallerPayment(input: {
  paymentId: string;
  userId: string;
}): Promise<void> {
  const payment = await prisma.installerPayment.findFirst({
    where: { id: input.paymentId, deletedAt: null },
    select: { id: true, projectId: true, movimientos: { where: { deletedAt: null }, select: { id: true } } },
  });
  if (!payment) throw notFound("INSTALLER_PAYMENT_NOT_FOUND", "El pago no existe");

  if (payment.movimientos.length > 0) {
    throw badRequest(
      "TIENE_PAGOS",
      "Este pago ya tiene entregas registradas. Anulá los movimientos desde Finanzas antes de borrarlo.",
    );
  }

  await prisma.installerPayment.update({
    where: { id: input.paymentId },
    data: { deletedAt: new Date() },
  });

  await createAuditEntry({
    entityType: AuditEntityType.installer_payment,
    entityId: input.paymentId,
    projectId: payment.projectId ?? undefined,
    userId: input.userId,
    action: AuditAction.deleted,
    description: "Pago a instalador eliminado",
  });
}
