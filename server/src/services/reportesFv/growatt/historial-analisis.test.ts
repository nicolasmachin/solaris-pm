// Tests de la lectura del History Data. Correr: npm run test:growatt-historial
import assert from "node:assert/strict";
import { test } from "node:test";

import { analizarHistorial } from "./historial-analisis.js";
import type { RegistroInversor } from "./web.client.js";

function reg(time: string, v1: number, i1: number, v2: number, i2: number, extra: Partial<RegistroInversor> = {}): RegistroInversor {
  return {
    time, status: 1, ppv: v1 * i1 + v2 * i2, pac: (v1 * i1 + v2 * i2) * 0.97,
    vpv: [v1, v2, 0, 0], ipv: [i1, i2, 0, 0], ppvN: [v1 * i1, v2 * i2, 0, 0], iString: [],
    pvIso: null, gfci: null, vac1: 230, fac: 50, temp1: 35, eacToday: 0, etoGridToday: 0, etoUserToday: 0, elocalLoadToday: 0,
    pacToGrid: 0, pacToUser: 0, pacToLocalLoad: 0, faultType: 0, warnCode: 0, deratingMode: 0, realOPPercent: 0,
    ...extra,
  };
}
function dia(d: string, f: (h: number) => [number, number, number, number]): RegistroInversor[] {
  const out: RegistroInversor[] = [];
  for (let m = 9 * 60; m <= 16 * 60; m += 5) {
    const hh = String(Math.floor(m / 60)).padStart(2, "0"), mm = String(m % 60).padStart(2, "0");
    out.push(reg(`${d} ${hh}:${mm}:00`, ...f(m / 60)));
  }
  return out;
}

test("caso Vallegra: PV1 vacía y PV2 clavada en 16 A", () => {
  const rs = dia("2026-10-20", (h) => [3.7, 0, 255, Math.min(16, 4 + Math.sin(((h - 9) / 7) * Math.PI) * 20)]);
  const a = analizarHistorial(rs, { kwp: 7.08, hoy: "2026-10-27" });
  assert.ok(a.avisos.some((x) => /PV1 no tuvo tensión en todo el período/.test(x)));
  assert.ok(a.avisos.some((x) => /PV2 llega a 16 A/.test(x) && /paralelo/.test(x)));
});

test("picos normales de un día de sol no son techo", () => {
  // Como Santiago Pons el 26/10: máximo 13,7 A en unos pocos registros.
  const rs = dia("2026-10-26", (h) => { const i = 1 + Math.sin(((h - 9) / 7) * Math.PI) * 12.7; return [260, i, 214, i]; });
  const a = analizarHistorial(rs, { hoy: "2026-10-27" });
  assert.equal(a.avisos.filter((x) => /techo/.test(x)).length, 0);
});

test("planta sana: sin avisos de entradas", () => {
  const rs = dia("2026-10-20", (h) => { const i = 2 + Math.sin(((h - 9) / 7) * Math.PI) * 9; return [255, i, 255, i]; });
  const a = analizarHistorial(rs, { kwp: 7.08, hoy: "2026-10-27" });
  assert.equal(a.avisos.filter((x) => /PV\d/.test(x)).length, 0);
});

test("corte de comunicación a media tarde se detecta", () => {
  const rs = dia("2026-10-21", () => [255, 8, 255, 8]).filter((r) => r.time <= "2026-10-21 14:51:00");
  const a = analizarHistorial(rs, { hasta: "2026-10-27", hoy: "2026-10-27" });
  assert.ok(a.avisos.some((x) => /dejó de comunicar/.test(x)));
});

test("la noche no es un hueco; un día cortado sí", () => {
  const d1 = dia("2026-10-25", () => [255, 8, 255, 8]);
  const d2 = dia("2026-10-26", () => [255, 8, 255, 8]);
  assert.equal(analizarHistorial([...d1, ...d2]).huecos.length, 0);
  const cortado = [...d1.filter((r) => r.time < "2026-10-25 13:05"), ...d2.filter((r) => r.time > "2026-10-26 16:00")];
  assert.equal(analizarHistorial(cortado).huecos.length, 1);
});

test("caso Martín González: en falla toda la mañana por aislamiento bajo", () => {
  const rs: RegistroInversor[] = [];
  for (let m = 6 * 60; m <= 17 * 60; m += 5) {
    const hh = String(Math.floor(m / 60)).padStart(2, "0"), mm = String(m % 60).padStart(2, "0");
    const t = `2026-10-25 ${hh}:${mm}:00`;
    const manana = m < 12 * 60;
    rs.push(
      manana
        ? reg(t, 350, 0, 340, 0, { status: 3, faultType: 203, pvIso: 80, ppv: 0, pac: 0, iString: [0, 0, 0] })
        : reg(t, 320, 14, 310, 7, { pvIso: 129, iString: [7, 7, 0] }),
    );
  }
  const a = analizarHistorial(rs, { hoy: "2026-10-27" });
  assert.equal(a.fallaConSol.length, 1);
  assert.equal(a.fallaConSol[0].desde, "06:00");
  assert.deepEqual(a.fallaConSol[0].codigos, [203]);
  assert.ok(a.avisos.some((x) => /EN FALLA/.test(x)));
  assert.ok(a.avisos.some((x) => /AISLAMIENTO BAJO/.test(x)));
  // El string 3 nunca tuvo corriente: no se lista (no hay nada conectado ahí).
  assert.deepEqual(a.strings.map((x) => x.string), [1, 2]);
});

test("un string sin corriente mientras los demás producen", () => {
  const rs = dia("2026-10-20", () => [300, 10, 300, 10]).map((r) => ({ ...r, iString: [5, 5, 0.1] }));
  rs[0].iString = [5, 5, 5]; // el 3 existe: alguna vez tuvo corriente
  const a = analizarHistorial(rs, { hoy: "2026-10-27" });
  assert.ok(a.avisos.some((x) => /string 3 quedó sin corriente/.test(x)));
});

test("caso Mora: PV1 vacía todo el día no se da por cortada; una que se apaga a media mañana sí", () => {
  const mora = analizarHistorial(dia("2026-12-10", (h) => [0, 0, 300, 2 + Math.sin(((h - 9) / 7) * Math.PI) * 4]), { kwp: 4.4, hoy: "2026-12-11" });
  assert.ok(mora.entradas.find((e) => e.entrada === 1)?.sinUsoEnPeriodo);
  assert.ok(!mora.avisos.some((x) => /cortado/.test(x)));
  const cortada = analizarHistorial(dia("2026-12-10", (h) => [h < 10 ? 300 : 0, h < 10 ? 5 : 0, 300, 5]), { kwp: 4.4, hoy: "2026-12-11" });
  assert.ok(cortada.avisos.some((x) => /PV1 no tiene tensión/.test(x) && /cortado/.test(x)));
});

test("Cardozo: advertencia 401 sostenida y generación plana", () => {
  const rs = dia("2026-12-08", () => [380, 0.18, 0, 0]).map((r) => ({ ...r, pac: 64, warnCode: 401 }));
  const a = analizarHistorial(rs, { kwp: 6.3, hoy: "2026-12-09" });
  assert.equal(a.advertencias[0]?.codigo, 401);
  assert.ok(a.advertencias[0].horas >= 6);
  assert.ok(a.horasPlana >= 6);
  assert.ok(a.avisos.some((x) => /plano/.test(x) && /No es sombra/.test(x)));
});
