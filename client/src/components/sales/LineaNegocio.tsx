import type { LineaNegocio } from "../../types/leads.types";

// Línea de negocio del lead. Los de movilidad eléctrica (cargadores de autos)
// se trabajan en Ventas igual que el resto, pero no cuentan en indicadores,
// métricas, reportes ni metas, que son de lo fotovoltaico.

export const LINEA_NEGOCIO_LABEL: Record<LineaNegocio, string> = {
  FOTOVOLTAICA: "Fotovoltaica",
  MOVILIDAD_ELECTRICA: "Movilidad eléctrica",
};

/** Etiqueta "⚡ Cargador" en tarjetas y listas. No muestra nada para lo fotovoltaico. */
export function LineaNegocioBadge({ linea }: { linea?: LineaNegocio | null }) {
  if (linea !== "MOVILIDAD_ELECTRICA") return null;
  return (
    <span
      title="Movilidad eléctrica: no cuenta en indicadores ni métricas"
      className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold leading-none"
      style={{ background: "rgba(56,189,248,0.16)", color: "#38bdf8" }}
    >
      ⚡ Cargador
    </span>
  );
}

const SELECT =
  "w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg-app)] px-3 py-2 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-accent)] focus:outline-none";

/** Selector de línea para el alta y la edición del lead. */
export function LineaNegocioField({
  value,
  onChange,
  className,
}: {
  value: LineaNegocio;
  onChange: (linea: LineaNegocio) => void;
  className?: string;
}) {
  return (
    <label className={className}>
      <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]">
        Línea de negocio
      </span>
      <select className={SELECT} value={value} onChange={(event) => onChange(event.target.value as LineaNegocio)}>
        <option value="FOTOVOLTAICA">Fotovoltaica</option>
        <option value="MOVILIDAD_ELECTRICA">Movilidad eléctrica (cargador de auto)</option>
      </select>
      {value === "MOVILIDAD_ELECTRICA" ? (
        <span className="mt-1 block text-[11px] text-[var(--color-text-muted)]">
          No cuenta en indicadores, métricas, reportes ni metas.
        </span>
      ) : null}
    </label>
  );
}
