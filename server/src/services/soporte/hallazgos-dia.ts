// Qué se le escribe al caso después de mirar el historial de un día rojo.
// Lógica pura (con pruebas), separada de investigar.ts que hace las consultas.

import type { AnalisisHistorial } from "../reportesFv/growatt/historial-analisis.js";
import type { RegistroInversor } from "../reportesFv/growatt/web.client.js";

const ddmm = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;

export type Hallazgos = {
  partes: string[];
  /** Falla con código, o advertencia que explica el día (401). */
  codigo: number | null;
  /** El código es una advertencia (el inversor siguió en línea). */
  esAdvertencia: boolean;
};

/**
 * Las entradas que no tuvieron tensión en todo el día, mientras otra producía.
 * Para cada una hay que saber si antes se usaba (ver `ultimoDiaConTension`).
 */
export function entradasSinUso(a: AnalisisHistorial): number[] {
  const otraProduce = (n: number) => a.entradas.some((e) => e.entrada !== n && e.iMax > 2);
  return a.entradas.filter((e) => e.sinUsoEnPeriodo && otraProduce(e.entrada)).map((e) => e.entrada);
}

/** Último día (AAAA-MM-DD) en que la entrada pasó de 20 V, o null si nunca. */
export function ultimoDiaConTension(rs: RegistroInversor[], entrada: number): string | null {
  let ultimo: string | null = null;
  for (const r of rs) if ((r.vpv[entrada - 1] ?? 0) >= 20) ultimo = r.time.slice(0, 10);
  return ultimo;
}

/**
 * `antes`: para cada entrada sin uso ese día, el último día de la semana
 * anterior en que tuvo tensión (null = tampoco la tuvo: no se usa). Sin dato
 * de la semana anterior (no se pudo pedir), no se dice nada de esa entrada:
 * mejor callar que mandar a revisar un string que no existe (Alberto Mora,
 * 10-dic-2026).
 */
export function hallazgosDelDia(a: AnalisisHistorial, antes: Map<number, string | null> | null): Hallazgos {
  const partes: string[] = [];
  let codigo: number | null = null;
  let esAdvertencia = false;

  for (const f of a.fallaConSol) {
    partes.push(`estuvo en falla con sol de ${f.desde} a ${f.hasta} (código ${f.codigos.join(", ")})`);
    codigo = codigo ?? f.codigos[0] ?? null;
  }
  for (const w of a.advertencias) {
    partes.push(`tuvo la advertencia ${w.codigo} con sol ${w.horas} h, de ${w.desde.slice(11, 16)} a ${w.hasta.slice(11, 16)}`);
    if (codigo == null && w.codigo === 401) {
      codigo = 401;
      esAdvertencia = true;
    }
  }
  if (a.aislamiento?.minEnFalla != null && a.aislamiento.minEnFalla < 100) {
    partes.push(`el aislamiento de los paneles bajó a ${a.aislamiento.minEnFalla} kΩ`);
  }
  const huecos = a.huecos.filter((h) => h.minutos >= 60);
  if (huecos.length) partes.push(`${huecos.length} ${huecos.length === 1 ? "corte" : "cortes"} de comunicación de más de una hora`);
  if (a.horasPlana >= 2) {
    partes.push(`generó plano ${a.horasPlana} h (menos del 3 % de su potencia con los paneles con tensión): es la potencia limitada, no sombra`);
  }
  for (const n of entradasSinUso(a)) {
    const ultimo = antes?.get(n);
    if (ultimo) {
      partes.push(`la entrada PV${n} producía hasta el ${ddmm(ultimo)} y ese día no tuvo tensión: string cortado (termomagnética, fusible o conector)`);
    }
  }
  for (const aviso of a.avisos) {
    // Los de entradas sin uso ya se resolvieron arriba, con la semana anterior.
    if (/no tuvo tensión en todo el período/.test(aviso)) continue;
    if (/no tiene tensión|Recorte de potencia|en su corriente máxima|string/i.test(aviso) && !/^Sin datos/.test(aviso)) {
      partes.push(aviso.replace(/\.$/, "").replace(/^./, (c) => c.toLowerCase()));
    }
  }
  return { partes, codigo, esAdvertencia };
}
