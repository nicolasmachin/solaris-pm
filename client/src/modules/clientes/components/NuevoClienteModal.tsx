import { useState } from "react";
import { toast } from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

import { crearClienteManual, type AltaManualCliente } from "../../../api/clientes.api";
import { LargeModal } from "../../../components/ui/LargeModal";
import { Button } from "../../../components/ui/Button";
import { DEPARTAMENTOS_UY } from "../constants";

function getApiErr(err: unknown): { code?: string; message?: string } {
  return (err as { response?: { data?: { code?: string; message?: string } } })?.response?.data ?? {};
}

const input =
  "w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg-app)] px-3 py-2 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-accent)] focus:outline-none";
const etiqueta = "mb-1 block font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]";

const VACIO = {
  nombre: "",
  departamento: "",
  ciudad: "",
  direccion: "",
  telefono: "",
  mail: "",
  potenciaKwp: "",
  fechaHabilitacion: "",
  habilitacionAproximada: false,
  fechaFinObra: "",
  asesorId: "",
};

/**
 * Alta a mano de un cliente ya instalado y habilitado: no es una venta ni una
 * obra nueva. Queda solo en Experiencia Solar, sin etapas ni trámite UTE y
 * fuera de las métricas. Ver server/src/services/clientes/alta-manual.service.ts.
 */
export function NuevoClienteModal({
  open,
  onClose,
  asesores,
}: {
  open: boolean;
  onClose: () => void;
  asesores: Array<{ id: string; nombre: string }>;
}) {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [f, setF] = useState(VACIO);
  const [duplicado, setDuplicado] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const hoy = new Date().toISOString().slice(0, 10);

  const set = <K extends keyof typeof VACIO>(k: K, v: (typeof VACIO)[K]) => {
    setF((x) => ({ ...x, [k]: v }));
    setDuplicado(null);
  };
  const completo = f.nombre.trim() && f.departamento && Number(f.potenciaKwp) > 0 && f.fechaHabilitacion;

  async function guardar(confirmarDuplicado = false) {
    setEnviando(true);
    try {
      const datos: AltaManualCliente = {
        nombre: f.nombre.trim(),
        departamento: f.departamento,
        ciudad: f.ciudad.trim() || null,
        direccion: f.direccion.trim() || null,
        telefono: f.telefono.trim() || null,
        mail: f.mail.trim() || null,
        potenciaKwp: Number(f.potenciaKwp),
        fechaHabilitacion: f.fechaHabilitacion,
        habilitacionAproximada: f.habilitacionAproximada,
        fechaFinObra: f.fechaFinObra || null,
        asesorId: f.asesorId || null,
        confirmarDuplicado,
      };
      const p = await crearClienteManual(datos);
      toast.success(`Cliente cargado: ${p.clientName} (${p.code})`);
      qc.invalidateQueries({ queryKey: ["clientes"] });
      setF(VACIO);
      onClose();
      navigate(`/clientes/${p.id}`);
    } catch (err) {
      const e = getApiErr(err);
      if (e.code === "POSIBLE_DUPLICADO") setDuplicado(e.message ?? "Ya hay un cliente parecido.");
      else toast.error(e.message ?? "No se pudo cargar el cliente");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <LargeModal open={open} onClose={onClose} ariaLabel="Nuevo cliente" size="wide">
      <div className="flex flex-col gap-4 overflow-y-auto p-5">
        <div>
          <h2 className="font-display text-xl font-bold text-[var(--color-text-primary)]">Nuevo cliente ya instalado</h2>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Para un cliente con la planta terminada y habilitada por UTE. No es una venta nueva: no tiene etapas ni
            trámite, y no cuenta en las métricas ni en los indicadores. Queda solo en Experiencia Solar, en la
            post-habilitación (E3).
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <label className="md:col-span-2">
            <span className={etiqueta}>Nombre del cliente *</span>
            <input className={input} value={f.nombre} onChange={(e) => set("nombre", e.target.value)} />
          </label>
          <label>
            <span className={etiqueta}>Departamento *</span>
            <select className={input} value={f.departamento} onChange={(e) => set("departamento", e.target.value)}>
              <option value="">Elegir…</option>
              {DEPARTAMENTOS_UY.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className={etiqueta}>Ciudad o localidad</span>
            <input className={input} value={f.ciudad} onChange={(e) => set("ciudad", e.target.value)} />
          </label>
          <label className="md:col-span-2">
            <span className={etiqueta}>Dirección</span>
            <input className={input} value={f.direccion} onChange={(e) => set("direccion", e.target.value)} />
          </label>
          <label>
            <span className={etiqueta}>Celular</span>
            <input className={input} value={f.telefono} onChange={(e) => set("telefono", e.target.value)} />
          </label>
          <label>
            <span className={etiqueta}>Mail</span>
            <input className={input} type="email" value={f.mail} onChange={(e) => set("mail", e.target.value)} />
          </label>
          <label>
            <span className={etiqueta}>Potencia instalada (kWp) *</span>
            <input className={input} type="number" min="0" step="0.01" value={f.potenciaKwp} onChange={(e) => set("potenciaKwp", e.target.value)} />
          </label>
          <label>
            <span className={etiqueta}>Asesor que lo vendió</span>
            <select className={input} value={f.asesorId} onChange={(e) => set("asesorId", e.target.value)}>
              <option value="">Sin asesor</option>
              {asesores.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nombre}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className={etiqueta}>Fecha de habilitación de UTE *</span>
            <input className={input} type="date" max={hoy} value={f.fechaHabilitacion} onChange={(e) => set("fechaHabilitacion", e.target.value)} />
            <span className="mt-1 flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
              <input type="checkbox" checked={f.habilitacionAproximada} onChange={(e) => set("habilitacionAproximada", e.target.checked)} />
              No sé el día exacto (es aproximada)
            </span>
          </label>
          <label>
            <span className={etiqueta}>Fin de la obra</span>
            <input className={input} type="date" max={f.fechaHabilitacion || hoy} value={f.fechaFinObra} onChange={(e) => set("fechaFinObra", e.target.value)} />
            <span className="mt-1 block text-xs text-[var(--color-text-muted)]">Si no se sabe, se toma la de habilitación.</span>
          </label>
        </div>

        <p className="text-xs text-[var(--color-text-muted)]">
          De la fecha de habilitación salen los mantenimientos, las encuestas de aniversario y el plan de granizo, y
          desde ahí la mesa de Soporte vigila la planta. La planta del inversor y los reportes mensuales se vinculan
          después, desde la ficha, como con cualquier cliente.
        </p>

        {duplicado && (
          <div className="rounded-lg border border-[var(--color-warning-text)] bg-[var(--color-warning-bg)] p-3 text-sm text-[var(--color-warning-text)]">
            {duplicado}
          </div>
        )}

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={enviando}>
            Cancelar
          </Button>
          {duplicado ? (
            <Button onClick={() => guardar(true)} disabled={enviando}>
              Es otro cliente: crearlo igual
            </Button>
          ) : (
            <Button onClick={() => guardar(false)} disabled={!completo || enviando}>
              {enviando ? "Guardando…" : "Cargar cliente"}
            </Button>
          )}
        </div>
      </div>
    </LargeModal>
  );
}
