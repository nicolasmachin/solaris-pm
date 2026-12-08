import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";

import {
  aprobarReservaCargador,
  cancelarReservaCargador,
  DIAS_CORTOS,
  describirFecha,
  mayuscula,
  getConfigCargadores,
  getReservasCargadores,
  guardarConfigCargadores,
  rechazarReservaCargador,
  type ConfigCargadores,
  type EstadoGoogleCargadores,
  type FranjaCargadorConfig,
  type ReservaCargador,
} from "../api/cargadores.api";
import type { ProjectVideo } from "../api/videos.api";
import { ProjectVideoPlayer } from "../components/videos/ProjectVideoPlayer";
import { Button } from "../components/ui/Button";
import { Spinner } from "../components/ui/Spinner";
import { usePermission } from "../hooks/usePermission";

/**
 * Gestión de la agenda pública de cargadores (Admin → Agenda de cargadores,
 * /admin?tab=cargadores): las reservas que
 * dejaron los clientes y la configuración de qué días y franjas se ofrecen.
 * Cada pedido entra como solicitud con su video; al aprobarlo se le confirma
 * al cliente por mail y se anota en el Calendario de obras.
 */

const ORDEN_DIAS = [1, 2, 3, 4, 5, 6, 0];

const ESTADO_LABEL: Record<ReservaCargador["estado"], { texto: string; color: string }> = {
  PENDIENTE: { texto: "Para aprobar", color: "#E0A020" },
  CONFIRMADA: { texto: "Confirmada", color: "#12B5CB" },
  A_CONFIRMAR: { texto: "Fuera de zona: coordinar fecha", color: "#E07A20" },
  RECHAZADA: { texto: "Rechazada", color: "#D93025" },
  CANCELADA: { texto: "Cancelada", color: "#9AA0A6" },
};

const URL_PUBLICA = `${window.location.origin}/carga`;

export function AgendaCargadores() {
  const puedeEditar = usePermission("OPERACIONES", "EDIT");
  const [verCerradas, setVerCerradas] = useState(false);
  const reservasQ = useQuery({
    queryKey: ["cargadores-reservas", verCerradas],
    queryFn: () => getReservasCargadores(verCerradas),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-bold text-[var(--color-text-primary)]">Agenda de cargadores</h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Lo que reservan los clientes desde la página pública.{" "}
            <a href={URL_PUBLICA} target="_blank" rel="noreferrer" className="text-[var(--color-accent)] hover:underline">
              Abrir la página
            </a>{" "}
            <button
              type="button"
              className="text-xs text-[var(--color-text-muted)] hover:underline"
              onClick={() => {
                void navigator.clipboard.writeText(URL_PUBLICA);
                toast.success("Enlace copiado");
              }}
            >
              (copiar enlace)
            </button>
          </p>
        </div>
      </div>

      <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">Reservas</h2>
          <label className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
            <input type="checkbox" checked={verCerradas} onChange={(e) => setVerCerradas(e.target.checked)} />
            Ver rechazadas y canceladas
          </label>
        </div>
        {reservasQ.isLoading ? (
          <Spinner />
        ) : (reservasQ.data ?? []).length === 0 ? (
          <p className="text-sm text-[var(--color-text-muted)]">Todavía no hay reservas.</p>
        ) : (
          <div className="divide-y divide-[var(--color-border)]">
            {reservasQ.data!.map((r) => (
              <FilaReserva key={r.id} r={r} puedeEditar={puedeEditar} />
            ))}
          </div>
        )}
      </section>

      <ConfigPanel puedeEditar={puedeEditar} />
    </div>
  );
}

function FilaReserva({ r, puedeEditar }: { r: ReservaCargador; puedeEditar: boolean }) {
  const qc = useQueryClient();
  const [verVideo, setVerVideo] = useState(false);
  const refrescar = () => {
    qc.invalidateQueries({ queryKey: ["cargadores-reservas"] });
    qc.invalidateQueries({ queryKey: ["cargadores-config"] });
    qc.invalidateQueries({ queryKey: ["agenda-eventos"] });
  };
  const errorDe = (e: unknown, def: string) =>
    (e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? def;
  const cancelar = useMutation({
    mutationFn: () => cancelarReservaCargador(r.id),
    onSuccess: () => {
      toast.success("Reserva cancelada");
      refrescar();
    },
    onError: (e) => toast.error(errorDe(e, "No se pudo cancelar")),
  });
  const aprobar = useMutation({
    mutationFn: () => aprobarReservaCargador(r.id),
    onSuccess: () => {
      toast.success("Aprobada: se le avisó al cliente y quedó en el Calendario de obras");
      refrescar();
    },
    onError: (e) => toast.error(errorDe(e, "No se pudo aprobar")),
  });
  const rechazar = useMutation({
    mutationFn: (motivo: string | null) => rechazarReservaCargador(r.id, motivo),
    onSuccess: () => {
      toast.success("Rechazada: se le avisó al cliente");
      refrescar();
    },
    onError: (e) => toast.error(errorDe(e, "No se pudo rechazar")),
  });
  const ocupado = cancelar.isPending || aprobar.isPending || rechazar.isPending;
  const est = ESTADO_LABEL[r.estado];
  const btn =
    "rounded-lg border border-[var(--color-border)] px-2 py-1 text-xs text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-card-hover)] disabled:opacity-50";

  return (
    <div className="flex flex-wrap items-start justify-between gap-3 py-3 text-sm">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="rounded-full px-2 py-0.5 text-[11px] font-medium"
            style={{ background: `${est.color}26`, color: est.color }}
          >
            {est.texto}
          </span>
          <span className="font-medium text-[var(--color-text-primary)]">
            {r.fecha ? `${mayuscula(describirFecha(r.fecha))}${r.horario ? ` · ${r.horario}` : ""}` : "Sin fecha"}
          </span>
        </div>
        <div className="mt-1 text-[var(--color-text-primary)]">
          {r.nombre} · {r.celular} · {r.email}
        </div>
        <div className="text-xs text-[var(--color-text-secondary)]">
          {r.direccion}, {r.localidad}, {r.departamento}
          {!r.enZona && " (fuera de zona)"}
        </div>
        <div className="text-xs text-[var(--color-text-secondary)]">
          {r.tieneCargador ? `Tiene cargador${r.modeloCargador ? `: ${r.modeloCargador}` : ""}` : "No tiene cargador"}
          {r.modeloAuto && ` · Auto: ${r.modeloAuto}`}
        </div>
        {r.notas && <div className="mt-1 text-xs italic text-[var(--color-text-muted)]">“{r.notas}”</div>}
        {r.estado === "RECHAZADA" && r.motivoRechazo && (
          <div className="mt-1 text-xs text-[var(--color-danger-text)]">Motivo: {r.motivoRechazo}</div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {r.video &&
          (r.video.processingStatus === "READY" ? (
            <button type="button" className={btn} onClick={() => setVerVideo(true)}>
              🎥 Ver video
            </button>
          ) : (
            <span className="text-xs text-[var(--color-text-muted)]">
              {r.video.processingStatus === "FAILED" ? "El video no se pudo procesar" : "Procesando video…"}
            </span>
          ))}
        {r.leadId && (
          <Link to={`/ventas?lead=${r.leadId}`} className="text-xs text-[var(--color-accent)] hover:underline">
            {r.leadCode ?? "Ver lead"}
          </Link>
        )}
        {puedeEditar && r.estado === "PENDIENTE" && (
          <button
            type="button"
            disabled={ocupado}
            onClick={() => {
              if (window.confirm(`¿Aprobar la instalación de ${r.nombre}? Se le manda la confirmación por mail.`))
                aprobar.mutate();
            }}
            className="rounded-lg bg-[var(--color-accent)] px-2 py-1 text-xs font-medium text-white disabled:opacity-50"
          >
            Aprobar
          </button>
        )}
        {puedeEditar && (r.estado === "PENDIENTE" || r.estado === "A_CONFIRMAR") && (
          <button
            type="button"
            disabled={ocupado}
            onClick={() => {
              const motivo = window.prompt(
                `¿Por qué se rechaza el pedido de ${r.nombre}? Se le manda por mail (podés dejarlo vacío).`,
              );
              if (motivo !== null) rechazar.mutate(motivo.trim() || null);
            }}
            className={btn}
          >
            Rechazar
          </button>
        )}
        {puedeEditar && r.estado === "CONFIRMADA" && (
          <button
            type="button"
            disabled={ocupado}
            onClick={() => {
              if (
                window.confirm(
                  `¿Cancelar la instalación de ${r.nombre}? Se libera el lugar y se saca del calendario. Al cliente no le llega mail: avisale vos.`,
                )
              )
                cancelar.mutate();
            }}
            className={btn}
          >
            Cancelar
          </button>
        )}
      </div>
      {verVideo && r.video && (
        <ProjectVideoPlayer
          video={
            {
              id: r.video.id,
              tipoVideo: "VISITA",
              descripcion: `Recorrido del cargador · ${r.nombre}`,
            } as ProjectVideo
          }
          onClose={() => setVerVideo(false)}
        />
      )}
    </div>
  );
}

function Fila({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[200px_1fr] sm:items-center">
      <span className="text-xs text-[var(--color-text-secondary)]">{label}</span>
      <div>{children}</div>
    </div>
  );
}

const inputCls =
  "rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-app)] px-2 py-1.5 text-sm text-[var(--color-text-primary)] disabled:opacity-60";

function ConfigPanel({ puedeEditar }: { puedeEditar: boolean }) {
  const qc = useQueryClient();
  const configQ = useQuery({ queryKey: ["cargadores-config"], queryFn: getConfigCargadores });
  const [c, setC] = useState<ConfigCargadores | null>(null);
  const [localidadesTxt, setLocalidadesTxt] = useState("");
  const [avisarTxt, setAvisarTxt] = useState("");
  const [bloqueadosTxt, setBloqueadosTxt] = useState("");

  useEffect(() => {
    const cfg = configQ.data?.config;
    if (!cfg) return;
    setC(cfg);
    setLocalidadesTxt(cfg.localidadesEnZona.map((l) => `${l.departamento}: ${l.localidad}`).join("\n"));
    setAvisarTxt(cfg.avisarA.join(", "));
    setBloqueadosTxt(cfg.diasBloqueados.map(aDiaMes).join(", "));
  }, [configQ.data]);

  const guardar = useMutation({
    mutationFn: (cfg: ConfigCargadores) => guardarConfigCargadores(cfg),
    onSuccess: () => {
      toast.success("Configuración guardada");
      qc.invalidateQueries({ queryKey: ["cargadores-config"] });
    },
    onError: () => toast.error("No se pudo guardar. Revisá los datos (mails, localidades)."),
  });

  if (!c) return <Spinner />;
  const dis = !puedeEditar;

  function setFranja(i: number, cambio: Partial<FranjaCargadorConfig>) {
    setC((prev) => prev && { ...prev, franjas: prev.franjas.map((f, k) => (k === i ? { ...f, ...cambio } : f)) });
  }
  function agregarFranja() {
    setC(
      (prev) =>
        prev && {
          ...prev,
          franjas: [
            ...prev.franjas,
            { id: crypto.randomUUID().slice(0, 8), nombre: "", dias: [1, 2, 3, 4, 5], horario: "", cupo: 1 },
          ],
        },
    );
  }
  function quitarFranja(i: number) {
    setC((prev) => prev && { ...prev, franjas: prev.franjas.filter((_, k) => k !== i) });
  }

  function enviar() {
    if (!c) return;
    const localidadesEnZona = localidadesTxt
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l) => {
        const [departamento, ...resto] = l.split(":");
        return { departamento: departamento.trim(), localidad: resto.join(":").trim() };
      })
      .filter((l) => l.departamento && l.localidad);
    const avisarA = avisarTxt
      .split(/[,\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const diasBloqueados = bloqueadosTxt
      .split(/[,\s]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map(aIso);
    if (c.franjas.some((f) => !f.nombre.trim() || !f.horario.trim())) {
      toast.error("Cada franja necesita un nombre y un horario");
      return;
    }
    if (diasBloqueados.some((d) => !d)) {
      toast.error("Las fechas bloqueadas van como día/mes, separadas por coma (ej. 12/12, 19/12)");
      return;
    }
    guardar.mutate({ ...c, localidadesEnZona, avisarA, diasBloqueados: diasBloqueados as string[] });
  }

  return (
    <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">Configuración</h2>
        <span className="text-xs text-[var(--color-text-muted)]">
          Hoy se ofrecen {configQ.data?.diasLibres ?? 0} días con lugar
        </span>
      </div>
      <div className="space-y-3 text-sm">
        <Fila label="Tomar reservas">
          <label className="flex items-center gap-2">
            <input type="checkbox" disabled={dis} checked={c.activa} onChange={(e) => setC({ ...c, activa: e.target.checked })} />
            <span className="text-[var(--color-text-secondary)]">
              {c.activa ? "Prendida: la página acepta reservas" : "Apagada: la página avisa que no se toman reservas"}
            </span>
          </label>
        </Fila>
        <Fila label="Franjas que se ofrecen">
          <div className="space-y-2">
            {c.franjas.length === 0 && (
              <p className="text-xs text-[var(--color-text-muted)]">Sin franjas no se ofrece ningún día.</p>
            )}
            {c.franjas.map((f, i) => (
              <div key={f.id} className="space-y-2 rounded-lg border border-[var(--color-border)] p-2">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    className={`${inputCls} w-40`}
                    disabled={dis}
                    placeholder="Nombre (ej. Tarde)"
                    value={f.nombre}
                    onChange={(e) => setFranja(i, { nombre: e.target.value })}
                  />
                  <input
                    className={`${inputCls} w-32`}
                    disabled={dis}
                    placeholder="ej. 17 a 20 h"
                    value={f.horario}
                    onChange={(e) => setFranja(i, { horario: e.target.value })}
                  />
                  <span className="text-xs text-[var(--color-text-secondary)]">cupo</span>
                  <input
                    type="number"
                    min={0}
                    max={10}
                    className={`${inputCls} w-16`}
                    disabled={dis}
                    value={f.cupo}
                    onChange={(e) => setFranja(i, { cupo: Number(e.target.value) || 0 })}
                  />
                  {!dis && (
                    <button
                      type="button"
                      onClick={() => quitarFranja(i)}
                      className="ml-auto text-xs text-[var(--color-text-muted)] hover:text-[var(--color-danger-text)]"
                    >
                      Quitar
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ORDEN_DIAS.map((d) => {
                    const sel = f.dias.includes(d);
                    return (
                      <button
                        key={d}
                        type="button"
                        disabled={dis}
                        onClick={() => setFranja(i, { dias: sel ? f.dias.filter((x) => x !== d) : [...f.dias, d] })}
                        className={`rounded-full border px-2.5 py-1 text-xs ${
                          sel
                            ? "border-[var(--color-accent)] bg-[var(--color-info-bg)] text-[var(--color-text-primary)]"
                            : "border-[var(--color-border)] text-[var(--color-text-muted)]"
                        }`}
                      >
                        {DIAS_CORTOS[d]}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            {!dis && (
              <button type="button" onClick={agregarFranja} className="text-xs text-[var(--color-accent)] hover:underline">
                + Agregar franja
              </button>
            )}
            <p className="text-xs text-[var(--color-text-muted)]">
              Cada franja se ofrece solo los días marcados. Cupo = cuántas instalaciones entran en esa franja por día
              (0 = no se ofrece).
            </p>
          </div>
        </Fila>
        <Fila label="Anticipación mínima (días)">
          <input
            type="number"
            min={0}
            max={60}
            className={`${inputCls} w-20`}
            disabled={dis}
            value={c.anticipacionDias}
            onChange={(e) => setC({ ...c, anticipacionDias: Number(e.target.value) || 0 })}
          />
        </Fila>
        <Fila label="Hasta cuántos días adelante">
          <input
            type="number"
            min={7}
            max={180}
            className={`${inputCls} w-20`}
            disabled={dis}
            value={c.horizonteDias}
            onChange={(e) => setC({ ...c, horizonteDias: Number(e.target.value) || 7 })}
          />
        </Fila>
        <Fila label="Calendario de Google">
          <CalendarioGoogle estado={configQ.data?.google} />
        </Fila>
        <Fila label="Días bloqueados">
          <input
            className={`${inputCls} w-full`}
            disabled={dis}
            placeholder="ej. 12/12, 19/12"
            value={bloqueadosTxt}
            onChange={(e) => setBloqueadosTxt(e.target.value)}
          />
        </Fila>
        <Fila label="Departamentos enteros en la zona">
          <input
            className={`${inputCls} w-full`}
            disabled={dis}
            value={c.departamentosEnZona.join(", ")}
            onChange={(e) =>
              setC({
                ...c,
                departamentosEnZona: e.target.value
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
          />
        </Fila>
        <Fila label="Otras localidades en la zona (una por línea, «Departamento: Localidad»)">
          <textarea
            rows={6}
            className={`${inputCls} w-full font-mono text-xs`}
            disabled={dis}
            value={localidadesTxt}
            onChange={(e) => setLocalidadesTxt(e.target.value)}
          />
        </Fila>
        <Fila label="Avisar cada pedido a (mails)">
          <input
            className={`${inputCls} w-full`}
            disabled={dis}
            placeholder="operaciones@voltia.com.uy, …"
            value={avisarTxt}
            onChange={(e) => setAvisarTxt(e.target.value)}
          />
        </Fila>
        {puedeEditar && (
          <div className="flex justify-end">
            <Button size="sm" onClick={enviar} disabled={guardar.isPending}>
              {guardar.isPending ? "Guardando…" : "Guardar"}
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}

/** "2026-12-12" → "12/12/2026". */
function aDiaMes(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${Number(d)}/${Number(m)}/${y}`;
}

/**
 * "12/12" o "12/12/2026" → "2026-12-12". Sin año toma el próximo 12/12 que
 * venga (en enero se bloquea diciembre de este año sin escribirlo). Devuelve
 * null si no es una fecha válida.
 */
function aIso(txt: string): string | null {
  const m = txt.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?$/);
  if (!m) return null;
  const d = Number(m[1]);
  const mes = Number(m[2]);
  const hoy = new Date();
  let y = m[3] ? Number(m[3]) : hoy.getFullYear();
  if (!m[3] && new Date(y, mes - 1, d) < new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())) y += 1;
  const f = new Date(Date.UTC(y, mes - 1, d));
  if (f.getUTCMonth() !== mes - 1 || f.getUTCDate() !== d) return null;
  return `${y}-${String(mes).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function CalendarioGoogle({ estado }: { estado?: EstadoGoogleCargadores }) {
  if (!estado) return null;
  if (estado.estado === "CONECTADO") {
    return (
      <span className="text-emerald-500">
        Conectado: cada instalación aprobada se anota en el calendario y lo que se agenda ahí a mano bloquea el día o
        la franja.
      </span>
    );
  }
  if (estado.estado === "ERROR") {
    return (
      <span className="text-red-500" title={estado.detalle}>
        Configurado, pero Google no contesta. Mientras tanto la agenda sigue sin el calendario.
      </span>
    );
  }
  return <span className="text-[var(--color-text-muted)]">Sin conectar.</span>;
}
