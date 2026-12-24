import { Button } from "../ui/Button";
import { ComisionB2BPanel } from "./ComisionB2BPanel";
import { NumeroOpcional, RegimenField, SupuestosAhorroFields, TarifaEmpresaFields } from "./EmpresaSuministroFields";
import { InversoresDistintosField } from "./InversoresDistintosField";
import { listaInversoresDistintos, sincronizarSistemaInversores } from "../../lib/inversores";
import { saludoDePropuesta } from "../../lib/salutation";
import { NumberField, SelectField, TextAreaField, TextField } from "./fields";
import {
  isFlaggedValue,
  type ProposalDefaultsData,
  type ProposalDraftData,
  type ProposalItemAdicional,
} from "../../types/proposals-v2";

const SUB = "mb-2 mt-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-text-muted)]";
const GRID = "grid grid-cols-1 gap-3 sm:grid-cols-2";
const labelCls = "mb-1 block text-xs font-medium text-[var(--color-text-secondary)]";

function newItem(): ProposalItemAdicional {
  return { id: crypto.randomUUID(), nombre: "", descripcion: "", precioSinIvaUsd: 0, potenciaW: undefined };
}

export function ProposalForm({
  data,
  onChange,
  defaults,
  errors,
  leadId,
  savedTick,
}: {
  data: ProposalDraftData;
  onChange: (next: ProposalDraftData) => void;
  defaults: ProposalDefaultsData;
  errors: Record<string, string>;
  // Para el explicativo de comisión del cotizador B2B, que lee el desglose del
  // servidor y se refresca con cada autosave confirmado.
  leadId: string;
  savedTick: number;
}) {
  const esEmpresa = data.variante === "EMPRESA";
  // El saludo de la carta se deriva del nombre (en B2B, del contacto); no es un
  // campo editable.
  const saludo = (cliente: ProposalDraftData["cliente"], empresa: ProposalDraftData["empresa"]) =>
    saludoDePropuesta(data.variante, cliente.nombre, empresa?.contactoNombre, empresa?.razonSocial);
  const setCliente = (p: Partial<ProposalDraftData["cliente"]>) => {
    const cliente = { ...data.cliente, ...p };
    cliente.dirigidoA = saludo(cliente, data.empresa);
    onChange({ ...data, cliente });
  };
  const setEmpresa = (p: Partial<ProposalDraftData["empresa"]>) => {
    const empresa = { ...data.empresa, ...p };
    onChange({ ...data, empresa, cliente: { ...data.cliente, dirigidoA: saludo(data.cliente, empresa) } });
  };
  const setFactura = (p: Partial<ProposalDraftData["factura"]>) => onChange({ ...data, factura: { ...data.factura, ...p } });
  const setTecho = (p: Partial<ProposalDraftData["techo"]>) => onChange({ ...data, techo: { ...data.techo, ...p } });
  const setCotiz = (p: Partial<ProposalDraftData["cotizacion"]>) => onChange({ ...data, cotizacion: { ...data.cotizacion, ...p } });
  const setSistema = (p: Partial<ProposalDraftData["sistema"]>) => onChange({ ...data, sistema: { ...data.sistema, ...p } });

  const canOverride = (key: string): boolean => {
    const v = defaults[key];
    return v && isFlaggedValue(v) ? v.asesorCanOverride : true;
  };
  const fixedHint = (key: string) => (canOverride(key) ? undefined : "Fijado por administración");

  // Inversores. Por defecto se ve UN inversor (marca + potencia). "+ Agregar
  // inversor" pasa a la lista (una fila por inversor); la lista manda con 2 o
  // más elementos, y al quitar hasta quedar uno se vuelve a la vista simple.
  const conLista = listaInversoresDistintos(data.sistema) !== null;
  // Borradores de antes con N inversores iguales y sin lista: se respetan tal
  // cual (mismo precio) y se muestra el campo Cantidad heredado. Recién al tocar
  // "+ Agregar inversor" pasan a la lista.
  const cantidadHeredada = !conLista && (data.sistema.cantidadInversores ?? 1) > 1;
  const agregarInversor = () => {
    const actual = { marca: data.sistema.marcaInversor, potenciaKw: data.sistema.potenciaInversorKw };
    // Los que ya había (N iguales, o uno) + uno nuevo con la misma marca y sin
    // potencia, para que se cargue la suya.
    const n = Math.max(1, data.sistema.cantidadInversores ?? 1);
    const inversores = [
      ...Array.from({ length: n }, () => ({ ...actual })),
      { marca: data.sistema.marcaInversor, potenciaKw: 0 },
    ];
    setSistema(sincronizarSistemaInversores({ ...data.sistema, inversores }));
  };

  const setItems = (items: ProposalItemAdicional[]) => onChange({ ...data, itemsAdicionales: items });
  const updateItem = (id: string, p: Partial<ProposalItemAdicional>) =>
    setItems(data.itemsAdicionales.map((it) => (it.id === id ? { ...it, ...p } : it)));

  return (
    <div className="space-y-8">
      {/* 1 · Cliente */}
      <section id="seccion-cliente" className="scroll-mt-28">
        <h2 className={H2}>Cliente</h2>
        <div className={GRID}>
          <TextField label="Nombre" value={data.cliente.nombre} onChange={(v) => setCliente({ nombre: v })} error={errors["cliente.nombre"]} />
          <TextField label="Ciudad" value={data.cliente.ciudad} onChange={(v) => setCliente({ ciudad: v })} error={errors["cliente.ciudad"]} />
          <div className="block">
            <span className={labelCls}>Saludo de la carta</span>
            <div className="w-full rounded-md border border-dashed border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 py-2 text-sm text-[var(--color-text-primary)]">
              {saludo(data.cliente, data.empresa)}
            </div>
            <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
              {esEmpresa ? "Se arma solo con el contacto de la empresa (sin contacto, va al directorio)." : "Se arma solo con el nombre de arriba."}
            </p>
          </div>
          <label className="block">
            <span className={labelCls}>Fecha de la propuesta</span>
            <input
              type="date"
              className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg-app)] px-3 py-2 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent)]"
              value={data.fecha}
              onChange={(e) => onChange({ ...data, fecha: e.target.value })}
            />
          </label>
        </div>
      </section>

      {/* 1.b · Datos de la empresa (solo cotizador B2B) */}
      {esEmpresa ? (
        <section id="seccion-empresa" className="scroll-mt-28">
          <h2 className={H2}>Datos de la empresa</h2>
          <div className={GRID}>
            <TextField label="Razón social" value={data.empresa.razonSocial} onChange={(v) => setEmpresa({ razonSocial: v })} error={errors["empresa.razonSocial"]} />
            <TextField label="RUT" value={data.empresa.rut} onChange={(v) => setEmpresa({ rut: v })} placeholder="21 0012 3456 78" error={errors["empresa.rut"]} />
            <TextField label="Contacto (opcional)" value={data.empresa.contactoNombre} onChange={(v) => setEmpresa({ contactoNombre: v })} placeholder="Nombre de quien recibe la propuesta" />
            <TextField label="Cargo (opcional)" value={data.empresa.contactoCargo} onChange={(v) => setEmpresa({ contactoCargo: v })} placeholder="Gerente de operaciones" />
          </div>

          <p className={SUB}>Régimen de conexión</p>
          <RegimenField data={data} onChange={onChange} />
        </section>
      ) : null}

      {/* 2 · Datos técnicos (incluye factura/consumo) */}
      <section id="seccion-tecnicos" className="scroll-mt-28">
        <h2 className={H2}>Datos técnicos del sistema</h2>

        <p className={SUB}>Factura / consumo actual</p>
        <div className={GRID}>
          <NumberField label="Paga por mes ($)" value={data.factura.pagaMensualPesos} onChange={(v) => setFactura({ pagaMensualPesos: v })} min={0} error={errors["factura.pagaMensualPesos"]} />
          {esEmpresa ? (
            <TarifaEmpresaFields data={data} onChange={onChange} error={errors["factura.tarifaUte"]} />
          ) : (
            <SelectField label="Tarifa" value={data.factura.tarifa} options={["Simple", "Doble", "Triple"] as const} onChange={(v) => setFactura({ tarifa: v })} />
          )}
          <SelectField label="Suministro" value={data.factura.suministro} options={["monofásico", "trifásico"] as const} onChange={(v) => setFactura({ suministro: v })} />
          <NumberField label="Potencia contratada (kW)" value={data.factura.potenciaContratadaKw} onChange={(v) => setFactura({ potenciaContratadaKw: v })} min={0} step={0.1} error={errors["factura.potenciaContratadaKw"]} />
          {esEmpresa ? null : (
            <NumeroOpcional
              label="Consumo anual (kWh, opcional)"
              valor={data.factura.consumoAnualKwh}
              onChange={(consumoAnualKwh) => setFactura({ consumoAnualKwh })}
              step={1}
              hint="La suma de los últimos 12 meses. Arriba compara lo que genera el sistema con lo que consume."
            />
          )}
        </div>

        {esEmpresa ? (
          <>
            <p className={SUB}>Supuestos del ahorro</p>
            <div className={GRID}>
              <SupuestosAhorroFields data={data} onChange={onChange} defaults={defaults} />
            </div>
          </>
        ) : null}

        <p className={SUB}>Sistema</p>
        <div className={GRID}>
          <NumberField label="Cantidad de paneles" value={data.sistema.cantidadPaneles} onChange={(v) => setSistema({ cantidadPaneles: v })} min={1} error={errors["sistema.cantidadPaneles"]} />
          <NumberField label="Potencia por panel (W)" value={data.sistema.potenciaPanelW} onChange={(v) => setSistema({ potenciaPanelW: v })} min={0} disabled={!canOverride("potenciaPanelWDefault")} hint={fixedHint("potenciaPanelWDefault")} error={errors["sistema.potenciaPanelW"]} />
          <TextField label="Marca de paneles" value={data.sistema.marcaPaneles} onChange={(v) => setSistema({ marcaPaneles: v })} disabled={!canOverride("marcaPanelesDefault")} hint={fixedHint("marcaPanelesDefault")} error={errors["sistema.marcaPaneles"]} />
          {conLista ? null : (
            <>
              <TextField label="Marca de inversor" value={data.sistema.marcaInversor} onChange={(v) => setSistema({ marcaInversor: v })} disabled={!canOverride("marcaInversorDefault")} hint={fixedHint("marcaInversorDefault")} error={errors["sistema.marcaInversor"]} />
              <NumberField label="Potencia inversor (kW)" value={data.sistema.potenciaInversorKw} onChange={(v) => setSistema({ potenciaInversorKw: v })} min={0} step={0.1} hint={cantidadHeredada ? "Por inversor, no el total." : undefined} error={errors["sistema.potenciaInversorKw"]} />
              {cantidadHeredada ? (
                <NumberField label="Cantidad de inversores" value={data.sistema.cantidadInversores ?? 1} onChange={(v) => setSistema({ cantidadInversores: Math.max(1, Math.trunc(v) || 1) })} min={1} step={1} hint="Borrador armado con varios inversores iguales: se mantiene así. Con 1 vuelve a la vista de un inversor." error={errors["sistema.cantidadInversores"]} />
              ) : null}
            </>
          )}
          <TextField label="Tipo de montaje" value={data.sistema.tipoMontaje} onChange={(v) => setSistema({ tipoMontaje: v })} placeholder="Techo chapa / teja / suelo…" error={errors["sistema.tipoMontaje"]} />
        </div>

        {conLista ? (
          <InversoresDistintosField
            sistema={data.sistema}
            onChange={(sistema) => onChange({ ...data, sistema })}
            marcaEditable={canOverride("marcaInversorDefault")}
            error={Boolean(errors["sistema.inversores"])}
          />
        ) : (
          <button
            type="button"
            onClick={agregarInversor}
            className="mt-2 inline-flex items-center gap-1 rounded border border-dashed border-[var(--color-border)] px-2 py-1 text-xs font-semibold text-[var(--color-text-secondary)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
            title="Para cotizar más de un inversor: iguales o de distinta marca o potencia"
          >
            + Agregar inversor
          </button>
        )}

        <p className={SUB}>Techo</p>
        <div className={GRID}>
          <TextField label="Descripción del techo" value={data.techo.descripcion} onChange={(v) => setTecho({ descripcion: v })} error={errors["techo.descripcion"]} />
          <NumberField label="Tamaño (m²)" value={data.techo.tamanoM2} onChange={(v) => setTecho({ tamanoM2: v })} min={0} error={errors["techo.tamanoM2"]} />
        </div>
      </section>

      {/* 3 · Cotización A */}
      <section id="seccion-cotizacion" className="scroll-mt-28">
        <h2 className={H2}>Cotización base (Variante A)</h2>
        <div className={GRID}>
          <NumberField label="Cotización dólar" value={data.cotizacion.cotizacionDolar} onChange={(v) => setCotiz({ cotizacionDolar: v })} min={0} step={0.1} disabled={!canOverride("cotizacionDolarDefault")} hint={fixedHint("cotizacionDolarDefault")} error={errors["cotizacion.cotizacionDolar"]} />
          <NumberField label="Markup (%)" value={data.cotizacion.markupPorcentaje} onChange={(v) => setCotiz({ markupPorcentaje: v })} min={0} max={100} step={1} disabled={!canOverride("markupPorcentajeDefault")} hint={fixedHint("markupPorcentajeDefault")} error={errors["cotizacion.markupPorcentaje"]} />
          <NumberField label="Distancia instalación (km)" value={data.cotizacion.distanciaInstalacionKm} onChange={(v) => setCotiz({ distanciaInstalacionKm: v })} min={0} disabled={!canOverride("distanciaInstalacionKmDefault")} hint={fixedHint("distanciaInstalacionKmDefault")} error={errors["cotizacion.distanciaInstalacionKm"]} />
          <TextField label="Plazo de entrega" value={data.cotizacion.plazoEntrega} onChange={(v) => setCotiz({ plazoEntrega: v })} placeholder="6 a 8 semanas" error={errors["cotizacion.plazoEntrega"]} />
        </div>
        <p className="mt-2 text-[11px] text-[var(--color-text-muted)]">El precio final se calcula automáticamente a partir de estos datos.</p>
        {esEmpresa ? <ComisionB2BPanel leadId={leadId} savedTick={savedTick} /> : null}
      </section>

      {/* 4 · Ítems adicionales (Variante B) */}
      <section id="seccion-items" className="scroll-mt-28">
        <h2 className={H2}>Ítems adicionales (Variante B)</h2>
        {data.itemsAdicionales.length === 0 ? (
          <p className="mb-3 text-sm text-[var(--color-text-muted)]">
            Sin ítems adicionales. La propuesta muestra solo la Variante A. Agregá un ítem (por ej. baterías) para activar la Variante B.
          </p>
        ) : (
          <div className="mb-3 space-y-3">
            {data.itemsAdicionales.map((it) => (
              <div key={it.id} className="rounded-lg border border-[var(--color-border)] p-3">
                <div className={GRID}>
                  <TextField label="Nombre" value={it.nombre} onChange={(v) => updateItem(it.id, { nombre: v })} />
                  <NumberField label="Precio (USD, sin IVA)" value={it.precioSinIvaUsd} onChange={(v) => updateItem(it.id, { precioSinIvaUsd: v })} min={0} />
                  <TextField label="Descripción" value={it.descripcion} onChange={(v) => updateItem(it.id, { descripcion: v })} />
                  <NumberField label="Potencia (W, opcional)" value={it.potenciaW ?? 0} onChange={(v) => updateItem(it.id, { potenciaW: v || undefined })} min={0} />
                </div>
                <div className="mt-2 flex justify-end">
                  <Button size="sm" variant="ghost" onClick={() => setItems(data.itemsAdicionales.filter((x) => x.id !== it.id))}>
                    Quitar
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
        <Button size="sm" variant="secondary" onClick={() => setItems([...data.itemsAdicionales, newItem()])}>
          Agregar ítem
        </Button>
      </section>

      {/* 5 · Financiación (read-only) */}
      <section id="seccion-financiacion" className="scroll-mt-28">
        <h2 className={H2}>Financiación</h2>
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4 text-sm text-[var(--color-text-secondary)]">
          Las cuotas de financiación (24, 36 y 60 meses) se calculan automáticamente sobre el total y aparecen en la propuesta. No requiere datos adicionales del asesor.
        </div>
      </section>

      {/* 6 · Notas */}
      <section id="seccion-notas" className="scroll-mt-28">
        <h2 className={H2}>Notas del asesor</h2>
        <TextAreaField label="Notas (opcional)" value={data.notas} onChange={(v) => onChange({ ...data, notas: v })} placeholder="Notas internas o aclaraciones para el cliente…" />
      </section>
    </div>
  );
}

const H2 = "mb-3 text-sm font-bold uppercase tracking-wide text-[var(--color-text-primary)]";
