import assert from "node:assert/strict";
import { test } from "node:test";

import { normalizarAltaManual } from "./alta-manual.service.js";

const hoy = new Date("2026-12-18T12:00:00Z");
const base = { nombre: " Juan Pérez ", departamento: "Canelones", potenciaKwp: 6.6, fechaHabilitacion: "2024-03-15" };

test("normaliza: la ciudad cae en el departamento y la obra termina el día de la habilitación", () => {
  const d = normalizarAltaManual(base, hoy);
  assert.equal(d.nombre, "Juan Pérez");
  assert.equal(d.ciudad, "Canelones");
  assert.equal(d.finObra.toISOString().slice(0, 10), "2024-03-15");
  assert.equal(d.habilitacionAproximada, false);
});

test("exige nombre, departamento, potencia y habilitación pasada; la obra no termina después", () => {
  assert.throws(() => normalizarAltaManual({ ...base, nombre: " " }, hoy), /nombre/);
  assert.throws(() => normalizarAltaManual({ ...base, departamento: "" }, hoy), /departamento/);
  assert.throws(() => normalizarAltaManual({ ...base, potenciaKwp: 0 }, hoy), /potencia/);
  assert.throws(() => normalizarAltaManual({ ...base, fechaHabilitacion: "" }, hoy), /habilitación/);
  assert.throws(() => normalizarAltaManual({ ...base, fechaHabilitacion: "2027-01-10" }, hoy), /futura/);
  assert.throws(() => normalizarAltaManual({ ...base, fechaFinObra: "2024-04-01" }, hoy), /después/);
  assert.equal(normalizarAltaManual({ ...base, fechaFinObra: "2024-02-20" }, hoy).finObra.toISOString().slice(0, 10), "2024-02-20");
});
