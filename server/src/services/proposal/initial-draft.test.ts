// Tests de la fecha del documento. Runner builtin node:test:
//   npm run test:initial-draft
//
// El caso que motivó esto: el borrador es uno por lead y sobrevive entre
// versiones, así que su `fecha` quedaba clavada en la de la V1 y una V2
// emitida días después salía con la fecha vieja impresa en la portada.

import { strict as assert } from "node:assert";
import { test } from "node:test";

import { buildInitialDraftData, fechaVigente, mergeDraftData, todayIso } from "./initial-draft.js";

function sumarDias(iso: string, dias: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

test("una fecha vencida se corrige al día de emisión", () => {
  assert.equal(fechaVigente("2026-08-12"), todayIso());
  assert.equal(fechaVigente(sumarDias(todayIso(), -1)), todayIso());
});

test("la fecha de hoy se respeta tal cual", () => {
  const hoy = todayIso();
  assert.equal(fechaVigente(hoy), hoy);
});

test("una fecha futura se respeta: fechar hacia adelante es intencional", () => {
  const manana = sumarDias(todayIso(), 1);
  assert.equal(fechaVigente(manana), manana);
  const enUnMes = sumarDias(todayIso(), 30);
  assert.equal(fechaVigente(enUnMes), enUnMes);
});

test("sin fecha o con basura, cae al día de emisión", () => {
  for (const v of [undefined, null, "", "ayer", "12/08/2026", "2026-8-1"]) {
    assert.equal(fechaVigente(v as string | undefined), todayIso(), `entrada: ${String(v)}`);
  }
});

test("todayIso da la fecha de Uruguay, no la UTC", () => {
  // El servidor corre en UTC: desde las 21:00 local, un toISOString() pelado
  // adelanta el documento un día.
  const esperado = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Montevideo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  assert.equal(todayIso(), esperado);
  assert.match(todayIso(), /^\d{4}-\d{2}-\d{2}$/);
});

// El borrador se rearma con mergeDraftData cada vez que se abre o se toca por el
// conector: un campo opcional que no se copie ahí se borra solo.
test("mergeDraftData conserva los campos opcionales y saluda al directorio", () => {
  const base = buildInitialDraftData({}, { clientName: "Vindeluz S.A." } as never, "EMPRESA");
  const opcionales = {
    costos: { panelPrecioUnitario: 70 },
    regimen: "SUSCRIPTOR" as const,
    autoconsumoPorcentaje: 0,
    precioInyeccionPesos: 0,
    incluirBess: false,
    incluirFinanciacion: true,
  };
  const r = mergeDraftData(base, {
    ...opcionales,
    factura: { tarifaUte: "GC2", tensionKv: 6.4, consumoAnualKwh: 2_180_000 },
  });
  for (const [k, v] of Object.entries(opcionales)) assert.deepEqual(r[k as keyof typeof r], v, k);
  assert.equal(r.factura.tarifaUte, "GC2");
  assert.equal(r.factura.tensionKv, 6.4);
  assert.equal(r.factura.consumoAnualKwh, 2_180_000);
  assert.equal(r.cliente.dirigidoA, "Estimado Directorio de Vindeluz S.A.,");
});

test("lead de ampliación: el borrador arranca marcado y sin inversor en el costeo", () => {
  const d = buildInitialDraftData({}, { clientName: "Gabitto", ampliacionDeProjectId: "p1" });
  assert.equal(d.esAmpliacion, true);
  assert.equal(d.costos?.inversorCantidad, 0);
  // Y un borrador guardado antes lo conserva al completarse.
  const m = mergeDraftData(d, { sistema: { cantidadPaneles: 6 } });
  assert.equal(m.esAmpliacion, true);
  assert.equal(m.costos?.inversorCantidad, 0);
  // Un lead común no lo trae.
  const comun = buildInitialDraftData({}, { clientName: "Nuevo" });
  assert.equal(comun.esAmpliacion, undefined);
  assert.equal(comun.costos, undefined);
});
