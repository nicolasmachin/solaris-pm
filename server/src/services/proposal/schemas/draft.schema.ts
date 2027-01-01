// Schemas del `data` del borrador de propuesta v2.
//
// Split save-lenient / publish-strict (Fase F):
//   - draftDataStorageSchema (LENIENT): lo usa PUT /draft (autosave). Permite
//     borradores a medio llenar; sólo valida tipos de lo presente y rechaza keys
//     desconocidas. El asesor nunca pierde trabajo por campos faltantes.
//   - draftDataPublishSchema (STRICT): lo usan publish (POST /versions), el
//     preview del borrador y validateDraft (cliente). Es la FUENTE DE VERDAD de
//     los campos obligatorios.
//
// snapshot.data se valida con el STRICT al PUBLICAR. Al LEER un snapshot viejo
// (regenerate) no se re-valida "por las dudas": si falla es porque se agregaron
// campos obligatorios después, y esa versión queda no-regenerable con mensaje
// claro (ver version.service.regeneratePdf).

import { z } from "zod";

import { REGIMENES, TARIFAS_UTE_EMPRESA } from "../tarifas-ute.js";

import { listaInversoresDistintos, panelesInversoresDescuadre } from "../inversores.js";

const itemAdicionalSchema = z
  .object({
    id: z.string(),
    nombre: z.string(),
    descripcion: z.string(),
    precioSinIvaUsd: z.number().min(0),
    potenciaW: z.number().min(0).optional(),
  })
  .strict();

// Ajustes de costo propios de ESTA cotización ("costeo a medida").
//
// Cada clave ausente significa "usar lo que sale de los defaults": el cálculo
// resuelve el valor normal y solo lo pisa si acá hay un número. Por eso todo es
// opcional y borrar el campo en la UI equivale a volver al valor de fábrica.
//
// NO tocan `ProposalDefaults` ni ninguna otra propuesta: viven dentro del `data`
// de este borrador, se autoguardan con el resto del formulario y viajan al
// snapshot al publicar, para que la versión emitida se pueda regenerar con los
// mismos números con que se cotizó.
//
// Va como `.optional()` a propósito: los snapshots publicados antes de esta
// funcionalidad no lo traen, y si fuera obligatorio quedarían no-regenerables
// (mismo motivo que `variante`).
const costosOverrideSchema = z
  .object({
    // ── Equipamiento: precio unitario en USD sin IVA + cantidad ──
    panelPrecioUnitario: z.number().min(0).optional(),
    panelCantidad: z.number().min(0).optional(),
    estructuraPrecioUnitario: z.number().min(0).optional(),
    estructuraCantidad: z.number().min(0).optional(),
    electricaPrecioUnitario: z.number().min(0).optional(),
    electricaCantidad: z.number().min(0).optional(),
    inversorPrecioUnitario: z.number().min(0).optional(),
    inversorCantidad: z.number().min(0).optional(),
    meterPrecioUnitario: z.number().min(0).optional(),
    meterCantidad: z.number().min(0).optional(),
    // ── Bloques de costo, en USD sin IVA ──
    costoFijoAsignado: z.number().min(0).optional(),
    costoVariable: z.number().min(0).optional(),
    manoDeObra: z.number().min(0).optional(),
    // ── Comisiones, en USD sin IVA. 0 = esta venta no la lleva ──
    comisionVentas: z.number().min(0).optional(),
    comisionBbva: z.number().min(0).optional(),
  })
  .strict();

export type CostosOverride = z.infer<typeof costosOverrideSchema>;

// Un inversor de la lista de "inversores distintos". `paneles` es opcional:
// ausente = se reparte solo en proporción a la potencia (ver inversores.ts).
const inversorItemSchema = z
  .object({
    marca: z.string().min(1, "Falta la marca del inversor"),
    potenciaKw: z.number().gt(0, "Falta la potencia del inversor"),
    paneles: z.number().int().min(0).optional(),
  })
  .strict();

const inversorItemLenientSchema = z
  .object({
    marca: z.string(),
    potenciaKw: z.number().min(0),
    paneles: z.number().int().min(0),
  })
  .strict()
  .partial();

// Base sin refinamientos: de acá salen las DOS variantes. No mergear el
// superRefine de abajo en este objeto — `.superRefine()` devuelve un ZodEffects
// y ZodEffects no tiene `.deepPartial()`, así que el autosave dejaría de
// compilar (y de aceptar borradores a medio llenar).
// Campos propios de las propuestas a empresas. Todos opcionales y sin exigirlos
// acá: los snapshots publicados antes no los traen y tienen que seguir siendo
// regenerables. Que falte la tarifa real se avisa en draftQualityIssues().
const facturaEmpresaShape = {
  tarifaUte: z.enum(TARIFAS_UTE_EMPRESA).optional(),
  tensionKv: z.number().gt(0).optional(),
  consumoAnualKwh: z.number().min(0).optional(),
};
const empresaOpcionalShape = {
  /** Ausente = se deduce de la tarifa y la potencia (regimenEfectivo). */
  regimen: z.enum(REGIMENES).optional(),
  autoconsumoPorcentaje: z.number().min(0).max(100).optional(),
  /** Pesos/kWh sin IVA al que se cobra lo inyectado. Ausente = según régimen. */
  precioInyeccionPesos: z.number().min(0).optional(),
  incluirBess: z.boolean().optional(),
  /** Mostrar las cuotas del BBVA. Ausente = no: la empresa paga por avance. */
  incluirFinanciacion: z.boolean().optional(),
  /** Ampliación de una obra ya hecha: el PDF dice "ampliación" y no cotiza inversor nuevo por defecto. */
  esAmpliacion: z.boolean().optional(),
};

const draftDataBaseSchema = z
  .object({
    // Variante del documento. Con default a propósito: los snapshots publicados
    // antes de B2B no la traen, y si fuera obligatoria todos quedarían
    // no-regenerables (ver regeneratePdf). Zod la completa como RESIDENCIAL.
    variante: z.enum(["RESIDENCIAL", "EMPRESA"]).default("RESIDENCIAL"),
    cliente: z
      .object({
        nombre: z.string().min(1, "Falta el nombre del cliente"),
        dirigidoA: z.string().optional(),
        ciudad: z.string().min(1, "Falta la ciudad"),
      })
      .strict(),
    // Datos fiscales del cliente empresa. Opcional en el objeto base y exigido
    // por el refinamiento solo cuando la variante es EMPRESA.
    empresa: z
      .object({
        razonSocial: z.string(),
        rut: z.string(),
        contactoNombre: z.string().optional(),
        contactoCargo: z.string().optional(),
      })
      .strict()
      .optional(),
    factura: z
      .object({
        pagaMensualPesos: z.number().min(0),
        tarifa: z.enum(["Simple", "Doble", "Triple"]),
        suministro: z.enum(["monofásico", "trifásico"]),
        potenciaContratadaKw: z.number().min(0),
        ...facturaEmpresaShape,
      })
      .strict(),
    techo: z
      .object({
        descripcion: z.string().min(1),
        tamanoM2: z.number().min(0),
      })
      .strict(),
    cotizacion: z
      .object({
        distanciaInstalacionKm: z.number().min(0),
        cotizacionDolar: z.number().gt(0),
        // Acepta decimal (0.2) o porcentaje (20); la calc lo interpreta por magnitud.
        markupPorcentaje: z.number().min(0).max(100),
        // Plazo de entrega (Fase F): precargado de ProposalDefaults.plazos al
        // crear el draft; obligatorio para publicar.
        plazoEntrega: z.string().min(1),
      })
      .strict(),
    sistema: z
      .object({
        cantidadPaneles: z.number().int().min(1),
        potenciaPanelW: z.number().min(100),
        marcaPaneles: z.string().min(1),
        potenciaInversorKw: z.number().min(0),
        // Cuántos inversores lleva la propuesta. Sirve para cotizar dos
        // instalaciones juntas: son todos iguales, con la potencia de arriba.
        //
        // Con `.default(1)` y no obligatorio a propósito: los snapshots
        // publicados antes de esto no lo traen y, si fuera requerido, quedarían
        // no regenerables (mismo motivo que `variante` y `costos`).
        cantidadInversores: z.number().int().min(1).default(1),
        marcaInversor: z.string().min(1),
        // Inversores distintos (cada uno con su marca y potencia). Opcional:
        // con 0 o 1 elementos se ignora y manda la forma clásica de arriba, así
        // que las versiones ya publicadas no cambian. Con 2 o más, los tres
        // campos de arriba quedan derivados de la lista (sincronizarSistemaInversores).
        inversores: z.array(inversorItemSchema).optional(),
        // Tipo de montaje (Fase F): string libre por ahora ("Techo chapa", …).
        tipoMontaje: z.string().min(1),
      })
      .strict(),
    fecha: z.string().min(1),
    notas: z.string().optional(),
    itemsAdicionales: z.array(itemAdicionalSchema),
    costos: costosOverrideSchema.optional(),
    ...empresaOpcionalShape,
  })
  .strict();

// Los `path` de estos issues los consume draftMissingFields() para armar la
// lista de "qué falta para publicar" del botón Publicar.
export const draftDataPublishSchema = draftDataBaseSchema.superRefine((data, ctx) => {
  // Inversores distintos con paneles cargados a mano: tienen que sumar lo mismo
  // que el sistema. El reparto automático siempre cuadra, así que esto solo
  // salta cuando alguien pisó los paneles de un inversor.
  const lista = listaInversoresDistintos(data.sistema);
  if (lista) {
    const descuadre = panelesInversoresDescuadre(data.sistema.cantidadPaneles, lista);
    if (descuadre !== 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["sistema", "inversores"],
        message:
          descuadre > 0
            ? `Los paneles de los inversores suman ${descuadre} más que los del sistema`
            : `A los inversores les faltan ${-descuadre} paneles para llegar a los del sistema`,
      });
    }
  }

  if (data.variante !== "EMPRESA") return;
  if (!data.empresa?.razonSocial?.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["empresa", "razonSocial"],
      message: "Falta la razón social",
    });
  }
  // Solo se exige que esté: el RUT se escribe con y sin puntos y un regex
  // estricto acá es una forma barata de bloquear una venta.
  if (!data.empresa?.rut?.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["empresa", "rut"],
      message: "Falta el RUT",
    });
  }
});

export type DraftDataPublish = z.infer<typeof draftDataPublishSchema>;

// Versión lenient para el autosave: además de hacer todo opcional, saca las
// restricciones de "campo completo".
//
// No se puede derivar con `draftDataBaseSchema.deepPartial()`: eso hace las
// claves opcionales pero conserva los `.min(1)`, así que un borrador recién
// abierto —con la ciudad vacía y 0 paneles, que es exactamente su estado
// inicial— era rechazado con 400 y el autosave quedaba en error hasta que el
// asesor completaba esos campos. El comentario de arriba siempre dijo "sólo
// valida tipos de lo presente"; esto es lo que hace falta para que sea cierto.
//
// Se conservan los enums y los `.min(0)`: un valor negativo o una tarifa
// inexistente no son un borrador a medio llenar, son un error.
const itemAdicionalLenientSchema = z
  .object({
    id: z.string(),
    nombre: z.string(),
    descripcion: z.string(),
    precioSinIvaUsd: z.number().min(0),
    potenciaW: z.number().min(0).optional(),
  })
  .strict();

export const draftDataStorageSchema = z
  .object({
    variante: z.enum(["RESIDENCIAL", "EMPRESA"]).optional(),
    cliente: z
      .object({
        nombre: z.string(),
        dirigidoA: z.string(),
        ciudad: z.string(),
      })
      .strict()
      .deepPartial(),
    empresa: z
      .object({
        razonSocial: z.string(),
        rut: z.string(),
        contactoNombre: z.string(),
        contactoCargo: z.string(),
      })
      .strict()
      .deepPartial(),
    factura: z
      .object({
        pagaMensualPesos: z.number().min(0),
        tarifa: z.enum(["Simple", "Doble", "Triple"]),
        suministro: z.enum(["monofásico", "trifásico"]),
        potenciaContratadaKw: z.number().min(0),
        ...facturaEmpresaShape,
      })
      .strict()
      .deepPartial(),
    techo: z
      .object({
        descripcion: z.string(),
        tamanoM2: z.number().min(0),
      })
      .strict()
      .deepPartial(),
    cotizacion: z
      .object({
        distanciaInstalacionKm: z.number().min(0),
        cotizacionDolar: z.number().min(0),
        markupPorcentaje: z.number().min(0).max(100),
        plazoEntrega: z.string(),
      })
      .strict()
      .deepPartial(),
    sistema: z
      .object({
        cantidadPaneles: z.number().int().min(0),
        potenciaPanelW: z.number().min(0),
        marcaPaneles: z.string(),
        potenciaInversorKw: z.number().min(0),
        cantidadInversores: z.number().int().min(1),
        marcaInversor: z.string(),
        inversores: z.array(inversorItemLenientSchema),
        tipoMontaje: z.string(),
      })
      .strict()
      .deepPartial(),
    fecha: z.string(),
    notas: z.string(),
    itemsAdicionales: z.array(itemAdicionalLenientSchema),
    costos: costosOverrideSchema,
    ...empresaOpcionalShape,
  })
  .strict()
  .partial();

export type DraftDataStorage = z.infer<typeof draftDataStorageSchema>;
