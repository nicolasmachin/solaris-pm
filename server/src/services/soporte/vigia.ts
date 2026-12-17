// Lógica pura del vigía de Soporte: qué le pasa a una planta según su última
// lectura de Growatt y la de toda la cartera. Sin base ni API, para testearla.
//
// La idea central: el clima afecta a todas las plantas a la vez. Si la mediana
// de la cartera está generando, hay sol; una planta que en ese momento no
// genera (o está desconectada) tiene un problema propio. Y cada planta tiene su
// "factor normal" respecto de la mediana (orientación, sombras, inclinación):
// compararla contra sí misma evita las falsas alarmas de las plantas que por
// su techo siempre rinden menos.

/** Mediana de la cartera (W por Wp) a partir de la cual se considera que hay sol. */
export const SOL_MIN = 0.1;
/** Mediana mínima para aprender el factor normal (con poco sol el cociente es ruido). */
export const SOL_APRENDER = 0.15;
/** Por debajo de esto, la planta "no genera". */
export const POTENCIA_MIN_W = 10;
/** Sondeos seguidos (de 30 min) antes de abrir un caso: una hora. */
export const SONDEOS_PARA_ALERTA = 2;
/** Peso de cada lectura nueva en el factor normal (aprende en unos días de sol). */
const ALFA = 0.03;

export const STATUS_EN_LINEA = 1;
export const STATUS_DESCONECTADA = 4;

/**
 * Generación "plana": por debajo de esta fracción del kWp mientras la cartera
 * tiene buen sol (SOL_APRENDER), la planta no está generando de verdad aunque
 * pase POTENCIA_MIN_W. Caso Diego Cardozo, 8 y 9-dic-2026: clavada en 64 W
 * todo el día (≈1 % de su potencia) por haber perdido el medidor (advertencia
 * 401); el vigía lo tomaba como "genera".
 */
export const BAJA_FRACCION_KWP = 0.03;
/** Sondeos seguidos así (2 h) antes de ir a mirar el inversor. */
export const SONDEOS_BAJA = 4;
/** Tensión de paneles que prueba que hay luz (arranque de los inversores, V). */
export const ARRANQUE_V = 100;

export type LecturaPlanta = {
  status: number | null;
  potenciaW: number | null;
  kwp: number | null;
};

export type EstadoPrevio = {
  factorNormal: number | null;
  ceroConSol: number;
  desconectadaConSol: number;
  /** Sondeos seguidos con generación plana y buen sol en la cartera. */
  bajaConSol?: number;
};

/** W por Wp de una lectura (null si no se puede calcular). */
export function rendimiento(l: LecturaPlanta): number | null {
  if (!l.kwp || l.kwp <= 0 || l.potenciaW == null) return null;
  return Math.max(0, l.potenciaW) / (l.kwp * 1000);
}

/** Mediana de W/Wp de las plantas en línea y con datos. */
export function medianaCartera(lecturas: LecturaPlanta[]): number | null {
  const vals = lecturas
    .filter((l) => l.status === STATUS_EN_LINEA)
    .map(rendimiento)
    .filter((v): v is number => v != null && v < 1.5)
    .sort((a, b) => a - b);
  if (vals.length < 5) return null;
  const m = Math.floor(vals.length / 2);
  return vals.length % 2 ? vals[m] : (vals[m - 1] + vals[m]) / 2;
}

export type Evaluacion = {
  factorNormal: number | null;
  ceroConSol: number;
  desconectadaConSol: number;
  bajaConSol: number;
  /** Pasa del mínimo de potencia (puede ser una generación plana). */
  genera: boolean;
  /**
   * Genera de verdad: no es la generación plana de un inversor limitado. Es lo
   * que cierra un caso de planta caída (si no, un "no comunica" se cerraba solo
   * al volver a comunicar con el inversor todavía mal, como Cardozo el 10-dic).
   */
  generaBien: boolean;
  haySol: boolean;
  /**
   * Lo que habría que tener abierto según esta lectura:
   *  - SIN_GENERACION / SIN_COMUNICACION: una hora así con sol.
   *  - BAJA_PLANA: dos horas con generación plana y buen sol.
   *  - REVISAR_YA: Growatt no la da ni en línea ni desconectada (en falla). Se
   *    mira el inversor en el primer sondeo, sin esperar a que la cartera
   *    tenga sol: si informa una falla con tensión de paneles, la luz está
   *    probada (encargo del 2-dic: Martín González, caso abierto 4 h tarde).
   */
  alerta: "SIN_GENERACION" | "SIN_COMUNICACION" | "BAJA_PLANA" | "REVISAR_YA" | null;
  /** Rinde ahora respecto de lo normal para ella (1 = normal). null si no se sabe. */
  vsNormal: number | null;
};

export function evaluarLectura(
  previo: EstadoPrevio,
  l: LecturaPlanta,
  mediana: number | null,
  opts: { aprender: boolean } = { aprender: true },
): Evaluacion {
  const haySol = mediana != null && mediana >= SOL_MIN;
  const haySolFuerte = mediana != null && mediana >= SOL_APRENDER;
  const enLinea = l.status === STATUS_EN_LINEA;
  const desconectada = l.status === STATUS_DESCONECTADA;
  // Ni en línea ni desconectada: Growatt la da en falla (antes el contador
  // volvía a cero y una planta en falla nunca abría caso).
  const enFalla = l.status != null && !enLinea && !desconectada;
  const genera = enLinea && (l.potenciaW ?? 0) > POTENCIA_MIN_W;
  const r = rendimiento(l);
  const plana = genera && haySolFuerte && r != null && r < BAJA_FRACCION_KWP;
  const generaBien = genera && !plana;

  const noGenera = (enLinea && !genera) || enFalla;
  const ceroConSol = genera ? 0 : noGenera && haySol ? previo.ceroConSol + 1 : noGenera ? previo.ceroConSol : 0;
  const desconectadaConSol = desconectada ? (haySol ? previo.desconectadaConSol + 1 : previo.desconectadaConSol) : 0;
  const bajaPrevia = previo.bajaConSol ?? 0;
  const bajaConSol = plana ? bajaPrevia + 1 : !genera || haySolFuerte ? 0 : bajaPrevia;

  const ratio = generaBien && r != null && mediana ? r / mediana : null;
  let factorNormal = previo.factorNormal;
  if (opts.aprender && ratio != null && mediana! >= SOL_APRENDER && ratio < 3) {
    factorNormal = factorNormal == null ? ratio : factorNormal * (1 - ALFA) + ratio * ALFA;
  }
  const vsNormal = ratio != null && factorNormal ? ratio / factorNormal : genera ? null : haySol && enLinea ? 0 : null;

  // Solo con sol en ESTA lectura: el contador se conserva de noche y no puede
  // disparar un aviso sin sol.
  let alerta: Evaluacion["alerta"] = null;
  if (haySol && ceroConSol >= SONDEOS_PARA_ALERTA) alerta = "SIN_GENERACION";
  else if (haySol && desconectadaConSol >= SONDEOS_PARA_ALERTA) alerta = "SIN_COMUNICACION";
  else if (bajaConSol >= SONDEOS_BAJA) alerta = "BAJA_PLANA";
  else if (enFalla) alerta = "REVISAR_YA";

  return { factorNormal, ceroConSol, desconectadaConSol, bajaConSol, genera, generaBien, haySol, alerta, vsNormal };
}
