import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Mail, Phone } from 'lucide-react';
import { getPortalProjects, getPortalProjectUte } from '../api/portal.api';
import { UteTimeline } from '../components/ute/UteTimeline';
import { useAuthStore } from '../store/auth.store';
import { usePortalPreviewStore } from '../store/portalPreview.store';

function fmtDate(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  // Las fechas de hitos se guardan como fecha-sólo (medianoche UTC). Formateamos
  // en UTC para mostrar el día tal como fue cargado, sin que la TZ local (UTC−3)
  // lo retroceda un día.
  return d.toLocaleDateString('es-UY', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/**
 * Avance del trámite UTE de un proyecto. Es la página `/portal/:id` y también
 * el Inicio del portal mientras el cliente no está habilitado (`projectId`),
 * debajo del encabezado del Inicio.
 */
export function PortalProjectUte({ projectId }: { projectId?: string } = {}) {
  const params = useParams<{ id: string }>();
  const id = projectId ?? params.id;
  const embebido = !!projectId;
  // Con un solo proyecto, /portal/ute vuelve a mandar acá: no hay lista a la
  // que volver.
  const { data: proyectos } = useQuery({ queryKey: ['portal-projects'], queryFn: getPortalProjects });
  const conVolver = !embebido && (proyectos?.length ?? 0) > 1;
  const { user } = useAuthStore();
  const { preview } = usePortalPreviewStore();
  const { data, isLoading, error } = useQuery({
    queryKey: ['portal-project-ute', id],
    queryFn: () => getPortalProjectUte(id!),
    enabled: !!id,
  });

  return (
    <div className={embebido ? "" : "max-w-5xl mx-auto"}>
      {conVolver && (
        <Link
          to="/portal/ute"
          className="inline-flex items-center gap-1 text-xs text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)] mb-3"
        >
          <ArrowLeft className="w-3 h-3" />
          Volver al trámite UTE
        </Link>
      )}

      {isLoading ? (
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] p-8 text-center text-sm text-[var(--color-text-muted)]">
          Cargando…
        </div>
      ) : error || !data ? (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          No pudimos cargar el proyecto. ¿Tenés permiso para verlo?
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5 space-y-5">
          {/* Header */}
          <div className="border-b border-[var(--color-border)] pb-4">
            {/* Embebido en el Inicio, el saludo ya va en el encabezado del Inicio. */}
            {!embebido && (
              <p className="text-[11px] text-[var(--color-text-muted)]">
                Hola, {(preview?.clientName ?? user?.name ?? '').split(' ')[0]}
              </p>
            )}
            <h2 className={`text-base font-semibold text-[var(--color-text-primary)] ${embebido ? '' : 'mt-1'}`}>
              {data.clientName}{' '}
              <span className="text-[var(--color-text-muted)] font-normal">
                · {data.capacityKwp} kWp
              </span>
            </h2>
            <p className="text-[11px] text-[var(--color-text-muted)] mt-0.5">
              {data.location} · Trámite UTE
            </p>
            {data.ute?.caseNumber && (
              <div className="flex items-center gap-2 mt-3">
                <span className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-text-muted)]">
                  Caso UTE
                </span>
                <code className="text-xs bg-[var(--color-bg-app)] border border-[var(--color-border)] px-2 py-0.5 rounded font-mono text-[var(--color-text-primary)]">
                  {data.ute.caseNumber}
                </code>
              </div>
            )}
            {data.ute?.finalizedAt && (
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-emerald-500/15 text-emerald-400 px-2.5 py-1 text-[11px] font-medium">
                <Check className="w-3.5 h-3.5" />
                Trámite finalizado el {fmtDate(data.ute.finalizedAt)}
              </div>
            )}
          </div>

          {/* En pantalla ancha, los pasos a la izquierda y los contactos de
              UTE a la derecha. */}
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          <div>
          {/* Timeline. Un cliente anterior a Voltia PM no tiene el trámite
              cargado: mostrarle once pasos pendientes sería decirle que no
              está habilitado. */}
          {data.habilitadoSinTramite ? (
            <div className="inline-flex items-start gap-2 rounded-md bg-emerald-500/15 px-3 py-2 text-[12px] text-emerald-400">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Tu planta ya está habilitada por UTE. El trámite se hizo antes de que lo siguiéramos desde este
              portal, por eso no ves el paso a paso.
            </div>
          ) : (
            <UteTimeline items={data.timeline} />
          )}
          </div>

          {/* Contactos UTE */}
          <div className="rounded-md bg-[var(--color-bg-app)] border border-[var(--color-border)] p-4">
            <p className="text-[11px] uppercase tracking-wider font-mono text-[var(--color-text-muted)] mb-3">
              ¿Querés contactar a UTE directamente?
            </p>
            <div className="space-y-2 text-sm text-[var(--color-text-primary)]">
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[var(--color-text-muted)]" />
                <span>155 (internos 22150, 22151 o 22152)</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[var(--color-text-muted)]" />
                <a
                  href="mailto:microgeneracion@ute.com.uy"
                  className="hover:text-[var(--color-accent)]"
                >
                  microgeneracion@ute.com.uy
                </a>
              </div>
            </div>
            <a
              href="https://www.voltia.com.uy/ute"
              target="_blank"
              rel="noopener noreferrer"
              className="block mt-3 text-[11px] font-medium text-[var(--color-accent)] hover:opacity-80"
            >
              Cómo funciona el trámite UTE →
            </a>
          </div>
          </div>
        </div>
      )}
    </div>
  );
}
