import assert from "node:assert/strict";
import { test } from "node:test";

import { analizarHistorial } from "../reportesFv/growatt/historial-analisis.js";
import type { RegistroInversor } from "../reportesFv/growatt/web.client.js";
import { entradasSinUso, hallazgosDelDia, ultimoDiaConTension } from "./hallazgos-dia.js";

function dia(d: string, f: (h: number) => [number, number, number, number], extra: Partial<RegistroInversor> = {}): RegistroInversor[] {
  const out: RegistroInversor[] = [];
  for (let m = 9 * 60; m <= 16 * 60; m += 5) {
    const h = m / 60;
    const [v1, i1, v2, i2] = f(h);
    out.push({
      time: `${d} ${String(Math.floor(h)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}:00`,
      status: 1, ppv: v1 * i1 + v2 * i2, pac: (v1 * i1 + v2 * i2) * 0.97,
      vpv: [v1, v2], ipv: [i1, i2], ppvN: [v1 * i1, v2 * i2], iString: [],
      pvIso: null, gfci: null, vac1: 230, fac: 50, temp1: 35, eacToday: 0, etoGridToday: 0, etoUserToday: 0, elocalLoadToday: 0,
      pacToGrid: 0, pacToUser: 0, pacToLocalLoad: 0, faultType: 0, warnCode: 0, deratingMode: 0, realOPPercent: 0,
      ...extra,
    });
  }
  return out;
}
const soloPV2 = (h: number): [number, number, number, number] => [0, 0, 300, 1 + Math.sin(((h - 9) / 7) * Math.PI) * 3];

test("Alberto Mora: PV1 nunca se usó; el caso no la nombra y queda en observación", () => {
  const a = analizarHistorial(dia("2026-12-10", soloPV2), { kwp: 4.4, hoy: "2026-12-11" });
  assert.deepEqual(entradasSinUso(a), [1]);
  const semana = dia("2026-12-05", soloPV2);
  const h = hallazgosDelDia(a, new Map([[1, ultimoDiaConTension(semana, 1)]]));
  assert.ok(!h.partes.some((p) => /PV1/.test(p)), h.partes.join(" | "));
  assert.equal(h.codigo, null);
  // Sin poder mirar la semana anterior, tampoco se la nombra.
  assert.ok(!hallazgosDelDia(a, null).partes.some((p) => /PV1/.test(p)));
});

test("una entrada que producía y ese día no tuvo tensión: string cortado, desde cuándo", () => {
  const a = analizarHistorial(dia("2026-12-10", soloPV2), { kwp: 4.4, hoy: "2026-12-11" });
  const semana = dia("2026-12-08", () => [300, 4, 300, 4]);
  const h = hallazgosDelDia(a, new Map([[1, ultimoDiaConTension(semana, 1)]]));
  assert.ok(h.partes.some((p) => /PV1 producía hasta el 08\/12/.test(p) && /cortado/.test(p)), h.partes.join(" | "));
});

test("Diego Cardozo, 8-dic: nombra el medidor (401) y la generación plana, no la sombra", () => {
  const rs = dia("2026-12-08", () => [380, 0.18, 0, 0], { warnCode: 401 }).map((r) => ({ ...r, pac: 64 }));
  const h = hallazgosDelDia(analizarHistorial(rs, { kwp: 6.3, hoy: "2026-12-09" }), null);
  assert.equal(h.codigo, 401);
  assert.equal(h.esAdvertencia, true);
  assert.ok(h.partes.some((p) => /advertencia 401/.test(p)));
  assert.ok(h.partes.some((p) => /plano/.test(p) && /no sombra/.test(p)));
});

test("Cardozo, 10-dic: en falla 302 con sol, nombra la red", () => {
  const rs = dia("2026-12-10", () => [380, 0, 0, 0], { status: 3, faultType: 302, pac: 0 });
  const h = hallazgosDelDia(analizarHistorial(rs, { kwp: 6.3, hoy: "2026-12-11" }), null);
  assert.equal(h.codigo, 302);
  assert.equal(h.esAdvertencia, false);
});
