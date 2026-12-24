// Tarifas de UTE para empresas (pliego 2026) y régimen de conexión.
//
// Precios de energía en pesos por kWh SIN IVA. Para el ahorro se usa el precio
// de llano: la planta genera de día, y el llano es el horario que cubre casi
// todas las horas de sol. En la General Simple no hay horarios: hay dos tramos
// de consumo mensual.
//
// Cuando UTE publique un pliego nuevo se cambian acá. Hay un espejo para el
// formulario en client/src/lib/tarifasUte.ts: tocar los dos.

export const TARIFAS_UTE_EMPRESA = ["GS", "GHE", "MC1", "MC2", "MC3", "GC1", "GC2", "GC3", "GC5"] as const;
export type TarifaUteEmpresa = (typeof TARIFAS_UTE_EMPRESA)[number];

export const REGIMENES = ["MICRO", "SUSCRIPTOR"] as const;
export type RegimenConexion = (typeof REGIMENES)[number];

export interface TarifaUteInfo {
  /** Nombre como lo escribe UTE, para los textos de la propuesta. */
  nombre: string;
  /** Tensiones posibles, en kV. */
  tensiones: number[];
  mediaTension: boolean;
  /** Precio de la energía en horario de llano, pesos por kWh sin IVA. */
  precioLlano: number;
  /** Rango de potencia contratada, para orientar al asesor. */
  rango: string;
}

export const TARIFAS_UTE: Record<TarifaUteEmpresa, TarifaUteInfo> = {
  GS: { nombre: "General Simple", tensiones: [0.23, 0.4], mediaTension: false, precioLlano: 5.64, rango: "hasta 40 kW" },
  GHE: { nombre: "General Hora-Estacional", tensiones: [0.23, 0.4], mediaTension: false, precioLlano: 4.61, rango: "3,5 a 40 kW" },
  MC1: { nombre: "Medianos Consumidores MC1", tensiones: [0.23, 0.4], mediaTension: false, precioLlano: 5.794, rango: "40 a 250 kW" },
  MC2: { nombre: "Medianos Consumidores MC2", tensiones: [6.4, 15, 22], mediaTension: true, precioLlano: 5.377, rango: "40 a 250 kW" },
  MC3: { nombre: "Medianos Consumidores MC3", tensiones: [31.5], mediaTension: true, precioLlano: 5.323, rango: "40 a 250 kW" },
  GC1: { nombre: "Grandes Consumidores GC1", tensiones: [0.23, 0.4], mediaTension: false, precioLlano: 4.583, rango: "desde 200 kW" },
  GC2: { nombre: "Grandes Consumidores GC2", tensiones: [6.4, 15, 22], mediaTension: true, precioLlano: 4.441, rango: "desde 200 kW" },
  GC3: { nombre: "Grandes Consumidores GC3", tensiones: [31.5, 63], mediaTension: true, precioLlano: 3.944, rango: "desde 200 kW" },
  GC5: { nombre: "Grandes Consumidores GC5", tensiones: [110, 150], mediaTension: true, precioLlano: 3.942, rango: "desde 200 kW" },
};

/** General Simple: hasta este consumo mensual rige el primer tramo. */
const GS_TRAMO_KWH_MES = 1000;
const GS_PRECIO_TRAMO_2 = 6.473;

/** Tope de la microgeneración, en kW. */
export const MICRO_MAX_KW = 150;

const numeroEs = (v: number) => String(v).replace(".", ",");

/** "Grandes Consumidores GC2 (media tensión, 6,4 kV)". */
export function nombreTarifa(codigo: TarifaUteEmpresa, tensionKv?: number | null): string {
  const t = TARIFAS_UTE[codigo];
  const tension = t.tensiones.length === 1 ? t.tensiones[0] : tensionKv;
  const nivel = !t.mediaTension ? "baja tensión" : (tension ?? t.tensiones[0]) >= 100 ? "alta tensión" : "media tensión";
  return `${t.nombre} (${nivel}${tension ? `, ${numeroEs(tension)} kV` : ""})`;
}

interface DatosRegimen {
  regimen?: RegimenConexion | null;
  factura?: { tarifaUte?: TarifaUteEmpresa | null };
  sistema?: {
    potenciaPanelW?: number;
    cantidadPaneles?: number;
    potenciaInversorKw?: number;
    cantidadInversores?: number;
    inversores?: { potenciaKw?: number }[];
  };
}

/** Potencia total de inversores, en kW. */
function potenciaInversoresKw(sistema: DatosRegimen["sistema"]): number {
  const lista = sistema?.inversores ?? [];
  if (lista.length >= 2) return lista.reduce((a, i) => a + (i.potenciaKw ?? 0), 0);
  return (sistema?.potenciaInversorKw ?? 0) * (sistema?.cantidadInversores ?? 1);
}

/** La que cuenta para el régimen: el menor entre paneles e inversores, el que limite primero. */
function potenciaGeneracionKw(sistema: DatosRegimen["sistema"]): number {
  const paneles = ((sistema?.potenciaPanelW ?? 0) * (sistema?.cantidadPaneles ?? 0)) / 1000;
  const inversores = potenciaInversoresKw(sistema);
  return paneles > 0 && inversores > 0 ? Math.min(paneles, inversores) : Math.max(paneles, inversores);
}

/** El que corresponde por los datos: media tensión o más de 150 kW = suscriptor. */
export function regimenDeducido(data: DatosRegimen): RegimenConexion {
  const tarifa = data.factura?.tarifaUte;
  if (tarifa && TARIFAS_UTE[tarifa].mediaTension) return "SUSCRIPTOR";
  return potenciaGeneracionKw(data.sistema) > MICRO_MAX_KW ? "SUSCRIPTOR" : "MICRO";
}

/** El elegido a mano o, si no se eligió, el deducido. */
export function regimenEfectivo(data: DatosRegimen): RegimenConexion {
  return data.regimen ?? regimenDeducido(data);
}

/**
 * Precio promedio (pesos/kWh sin IVA) de la energía que se deja de comprar.
 * Todas las tarifas valen su precio de llano; la General Simple depende del
 * tramo: el ahorro sale primero del tramo caro. Sin el consumo, se toma el
 * tramo barato, para no prometer de más.
 */
export function precioEnergiaEvitada(
  codigo: TarifaUteEmpresa,
  autoconsumoKwhMes: number,
  consumoKwhMes?: number | null,
): number {
  const base = TARIFAS_UTE[codigo].precioLlano;
  if (codigo !== "GS" || !consumoKwhMes || autoconsumoKwhMes <= 0) return base;
  const enTramo2 = Math.min(autoconsumoKwhMes, Math.max(0, consumoKwhMes - GS_TRAMO_KWH_MES));
  return (enTramo2 * GS_PRECIO_TRAMO_2 + (autoconsumoKwhMes - enTramo2) * base) / autoconsumoKwhMes;
}
