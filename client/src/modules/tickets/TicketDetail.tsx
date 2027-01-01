import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { Link } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";

import {
  addComentario,
  AREA_TICKET_LABEL,
  asignarTicket,
  cerrarTicket,
  deleteTicket,
  enProgresoTicket,
  getPersonasArea,
  getTicket,
  resolverTicket,
  updateTicket,
  type AreaTicket,
  type TicketPrioridad,
} from "../../api/tickets.api";
import { Button } from "../../components/ui/Button";
import { LargeModal } from "../../components/ui/LargeModal";
import { Spinner } from "../../components/ui/Spinner";
import { usePermission } from "../../hooks/usePermission";
import { EstadoBadge, PrioridadBadge, fmtFecha } from "./ticketUi";

const inputClass =
  "w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-app)] px-3 py-2 text-sm text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]";

function getApiErr(err: unknown): string | undefined {
  return (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
}

export function TicketDetail({ ticketId, onClose }: { ticketId: string; onClose: () => void }) {
  const qc = useQueryClient();
  const { data: t, isLoading } = useQuery({
    queryKey: ["ticket", ticketId],
    queryFn: () => getTicket(ticketId),
  });

  const [comentario, setComentario] = useState("");
  const [esInterno, setEsInterno] = useState(false);
  // Asignación (área + persona, como "grupo + agente" en los sistemas de
  // soporte). null = sin tocar todavía: se muestra lo que tiene el ticket.
  const [area, setArea] = useState<AreaTicket | null>(null);
  const [persona, setPersona] = useState<string | null | undefined>(undefined);

  // La caja de comentarios se mostraba a cualquiera que pudiera ver el ticket,
  // así que un rol sin permiso escribía el comentario y recién al enviarlo le
  // saltaba el error. Se oculta si no puede comentar.
  const canComment = usePermission("TICKETS", "COMMENT") || usePermission("TICKETS", "EDIT");

  // Edición inline y confirmación de borrado.
  const canDelete = usePermission("TICKETS", "DELETE");
  const [editing, setEditing] = useState(false);
  const [editTitulo, setEditTitulo] = useState("");
  const [editDescripcion, setEditDescripcion] = useState("");
  const [editPrioridad, setEditPrioridad] = useState<TicketPrioridad>("MEDIA");
  const [confirmDelete, setConfirmDelete] = useState(false);

  function invalidate() {
    qc.invalidateQueries({ queryKey: ["ticket", ticketId] });
    qc.invalidateQueries({ queryKey: ["tickets"] });
  }

  const onErr = (err: unknown) => toast.error(getApiErr(err) ?? "No se pudo completar la acción");

  const comentar = useMutation({
    mutationFn: () => addComentario(ticketId, comentario.trim(), esInterno),
    onSuccess: () => { setComentario(""); setEsInterno(false); invalidate(); },
    onError: onErr,
  });
  const areaElegida: AreaTicket = area ?? t?.area ?? "EXPERIENCIA_SOLAR";
  const personaElegida: string | null = persona !== undefined ? persona : t?.asignadoAId ?? null;
  const personasQ = useQuery({
    queryKey: ["tickets-personas", areaElegida],
    queryFn: () => getPersonasArea(areaElegida),
    enabled: !!t,
    staleTime: 5 * 60_000,
  });
  const cambioAsignacion = !!t && (areaElegida !== t.area || personaElegida !== (t.asignadoAId ?? null));
  const derivar = useMutation({
    mutationFn: () =>
      asignarTicket(ticketId, {
        ...(areaElegida !== t?.area ? { area: areaElegida } : {}),
        ...(personaElegida !== (t?.asignadoAId ?? null) ? { asignadoAId: personaElegida } : {}),
      }),
    onSuccess: () => {
      toast.success("Asignación guardada");
      setArea(null);
      setPersona(undefined);
      invalidate();
    },
    onError: onErr,
  });
  const enProgreso = useMutation({ mutationFn: () => enProgresoTicket(ticketId), onSuccess: () => invalidate(), onError: onErr });
  const resolver = useMutation({ mutationFn: () => resolverTicket(ticketId), onSuccess: () => { toast.success("Resuelto"); invalidate(); }, onError: onErr });
  const cerrar = useMutation({ mutationFn: () => cerrarTicket(ticketId), onSuccess: () => { toast.success("Cerrado"); invalidate(); }, onError: onErr });

  const guardarEdit = useMutation({
    mutationFn: () => updateTicket(ticketId, { titulo: editTitulo.trim(), descripcion: editDescripcion.trim(), prioridad: editPrioridad }),
    onSuccess: () => { toast.success("Ticket actualizado"); setEditing(false); invalidate(); },
    onError: onErr,
  });
  const eliminar = useMutation({
    mutationFn: () => deleteTicket(ticketId),
    onSuccess: () => { toast.success("Ticket eliminado"); qc.invalidateQueries({ queryKey: ["tickets"] }); onClose(); },
    onError: onErr,
  });

  function startEdit() {
    if (!t) return;
    setEditTitulo(t.titulo);
    setEditDescripcion(t.descripcion);
    setEditPrioridad(t.prioridad);
    setEditing(true);
  }

  const acting = derivar.isPending || enProgreso.isPending || resolver.isPending || cerrar.isPending;
  const cerrado = t?.estado === "CERRADO";
  const resuelto = t?.estado === "RESUELTO";

  return (
    <LargeModal open onClose={onClose} size="wide" ariaLabel="Detalle del ticket">
      {isLoading || !t ? (
        <div className="flex justify-center py-16"><Spinner size={24} /></div>
      ) : (
        <div className="mx-auto max-w-3xl space-y-5 p-5">
          {/* Header */}
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <EstadoBadge estado={t.estado} />
              <PrioridadBadge prioridad={t.prioridad} />
              {t.origenCliente && (
                <span className="rounded-full border border-[var(--color-border)] px-2 py-0.5 text-[11px] text-[var(--color-text-muted)]">Abierto por el cliente</span>
              )}
              <span className="rounded-full border border-[var(--color-border)] px-2 py-0.5 text-[11px] text-[var(--color-text-muted)]">
                {AREA_TICKET_LABEL[t.area]} · {t.asignadoANombre ?? "toda el área"}
              </span>
              {t.soporteCaso && (
                <span
                  className="rounded-full border border-[var(--color-border)] px-2 py-0.5 text-[11px] text-[var(--color-text-muted)]"
                  title="El caso de la mesa de Soporte del que nació este reclamo"
                >
                  Caso de Soporte: {t.soporteCaso.titulo}
                  {t.soporteCaso.estado !== "ABIERTO" ? " (cerrado)" : ""}
                </span>
              )}
              {!editing && (
                <div className="ml-auto flex items-center gap-1">
                  <button
                    type="button"
                    onClick={startEdit}
                    className="flex items-center gap-1 rounded-md px-2 py-1 text-[12px] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-card-hover)] hover:text-[var(--color-text-primary)]"
                  >
                    <Pencil size={13} /> Editar
                  </button>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="flex items-center gap-1 rounded-md px-2 py-1 text-[12px] text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 size={13} /> Eliminar
                    </button>
                  )}
                </div>
              )}
            </div>

            {editing ? (
              <div className="space-y-2">
                <input value={editTitulo} onChange={(e) => setEditTitulo(e.target.value)} maxLength={200} placeholder="Título" className={inputClass} />
                <select value={editPrioridad} onChange={(e) => setEditPrioridad(e.target.value as TicketPrioridad)} className={`${inputClass} w-auto`}>
                  <option value="BAJA">Baja</option>
                  <option value="MEDIA">Media</option>
                  <option value="ALTA">Alta</option>
                </select>
              </div>
            ) : (
              <>
                <h1 className="font-display text-xl font-bold text-[var(--color-text-primary)]">{t.titulo}</h1>
                <p className="mt-1 text-[12px] text-[var(--color-text-muted)]">
                  Abierto por {t.creadoPorNombre ?? "—"} · {fmtFecha(t.createdAt)} ·{" "}
                  <Link to={`/projects/${t.projectId}`} className="text-[var(--color-accent)] hover:underline" onClick={onClose}>
                    Ver proyecto →
                  </Link>
                </p>
              </>
            )}
          </div>

          {editing ? (
            <div className="space-y-2">
              <textarea value={editDescripcion} onChange={(e) => setEditDescripcion(e.target.value)} rows={4} maxLength={4000} placeholder="Descripción" className={`${inputClass} resize-none`} />
              <div className="flex justify-end gap-2">
                <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>Cancelar</Button>
                <Button size="sm" loading={guardarEdit.isPending} disabled={guardarEdit.isPending || editTitulo.trim().length === 0 || editDescripcion.trim().length === 0} onClick={() => guardarEdit.mutate()}>
                  Guardar cambios
                </Button>
              </div>
            </div>
          ) : (
            <p className="whitespace-pre-wrap rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] p-3 text-sm text-[var(--color-text-primary)]">
              {t.descripcion}
            </p>
          )}

          {/* Confirmación de borrado */}
          {confirmDelete && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-500/40 bg-red-500/10 p-3">
              <span className="text-sm text-[var(--color-text-primary)]">¿Eliminar este ticket? Esta acción lo saca del listado.</span>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>Cancelar</Button>
                <Button size="sm" loading={eliminar.isPending} disabled={eliminar.isPending} onClick={() => eliminar.mutate()}>Eliminar</Button>
              </div>
            </div>
          )}

          {/* Acciones */}
          {!cerrado && (
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] p-3">
              <label className="flex items-center gap-1.5 whitespace-nowrap text-[12px] text-[var(--color-text-muted)]">
                Área
                <select
                  value={areaElegida}
                  onChange={(e) => {
                    setArea(e.target.value as AreaTicket);
                    setPersona(null); // la persona elegida era de otra área
                  }}
                  className={`${inputClass} w-auto`}
                >
                  {(Object.keys(AREA_TICKET_LABEL) as AreaTicket[]).map((a) => (
                    <option key={a} value={a}>{AREA_TICKET_LABEL[a]}</option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-1.5 whitespace-nowrap text-[12px] text-[var(--color-text-muted)]">
                A cargo
                <select
                  value={personaElegida ?? ""}
                  onChange={(e) => setPersona(e.target.value || null)}
                  className={`${inputClass} w-auto`}
                >
                  <option value="">Toda el área</option>
                  {(personasQ.data ?? []).map((p) => (
                    <option key={p.id} value={p.id}>{p.nombre}</option>
                  ))}
                  {/* Quien lo tiene ahora, aunque no esté en la lista (cambió de rol). */}
                  {t.asignadoAId && personaElegida === t.asignadoAId && !(personasQ.data ?? []).some((p) => p.id === t.asignadoAId) && (
                    <option value={t.asignadoAId}>{t.asignadoANombre ?? "Asignado"}</option>
                  )}
                </select>
              </label>
              <Button variant="ghost" size="sm" loading={derivar.isPending} disabled={acting || !cambioAsignacion} onClick={() => derivar.mutate()}>
                Asignar
              </Button>
              <span className="mx-1 h-4 w-px bg-[var(--color-border)]" />
              {t.estado !== "EN_PROGRESO" && (
                <Button variant="ghost" size="sm" loading={enProgreso.isPending} disabled={acting} onClick={() => enProgreso.mutate()}>En progreso</Button>
              )}
              {!resuelto && (
                <Button size="sm" loading={resolver.isPending} disabled={acting} onClick={() => resolver.mutate()}>Resolver</Button>
              )}
              {resuelto && (
                <Button size="sm" loading={cerrar.isPending} disabled={acting} onClick={() => cerrar.mutate()}>Cerrar</Button>
              )}
            </div>
          )}

          {/* Comentarios */}
          <div className="space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[var(--color-text-muted)]">Conversación ({t.comentarios.length})</h3>
            {t.comentarios.length === 0 ? (
              <p className="text-sm text-[var(--color-text-muted)]">Sin comentarios todavía.</p>
            ) : (
              <div className="space-y-2">
                {t.comentarios.map((c) => (
                  <div key={c.id} className={`rounded-lg border p-3 ${c.esInterno ? "border-amber-500/30 bg-amber-500/5" : "border-[var(--color-border)] bg-[var(--color-bg-card)]"}`}>
                    <div className="mb-1 flex items-center gap-2 text-[11px] text-[var(--color-text-muted)]">
                      <span className="font-medium text-[var(--color-text-secondary)]">{c.autorNombre ?? "—"}</span>
                      <span>{fmtFecha(c.createdAt)}</span>
                      {c.esInterno && <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-amber-300">interno</span>}
                    </div>
                    <p className="whitespace-pre-wrap text-sm text-[var(--color-text-primary)]">{c.contenido}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Nuevo comentario */}
            {!cerrado && canComment && (
              <div className="space-y-2">
                <textarea value={comentario} onChange={(e) => setComentario(e.target.value)} rows={2} maxLength={4000} placeholder="Escribí un comentario…" className={`${inputClass} resize-none`} />
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-[12px] text-[var(--color-text-secondary)]">
                    <input type="checkbox" checked={esInterno} onChange={(e) => setEsInterno(e.target.checked)} />
                    Nota interna (el cliente no la ve)
                  </label>
                  <Button size="sm" loading={comentar.isPending} disabled={comentar.isPending || comentario.trim().length === 0} onClick={() => comentar.mutate()}>
                    Comentar
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </LargeModal>
  );
}
