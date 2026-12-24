// Tests del balance de energía (generación contra consumo del año).
//   npm run test:balance-energia

import { strict as assert } from "node:assert";
import { test } from "node:test";

import { calcularBalanceEnergia } from "./balance-energia.js";
import type { ProposalData } from "./types.js";

const con = (factura: Partial<ProposalData["factura"]>, resto: Partial<ProposalData> = {}) =>
  ({ variante: "RESIDENCIAL", factura: { tarifa: "Triple", ...factura }, ...resto }) as unknown as ProposalData;

test("sin consumo cargado, o en cero, no hay balance", () => {
  assert.equal(calcularBalanceEnergia(con({}), 9600), null);
  assert.equal(calcularBalanceEnergia(con({ consumoAnualKwh: 0 }), 9600), null);
});
test("genera menos de lo que consume → cumple", () => {
  const b = calcularBalanceEnergia(con({ consumoAnualKwh: 12000 }), 9600);
  assert.equal(b?.porcentaje, 80);
  assert.equal(b?.superaConsumo, false);
});
test("igual a lo que consume → cumple", () =>
  assert.equal(calcularBalanceEnergia(con({ consumoAnualKwh: 9600 }), 9600)?.superaConsumo, false));
test("genera más de lo que consume → avisa", () =>
  assert.equal(calcularBalanceEnergia(con({ consumoAnualKwh: 8000 }), 9600)?.superaConsumo, true));
test("suscriptor no tiene esa condición", () =>
  assert.equal(
    calcularBalanceEnergia(con({ consumoAnualKwh: 8000 }, { variante: "EMPRESA", regimen: "SUSCRIPTOR" }), 9600),
    null,
  ));
