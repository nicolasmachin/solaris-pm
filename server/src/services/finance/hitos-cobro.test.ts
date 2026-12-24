import assert from "node:assert/strict";
import { test } from "node:test";

import { infoCuota } from "./hitos-cobro.service.js";

const dia = (s: string) => new Date(`${s}T00:00:00.000Z`);
const iso = (d: Date | null | undefined) => d?.toISOString().slice(0, 10);

function previa(esEmpresa: boolean, hoy: string) {
  return infoCuota(
    { hitoCobro: "PREVIO_OBRA", createdAt: dia("2026-10-01"), projectId: "p" },
    { primerDiaObra: dia("2027-03-31"), ultimoDiaObra: null, obraTerminadaEn: null, habilitadoEn: null, esEmpresa },
    dia(hoy),
  );
}

test("previo a la obra: el residencial aparece 10 días antes y vence el primer día", () => {
  const c = previa(false, "2027-03-20");
  assert.deepEqual([iso(c?.listoDesde), iso(c?.venceEl), c?.listo], ["2027-03-21", "2027-03-31", false]);
});

test("previo a la obra: la empresa vence un mes antes y aparece 10 días antes de eso", () => {
  const c = previa(true, "2027-02-19");
  assert.deepEqual([iso(c?.listoDesde), iso(c?.venceEl), c?.listo, c?.vencida], ["2027-02-19", "2027-03-01", true, false]);
  assert.equal(previa(true, "2027-03-02")?.vencida, true);
});
