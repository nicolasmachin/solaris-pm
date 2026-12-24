import assert from "node:assert/strict";
import { test } from "node:test";

import type { ContractDataPublish } from "./schemas/contract.schema.js";
import { renderContractHtml } from "./template.js";

function html(comercial: ContractDataPublish["comercial"]): string {
  return renderContractHtml({
    cliente: { nombre: "Vindeluz S.A.", documento: "210000000019" },
    instalacion: { direccion: "Ruta 5", ciudad: "Canelones", departamento: "Canelones" },
    sistema: {
      cantidadPaneles: 100,
      potenciaUnitariaWp: 600,
      potenciaTotalKwp: 60,
      marcaPaneles: "Resun",
      cantidadInversores: 1,
      potenciaInversorKw: 50,
      marcaInversor: "Huawei",
      tipoTecho: "Chapa",
      generacionAnualKwh: 80000,
    },
    comercial,
    contrato: { lugar: "Montevideo", fecha: "2026-12-24" },
  }).replace(/\s+/g, " ");
}

test("residencial, y todo contrato guardado sin el dato: seña de USD 500 y 50/30/20", () => {
  const sinDato = html({ precioTotalUsd: 50000 });
  assert.equal(sinDato, html({ precioTotalUsd: 50000, condicionesPago: "RESIDENCIAL" }));
  assert.ok(sinDato.includes("una seña mínima de USD 500"));
  assert.ok(sinDato.includes("50% del valor total del servicio con una anticipación mínima de 15 días"));
  assert.ok(!sinDato.includes("45% del valor"));
});

test("empresa: 5/45/30/20, con el monto de la seña y el mes de anticipación", () => {
  const texto = html({ precioTotalUsd: 50000, condicionesPago: "EMPRESA" });
  assert.ok(texto.includes("5% (cinco por ciento) del precio total del sistema, es decir USD 2.500"));
  assert.ok(texto.includes("45% del valor total"));
  assert.ok(texto.includes("30 días corridos respecto a la fecha confirmada"));
  assert.ok(!texto.includes("USD 500 (") && !texto.includes("15 días corridos respecto"));
});
