// Tests del ahorro en empresas con la tarifa real de UTE.
//   npm run test:proposal-empresa
//
// El caso es Vindeluz (LEAD-2026-811): Gran Consumidor en 6,4 kV, 590 kWp. Los
// valores esperados son los de la propuesta que validó Nicolás el 23-dic-2026.

import { strict as assert } from "node:assert";
import { test } from "node:test";

import { calculate } from "./calculator.js";
import { nombreTarifa, precioEnergiaEvitada, regimenDeducido } from "./tarifas-ute.js";
import { defaultsFixture } from "./test-fixtures.js";
import type { ProposalData } from "./types.js";

const vindeluz: ProposalData = {
  variante: "EMPRESA",
  cliente: { nombre: "Vindeluz S.A.", dirigidoA: "Estimados,", ciudad: "Montevideo" },
  factura: {
    pagaMensualPesos: 1_365_000,
    tarifa: "Triple",
    suministro: "trifásico",
    potenciaContratadaKw: 600,
    tarifaUte: "GC2",
    tensionKv: 6.4,
  },
  techo: { descripcion: "Naves de chapa", tamanoM2: 3000 },
  cotizacion: {
    distanciaInstalacionKm: 10,
    cotizacionDolar: 41,
    markupPorcentaje: 15,
    plazoEntrega: "a coordinar",
  },
  sistema: {
    cantidadPaneles: 1000,
    potenciaPanelW: 590,
    marcaPaneles: "Resun",
    potenciaInversorKw: 150,
    cantidadInversores: 4,
    marcaInversor: "Growatt",
    tipoMontaje: "Chapa",
  },
  fecha: "2026-12-23",
  itemsAdicionales: [],
};
const conFactura = (f: Partial<ProposalData["factura"]>): ProposalData => ({
  ...vindeluz,
  factura: { ...vindeluz.factura, ...f },
});

test("Vindeluz: 872.610 kWh y 354.800 pesos por mes (26 % de la factura)", () => {
  const r = calculate(vindeluz, defaultsFixture);
  const a = r.ahorroEmpresa!;
  assert.ok(Math.abs(a.autoconsumoKwh + a.inyeccionKwh - 872_610) < 1);
  assert.ok(Math.abs(r.ahorroMensualPesos - 354_848) < 5, `ahorro ${r.ahorroMensualPesos}`);
  assert.equal(Math.round((r.ahorroMensualPesos / 1_365_000) * 100), 26);
  assert.equal(a.regimen, "SUSCRIPTOR");
});

test("sin tarifa real sigue el cálculo de siempre", () => {
  const r = calculate(conFactura({ tarifaUte: undefined }), defaultsFixture);
  assert.equal(r.ahorroEmpresa, undefined);
  assert.equal(r.ahorroMensualPesos, 590_000 * defaultsFixture.factorAhorroTriple);
});

test("una residencial ignora la tarifa de empresa", () => {
  const r = calculate({ ...vindeluz, variante: "RESIDENCIAL" }, defaultsFixture);
  assert.equal(r.ahorroEmpresa, undefined);
});

test("microgeneración: lo inyectado vale el precio de energía de la tarifa", () => {
  const r = calculate({ ...vindeluz, regimen: "MICRO" }, defaultsFixture);
  assert.equal(r.ahorroEmpresa!.precioInyeccionPesos, 4.441);
});

test("autoconsumo y precio de inyección cargados a mano pisan los defaults", () => {
  const r = calculate(
    { ...vindeluz, autoconsumoPorcentaje: 60, precioInyeccionPesos: 0 },
    defaultsFixture,
  );
  assert.ok(Math.abs(r.ahorroMensualPesos - ((872_610 * 0.6 * 4.441) / 12) * 1.22) < 5);
});

test("no se autoconsume más que el consumo anual", () => {
  const r = calculate(conFactura({ consumoAnualKwh: 100_000 }), defaultsFixture);
  assert.equal(r.ahorroEmpresa!.autoconsumoKwh, 100_000);
});

test("régimen deducido: media tensión, o más de 150 kW de lo que limite primero", () => {
  const baja = (cantidadPaneles: number, cantidadInversores: number) =>
    regimenDeducido({
      factura: { tarifaUte: "MC1" },
      sistema: { ...vindeluz.sistema, cantidadPaneles, cantidadInversores },
    });
  assert.equal(regimenDeducido({ factura: { tarifaUte: "MC2" }, sistema: {} }), "SUSCRIPTOR");
  assert.equal(baja(1000, 2), "SUSCRIPTOR");
  assert.equal(baja(1000, 1), "MICRO"); // limita el inversor: 150 kW justos
  assert.equal(baja(200, 2), "MICRO"); // limitan los paneles: 118 kWp
});

test("General Simple: el ahorro sale primero del tramo caro", () => {
  assert.equal(precioEnergiaEvitada("GS", 500, 3000), 6.473);
  assert.equal(precioEnergiaEvitada("GS", 500, 800), 5.64);
  assert.equal(precioEnergiaEvitada("GS", 500), 5.64);
});

test("nombre de la tarifa como sale en la propuesta", () => {
  assert.equal(nombreTarifa("GC2", 6.4), "Grandes Consumidores GC2 (media tensión, 6,4 kV)");
  assert.equal(nombreTarifa("MC1"), "Medianos Consumidores MC1 (baja tensión)");
});
