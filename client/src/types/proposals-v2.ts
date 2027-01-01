// Tipos del generador de propuestas v2 (mirror del backend).
// Ver docs/features/proposals-v2/SPEC.md.

import type { RegimenConexion, TarifaUteEmpresa } from "../lib/tarifasUte";

/** Cada variable de defaults: valor + si el asesor puede sobrescribirlo. */
export interface FlaggedValue {
  value: number | string | number[];
  asesorCanOverride: boolean;
}

/** Subobjeto de variables flagged (ej. `plazos`). */
export type NestedFlagged = Record<string, FlaggedValue>;

/** Unidad de un intermedio de la calculadora (mirror de CalcUnidad del server). */
export type CalcUnidad = "USD" | "pesos" | "UI" | "%" | "kWh" | "unidades" | "";

/** Valor de una variable del singleton para la memoria de cálculo. */
export interface MemoriaSingletonValue {
  value: number | null; // null si la variable no existe en el singleton (drift)
  label: string;
  unidad: CalcUnidad;
}

/** Indicadores de viabilidad del borrador (mirror del backend). */
export interface ViabilityResult {
  ahorroPorcentaje: number | null;
  espacioOcupado: number | null;
  espacioDisponible: number | null;
  potenciaPicoKwp: number | null;
  priAnios: number | null;
  precioPorKwConIva: number | null;
  precioFinalConIva: number | null;
  /** Generación contra consumo del año. null si no se cargó el consumo. */
  balanceEnergia: {
    generacionKwh: number;
    consumoKwh: number;
    porcentaje: number;
    superaConsumo: boolean;
  } | null;
  estado: "ok" | "warning" | "error" | "unknown";
}

/** Fila del drawer de debug: metadata (del server) + valor calculado. */
export interface CalcDebugRow {
  key: string;
  label: string;
  descripcion: string;
  unidad: CalcUnidad;
  orden: number;
  valor: number | number[];
}

/** Estructura del JSON `data` de ProposalDefaults: cada clave es una variable
 *  flagged o un subobjeto de flagged. */
export type ProposalDefaultsData = Record<string, FlaggedValue | NestedFlagged>;

// ─── Constructor (Fase F) ────────────────────────────────────────────────────

export interface ProposalItemAdicional {
  id: string;
  nombre: string;
  descripcion: string;
  precioSinIvaUsd: number;
  potenciaW?: number;
}

/** Estado del form del constructor — mirror de draftDataPublishSchema. Todos los
 *  campos presentes (el form los mantiene poblados); el autosave manda esto y el
 *  backend lo valida lenient. */
/** Cuál de los dos cotizadores. */
export type ProposalVariante = "RESIDENCIAL" | "EMPRESA";

export interface ProposalDraftData {
  variante: ProposalVariante;
  cliente: { nombre: string; dirigidoA: string; ciudad: string };
  /** Datos fiscales; solo se completan (y se exigen) en el cotizador B2B. */
  empresa: {
    razonSocial: string;
    rut: string;
    contactoNombre: string;
    contactoCargo: string;
  };
  factura: {
    pagaMensualPesos: number;
    tarifa: "Simple" | "Doble" | "Triple";
    suministro: "monofásico" | "trifásico";
    potenciaContratadaKw: number;
    /** Solo empresas: tarifa real del pliego, su tensión y el consumo anual. */
    tarifaUte?: TarifaUteEmpresa;
    tensionKv?: number;
    consumoAnualKwh?: number;
  };
  techo: { descripcion: string; tamanoM2: number };
  cotizacion: {
    distanciaInstalacionKm: number;
    cotizacionDolar: number;
    markupPorcentaje: number;
    plazoEntrega: string;
  };
  sistema: {
    cantidadPaneles: number;
    potenciaPanelW: number;
    marcaPaneles: string;
    potenciaInversorKw: number;
    /** Cuántos inversores iguales lleva la propuesta (por defecto 1). */
    cantidadInversores?: number;
    marcaInversor: string;
    /**
     * Inversores distintos (marca y potencia de cada uno; paneles opcional, si
     * falta se reparte por potencia). Solo cuenta con 2 o más: ahí cantidad,
     * potencia (suma) y marca de arriba quedan derivadas de la lista.
     */
    inversores?: ProposalInversor[];
    tipoMontaje: string;
  };
  fecha: string;
  notas: string;
  itemsAdicionales: ProposalItemAdicional[];
  // Ajustes de costo propios de ESTA cotización. Clave ausente = "usar el costo
  // que sale de los defaults". No tocan los defaults ni ninguna otra propuesta;
  // se autoguardan con el resto del borrador y viajan a la versión publicada.
  costos?: ProposalCostosOverride;
  // Solo empresas. Régimen ausente = el que se deduce de la tarifa y la potencia;
  // autoconsumo y precio de inyección ausentes = los de administración.
  regimen?: RegimenConexion;
  autoconsumoPorcentaje?: number;
  precioInyeccionPesos?: number;
  incluirBess?: boolean;
  /** Mostrar las cuotas del BBVA. Ausente = no se muestran. */
  incluirFinanciacion?: boolean;
  /** Ampliación de una obra ya hecha: el PDF dice "ampliación"; arranca sin inversor en el costeo. */
  esAmpliacion?: boolean;
}

export interface ProposalInversor {
  marca: string;
  potenciaKw: number;
  paneles?: number;
}

/** Desglose por inversor del costeo (solo con inversores distintos). */
export interface ProposalInversorDetalle {
  marca: string;
  potenciaKw: number;
  paneles: number;
  panelesManual: boolean;
  precioInversorUsdSinIva: number;
  multiplicadorElectrica: number;
  precioElectricaUsdSinIva: number;
}

export interface ProposalCostosOverride {
  panelPrecioUnitario?: number;
  panelCantidad?: number;
  estructuraPrecioUnitario?: number;
  estructuraCantidad?: number;
  electricaPrecioUnitario?: number;
  electricaCantidad?: number;
  inversorPrecioUnitario?: number;
  inversorCantidad?: number;
  meterPrecioUnitario?: number;
  meterCantidad?: number;
  costoFijoAsignado?: number;
  costoVariable?: number;
  manoDeObra?: number;
  comisionVentas?: number;
  comisionBbva?: number;
}

/** Desglose de la comisión del asesor (explicativo del cotizador B2B). */
export interface ComisionDesglose {
  variante: ProposalVariante;
  markupPorcentaje: number;
  markupReferenciaPorcentaje: number;
  /** Fracciones (0.04 = 4%). */
  comisionBasePorcentaje: number;
  comisionExcedentePorcentaje: number;
  markupExcedenteUsd: number;
  comisionBaseUsd: number;
  comisionExcedenteUsd: number;
  comisionTotalUsd: number;
  comisionPctEfectivo: number;
  /** Lo que cobraría la misma propuesta cotizada al markup de referencia. */
  comisionEnReferenciaUsd: number;
  /** La comisión se fijó a mano en el costeo: no sale del markup. */
  comisionFijadaAMano?: boolean;
}

export interface ProposalDraftResponse {
  id: string;
  leadId: string;
  variante: ProposalVariante;
  data: Partial<ProposalDraftData>;
  createdAt: string;
  updatedAt: string;
}

export type ProposalVersionStatus = "PUBLISHED" | "DISCARDED";

/** Metadatos livianos del listado de versiones (sin snapshot completo). */
export interface ProposalVersionListItem {
  id: string;
  leadId: string;
  versionNumber: number;
  status: ProposalVersionStatus;
  publishedAt: string;
  publishedById: string;
  clientName: string | null;
  totalConIva: number | null;
}

/** Versión completa (incluye snapshot.data para el deep-equal de "sin cambios"). */
export interface ProposalVersionDetail {
  id: string;
  leadId: string;
  versionNumber: number;
  status: ProposalVersionStatus;
  snapshot: { data: ProposalDraftData; [k: string]: unknown };
  publishedAt: string;
}

/** Texto variable sobre la tapa (coordenadas + estilo). */
export interface CoverOverlayText {
  x: number;
  y: number;
  fontSize: number;
  color: string;
  fontWeight: "regular" | "bold";
}

export interface CoverOverlay {
  clientName: CoverOverlayText;
  city: CoverOverlayText;
  date: CoverOverlayText;
}

/** Respuesta de GET /proposals-v2/defaults. `seeded:false` = falta correr el seed. */
export interface ProposalDefaultsResponse {
  seeded: boolean;
  data: ProposalDefaultsData;
  coverOverlay: CoverOverlay | null;
  coverPdfAttachmentId: string | null;
  /** Tapa propia del cotizador B2B. Null = usa la residencial. */
  coverEmpresaOverlay: CoverOverlay | null;
  coverEmpresaPdfAttachmentId: string | null;
  updatedAt: string | null;
}

/** Body de PUT /proposals-v2/defaults. Parcial: cada sección se guarda por
 *  separado (variables vs overlay). El backend exige al menos una. */
export interface ProposalDefaultsUpdateInput {
  data?: ProposalDefaultsData;
  coverOverlay?: CoverOverlay;
  /** null limpia el overlay propio: la tapa B2B vuelve a las coordenadas de la residencial. */
  coverEmpresaOverlay?: CoverOverlay | null;
}

/** Type guard: distingue una variable flagged de un subobjeto. */
export function isFlaggedValue(v: FlaggedValue | NestedFlagged): v is FlaggedValue {
  return typeof v === "object" && v !== null && "value" in v && "asesorCanOverride" in v;
}

// ─── Costeo de la cotización ───────────────────────────────────────────────
// Subconjunto de lo que calcula el motor: solo los campos que dibuja la tabla
// de costeo. Se declara acotado a propósito — replicar los ~45 campos de
// ProposalCalculated obligaría a mantener dos listas en sincronía a mano.
export interface ProposalCosteoCalc {
  // Costeo línea por línea
  panelPrecioUnitario: number;
  panelCantidad: number;
  estructuraPrecioUnitario: number;
  estructuraCantidad: number;
  electricaPrecioUnitario: number;
  electricaCantidad: number;
  inversorPrecioUnitario: number;
  inversorCantidad: number;
  meterPrecioUnitario: number;
  meterCantidad: number;
  // Bloques de costo
  costoEquipamientoSinIva: number;
  costoEquipamientoConIva: number;
  costoFijoAsignadoUsdSinIva: number;
  costoFijoAsignadoUsdConIva: number;
  costoVariableUsdSinIva: number;
  costoVariableUsdConIva: number;
  costoTotalSinIva: number;
  costoTotalConIva: number;
  // Pricing
  manoDeObraUsdSinIva: number;
  markupUsdSinIva: number;
  comisionVentasUsdSinIva: number;
  comisionBbvaUsdSinIva: number;
  subtotalSinIva: number;
  iva: number;
  totalConIva: number;
  margen: number;
  usdPorWatt: number;
  // Flujo de caja (los pagos vienen ya en negativo)
  cobroAdelantoCliente: number;
  pagoAlProveedor: number;
  cobroSaldoCliente: number;
  pagoManoDeObra: number;
  pagoIva: number;
  devolucionIva: number;
  pagoVendedor: number;
  pagoBbva: number;
  gananciaFinal: number;
  /** Solo con inversores distintos: precio de fábrica de cada uno. */
  inversoresDetalle?: ProposalInversorDetalle[];
}

export interface ProposalCosteoResponse {
  calc: ProposalCosteoCalc;
  /** El mismo cálculo sin los ajustes: sirve para marcar qué se desvió. */
  fabrica: ProposalCosteoCalc;
  ajustes: ProposalCostosOverride;
}
