// Balance de energía del año: lo que genera el sistema contra lo que consume el
// cliente. Es informativo, no traba nada.
//
// UTE no deja inyectar en el año más energía de la que se le compra. Lo que se
// consume en el momento se resta de los dos lados, así que inyectar menos de lo
// que se compra equivale a generar menos de lo que se consume: no hace falta
// suponer un autoconsumo.

import { regimenEfectivo } from "./tarifas-ute.js";
import type { ProposalData } from "./types.js";

export interface BalanceEnergia {
  generacionKwh: number;
  consumoKwh: number;
  /** Generación sobre consumo, en % redondeado. */
  porcentaje: number;
  /** true = se le inyectaría a UTE más de lo que se le compra. */
  superaConsumo: boolean;
}

/** null si no se cargó el consumo o si es suscriptor (esa condición es de microgeneración). */
export function calcularBalanceEnergia(data: ProposalData, generacionKwh: number): BalanceEnergia | null {
  const consumoKwh = data.factura.consumoAnualKwh;
  if (!consumoKwh || !Number.isFinite(generacionKwh)) return null;
  if (data.variante === "EMPRESA" && regimenEfectivo(data) === "SUSCRIPTOR") return null;
  return {
    generacionKwh: Math.round(generacionKwh),
    consumoKwh,
    porcentaje: Math.round((generacionKwh / consumoKwh) * 100),
    superaConsumo: generacionKwh > consumoKwh,
  };
}
