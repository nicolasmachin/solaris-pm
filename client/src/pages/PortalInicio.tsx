import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { AlertTriangle, ChevronRight, FileClock } from 'lucide-react';

import { getPortalAvisosPlanta, getPortalProjects, type PortalProjectListItem } from '../api/portal.api';
import { getPlantasDelCliente } from '../api/energiaFv.api';
import { PortalEnergiaPlantas } from '../components/portal/PortalEnergiaPlantas';
import { AvisosDispositivo } from '../components/pwa/AvisosDispositivo';
import { Spinner } from '../components/ui/Spinner';
import { useAuthStore } from '../store/auth.store';
import { usePortalPreviewStore } from '../store/portalPreview.store';
import { PortalProjectUte } from './PortalProjectUte';
import { PortalProjects } from './PortalProjects';

/**
 * Inicio del portal. Mientras el cliente no está habilitado, lo que le importa
 * es el trámite UTE y eso es lo que ve. Una vez habilitado, el trámite es
 * historia (queda en el menú, "Trámite UTE") y el Inicio pasa a ser su planta:
 * el flujo de energía de ahora y la generación y el consumo.
 *
 * Antes de la habilitación no se muestra la planta aunque esté vinculada: la
 * llave queda baja hasta que UTE habilita y el cliente la vería en cero. Pero
 * el Inicio tiene que parecer el Inicio: con la pantalla del trámite a secas,
 * el cliente creía estar en otra sección y nunca volvía a Inicio a ver su
 * generación. Por eso lleva su propio encabezado y avisa que la planta va a
 * aparecer ahí.
 */
export function PortalInicio() {
  const { user } = useAuthStore();
  const { preview } = usePortalPreviewStore();
  // En la vista del cliente, el saludo es para el cliente, no para quien mira.
  const nombre = (preview?.clientName ?? user?.name ?? '').split(' ')[0];
  const proyectosQ = useQuery({ queryKey: ['portal-projects'], queryFn: getPortalProjects });
  const plantasQ = useQuery({ queryKey: ['portal-energia-plantas'], queryFn: getPlantasDelCliente });
  const avisosQ = useQuery({ queryKey: ['portal-avisos-planta'], queryFn: getPortalAvisosPlanta, refetchInterval: 5 * 60_000 });

  if (proyectosQ.isLoading || plantasQ.isLoading) return <Spinner />;

  const proyectos = proyectosQ.data ?? [];
  const plantas = plantasQ.data ?? [];
  const habilitados = proyectos.filter((p) => p.habilitado);
  const enTramite = proyectos.filter((p) => !p.habilitado);

  // Ninguno habilitado: el Inicio es el trámite, con encabezado de Inicio.
  if (habilitados.length === 0) {
    if (proyectos.length === 0) return <PortalProjects />;
    return (
      <div className="space-y-4">
        <div>
          <p className="text-xs text-[var(--color-text-muted)]">Hola, {nombre}</p>
          <h1 className="mt-1 text-lg font-medium text-[var(--color-text-primary)]">Tu instalación</h1>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Acá seguís el trámite con UTE. Cuando UTE habilite tu planta, en esta misma pantalla vas a ver lo que genera.
          </p>
        </div>
        {proyectos.length === 1 ? (
          <PortalProjectUte projectId={proyectos[0].id} />
        ) : (
          proyectos.map((p) => <TarjetaTramite key={p.id} proyecto={p} />)
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs text-[var(--color-text-muted)]">Hola, {nombre}</p>
        <h1 className="mt-1 text-lg font-medium text-[var(--color-text-primary)]">Tu planta solar</h1>
      </div>

      {/* Lo que Soporte le avisó sobre su planta, mientras siga abierto. */}
      {(avisosQ.data ?? []).map((a) => (
        <div key={a.id} className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--color-text-primary)]">
              Aviso sobre tu planta{(avisosQ.data ?? []).length > 1 ? ` · ${a.planta}` : ''}
            </p>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{a.mensaje}</p>
            <Link to="/portal/tickets" className="mt-2 inline-block text-xs font-medium text-[var(--color-accent)] hover:underline">
              ¿Querés contarnos algo? Abrí un reclamo →
            </Link>
          </div>
        </div>
      ))}

      {/* Invitación a activar los avisos (se cierra y no vuelve). */}
      <AvisosDispositivo variante="tarjeta" publico="cliente" />

      {/* Si tiene otro proyecto que todavía está en trámite, que lo vea arriba. */}
      {enTramite.map((p) => (
        <TarjetaTramite key={p.id} proyecto={p} />
      ))}

      {plantas.length > 0 ? (
        <PortalEnergiaPlantas />
      ) : (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-6 text-center text-sm text-[var(--color-text-muted)]">
          Tu planta ya está habilitada. Todavía no tenemos conectados los datos de tu inversor a este portal: apenas
          estén, vas a ver acá lo que generás y lo que consumís.
        </div>
      )}
    </div>
  );
}

/** Un trámite UTE abierto, como tarjeta que lleva a su avance. */
function TarjetaTramite({ proyecto: p }: { proyecto: PortalProjectListItem }) {
  return (
    <Link
      to={`/portal/${p.id}`}
      className="flex items-center gap-3 rounded-lg border border-blue-500/30 bg-blue-500/10 p-3 hover:bg-blue-500/15"
    >
      <FileClock className="h-5 w-5 shrink-0 text-blue-400" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-[var(--color-text-primary)]">
          {p.clientName} · {p.capacityKwp} kWp
        </p>
        <p className="text-[11px] text-[var(--color-text-muted)]">Trámite UTE en curso: ver cómo va</p>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 text-[var(--color-text-muted)]" />
    </Link>
  );
}
