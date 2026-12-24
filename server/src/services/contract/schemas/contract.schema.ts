// Schemas del `data` del borrador de contrato (subetapa Contrato del onboarding).
//
// Split save-lenient / publish-strict (mismo patrón que propuestas v2):
//   - contractDataStorageSchema (LENIENT): PUT /contract/draft (autosave).
//   - contractDataPublishSchema (STRICT): publish, preview del borrador y
//     validateContract (cliente). FUENTE DE VERDAD de los campos obligatorios.
//
// Los campos espejan las variables del contrato real de Voltia (encabezado +
// cliente + inmueble + detalle técnico/económico). Los datos fijos de la Empresa y
// las cláusulas invariables viven en el template.

import { z } from "zod";

export const contractDataPublishSchema = z
  .object({
    cliente: z
      .object({
        nombre: z.string().min(1, "Falta el nombre del cliente"),
        documento: z.string().min(1, "Falta el documento de identidad"),
      })
      .strict(),
    instalacion: z
      .object({
        direccion: z.string().min(1, "Falta la dirección del inmueble"),
        ciudad: z.string().min(1, "Falta la ciudad"),
        departamento: z.string().min(1, "Falta el departamento"),
      })
      .strict(),
    sistema: z
      .object({
        cantidadPaneles: z.number().int().min(1),
        potenciaUnitariaWp: z.number().min(1),
        potenciaTotalKwp: z.number().min(0),
        marcaPaneles: z.string().min(1),
        cantidadInversores: z.number().int().min(1),
        potenciaInversorKw: z.number().min(0),
        marcaInversor: z.string().min(1),
        // Varios inversores distintos (o uno por suministro): la potencia es la
        // TOTAL y `marcaInversor` los describe uno por uno. Sin esto, la fila
        // "Potencia nominal del inversor" leía la suma como si fuera de uno.
        // Opcional: los contratos guardados antes no lo traen y siguen valiendo.
        inversoresDistintos: z.boolean().optional(),
        tipoTecho: z.string().min(1),
        generacionAnualKwh: z.number().min(0),
      })
      .strict(),
    comercial: z
      .object({
        precioTotalUsd: z.number().min(0),
        // Calendario de la cláusula 5. Opcional: los contratos guardados antes
        // no lo traen y son los residenciales (seña de USD 500 y 50/30/20).
        condicionesPago: z.enum(["RESIDENCIAL", "EMPRESA"]).optional(),
      })
      .strict(),
    contrato: z
      .object({
        lugar: z.string().min(1),
        fecha: z.string().min(1),
        // Fecha tentativa de inicio de obra (cláusula 12). Opcional.
        fechaInicioObra: z.string().optional(),
      })
      .strict(),
    // Plazos de garantía en años (cláusula 7). Opcional: los contratos
    // guardados antes no lo traen y el template usa GARANTIAS_DEFAULT.
    garantias: z
      .object({
        panelesAnios: z.number().int().min(0).max(30),
        inversorAnios: z.number().int().min(0).max(30),
        componentesAnios: z.number().int().min(0).max(30),
        manoObraAnios: z.number().int().min(0).max(30),
      })
      .strict()
      .optional(),
    notas: z.string().optional(),
  })
  .strict();

export type ContractDataPublish = z.infer<typeof contractDataPublishSchema>;

// Versión lenient para el autosave: todo opcional (recursivo).
export const contractDataStorageSchema = contractDataPublishSchema.deepPartial();

export type ContractDataStorage = z.infer<typeof contractDataStorageSchema>;
