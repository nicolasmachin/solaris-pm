import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";

import {
  aprobarReservaCargador,
  describirFecha,
  getReservasDeLead,
  mayuscula,
  rechazarReservaCargador,
  type ReservaCargador,
} from "../../api/cargadores.api";
import { usePermission } from "../../hooks/usePermission";

// "Pedido de instalación" en el panel del lead: los leads que vienen de la
// agenda de cargadores se aprueban o se rechazan desde acá, sin ir a Admin →
// Agenda de cargadores (que sigue teniendo la lista completa y la configuración).
// Lo ve quien ve el lead; los botones, quien puede editar Operaciones, que es el
// permiso que piden aprobar y rechazar.

function apiErrorMessage(err: unknown, fallback: string): string {
  return (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? fallback;
}

const ESTADO: Record<ReservaCargador["estado"], { texto: string; color: string }> = {
  PENDIENTE: { texto: "Para aprobar", color: "#E0A020" },
  CONFIRMADA: { texto: "Confirmada", color: "#12B5CB" },
  A_CONFIRMAR: { texto: "Fuera de zona: coordinar fecha", color: "#E07A20" },
  RECHAZADA: { texto: "Rechazada", color: "#D93025" },
  CANCELADA: { texto: "Cancelada", color: "#9AA0A6" },
};

export function PedidoCargadorLead({ leadId }: { leadId: string }) {
  const qc = useQueryClient();
  const puedeDecidir = usePermission("OPERACIONES", "EDIT");
  const q = useQuery({ queryKey: ["cargadores-del-lead", leadId], queryFn: () => getReservasDeLead(leadId) });

  const refrescar = () => {
    qc.invalidateQueries({ queryKey: ["cargadores-del-lead", leadId] });
    qc.invalidateQueries({ queryKey: ["cargadores-reservas"] });
    qc.invalidateQueries({ queryKey: ["agenda-eventos"] });
    qc.invalidateQueries({ queryKey: ["lead-detail", leadId] });
  };
  const aprobar = useMutation({
    mutationFn: (id: string) => aprobarReservaCargador(id),
    onSuccess: () => {
      toast.success("Instalación aprobada: al cliente le llega la confirmación");
      refrescar();
    },
    onError: (err) => toast.error(apiErrorMessage(err, "No se pudo aprobar")),
  });
  const rechazar = useMutation({
    mutationFn: ({ id, motivo }: { id: string; motivo: string | null }) => rechazarReservaCargador(id, motivo),
    onSuccess: () => {
      toast.success("Pedido rechazado: al cliente le llega el aviso");
      refrescar();
    },
    onError: (err) => toast.error(apiErrorMessage(err, "No se pudo rechazar")),
  });

  const reservas = q.data ?? [];
  if (reservas.length === 0) return null;
  const ocupado = aprobar.isPending || rechazar.isPending;

  return (
    <section className="mb-5 rounded-lg border border-[#38bdf8]/40 bg-[var(--color-bg-card)] p-4">
      <h3 className="mb-3 text-sm font-semibold text-[var(--color-text-primary)]">⚡ Pedido de instalación de cargador</h3>
      <div className="space-y-3">
        {reservas.map((r) => {
          const estado = ESTADO[r.estado];
          const cuando = r.fecha ? `${mayuscula(describirFecha(r.fecha))}${r.horario ? `, ${r.horario}` : ""}` : "Sin día: fuera de zona o sin lugares";
          return (
            <div key={r.id} className="rounded-md border border-[var(--color-border)] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium text-[var(--color-text-primary)]">{cuando}</span>
                <span
                  className="rounded px-2 py-0.5 text-[11px] font-semibold"
                  style={{ color: estado.color, border: `1px solid ${estado.color}` }}
                >
                  {estado.texto}
                </span>
              </div>
              <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                {r.direccion}, {r.localidad}
                {" · "}
                {r.tieneCargador ? `Ya tiene el cargador${r.modeloCargador ? ` (${r.modeloCargador})` : ""}` : "No tiene el cargador"}
                {r.modeloAuto ? ` · Auto: ${r.modeloAuto}` : ""}
              </p>
              {r.motivoRechazo ? (
                <p className="mt-1 text-xs text-[var(--color-text-muted)]">Motivo del rechazo: {r.motivoRechazo}</p>
              ) : null}
              {r.estado === "PENDIENTE" || r.estado === "A_CONFIRMAR" ? (
                <p className="mt-2 text-[11px] text-[var(--color-text-muted)]">
                  El video del recorrido está en los videos de este lead.
                  {r.estado === "A_CONFIRMAR" ? " La fecha se coordina con el cliente; si no se puede hacer, se rechaza." : ""}
                </p>
              ) : null}
              {puedeDecidir && (r.estado === "PENDIENTE" || r.estado === "A_CONFIRMAR") ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {r.estado === "PENDIENTE" ? (
                    <button
                      type="button"
                      disabled={ocupado}
                      onClick={() => {
                        if (window.confirm(`¿Aprobar la instalación de ${r.nombre}? Se le manda la confirmación por mail.`))
                          aprobar.mutate(r.id);
                      }}
                      className="rounded-lg bg-[var(--color-accent)] px-3 py-1.5 text-xs font-semibold text-black disabled:opacity-50"
                    >
                      Aprobar
                    </button>
                  ) : null}
                  <button
                    type="button"
                    disabled={ocupado}
                    onClick={() => {
                      const motivo = window.prompt(
                        `¿Por qué se rechaza el pedido de ${r.nombre}? Se le manda por mail (podés dejarlo vacío).`,
                      );
                      if (motivo !== null) rechazar.mutate({ id: r.id, motivo: motivo.trim() || null });
                    }}
                    className="rounded-lg border border-[var(--color-border)] px-3 py-1.5 text-xs text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-card-hover)] disabled:opacity-50"
                  >
                    Rechazar
                  </button>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-[11px] text-[var(--color-text-muted)]">
        Para cancelar una instalación confirmada: Admin → Agenda de cargadores.
      </p>
    </section>
  );
}
