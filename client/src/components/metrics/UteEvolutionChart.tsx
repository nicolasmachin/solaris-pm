import { useQuery } from '@tanstack/react-query';
import { TrendingDown, TrendingUp, Minus } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  getUteQuarterlyEvolution,
  type UteQuarter,
  type UteResponsible,
  type UteTendencia,
} from '../../api/uteProcess.api';

const COLOR_TOTAL = '#a78bfa';
const COLOR_VOLTIA = '#10b981';
const COLOR_UTE = '#fb923c';

function colorForResponsible(r: UteResponsible) {
  return r === 'VOLTIA' ? COLOR_VOLTIA : COLOR_UTE;
}

export function UteEvolutionChart() {
  const { data, isLoading } = useQuery({
    queryKey: ['ute-quarterly-evolution'],
    queryFn: getUteQuarterlyEvolution,
  });

  if (isLoading || !data) {
    return (
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5">
        <div className="h-64 flex items-center justify-center text-[var(--color-text-muted)] text-sm">
          Cargando evolución…
        </div>
      </div>
    );
  }

  if (data.quarters.length === 0) {
    return (
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5">
        <p className="text-sm font-semibold text-[var(--color-text-primary)]">Evolución de tiempos UTE</p>
        <p className="py-8 text-center text-sm text-[var(--color-text-muted)]">
          Aún no hay etapas cerradas en los últimos trimestres.
        </p>
      </div>
    );
  }

  const serie = data.quarters.map((q) => ({
    label: q.label,
    total: q.tiempoTotalDias.promedio,
    voltia: q.tiempoVoltiaDias.promedio,
    ute: q.tiempoUteDias.promedio,
    incompleto:
      q.tiempoTotalDias.tramosConDato < q.tiempoTotalDias.tramos
        ? `${q.tiempoTotalDias.tramosConDato} de ${q.tiempoTotalDias.tramos} tramos con dato`
        : null,
  }));
  const labelDeQuarter = (key: string) => data.quarters.find((q) => q.quarter === key)?.label;
  const hitos = data.hitos
    .map((h) => ({ ...h, label: h.label, x: labelDeQuarter(h.quarter) }))
    .filter((h): h is typeof h & { x: string } => h.x != null);

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm font-semibold text-[var(--color-text-primary)]">Evolución de tiempos UTE por trimestre</p>
        <p className="text-[11px] text-[var(--color-text-muted)] mt-0.5">
          Cada tramo cuenta en el trimestre en que se cerró. Voltia y UTE son la suma de los promedios de sus
          tramos en ese trimestre; si en un trimestre a alguno le falta un tramo, ese punto queda sin dato. La
          línea punteada marca un cambio en el equipo. Tendencia: último trimestre con dato contra el promedio
          de los últimos 4.
        </p>
      </div>

      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4 space-y-3">
        <div className="flex flex-wrap gap-4">
          <TrendHeader title="Total" color={COLOR_TOTAL} tendencia={data.tendencias.tiempoTotal} />
          <TrendHeader title="Voltia" color={COLOR_VOLTIA} tendencia={data.tendencias.tiempoVoltia} />
          <TrendHeader title="UTE" color={COLOR_UTE} tendencia={data.tendencias.tiempoUte} />
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={serie} margin={{ top: 24, right: 36, bottom: 4, left: 4 }}>
              <CartesianGrid stroke="var(--color-border)" strokeDasharray="2 4" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10, fill: 'var(--color-text-muted)', fontFamily: 'monospace' }}
                axisLine={false}
                tickLine={false}
                interval={0}
              />
              <YAxis
                tick={{ fontSize: 10, fill: 'var(--color-text-muted)', fontFamily: 'monospace' }}
                axisLine={false}
                tickLine={false}
                width={32}
                unit="d"
              />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                labelStyle={{ color: 'var(--color-text-primary)', fontWeight: 600, marginBottom: 2 }}
                formatter={(value, name) => [value == null ? '—' : `${value} días`, String(name)]}
                labelFormatter={(label, items) => {
                  const inc = items?.[0]?.payload?.incompleto as string | null | undefined;
                  return inc ? `${label} · ${inc}` : String(label);
                }}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              {hitos.map((h) => (
                <ReferenceLine
                  key={h.fecha}
                  x={h.x}
                  stroke="var(--color-text-secondary)"
                  strokeDasharray="4 4"
                  label={{ value: `${h.label} (${fechaCorta(h.fecha)})`, position: 'top', fontSize: 10, fill: 'var(--color-text-secondary)' }}
                />
              ))}
              <Line type="linear" dataKey="total" name="Total" stroke={COLOR_TOTAL} strokeWidth={2} dot={{ r: 3 }} connectNulls isAnimationActive={false} />
              <Line type="linear" dataKey="voltia" name="Voltia" stroke={COLOR_VOLTIA} strokeWidth={2} dot={{ r: 3 }} connectNulls isAnimationActive={false} />
              <Line type="linear" dataKey="ute" name="UTE" stroke={COLOR_UTE} strokeWidth={2} dot={{ r: 3 }} connectNulls isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider mb-2">
          Por tramo
        </p>
        <StagesGrid quarters={data.quarters} hitos={hitos} />
      </div>
    </div>
  );
}

const TOOLTIP_STYLE = {
  background: 'var(--color-bg-app)',
  border: '1px solid var(--color-border)',
  borderRadius: 6,
  fontSize: 11,
  padding: '6px 10px',
  color: 'var(--color-text-primary)',
};

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
function fechaCorta(iso: string): string {
  return `${Number(iso.slice(8, 10))}-${MESES[Number(iso.slice(5, 7)) - 1]}`;
}

function TrendHeader({ title, color, tendencia }: { title: string; color: string; tendencia: UteTendencia }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
      <span className="text-[11px] uppercase tracking-wider font-mono text-[var(--color-text-muted)]">{title}</span>
      <span className="text-lg font-bold tabular-nums" style={{ color }}>
        {tendencia.ultimoQ != null ? `${tendencia.ultimoQ}d` : '—'}
      </span>
      <TrendBadge tendencia={tendencia} />
    </div>
  );
}

function TrendBadge({ tendencia }: { tendencia: UteTendencia }) {
  const { direccion, cambio, promedioUltimos4Q } = tendencia;
  if (cambio == null || promedioUltimos4Q == null) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-mono bg-[var(--color-bg-card-hover)] text-[var(--color-text-muted)]">
        <Minus className="w-3 h-3" />
        sin datos
      </span>
    );
  }
  const sign = cambio > 0 ? '+' : '';
  if (direccion === 'MEJORANDO') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-mono bg-emerald-500/15 text-emerald-400">
        <TrendingDown className="w-3 h-3" />
        {sign}{cambio}% vs últimos 4Q
      </span>
    );
  }
  if (direccion === 'EMPEORANDO') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-mono bg-red-500/15 text-red-400">
        <TrendingUp className="w-3 h-3" />
        {sign}{cambio}% vs últimos 4Q
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-mono bg-[var(--color-bg-card-hover)] text-[var(--color-text-secondary)]">
      <Minus className="w-3 h-3" />
      {sign}{cambio}% vs últimos 4Q
    </span>
  );
}

function StagesGrid({ quarters, hitos }: { quarters: UteQuarter[]; hitos: Array<{ fecha: string; x: string }> }) {
  const last = quarters[quarters.length - 1];
  if (!last) return null;

  // Para cada stage, sumar count en todos los Q y filtrar las que nunca tienen
  // datos (esto evita mini-cards vacías para etapas que aún no ocurrieron).
  const stageList = last.porEtapa
    .map((stage) => {
      const series = quarters.map((q) => {
        const s = q.porEtapa.find((e) => e.stageName === stage.stageName);
        return { label: q.label, value: s?.promedio ?? null };
      });
      const totalObs = quarters.reduce((s, q) => {
        const e = q.porEtapa.find((e) => e.stageName === stage.stageName);
        return s + (e?.count ?? 0);
      }, 0);
      return { stage, series, totalObs };
    })
    .filter((s) => s.totalObs > 0);

  if (stageList.length === 0) {
    return (
      <p className="py-4 text-center text-xs text-[var(--color-text-muted)]">
        Sin etapas cerradas para mostrar.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
      {stageList.map(({ stage, series, totalObs }) => (
        <MiniTrendCard
          key={stage.stageName}
          label={stage.stageLabel}
          responsible={stage.responsible}
          current={[...series].reverse().find((v) => v.value != null)?.value ?? null}
          totalObs={totalObs}
          series={series}
          hitos={hitos}
        />
      ))}
    </div>
  );
}

function MiniTrendCard({
  label,
  responsible,
  current,
  totalObs,
  series,
  hitos,
}: {
  label: string;
  responsible: UteResponsible;
  current: number | null;
  totalObs: number;
  series: Array<{ label: string; value: number | null }>;
  hitos: Array<{ fecha: string; x: string }>;
}) {
  const color = colorForResponsible(responsible);
  return (
    <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] p-3 space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ background: color }} />
            <p className="text-[11px] font-medium text-[var(--color-text-primary)] truncate">{label}</p>
          </div>
          <p className="text-[9px] uppercase tracking-wider text-[var(--color-text-muted)] font-mono mt-0.5">
            {responsible === 'VOLTIA' ? 'Voltia' : 'UTE'}
          </p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-lg font-bold tabular-nums leading-none" style={{ color }}>
            {current != null ? current : '—'}
            <span className="text-[10px] ml-0.5 text-[var(--color-text-muted)]">d</span>
          </p>
          <p className="text-[9px] text-[var(--color-text-muted)] mt-0.5 font-mono">{totalObs} obs</p>
        </div>
      </div>
      <div className="h-12">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={series} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
            <XAxis dataKey="label" hide />
            {hitos.map((h) => (
              <ReferenceLine key={h.fecha} x={h.x} stroke="var(--color-text-muted)" strokeDasharray="3 3" />
            ))}
            <Tooltip
              cursor={{ fill: 'var(--color-bg-card-hover)', opacity: 0.4 }}
              contentStyle={{
                background: 'var(--color-bg-app)',
                border: '1px solid var(--color-border)',
                borderRadius: 6,
                fontSize: 10,
                padding: '4px 8px',
                color: 'var(--color-text-primary)',
              }}
              labelStyle={{ color: 'var(--color-text-primary)', fontWeight: 600 }}
              itemStyle={{ color: 'var(--color-text-primary)' }}
              formatter={(value) => [`${value} días`, 'Promedio']}
            />
            <Bar dataKey="value" radius={[2, 2, 0, 0]} isAnimationActive={false}>
              {series.map((_, i) => (
                <Cell key={i} fill={i === series.length - 1 ? color : `${color}80`} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
