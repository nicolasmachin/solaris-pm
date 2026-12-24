import { useEffect, useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import { AlertTriangle, Plus, Trash2 } from "lucide-react";

import { useCreatePlanPagos, usePlanPagos, type HitoCobro, type PlanCuota } from "../../hooks/usePlanPagos";
import { todayLocalISO } from "../../utils/date";
import { Sheet } from "../ui/Sheet";

// Tolerancia en USD entre suma de cuotas y presupuesto. Mismo valor que el
// backend (SUM_TOLERANCE_USD). Si difiere por arriba, mostramos rojo.
const SUM_TOLERANCE_USD = 1;
const DEFAULT_SENIA_USD = 500;
const SENIA_EMPRESA = 0.05;

// Cada cuota se cobra en un momento de la obra (queda lista para cobrar sola
// cuando llega, sin fecha) o en una fecha fija, para otros acuerdos.
type Cuando = HitoCobro | "FECHA";
type RowDraft = {
  descripcion: string;
  monto: number; // siempre representamos en number (NaN si está vacío)
  cuando: Cuando;
  fechaPrevista: string; // yyyy-mm-dd, solo para "FECHA"
};

const CUANDO_LABEL: Record<Cuando, string> = {
  SENIA: "Al firmar",
  PREVIO_OBRA: "Previo a la obra",
  OBRA_FINALIZADA: "Obra finalizada",
  HABILITACION: "Habilitación finalizada",
  FECHA: "En una fecha fija",
};

const inp =
  "w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg-app)] px-2 py-1.5 text-xs text-[var(--color-text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--color-accent)]";
const lbl =
  "block text-[10px] uppercase tracking-wider text-[var(--color-text-muted)] mb-1 font-mono";

function addDaysISO(baseIso: string, days: number): string {
  const d = new Date(`${baseIso}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function fmtUsd(n: number): string {
  return `USD ${n.toLocaleString("es-UY", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Genera el plan por default 50/30/20 con seña fija USD 500 (en empresa, seña
 *  del 5% y el 45% un mes antes de la obra) sobre el saldo pendiente
 *  (presupuesto - ya cobrado). Si saldoPendiente ≤ 0 retorna vacío. */
function buildDefaultPlan(saldoPendiente: number, esEmpresa: boolean): RowDraft[] {
  if (saldoPendiente <= 0) return [];
  const today = todayLocalISO();
  const senia = esEmpresa
    ? saldoPendiente * SENIA_EMPRESA
    : Math.max(0, Math.min(DEFAULT_SENIA_USD, saldoPendiente * 0.5));
  // Cuota 1 completa hasta el 50% incluyendo la seña.
  let cuota1 = saldoPendiente * 0.5 - senia;
  let cuota2 = saldoPendiente * 0.3;
  let cuota3 = saldoPendiente * 0.2;
  // Ajuste de centavos: la última cuota absorbe la diferencia.
  const sumPrev = senia + cuota1 + cuota2 + cuota3;
  cuota3 += saldoPendiente - sumPrev;
  // Redondear a 2 decimales.
  const r = (n: number) => Math.round(n * 100) / 100;
  cuota1 = r(cuota1);
  cuota2 = r(cuota2);
  cuota3 = r(cuota3);
  return [
    { descripcion: "Seña", monto: r(senia), cuando: "SENIA", fechaPrevista: today },
    { descripcion: esEmpresa ? "Cuota 1 · un mes antes de la obra" : "Cuota 1 · previo a la obra", monto: cuota1, cuando: "PREVIO_OBRA", fechaPrevista: today },
    { descripcion: "Cuota 2 · obra finalizada", monto: cuota2, cuando: "OBRA_FINALIZADA", fechaPrevista: today },
    { descripcion: "Cuota 3 · habilitación finalizada", monto: cuota3, cuando: "HABILITACION", fechaPrevista: today },
  ];
}

function planFromCuotas(cuotas: PlanCuota[]): RowDraft[] {
  return cuotas.map((c) => ({
    descripcion: c.descripcion,
    monto: c.monto,
    cuando: c.hitoCobro ?? "FECHA",
    fechaPrevista: c.dueDate ?? todayLocalISO(),
  }));
}

export function PlanPagosModal({
  projectId,
  projectName,
  onClose,
}: {
  projectId: string;
  projectName: string;
  onClose: () => void;
}) {
  const planQ = usePlanPagos(projectId);
  const createMut = useCreatePlanPagos();

  const [rows, setRows] = useState<RowDraft[]>([]);
  const [initialized, setInitialized] = useState(false);

  // Inicializamos rows una sola vez con: plan vigente si hay; sino default
  // sobre el saldo pendiente (presupuesto - ya cobrado).
  useEffect(() => {
    if (initialized) return;
    if (!planQ.data) return;
    const saldo = planQ.data.saldoPendiente ?? 0;
    if (planQ.data.cuotas.length > 0) {
      setRows(planFromCuotas(planQ.data.cuotas));
    } else if (saldo > 0) {
      setRows(buildDefaultPlan(saldo, planQ.data.esEmpresa));
    }
    setInitialized(true);
  }, [planQ.data, initialized]);

  const presupuesto = planQ.data?.presupuestoUsd ?? 0;
  const totalCobrado = planQ.data?.totalCobrado ?? 0;
  const saldoPendiente = planQ.data?.saldoPendiente ?? 0;
  const isEdit = (planQ.data?.cuotas.length ?? 0) > 0;

  const sumActual = useMemo(
    () => rows.reduce((acc, r) => acc + (Number.isFinite(r.monto) ? r.monto : 0), 0),
    [rows],
  );
  const diff = sumActual - saldoPendiente;
  const sumOk = Math.abs(diff) <= SUM_TOLERANCE_USD;
  const seniaMonto = rows[0]?.monto ?? 0;
  const seniaPct = saldoPendiente > 0 ? (seniaMonto / saldoPendiente) * 100 : 0;
  // Una cuota única igual al saldo pendiente es válida (pago único por el total):
  // solo es error si SUPERA el saldo. El warning de >50% sigue siendo informativo.
  const seniaWarning = saldoPendiente > 0 && seniaPct > 50 && seniaMonto <= saldoPendiente + SUM_TOLERANCE_USD;
  const seniaError = saldoPendiente > 0 && seniaMonto > saldoPendiente + SUM_TOLERANCE_USD;

  function patchRow(idx: number, patch: Partial<RowDraft>) {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  }

  function pctOf(monto: number): number {
    if (saldoPendiente <= 0) return 0;
    return (monto / saldoPendiente) * 100;
  }

  function setMonto(idx: number, monto: number) {
    patchRow(idx, { monto });
  }

  function setPct(idx: number, pct: number) {
    if (saldoPendiente <= 0) return;
    const monto = Math.round(((saldoPendiente * pct) / 100) * 100) / 100;
    patchRow(idx, { monto });
  }

  function addCuota() {
    setRows((prev) => {
      return [
        ...prev,
        {
          descripcion: `Cuota ${prev.length}`,
          monto: 0,
          cuando: "FECHA",
          fechaPrevista: addDaysISO(todayLocalISO(), 30),
        },
      ];
    });
  }

  function removeCuota(idx: number) {
    setRows((prev) => {
      if (prev.length <= 1) return prev; // siempre queda al menos una cuota
      const removed = prev[idx];
      const others = prev.filter((_, i) => i !== idx);
      if (saldoPendiente <= 0) return others;
      // Redistribuir el monto eliminado proporcionalmente entre TODAS las
      // cuotas restantes (incluyendo la primera).
      const totalOtros = others.reduce((acc, r) => acc + r.monto, 0);
      if (totalOtros <= 0) return others;
      const extra = removed.monto;
      const r = (n: number) => Math.round(n * 100) / 100;
      return others.map((row) => {
        const share = (row.monto / totalOtros) * extra;
        return { ...row, monto: r(row.monto + share) };
      });
    });
  }

  async function handleSubmit() {
    if (!sumOk || seniaError) return;
    try {
      const result = await createMut.mutateAsync({
        projectId,
        cuotas: rows.map((r) => ({
          descripcion: r.descripcion.trim(),
          monto: r.monto,
          hitoCobro: r.cuando === "FECHA" ? null : r.cuando,
          fechaPrevista: r.cuando === "FECHA" ? r.fechaPrevista : null,
        })),
      });
      toast.success(
        result.replaced > 0
          ? `Plan reemplazado · ${result.replaced} previstas → ${result.created} nuevas`
          : `Plan creado · ${result.created} cuota${result.created === 1 ? "" : "s"} agendadas`,
      );
      onClose();
    } catch (err) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg ?? "No se pudo crear el plan");
    }
  }

  return (
    <Sheet
      open
      onClose={onClose}
      size="wide"
      title={isEdit ? "Editar plan de pagos" : "Plan de pagos"}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded border border-[var(--color-border)] text-xs text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-card-hover)]"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!sumOk || seniaError || createMut.isPending || saldoPendiente <= 0 || rows.length === 0}
            onClick={handleSubmit}
            className="px-3 py-1.5 rounded bg-[var(--color-accent)] text-gray-900 text-xs font-semibold hover:bg-[var(--color-accent-hover)] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {createMut.isPending
              ? "Guardando…"
              : isEdit
                ? "Actualizar plan de pagos"
                : "Crear plan de pagos"}
          </button>
        </>
      }
    >
        {/* Resumen del proyecto + presupuesto (antes en el header del modal). */}
        <div className="mb-4">
          <p className="text-sm font-medium text-[var(--color-text-primary)]">{projectName}</p>
          {presupuesto > 0 ? (
            <p className="text-[11px] text-[var(--color-text-muted)] mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono">
              <span>
                Presupuesto:{" "}
                <span className="text-[var(--color-text-secondary)] font-semibold tabular-nums">
                  {fmtUsd(presupuesto)}
                </span>
              </span>
              <span className="text-[var(--color-border)]">|</span>
              <span>
                Cobrado:{" "}
                <span className="text-emerald-400 font-semibold tabular-nums">
                  {fmtUsd(totalCobrado)}
                </span>
              </span>
              <span className="text-[var(--color-border)]">|</span>
              <span>
                Pendiente:{" "}
                <span
                  className={`font-semibold tabular-nums ${
                    saldoPendiente > 0
                      ? "text-[var(--color-text-primary)]"
                      : "text-[var(--color-text-muted)]"
                  }`}
                >
                  {fmtUsd(saldoPendiente)}
                </span>
              </span>
            </p>
          ) : (
            <p className="text-[11px] text-[var(--color-text-muted)] mt-0.5">
              Este proyecto no tiene presupuesto cargado.
            </p>
          )}
        </div>

          {planQ.isLoading || !planQ.data ? (
            <p className="text-xs text-[var(--color-text-muted)]">Cargando…</p>
          ) : presupuesto <= 0 ? (
            <p className="text-xs text-[var(--color-warning-text)] bg-[var(--color-warning-bg)]/30 border border-[var(--color-warning-bg)] rounded p-3">
              No hay presupuesto cargado. Cargá <code>budgetUsd</code> en el proyecto para usar el asistente.
            </p>
          ) : saldoPendiente <= 0 ? (
            <p className="text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded p-3">
              Este proyecto ya tiene cobros por {fmtUsd(totalCobrado)} sobre un presupuesto de {fmtUsd(presupuesto)}. No queda saldo pendiente para planificar.
            </p>
          ) : (
            <>
              <div className="overflow-x-auto rounded border border-[var(--color-border)]">
                <table className="w-full text-xs">
                  <thead className="bg-[var(--color-bg-app)]/60 text-[10px] font-mono uppercase tracking-wider text-[var(--color-text-muted)]">
                    <tr>
                      <th className="px-2 py-2 text-left font-medium">Descripción</th>
                      <th className="px-2 py-2 text-right font-medium w-28">Monto (USD)</th>
                      <th className="px-2 py-2 text-right font-medium w-20">%</th>
                      <th className="px-2 py-2 text-left font-medium w-52">Cuándo se cobra</th>
                      <th className="px-2 py-2 w-10" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border)]">
                    {rows.map((r, idx) => (
                      <tr key={idx} className="hover:bg-[var(--color-bg-card-hover)]/40">
                        <td className="px-2 py-2">
                          <input
                            className={inp}
                            value={r.descripcion}
                            onChange={(e) => patchRow(idx, { descripcion: e.target.value })}
                            placeholder={idx === 0 ? "Seña" : `Cuota ${idx}`}
                            maxLength={120}
                          />
                        </td>
                        <td className="px-2 py-2">
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            className={`${inp} text-right tabular-nums`}
                            value={Number.isFinite(r.monto) ? r.monto : ""}
                            onChange={(e) => {
                              const v = parseFloat(e.target.value);
                              setMonto(idx, Number.isFinite(v) ? v : 0);
                            }}
                          />
                        </td>
                        <td className="px-2 py-2">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            step="0.1"
                            className={`${inp} text-right tabular-nums`}
                            value={pctOf(r.monto).toFixed(2)}
                            onChange={(e) => {
                              const v = parseFloat(e.target.value);
                              if (Number.isFinite(v)) setPct(idx, v);
                            }}
                          />
                        </td>
                        <td className="px-2 py-2 space-y-1">
                          <select
                            className={inp}
                            value={r.cuando}
                            onChange={(e) => patchRow(idx, { cuando: e.target.value as Cuando })}
                          >
                            {(Object.keys(CUANDO_LABEL) as Cuando[]).map((k) => (
                              <option key={k} value={k}>{CUANDO_LABEL[k]}</option>
                            ))}
                          </select>
                          {r.cuando === "FECHA" && (
                            <input
                              type="date"
                              className={inp}
                              value={r.fechaPrevista}
                              onChange={(e) => patchRow(idx, { fechaPrevista: e.target.value })}
                            />
                          )}
                        </td>
                        <td className="px-2 py-2 text-center">
                          <button
                            type="button"
                            onClick={() => removeCuota(idx)}
                            disabled={rows.length <= 1}
                            className="text-[var(--color-text-muted)] hover:text-[var(--color-danger-text)] disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:text-[var(--color-text-muted)]"
                            title={rows.length <= 1 ? "Tiene que quedar al menos una cuota" : "Eliminar cuota"}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="mt-2 text-[11px] text-[var(--color-text-muted)]">
                Las cuotas de un momento de la obra no llevan fecha: quedan listas para cobrar solas cuando llega ese momento
                (la de antes de la obra, {planQ.data?.esEmpresa ? "40 días antes del primer día agendado, y vence un mes antes" : "10 días antes del primer día agendado"}) y la fecha se completa al cobrarlas.
              </p>

              <div className="flex items-center justify-between mt-3">
                <button
                  type="button"
                  onClick={addCuota}
                  className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1.5 rounded border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-card-hover)]"
                >
                  <Plus className="w-3 h-3" /> Agregar cuota
                </button>

                <div className="text-right">
                  <p className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-text-muted)]">
                    Total
                  </p>
                  <p
                    className={`text-base font-semibold tabular-nums ${
                      sumOk
                        ? "text-[var(--color-success-text)]"
                        : "text-[var(--color-danger-text)]"
                    }`}
                  >
                    {fmtUsd(sumActual)}
                    {sumOk && <span className="text-xs ml-1">✓</span>}
                  </p>
                  {!sumOk && (
                    <p className="text-[10px] text-[var(--color-danger-text)]">
                      {diff > 0 ? `Excede por ${fmtUsd(diff)}` : `Faltan ${fmtUsd(-diff)}`}
                    </p>
                  )}
                </div>
              </div>

              {seniaError && (
                <p className="mt-3 text-[11px] text-[var(--color-danger-text)] bg-[var(--color-danger-bg)]/40 border border-[var(--color-danger-bg)] rounded p-2 flex items-start gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  La primera cuota no puede ser mayor al saldo pendiente. Ajustá el monto antes de confirmar.
                </p>
              )}

              {seniaWarning && !seniaError && (
                <p className="mt-3 text-[11px] text-[var(--color-warning-text)] bg-[var(--color-warning-bg)]/40 border border-[var(--color-warning-bg)] rounded p-2 flex items-start gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  La primera cuota es mayor al 50% del saldo pendiente ({seniaPct.toFixed(1)}%). Confirmá que es intencional.
                </p>
              )}
            </>
          )}
    </Sheet>
  );
}
