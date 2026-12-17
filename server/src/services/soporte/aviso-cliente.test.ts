import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { SoporteCasoTipo } from "@prisma/client";

import { casoDeClave, decidirAviso, DISPARADOR_LLAVE, DISPARADOR_SIN_COMUNICACION } from "./aviso-cliente.js";

// 15:00 en Uruguay (UTC-3) del 10-dic-2026.
const T = (h: number, m = 0) => new Date(Date.UTC(2026, 11, 10, h + 3, m));
const llave = { id: "c1", projectId: "p1", tipo: SoporteCasoTipo.SIN_GENERACION, llaveDelCliente: true, detectadoEn: T(13) };
const ctx = (ahora: Date, extra = {}) => ({ ahora, habilitada: true, pausada: false, avisadoAutoEn: null, llavesRecientes: [], ...extra });

describe("aviso automático al cliente", () => {
  test("llave: a la 1:59 h espera, a las 2:00 h avisa", () => {
    assert.equal(decidirAviso(llave, ctx(T(14, 59))).accion, "ESPERAR");
    assert.deepEqual(decidirAviso(llave, ctx(T(15))), { accion: "AVISAR", disparador: DISPARADOR_LLAVE });
  });

  test("sin comunicación: a las 24 h; falla sin llave y bajo rendimiento nunca", () => {
    const sc = { ...llave, tipo: SoporteCasoTipo.SIN_COMUNICACION, llaveDelCliente: false, detectadoEn: T(10) };
    assert.equal(decidirAviso(sc, ctx(T(15))).accion, "ESPERAR");
    const otroDia = new Date(T(10).getTime() + 24 * 3_600_000);
    assert.deepEqual(decidirAviso(sc, ctx(otroDia)), { accion: "AVISAR", disparador: DISPARADOR_SIN_COMUNICACION });
    assert.equal(decidirAviso({ ...llave, tipo: SoporteCasoTipo.FALLA_INVERSOR, llaveDelCliente: false }, ctx(T(18))).accion, "ESPERAR");
    assert.equal(decidirAviso({ ...llave, tipo: SoporteCasoTipo.BAJO_RENDIMIENTO }, ctx(T(18))).accion, "ESPERAR");
  });

  test("fuera de 8 a 20 espera", () => {
    assert.equal(decidirAviso(llave, ctx(T(20))).accion, "ESPERAR");
    assert.equal(decidirAviso({ ...llave, detectadoEn: T(4) }, ctx(T(7, 59))).accion, "ESPERAR");
    assert.equal(decidirAviso({ ...llave, detectadoEn: T(4) }, ctx(T(8))).accion, "AVISAR");
  });

  test("planta silenciada o en obra, no habilitada, o avisada hace menos de 7 días: no", () => {
    assert.deepEqual(decidirAviso(llave, ctx(T(15), { pausada: true })), { accion: "NO_AVISAR", motivo: "PAUSADA" });
    assert.deepEqual(decidirAviso(llave, ctx(T(15), { habilitada: false })), { accion: "NO_AVISAR", motivo: "NO_HABILITADA" });
    const hace3 = new Date(T(15).getTime() - 3 * 86_400_000);
    assert.deepEqual(decidirAviso(llave, ctx(T(15), { avisadoAutoEn: hace3 })), { accion: "NO_AVISAR", motivo: "REPETIDO_7_DIAS" });
    const hace8 = new Date(T(15).getTime() - 8 * 86_400_000);
    assert.equal(decidirAviso(llave, ctx(T(15), { avisadoAutoEn: hace8 })).accion, "AVISAR");
  });

  test("tres plantas sin red a la vez = corte general, no se avisa la llave", () => {
    const otras = [
      { projectId: "p2", detectadoEn: T(13, 10) },
      { projectId: "p3", detectadoEn: T(12, 30) },
    ];
    assert.deepEqual(decidirAviso(llave, ctx(T(15), { llavesRecientes: otras })), { accion: "NO_AVISAR", motivo: "CORTE_GENERAL" });
    // Dos plantas, o la tercera lejos en el tiempo: sí.
    assert.equal(decidirAviso(llave, ctx(T(15), { llavesRecientes: [otras[0], { projectId: "p3", detectadoEn: T(9) }] })).accion, "AVISAR");
    // El corte general no frena el aviso de sin comunicación.
    const sc = { ...llave, tipo: SoporteCasoTipo.SIN_COMUNICACION, llaveDelCliente: false, detectadoEn: new Date(T(15).getTime() - 25 * 3_600_000) };
    assert.equal(decidirAviso(sc, ctx(T(15), { llavesRecientes: otras })).accion, "AVISAR");
  });

  test("el id del caso viaja en la clave del hecho", () => {
    assert.equal(casoDeClave("soporte.llave|p1|c1"), "c1");
    assert.equal(casoDeClave("ute.hito:x|p1|c1"), null);
  });
});
