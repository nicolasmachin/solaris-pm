import { useState } from "react";

import {
  MICRO_MAX_KW,
  TARIFAS_UTE,
  TARIFAS_UTE_EMPRESA,
  regimenDeducido,
  regimenEfectivo,
  type RegimenConexion,
  type TarifaUteEmpresa,
} from "../../lib/tarifasUte";
import type { NestedFlagged, ProposalDefaultsData, ProposalDraftData } from "../../types/proposals-v2";

// Lo propio de una empresa en el cotizador B2B: con qué régimen se conecta, su
// tarifa real de UTE y cómo se estima el ahorro.

const inputCls =
  "w-full rounded-md border bg-[var(--color-bg-app)] px-3 py-2 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent)] disabled:opacity-60";
const labelCls = "mb-1 block text-xs font-medium text-[var(--color-text-secondary)]";
const hintCls = "mt-1 block text-[11px] text-[var(--color-text-muted)]";

const REGIMEN_INFO: Record<RegimenConexion, { titulo: string; detalle: string }> = {
  MICRO: { titulo: "Microgeneración", detalle: `Baja tensión, hasta ${MICRO_MAX_KW} kW. Trámite ante UTE.` },
  SUSCRIPTOR: {
    titulo: "Suscriptor con generación",
    detalle: `Media tensión o más de ${MICRO_MAX_KW} kW. Autorización del MIEM y convenio con UTE.`,
  },
};

type Cambio = (next: ProposalDraftData) => void;

/** Número que puede quedar vacío: vacío = "usar el automático", y 0 es un valor. */
export function NumeroOpcional({
  label,
  valor,
  onChange,
  placeholder,
  hint,
  step,
  max,
  disabled,
}: {
  label: string;
  valor: number | undefined;
  onChange: (v: number | undefined) => void;
  placeholder?: string;
  hint?: string;
  step?: number;
  max?: number;
  disabled?: boolean;
}) {
  // Texto local para no pelear con el usuario mientras tipea.
  const [texto, setTexto] = useState<string | null>(null);
  return (
    <label className="block">
      <span className={labelCls}>{label}</span>
      <input
        type="number"
        min={0}
        max={max}
        step={step}
        disabled={disabled}
        value={texto ?? (valor === undefined ? "" : String(valor))}
        placeholder={placeholder}
        onChange={(e) => {
          setTexto(e.target.value);
          const v = e.target.value.trim();
          if (v === "") onChange(undefined);
          else if (Number.isFinite(Number(v))) onChange(Math.min(max ?? Infinity, Math.max(0, Number(v))));
        }}
        onBlur={() => setTexto(null)}
        className={`${inputCls} border-[var(--color-border)]`}
      />
      {hint ? <span className={hintCls}>{hint}</span> : null}
    </label>
  );
}

/** Selector de régimen + página de baterías. */
export function RegimenField({ data, onChange }: { data: ProposalDraftData; onChange: Cambio }) {
  const elegido = regimenEfectivo(data);
  const sugerido = regimenDeducido(data);
  return (
    <>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Régimen de conexión">
        {(["MICRO", "SUSCRIPTOR"] as const).map((r) => (
          <button
            key={r}
            type="button"
            role="radio"
            aria-checked={elegido === r}
            onClick={() => onChange({ ...data, regimen: r })}
            className={`rounded-md border px-3 py-2 text-left ${
              elegido === r
                ? "border-[var(--color-accent)] bg-[var(--color-bg-card)]"
                : "border-[var(--color-border)] hover:border-[var(--color-accent)]"
            }`}
          >
            <span className="block text-sm font-semibold text-[var(--color-text-primary)]">
              {elegido === r ? "● " : "○ "}
              {REGIMEN_INFO[r].titulo}
            </span>
            <span className={hintCls}>{REGIMEN_INFO[r].detalle}</span>
          </button>
        ))}
      </div>
      {elegido !== sugerido ? (
        <p className="mt-1 text-[11px] text-amber-500">
          Por la tarifa y la potencia cargadas correspondería {REGIMEN_INFO[sugerido].titulo.toLowerCase()}.
        </p>
      ) : !data.regimen ? (
        <p className={hintCls}>Sugerido por la tarifa y la potencia. Se puede cambiar.</p>
      ) : null}
      <label className="mt-3 flex items-center gap-2 text-sm text-[var(--color-text-primary)]">
        <input
          type="checkbox"
          checked={data.incluirBess ?? false}
          onChange={(e) => onChange({ ...data, incluirBess: e.target.checked })}
        />
        Incluir la página opcional de baterías (BESS)
      </label>
      <label className="mt-2 flex items-center gap-2 text-sm text-[var(--color-text-primary)]">
        <input
          type="checkbox"
          checked={data.incluirFinanciacion ?? false}
          onChange={(e) => onChange({ ...data, incluirFinanciacion: e.target.checked })}
        />
        Mostrar la financiación del BBVA (24, 36 y 60 cuotas)
      </label>
    </>
  );
}

/** Tarifa de empresa, tensión y consumo anual (van dentro de "Factura / consumo"). */
export function TarifaEmpresaFields({
  data,
  onChange,
  error,
}: {
  data: ProposalDraftData;
  onChange: Cambio;
  error?: string;
}) {
  const { factura } = data;
  const tarifa = factura.tarifaUte ? TARIFAS_UTE[factura.tarifaUte] : null;
  const setFactura = (p: Partial<ProposalDraftData["factura"]>) =>
    onChange({ ...data, factura: { ...factura, ...p } });
  return (
    <>
      <label className="block">
        <span className={labelCls}>Tarifa de UTE</span>
        <select
          className={`${inputCls} ${error ? "border-red-400/70" : "border-[var(--color-border)]"}`}
          value={factura.tarifaUte ?? ""}
          onChange={(e) => {
            const tarifaUte = (e.target.value || undefined) as TarifaUteEmpresa | undefined;
            const tensiones = tarifaUte ? TARIFAS_UTE[tarifaUte].tensiones : [];
            // La tensión se conserva solo si existe en la tarifa nueva.
            const tensionKv =
              tensiones.length === 1 ? tensiones[0] : tensiones.find((t) => t === factura.tensionKv);
            setFactura({ tarifaUte, tensionKv });
          }}
        >
          <option value="">Elegir…</option>
          {TARIFAS_UTE_EMPRESA.map((c) => (
            <option key={c} value={c}>
              {TARIFAS_UTE[c].nombre} · {TARIFAS_UTE[c].rango}
            </option>
          ))}
        </select>
        {error ? (
          <span className="mt-1 block text-[11px] text-red-400">{error}</span>
        ) : tarifa ? (
          <span className={hintCls}>
            Energía en llano: $ {tarifa.precioLlano.toLocaleString("es-UY")} por kWh sin IVA
          </span>
        ) : null}
      </label>
      <label className="block">
        <span className={labelCls}>Tensión</span>
        <select
          className={`${inputCls} border-[var(--color-border)]`}
          value={factura.tensionKv ?? ""}
          disabled={!tarifa || tarifa.tensiones.length === 1}
          onChange={(e) => setFactura({ tensionKv: e.target.value ? Number(e.target.value) : undefined })}
        >
          <option value="">Sin especificar</option>
          {(tarifa?.tensiones ?? []).map((t) => (
            <option key={t} value={t}>
              {t.toLocaleString("es-UY")} kV
            </option>
          ))}
        </select>
      </label>
      <NumeroOpcional
        label="Consumo anual (kWh, opcional)"
        valor={factura.consumoAnualKwh}
        onChange={(consumoAnualKwh) => setFactura({ consumoAnualKwh })}
        step={1}
        hint="Con este dato la propuesta dice qué parte del consumo cubre el sistema."
      />
    </>
  );
}

/** Supuestos del ahorro: vacíos usan el valor de administración. */
export function SupuestosAhorroFields({
  data,
  onChange,
  defaults,
}: {
  data: ProposalDraftData;
  onChange: Cambio;
  defaults: ProposalDefaultsData;
}) {
  const b2b = (defaults.b2b ?? {}) as NestedFlagged;
  const valor = (k: string, porDefecto: number) => Number(b2b[k]?.value ?? porDefecto);
  const fijo = (k: string) => b2b[k]?.asesorCanOverride === false;
  const esMicro = regimenEfectivo(data) === "MICRO";
  const tarifa = data.factura.tarifaUte ? TARIFAS_UTE[data.factura.tarifaUte] : null;
  const inyeccion = esMicro ? tarifa?.precioLlano : valor("precioInyeccionSpotPesos", 1.5);
  return (
    <>
      <NumeroOpcional
        label="Autoconsumo (% de lo generado)"
        valor={data.autoconsumoPorcentaje}
        onChange={(autoconsumoPorcentaje) => onChange({ ...data, autoconsumoPorcentaje })}
        placeholder={`${valor("autoconsumoPorcentaje", 85)} (automático)`}
        max={100}
        disabled={fijo("autoconsumoPorcentaje")}
        hint={
          fijo("autoconsumoPorcentaje")
            ? "Fijado por administración"
            : "Lo que la empresa consume en el momento; se valora al precio de llano."
        }
      />
      <NumeroOpcional
        label="Precio de lo inyectado ($/kWh sin IVA)"
        valor={data.precioInyeccionPesos}
        onChange={(precioInyeccionPesos) => onChange({ ...data, precioInyeccionPesos })}
        placeholder={inyeccion === undefined ? "Automático" : `${inyeccion.toLocaleString("es-UY")} (automático)`}
        step={0.01}
        disabled={fijo("precioInyeccionSpotPesos")}
        hint={
          fijo("precioInyeccionSpotPesos")
            ? "Fijado por administración"
            : esMicro
              ? "En microgeneración, el precio de energía de la tarifa."
              : "En suscriptor, el precio spot."
        }
      />
    </>
  );
}
