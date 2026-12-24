// Lógica pura de las herramientas de propuesta del conector: qué cotizador usar
// y cómo se aplican los datos de la empresa al borrador. Aparte para poder
// probarla sin base ni servidor MCP.

import { randomUUID } from "node:crypto";

import { ProposalVariante } from "@prisma/client";

import { fechaVigente } from "../../../services/proposal/initial-draft.js";
import { listaInversoresDistintos } from "../../../services/proposal/inversores.js";
import { saludoDePropuesta } from "../../../services/proposal/salutation.js";
import type { CostosOverride, DraftDataPublish } from "../../../services/proposal/schemas/draft.schema.js";
import { TARIFAS_UTE, type RegimenConexion, type TarifaUteEmpresa } from "../../../services/proposal/tarifas-ute.js";
import type { ProposalCalculated } from "../../../services/proposal/types.js";

export type TipoPropuesta = "residencial" | "empresa";

/**
 * El cotizador a usar: el que se pidió o, si no se dijo, el del tipo de cliente
 * del lead. Así un lead cargado como empresa no termina con una propuesta
 * residencial porque nadie aclaró el tipo en el chat.
 */
export function elegirVariante(
  tipo: TipoPropuesta | undefined,
  tipoClienteLead: ProposalVariante | null | undefined,
): ProposalVariante {
  if (tipo === "empresa") return ProposalVariante.EMPRESA;
  if (tipo === "residencial") return ProposalVariante.RESIDENCIAL;
  return tipoClienteLead === ProposalVariante.EMPRESA ? ProposalVariante.EMPRESA : ProposalVariante.RESIDENCIAL;
}

export type DatosEmpresa = {
  razon_social?: string;
  rut?: string;
  contacto_nombre?: string;
  contacto_cargo?: string;
};

/**
 * Aplica los datos de la empresa (solo en B2B) y recalcula el saludo de la
 * carta, que en B2B sale del contacto. Devuelve el borrador nuevo sin tocar el
 * original.
 */
export function aplicarEmpresa(data: DraftDataPublish, d: DatosEmpresa): DraftDataPublish {
  const actual = data.empresa ?? { razonSocial: "", rut: "", contactoNombre: "", contactoCargo: "" };
  const empresa =
    data.variante === "EMPRESA"
      ? {
          ...actual,
          ...(d.razon_social !== undefined && { razonSocial: d.razon_social.trim() }),
          ...(d.rut !== undefined && { rut: d.rut.trim() }),
          ...(d.contacto_nombre !== undefined && { contactoNombre: d.contacto_nombre.trim() }),
          ...(d.contacto_cargo !== undefined && { contactoCargo: d.contacto_cargo.trim() }),
        }
      : data.empresa;
  return {
    ...data,
    ...(empresa && { empresa }),
    cliente: {
      ...data.cliente,
      dirigidoA: saludoDePropuesta(
        data.variante,
        data.cliente.nombre,
        empresa?.contactoNombre,
        empresa?.razonSocial,
      ),
    },
  };
}

/** Si vino algún dato de empresa: para avisar que se ignoró en una residencial. */
export function vinoAlgoDeEmpresa(d: DatosEmpresa): boolean {
  return [d.razon_social, d.rut, d.contacto_nombre, d.contacto_cargo].some((v) => v !== undefined);
}

// ── Suministro y ahorro de la empresa ───────────────────────────────────────

/** Los campos B2B del cotizador que deciden el régimen, la tarifa y el ahorro. */
export type SuministroEmpresaPedido = {
  regimen?: "microgeneracion" | "suscriptor" | "automatico";
  tarifa_ute?: TarifaUteEmpresa;
  tension_kv?: number;
  consumo_anual_kwh?: number;
  autoconsumo_porcentaje?: number | null;
  precio_inyeccion_pesos?: number | null;
  pagina_baterias?: boolean;
  mostrar_financiacion_bbva?: boolean;
};

export function vinoAlgoDeSuministroEmpresa(d: SuministroEmpresaPedido): boolean {
  return [
    d.regimen,
    d.tarifa_ute,
    d.tension_kv,
    d.consumo_anual_kwh,
    d.autoconsumo_porcentaje,
    d.precio_inyeccion_pesos,
    d.pagina_baterias,
    d.mostrar_financiacion_bbva,
  ].some((v) => v !== undefined);
}

/**
 * Aplica régimen, tarifa real y supuestos del ahorro (solo en B2B). La tensión
 * tiene que ser una de las de la tarifa: si no lo es, se descarta y se avisa.
 */
export function aplicarSuministroEmpresa(
  data: DraftDataPublish,
  d: SuministroEmpresaPedido,
): { data: DraftDataPublish; aviso: string | null } {
  if (data.variante !== "EMPRESA" || !vinoAlgoDeSuministroEmpresa(d)) return { data, aviso: null };

  const { tensionKv: tensionActual, ...factura } = data.factura;
  const tarifaUte = d.tarifa_ute ?? factura.tarifaUte;
  const posibles = tarifaUte ? TARIFAS_UTE[tarifaUte].tensiones : null;
  const sirve = (kv: number | undefined) => kv !== undefined && (!posibles || posibles.includes(kv));
  const tensionKv = sirve(d.tension_kv)
    ? d.tension_kv
    : posibles?.length === 1
      ? posibles[0]
      : sirve(tensionActual)
        ? tensionActual
        : undefined;
  const aviso =
    d.tension_kv !== undefined && !sirve(d.tension_kv)
      ? `Ojo: la tarifa ${tarifaUte} no se da en ${d.tension_kv} kV (va en ${posibles!.join(", ")} kV); esa tensión no la guardé.`
      : null;

  const nuevo = {
    ...data,
    factura: {
      ...factura,
      ...(tarifaUte && { tarifaUte }),
      ...(tensionKv !== undefined && { tensionKv }),
      ...(d.consumo_anual_kwh !== undefined && { consumoAnualKwh: d.consumo_anual_kwh }),
    },
    ...(d.pagina_baterias !== undefined && { incluirBess: d.pagina_baterias }),
    ...(d.mostrar_financiacion_bbva !== undefined && { incluirFinanciacion: d.mostrar_financiacion_bbva }),
  } as DraftDataPublish;

  // "automatico" y null borran el campo: ausente = lo resuelve el cotizador.
  if (d.regimen === "automatico") delete nuevo.regimen;
  else if (d.regimen) nuevo.regimen = d.regimen === "suscriptor" ? "SUSCRIPTOR" : "MICRO";
  if (d.autoconsumo_porcentaje === null) delete nuevo.autoconsumoPorcentaje;
  else if (d.autoconsumo_porcentaje !== undefined) nuevo.autoconsumoPorcentaje = d.autoconsumo_porcentaje;
  if (d.precio_inyeccion_pesos === null) delete nuevo.precioInyeccionPesos;
  else if (d.precio_inyeccion_pesos !== undefined) nuevo.precioInyeccionPesos = d.precio_inyeccion_pesos;

  return { data: nuevo, aviso };
}

export const NOMBRE_REGIMEN: Record<RegimenConexion, string> = {
  MICRO: "Microgeneración",
  SUSCRIPTOR: "Suscriptor con generación",
};

const numeroUy = (n: number) => n.toLocaleString("es-UY", { maximumFractionDigits: 2 });

/** De dónde sale el ahorro de una empresa. Vacío en las que no lo traen. */
export function detalleAhorroEmpresa(a: ProposalCalculated["ahorroEmpresa"]): [string, string][] {
  if (!a) return [];
  return [
    ["Régimen", NOMBRE_REGIMEN[a.regimen]],
    [
      "Se consume en el momento",
      `${numeroUy(Math.round(a.autoconsumoPorcentaje))}% de lo generado, a ${numeroUy(a.precioAutoconsumoPesos)} pesos por kWh`,
    ],
    ["Se inyecta a la red", `${numeroUy(Math.round(a.inyeccionKwh))} kWh por año, a ${numeroUy(a.precioInyeccionPesos)} pesos por kWh`],
    ...(a.cobertura !== undefined
      ? ([["Generación sobre el consumo anual", `${Math.round(a.cobertura * 100)}%`]] as [string, string][])
      : []),
  ];
}

// ── Datos comunes a los dos cotizadores ─────────────────────────────────────

export type DatosGeneralesPedido = {
  nombre_cliente?: string;
  fecha?: string;
  cotizacion_dolar?: number;
  items_adicionales?: {
    nombre: string;
    precio_usd_sin_iva: number;
    descripcion?: string;
    potencia_w?: number;
  }[];
};

/** Si un valor por defecto está fijado por administración (candado del formulario). */
export function fijadoPorAdministracion(defaults: unknown, clave: string): boolean {
  const v = (defaults as Record<string, { asesorCanOverride?: boolean } | undefined> | null)?.[clave];
  return v?.asesorCanOverride === false;
}

/**
 * Nombre, fecha, dólar e ítems adicionales, en los dos cotizadores. El dólar
 * respeta el candado del formulario: si administración lo fijó, no se toca y se
 * avisa. La lista de ítems reemplaza a la cargada; el que ya estaba con el mismo
 * nombre conserva su id y lo que no se haya pasado.
 */
export function aplicarDatosGenerales(
  data: DraftDataPublish,
  d: DatosGeneralesPedido,
  dolarFijado: boolean,
): { data: DraftDataPublish; avisos: string[] } {
  const avisos: string[] = [];
  const nuevo = { ...data };

  if (d.nombre_cliente !== undefined) nuevo.cliente = { ...data.cliente, nombre: d.nombre_cliente };
  if (d.fecha !== undefined) {
    nuevo.fecha = d.fecha;
    if (fechaVigente(d.fecha) !== d.fecha) {
      avisos.push("Ojo: esa fecha ya pasó. Al emitir, la propuesta sale con la fecha del día.");
    }
  }
  if (d.cotizacion_dolar !== undefined) {
    if (dolarFijado) avisos.push("Ojo: la cotización del dólar está fijada por administración; no la cambié.");
    else nuevo.cotizacion = { ...data.cotizacion, cotizacionDolar: d.cotizacion_dolar };
  }
  if (d.items_adicionales !== undefined) {
    const clave = (nombre: string) => nombre.trim().toLowerCase();
    const libres = [...(data.itemsAdicionales ?? [])];
    nuevo.itemsAdicionales = d.items_adicionales.map((it) => {
      const i = libres.findIndex((x) => clave(x.nombre) === clave(it.nombre));
      const previo = i >= 0 ? libres.splice(i, 1)[0] : undefined;
      const potenciaW = it.potencia_w ?? previo?.potenciaW;
      return {
        id: previo?.id ?? randomUUID(),
        nombre: it.nombre.trim(),
        descripcion: it.descripcion?.trim() ?? previo?.descripcion ?? "",
        precioSinIvaUsd: it.precio_usd_sin_iva,
        ...(potenciaW !== undefined && { potenciaW }),
      };
    });
  }
  return { data: nuevo, avisos };
}

// ── Inversores ──────────────────────────────────────────────────────────────

export type InversoresPedido = {
  potencia_inversor_kw?: number;
  cantidad_inversores?: number;
  marca_inversor?: string;
  inversores?: { marca: string; potencia_kw: number; paneles?: number }[];
};

/**
 * Aplica los inversores pedidos al sistema guardado.
 *
 * Una lista de 2+ pasa a inversores distintos; una de uno describe ese inversor.
 * La lista vacía solo significa algo si el borrador venía con inversores
 * distintos: si ya eran iguales no se toca nada (antes volvía la cantidad a 1).
 * Al salir del modo distintos, cantidad, potencia y marca guardadas son
 * derivadas de la lista (suma, "A + B"), así que se parte del primer inversor.
 */
export function aplicarInversores(
  sistema: DraftDataPublish["sistema"],
  d: InversoresPedido,
): DraftDataPublish["sistema"] {
  const sueltos = {
    ...(d.potencia_inversor_kw !== undefined && { potenciaInversorKw: d.potencia_inversor_kw }),
    ...(d.cantidad_inversores !== undefined && { cantidadInversores: d.cantidad_inversores }),
    ...(d.marca_inversor !== undefined && { marcaInversor: d.marca_inversor }),
  };

  if (d.inversores && d.inversores.length >= 2) {
    return {
      ...sistema,
      inversores: d.inversores.map((i) => ({
        marca: i.marca,
        potenciaKw: i.potencia_kw,
        ...(i.paneles !== undefined && { paneles: i.paneles }),
      })),
    };
  }

  const { inversores: _fuera, ...resto } = sistema;
  const unico = d.inversores?.[0];
  if (unico) {
    return {
      ...resto,
      marcaInversor: unico.marca,
      potenciaInversorKw: unico.potencia_kw,
      cantidadInversores: d.cantidad_inversores ?? 1,
    };
  }

  const distintos = listaInversoresDistintos(sistema);
  if (!distintos) return { ...sistema, ...sueltos };
  if (!d.inversores && Object.keys(sueltos).length === 0) return sistema;
  return {
    ...resto,
    cantidadInversores: distintos.length,
    potenciaInversorKw: distintos[0].potenciaKw,
    marcaInversor: distintos[0].marca,
    ...sueltos,
  };
}

// ── Costeo de la cotización ─────────────────────────────────────────────────
// Lo mismo que el panel "Costeo" del cotizador: cada costo se puede pisar solo
// para esta propuesta. Vacío (null) vuelve al valor de fábrica.

/** Ajuste del costeo tal como llega del conector: número, null (volver al original) o nada. */
export type AjustesCosteoPedido = Partial<Record<CampoCosteo, number | null>>;

/** Nombres del conector → claves del borrador, en el orden de la planilla. */
export const CAMPOS_COSTEO = {
  paneles_costo_unitario_usd: "panelPrecioUnitario",
  paneles_cantidad: "panelCantidad",
  estructura_costo_unitario_usd: "estructuraPrecioUnitario",
  estructura_cantidad: "estructuraCantidad",
  electrica_costo_unitario_usd: "electricaPrecioUnitario",
  electrica_cantidad: "electricaCantidad",
  inversor_costo_unitario_usd: "inversorPrecioUnitario",
  inversor_cantidad: "inversorCantidad",
  meter_costo_unitario_usd: "meterPrecioUnitario",
  meter_cantidad: "meterCantidad",
  costos_fijos_usd: "costoFijoAsignado",
  costos_variables_usd: "costoVariable",
  mano_de_obra_usd: "manoDeObra",
  comision_vendedor_usd: "comisionVentas",
  comision_bbva_usd: "comisionBbva",
} as const satisfies Record<string, keyof CostosOverride>;

export type CampoCosteo = keyof typeof CAMPOS_COSTEO;

/**
 * Aplica los ajustes pedidos sobre los que ya tiene el borrador. `restablecer`
 * borra todos antes (como "Volver todo a los valores originales"). Devuelve
 * undefined si no queda ninguno, para que el borrador no guarde un objeto vacío.
 */
export function aplicarAjustesCosteo(
  actual: CostosOverride | undefined,
  pedido: AjustesCosteoPedido,
  restablecer = false,
): CostosOverride | undefined {
  const costos: CostosOverride = restablecer ? {} : { ...(actual ?? {}) };
  for (const [campo, clave] of Object.entries(CAMPOS_COSTEO) as [CampoCosteo, keyof CostosOverride][]) {
    const valor = pedido[campo];
    if (valor === undefined) continue;
    if (valor === null) delete costos[clave];
    else costos[clave] = valor;
  }
  return Object.keys(costos).length > 0 ? costos : undefined;
}

/** Si el pedido trae algo del costeo (para saber si hay que tocar el borrador). */
export function vinoAlgoDeCosteo(pedido: AjustesCosteoPedido, restablecer = false): boolean {
  return restablecer || Object.values(pedido).some((v) => v !== undefined);
}

const NOMBRE_AJUSTE: Record<keyof CostosOverride, string> = {
  panelPrecioUnitario: "Paneles, costo por unidad",
  panelCantidad: "Paneles, cantidad",
  estructuraPrecioUnitario: "Estructuras, costo por unidad",
  estructuraCantidad: "Estructuras, cantidad",
  electricaPrecioUnitario: "Eléctrica, costo por unidad",
  electricaCantidad: "Eléctrica, cantidad",
  inversorPrecioUnitario: "Inversor, costo por unidad",
  inversorCantidad: "Inversor, cantidad",
  meterPrecioUnitario: "Meter, costo por unidad",
  meterCantidad: "Meter, cantidad",
  costoFijoAsignado: "Costos fijos",
  costoVariable: "Costos variables",
  manoDeObra: "Mano de obra",
  comisionVentas: "Comisión del asesor",
  comisionBbva: "Comisión BBVA",
};

const ES_CANTIDAD = new Set<keyof CostosOverride>([
  "panelCantidad",
  "estructuraCantidad",
  "electricaCantidad",
  "inversorCantidad",
  "meterCantidad",
]);

/** Los ajustes cargados, como [nombre, valor] para el bloque de lo cargado. */
export function ajustesComoCampos(
  costos: CostosOverride | undefined,
  usd: (n: number) => string,
): [string, string][] {
  if (!costos) return [];
  return (Object.keys(NOMBRE_AJUSTE) as (keyof CostosOverride)[])
    .filter((k) => costos[k] !== undefined)
    .map((k) => [
      `${NOMBRE_AJUSTE[k]} (fijado a mano)`,
      ES_CANTIDAD.has(k) ? String(costos[k]) : usd(costos[k]!),
    ]);
}

type CalcCosteo = Pick<
  ProposalCalculated,
  | "panelPrecioUnitario"
  | "panelCantidad"
  | "estructuraPrecioUnitario"
  | "estructuraCantidad"
  | "electricaPrecioUnitario"
  | "electricaCantidad"
  | "inversorPrecioUnitario"
  | "inversorCantidad"
  | "meterPrecioUnitario"
  | "meterCantidad"
  | "costoEquipamientoSinIva"
  | "costoFijoAsignadoUsdSinIva"
  | "costoVariableUsdSinIva"
  | "manoDeObraUsdSinIva"
  | "comisionVentasUsdSinIva"
  | "comisionBbvaUsdSinIva"
>;

/**
 * La tabla del costeo en filas de texto, en USD sin IVA. Cada línea pisada a
 * mano dice cuánto valía de fábrica, como el panel del cotizador.
 */
export function lineasCosteo(
  calc: CalcCosteo,
  fabrica: CalcCosteo,
  ajustes: CostosOverride,
  usd: (n: number) => string,
): [string, string][] {
  const marca = (pisado: boolean, original: string) => (pisado ? ` — fijado a mano, de fábrica ${original}` : "");
  const items = [
    ["Paneles", "panel"],
    ["Estructuras", "estructura"],
    ["Eléctrica", "electrica"],
    ["Inversor", "inversor"],
    ["Meter", "meter"],
  ] as const;
  const filas: [string, string][] = items.map(([nombre, k]) => {
    const kp = `${k}PrecioUnitario` as const;
    const kc = `${k}Cantidad` as const;
    const p = calc[kp];
    const c = calc[kc];
    const pisado = ajustes[kp] !== undefined || ajustes[kc] !== undefined;
    return [
      nombre,
      `${c} × ${usd(p)} = ${usd(p * c)}` + marca(pisado, `${fabrica[kc]} × ${usd(fabrica[kp])}`),
    ];
  });
  const bloque = (
    nombre: string,
    k: keyof CostosOverride,
    v: number,
    f: number,
  ): [string, string] => [nombre, usd(v) + marca(ajustes[k] !== undefined, usd(f))];
  const comision = (nombre: string, k: keyof CostosOverride, v: number): [string, string] => [
    nombre,
    usd(v) + (ajustes[k] !== undefined ? " — fijada a mano" : ""),
  ];
  return [
    ...filas,
    ["Equipamiento", usd(calc.costoEquipamientoSinIva)],
    bloque("Costos fijos", "costoFijoAsignado", calc.costoFijoAsignadoUsdSinIva, fabrica.costoFijoAsignadoUsdSinIva),
    bloque("Costos variables", "costoVariable", calc.costoVariableUsdSinIva, fabrica.costoVariableUsdSinIva),
    bloque("Mano de obra", "manoDeObra", calc.manoDeObraUsdSinIva, fabrica.manoDeObraUsdSinIva),
    // Las comisiones son un porcentaje sobre los demás costos: el valor "de
    // fábrica" (sin ningún ajuste) no es el que corresponde si se pisó otra
    // línea, así que solo se marca que están fijadas.
    comision("Comisión del asesor", "comisionVentas", calc.comisionVentasUsdSinIva),
    comision("Comisión BBVA", "comisionBbva", calc.comisionBbvaUsdSinIva),
  ];
}
