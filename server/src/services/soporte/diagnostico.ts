// Qué le pasa a un inversor, a partir de su último dato. Puro (testeable).
//
// `plant/list` es barato pero grueso: muestra "en línea" con 0 W a una planta
// cuyo datalogger dejó de mandar datos hace una hora (Irigaray, 28-oct-2026:
// último dato 16:23 generando 3,5 kW). Por eso, antes de abrir un caso, se
// confirma con el último dato del inversor, que además dice por qué:
//   - dato viejo                       → no comunica
//   - código de falla                  → falla, con su explicación
//   - genera                           → falsa alarma (la lista venía atrasada)
//   - sin red y paneles con tensión    → la llave (aunque no haya código)
//   - paneles sin tensión, con sol     → corte del lado de los paneles
//   - todo con tensión y no genera     → inversor en espera o limitado

import { ADVERTENCIAS_GROWATT, describirCodigo } from "./codigos.js";
import type { UltimoDatoInversor } from "../reportesFv/growatt/client.js";

/** Más viejo que esto, el inversor no está comunicando. */
export const DATO_VIEJO_MIN = 35;

export type Diagnostico =
  | { tipo: "GENERA" }
  /** Genera poco y los paneles perdieron tensión: sombra o poco sol, no un límite. No es un caso. */
  | { tipo: "SOMBRA"; titulo: string; detalle: string }
  | { tipo: "SIN_COMUNICACION"; titulo: string; detalle: string }
  | {
      tipo: "SIN_GENERACION" | "FALLA_INVERSOR";
      titulo: string;
      detalle: string;
      codigo: number | null;
      llaveDelCliente: boolean;
    };

const hora = (d: Date) =>
  d.toLocaleTimeString("es-UY", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "America/Montevideo" });
const kw = (w: number) => `${(w / 1000).toLocaleString("es-UY", { maximumFractionDigits: 1 })} kW`;

/**
 * `potenciaMinW`: desde cuánto se considera que genera. Por defecto 10 W; para
 * una planta con generación plana se pasa el 3 % de su potencia, así una
 * planta clavada en 64 W no se toma como falsa alarma.
 */
/** Con la tensión de paneles por debajo de esto respecto de la normal, es sombra o poco sol. */
export const SOMBRA_FRACCION_VPV = 0.7;

/**
 * `vpvNormalV`: la tensión de paneles de esta planta generando bien (la del
 * momento de más potencia del día). Sirve para separar la sombra del límite: con
 * la potencia limitada los paneles SUBEN hacia su tensión de vacío; con sombra o
 * poco sol, la tensión CAE muy por debajo de la de trabajo (Soler, 31-dic-2026:
 * PV2 de 450 V a 230 V todas las tardes, de 15:30 a 16:45).
 */
export function diagnosticarInversor(
  d: UltimoDatoInversor,
  ahora: Date,
  opts: { potenciaMinW?: number; vpvNormalV?: number | null } = {},
): Diagnostico {
  const edad = d.ultimoDatoEn ? (ahora.getTime() - d.ultimoDatoEn.getTime()) / 60000 : Infinity;
  if (edad > DATO_VIEJO_MIN) {
    const ultimo = d.ultimoDatoEn
      ? `Su último dato es de las ${hora(d.ultimoDatoEn)}${d.pacW != null ? `, y en ese momento generaba ${kw(d.pacW)}` : ""}.`
      : "No tiene datos.";
    return {
      tipo: "SIN_COMUNICACION",
      titulo: "Dejó de mandar datos",
      detalle: `${ultimo} Si generaba bien, lo más probable es el wifi o el datalogger, no la planta.`,
    };
  }

  const falla = d.faultCode ? describirCodigo(d.faultCode, d.faultTexto) : null;
  if (falla) {
    return {
      tipo: "FALLA_INVERSOR",
      titulo: falla.titulo,
      detalle: `El inversor informa el código ${d.faultCode}${d.statusText ? ` (${d.statusText})` : ""}. ${falla.queHacer}`,
      codigo: d.faultCode,
      llaveDelCliente: !!falla.llaveDelCliente,
    };
  }

  // El medidor: el inversor sigue en línea pero limitado (advertencia 401).
  const advertencia = d.warnCode ? ADVERTENCIAS_GROWATT[d.warnCode] : undefined;
  if (advertencia && (d.pacW ?? 0) <= (opts.potenciaMinW ?? 10)) {
    return {
      tipo: "FALLA_INVERSOR",
      titulo: advertencia.titulo,
      detalle: `El inversor informa la advertencia ${d.warnCode} y genera ${Math.round(d.pacW ?? 0)} W. ${advertencia.queHacer}`,
      codigo: d.warnCode,
      llaveDelCliente: false,
    };
  }

  const minimo = opts.potenciaMinW ?? 10;
  if ((d.pacW ?? 0) > minimo) return { tipo: "GENERA" };

  const red = d.vacMax ?? 0;
  const paneles = d.vpvMax ?? 0;
  const medidas = `Red: ${Math.round(red)} V; paneles: ${Math.round(paneles)} V.`;
  if (red < 50 && paneles > 150) {
    return {
      tipo: "SIN_GENERACION",
      titulo: "El inversor no ve la red de UTE",
      detalle: `Los paneles tienen tensión pero el inversor no ve la red. ${medidas} Casi siempre es la llave de microgeneración bajada o saltada; si no, el térmico o el diferencial del inversor, o un corte de UTE.`,
      codigo: null,
      llaveDelCliente: true,
    };
  }
  if (paneles < 50) {
    return {
      tipo: "SIN_GENERACION",
      titulo: "No le llega tensión de los paneles",
      detalle: `Con sol, el inversor no ve tensión de los paneles. ${medidas} Puede ser el seccionador o los fusibles de continua, un conector suelto o un cable cortado.`,
      codigo: null,
      llaveDelCliente: false,
    };
  }
  if ((d.pacW ?? 0) > 10) {
    const normal = opts.vpvNormalV ?? null;
    if (normal && paneles < normal * SOMBRA_FRACCION_VPV) {
      return {
        tipo: "SOMBRA",
        titulo: "Genera poco por sombra o poco sol",
        detalle: `El inversor genera ${Math.round(d.pacW ?? 0)} W y la tensión de los paneles bajó a ${Math.round(paneles)} V (generando bien, hoy tuvo ${Math.round(normal)} V). Con la potencia limitada la tensión sube; así baja: parece sombra o poco sol sobre esta planta, no un límite.`,
      };
    }
    return {
      tipo: "SIN_GENERACION",
      titulo: "Genera casi nada, y parejo",
      detalle: `Con buen sol en la cartera, el inversor genera ${Math.round(d.pacW ?? 0)} W. ${medidas} Una generación plana no es sombra ni suciedad: suele ser la potencia limitada (el inversor no ve el medidor y limita la inyección, o un límite mal configurado).`,
      codigo: null,
      llaveDelCliente: false,
    };
  }
  return {
    tipo: "SIN_GENERACION",
    titulo: "No genera aunque tiene red y paneles",
    detalle: `${medidas} El inversor está ${d.statusText ? `en "${d.statusText}"` : "sin generar"}. Puede estar esperando, apagado o con la potencia limitada a cero.`,
    codigo: null,
    llaveDelCliente: false,
  };
}

/**
 * Lo que dicen las muestras del día de un inversor (cada 5 minutos) para la
 * generación plana: la tensión de paneles en el momento de más potencia (la
 * "normal" de hoy) y la última vez que generó por encima de `potenciaMinW`.
 */
export function referenciaDelDia(
  muestras: Array<{ ts: Date; pac: number; vpvMax: number | null }>,
  potenciaMinW: number,
): { vpvNormalV: number | null; ultimaBuenaEn: Date | null } {
  let pico: { pac: number; vpv: number } | null = null;
  let ultimaBuenaEn: Date | null = null;
  for (const m of muestras) {
    if (m.vpvMax != null && (!pico || m.pac > pico.pac)) pico = { pac: m.pac, vpv: m.vpvMax };
    if (m.pac > potenciaMinW && (!ultimaBuenaEn || m.ts > ultimaBuenaEn)) ultimaBuenaEn = m.ts;
  }
  // Un pico que no pasa el mínimo no es "generando bien": no sirve de referencia.
  return { vpvNormalV: pico && pico.pac > potenciaMinW ? pico.vpv : null, ultimaBuenaEn };
}
