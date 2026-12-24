// Tipos del generador de contrato (mirror del backend contract.schema.ts).

export interface ContractData {
  cliente: {
    nombre: string;
    documento: string;
  };
  instalacion: {
    direccion: string;
    ciudad: string;
    departamento: string;
  };
  sistema: {
    cantidadPaneles: number;
    potenciaUnitariaWp: number;
    potenciaTotalKwp: number;
    marcaPaneles: string;
    cantidadInversores: number;
    potenciaInversorKw: number;
    marcaInversor: string;
    /** Inversores distintos (o uno por suministro): la potencia es la total y la marca los describe a todos. */
    inversoresDistintos: boolean;
    tipoTecho: string;
    generacionAnualKwh: number;
  };
  comercial: {
    precioTotalUsd: number;
    /** Calendario de la cláusula 5: seña USD 500 y 50/30/20, o 5/45/30/20 de empresa. */
    condicionesPago: "RESIDENCIAL" | "EMPRESA";
  };
  contrato: {
    lugar: string;
    fecha: string;
    fechaInicioObra: string;
  };
  /** Plazos de garantía en años (cláusula 7). */
  garantias: {
    panelesAnios: number;
    inversorAnios: number;
    componentesAnios: number;
    manoObraAnios: number;
  };
  notas: string;
}

// Precarga desde el backend (parcial): cada sección puede venir incompleta.
export interface ContractContext {
  cliente?: Partial<ContractData["cliente"]>;
  instalacion?: Partial<ContractData["instalacion"]>;
  sistema?: Partial<ContractData["sistema"]>;
  comercial?: Partial<ContractData["comercial"]>;
}

export interface ContractDraftResponse {
  id: string;
  projectId: string;
  data: Partial<ContractData>;
  createdAt: string;
  updatedAt: string;
}

export type ContractVersionStatus = "PUBLISHED" | "DISCARDED";

export interface ContractVersionListItem {
  id: string;
  projectId: string;
  versionNumber: number;
  status: ContractVersionStatus;
  publishedAt: string;
  publishedById: string;
  clientName: string | null;
}
