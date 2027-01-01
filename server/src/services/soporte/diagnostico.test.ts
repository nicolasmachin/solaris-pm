import assert from "node:assert/strict";
import { test } from "node:test";

import { diagnosticarInversor, referenciaDelDia } from "./diagnostico.js";

const ahora = new Date("2026-10-28T20:25:00Z"); // 17:25 en Uruguay
const base = {
  status: 1,
  statusText: "Normal",
  faultCode: null,
  faultTexto: null,
  warnCode: null as number | null,
  pacW: 0,
  vacMax: 230,
  vpvMax: 400,
  ultimoDatoEn: new Date("2026-10-28T20:20:00Z"),
};

test("Irigaray: último dato de hace una hora, generando → no comunica", () => {
  const d = diagnosticarInversor({ ...base, pacW: 3525, ultimoDatoEn: new Date("2026-10-28T19:23:41Z") }, ahora);
  assert.equal(d.tipo, "SIN_COMUNICACION");
  assert.match((d as { detalle: string }).detalle, /16:23/);
});

test("Norman: código 302 → falla, y es la llave", () => {
  const d = diagnosticarInversor({ ...base, faultCode: 302, vacMax: 0 }, ahora);
  assert.equal(d.tipo, "FALLA_INVERSOR");
  assert.equal((d as { llaveDelCliente: boolean }).llaveDelCliente, true);
});

test("sin código pero sin red y con paneles → la llave", () => {
  const d = diagnosticarInversor({ ...base, vacMax: 0, vpvMax: 500 }, ahora);
  assert.equal(d.tipo, "SIN_GENERACION");
  assert.equal((d as { llaveDelCliente: boolean }).llaveDelCliente, true);
});

test("paneles sin tensión → lado de continua", () => {
  const d = diagnosticarInversor({ ...base, vpvMax: 3 }, ahora);
  assert.match((d as { titulo: string }).titulo, /paneles/);
});

test("el inversor sí genera → falsa alarma de la lista", () => {
  assert.equal(diagnosticarInversor({ ...base, pacW: 1500 }, ahora).tipo, "GENERA");
});

test("advertencia 401 con generación plana: el inversor perdió el medidor (Cardozo, 8-dic-2026)", () => {
  const d = diagnosticarInversor({ ...base, pacW: 64, vacMax: 230, vpvMax: 380, warnCode: 401 }, ahora, { potenciaMinW: 190 });
  assert.equal(d.tipo, "FALLA_INVERSOR");
  assert.ok(d.tipo === "FALLA_INVERSOR" && d.codigo === 401 && /medidor/.test(d.titulo));
});

test("generación plana sin 401: no es falsa alarma ni se le echa la culpa a la sombra", () => {
  const d = diagnosticarInversor({ ...base, pacW: 64, vacMax: 230, vpvMax: 380 }, ahora, { potenciaMinW: 190 });
  assert.ok(d.tipo === "SIN_GENERACION" && /parejo/.test(d.titulo) && !/sombra nueva/.test(d.detalle));
  // Sin el umbral de la generación plana, 64 W sigue siendo "genera".
  assert.equal(diagnosticarInversor({ ...base, pacW: 64, vacMax: 230, vpvMax: 380 }, ahora).tipo, "GENERA");
});

test("Soler, 31-dic-2026 16:28: 492 W con PV2 en 230 V y normal 450 V es sombra, no límite", () => {
  const d = diagnosticarInversor({ ...base, pacW: 492, vacMax: 240, vpvMax: 229.7 }, ahora, { potenciaMinW: 615, vpvNormalV: 450 });
  assert.equal(d.tipo, "SOMBRA");
  assert.ok(d.tipo === "SOMBRA" && !/no es sombra/.test(d.detalle) && /230 V/.test(d.detalle) && /450 V/.test(d.detalle));
});

test("Cardozo: 64 W planos con la tensión normal sigue siendo potencia limitada", () => {
  const d = diagnosticarInversor({ ...base, pacW: 64, vacMax: 230, vpvMax: 380 }, ahora, { potenciaMinW: 190, vpvNormalV: 390 });
  assert.ok(d.tipo === "SIN_GENERACION" && /parejo/.test(d.titulo) && /potencia limitada/.test(d.detalle));
});

test("referenciaDelDia: la tensión del pico y la última vez que pasó el mínimo", () => {
  const t = (h: string) => new Date(`2026-12-31T${h}:00-03:00`);
  const r = referenciaDelDia(
    [
      { ts: t("07:30"), pac: 300, vpvMax: 420 },
      { ts: t("12:30"), pac: 9800, vpvMax: 452 },
      { ts: t("15:25"), pac: 3100, vpvMax: 440 },
      { ts: t("16:28"), pac: 492, vpvMax: 229.7 },
    ],
    615,
  );
  assert.equal(r.vpvNormalV, 452);
  assert.equal(r.ultimaBuenaEn?.toISOString(), t("15:25").toISOString());
  // Un día que nunca pasó el mínimo no da tensión normal.
  assert.equal(referenciaDelDia([{ ts: t("12:00"), pac: 64, vpvMax: 380 }], 190).vpvNormalV, null);
});
