// Tests de los helpers Handlebars de la propuesta v2. Runner builtin node:test:
//   npm run test:proposal-template

import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import Handlebars from "handlebars";

import "./template.js"; // side-effect: registra los helpers (tarifaLabel, etc.)
import { renderProposalFull, renderProposalSummary } from "./template.js";
import { calculate } from "./calculator.js";
import { defaultsFixture as defaultsParaRender } from "./test-fixtures.js";

const tarifaLabel = (t: string) => Handlebars.compile("{{tarifaLabel t}}")({ t });

test("tarifaLabel: Simple → Simple", () => assert.equal(tarifaLabel("Simple"), "Simple"));
test("tarifaLabel: Doble → Doble Horario", () => assert.equal(tarifaLabel("Doble"), "Doble Horario"));
test("tarifaLabel: Triple → Triple Horario", () => assert.equal(tarifaLabel("Triple"), "Triple Horario"));
test("tarifaLabel: fallback devuelve el valor tal cual", () => assert.equal(tarifaLabel("Otra"), "Otra"));

// ─── Cuotas BBVA: se muestran en pesos SIN multiplicar por el dólar ─────────
// (calculate() ya las devuelve en pesos; el bug 40x era un `mult ...dólar` extra.)
test("cuota BBVA en pesos = valor de calculate() sin ×dólar", () => {
  const out = Handlebars.compile("{{pesos calculated.cuota24m}}")({ calculated: { cuota24m: 22450.24 } });
  assert.equal(out, "$ 22.450");
});

test("los partials NO reintroducen la multiplicación por cotizacionDolar en las cuotas", () => {
  const partials = ["financiacion.hbs", "resumen.hbs"];
  for (const p of partials) {
    const html = readFileSync(
      fileURLToPath(new URL(`../../templates/proposal-v2/partials/${p}`, import.meta.url)),
      "utf8",
    );
    assert.ok(
      !/mult\s+calculated\.cuota/.test(html),
      `${p} volvió a multiplicar la cuota por el dólar (mult calculated.cuota…)`,
    );
    for (const n of ["24", "36", "60"]) {
      assert.ok(
        html.includes(`{{pesos calculated.cuota${n}m}}`),
        `${p} debe renderizar {{pesos calculated.cuota${n}m}}`,
      );
    }
  }
});

// ─── Variante EMPRESA: el documento B2B no puede tutear ni hablar de IRPF ────
//
// El 12% de IRPF es un impuesto de persona física: en una propuesta a una
// empresa es directamente incorrecto, no un matiz de redacción. Y el tuteo
// ("tu hogar", "necesitás") delata que el documento se escribió para otro
// destinatario. Estos tests renderizan el documento completo de las dos
// variantes y verifican la separación.

const RESIDENCIAL_ONLY = [
  "tu hogar",
  "tu casa",
  "Tu ahorro",
  "Tu factura",
  "Ahorrás",
  "de tu proyecto",
  "IRPF",
  "necesitás",
  "consumís",
  "recuperás",
  "encontrás",
  "acompañarte",
  "presentarte",
];

function textoDe(
  variante: "RESIDENCIAL" | "EMPRESA" | undefined,
  extra: Record<string, unknown> = {},
  render = renderProposalFull,
): string {
  const data = {
    ...(variante ? { variante } : {}),
    cliente: { nombre: "Solar Industrial SRL", ciudad: "Montevideo", dirigidoA: "Estimados," },
    empresa: { razonSocial: "Solar Industrial SRL", rut: "210012345678" },
    factura: { pagaMensualPesos: 60000, tarifa: "Simple", suministro: "trifásico", potenciaContratadaKw: 20 },
    techo: { descripcion: "chapa", tamanoM2: 300 },
    cotizacion: { distanciaInstalacionKm: 35, cotizacionDolar: 40, markupPorcentaje: 30, plazoEntrega: "6 a 8 semanas" },
    sistema: { cantidadPaneles: 40, potenciaPanelW: 590, marcaPaneles: "Resun", potenciaInversorKw: 20, marcaInversor: "Growatt", tipoMontaje: "Techo chapa" },
    fecha: "2026-08-12",
    notas: "",
    itemsAdicionales: [],
    ...extra,
  } as unknown as Parameters<typeof renderProposalFull>[0]["data"];

  const calculated = calculate(
    data as never,
    { ...defaultsParaRender } as never,
  );
  const html = render({
    data,
    calculated,
    advisor: { name: "Asesor", jobTitle: "Asesor Comercial", email: "a@voltia.com.uy" },
  });
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
}

test("documento EMPRESA: sin tuteo ni IRPF", () => {
  const texto = textoDe("EMPRESA");
  for (const frase of RESIDENCIAL_ONLY) {
    assert.ok(!texto.includes(frase), `el documento a empresas no debería decir "${frase}"`);
  }
});

test("documento EMPRESA: incluye los datos fiscales", () => {
  const texto = textoDe("EMPRESA");
  assert.ok(texto.includes("Razón social"), "falta el bloque de razón social");
  assert.ok(texto.includes("210012345678"), "falta el RUT");
});

test("documento RESIDENCIAL: conserva su copy original", () => {
  const texto = textoDe("RESIDENCIAL");
  assert.ok(texto.includes("tu hogar"), "el residencial perdió su redacción");
  assert.ok(texto.includes("IRPF"), "el residencial perdió la mención al IRPF");
  assert.ok(!texto.includes("Razón social"), "el residencial no debe mostrar datos fiscales");
});

test("sin variante (versiones publicadas antes de B2B) renderiza el residencial", () => {
  const texto = textoDe(undefined);
  assert.ok(texto.includes("tu hogar"), "un snapshot sin variante debe renderizar como residencial");
});

// ─── Empresa: microgeneración o suscriptor con generación ───────────────────
const facturaGc2 = {
  pagaMensualPesos: 1372000,
  tarifa: "Triple",
  suministro: "trifásico",
  potenciaContratadaKw: 500,
  tarifaUte: "GC2",
  tensionKv: 6.4,
  consumoAnualKwh: 100000,
};

test("SUSCRIPTOR: textos del régimen, tarifa real y supuestos del ahorro", () => {
  const texto = textoDe("EMPRESA", { factura: facturaGc2, incluirBess: true });
  assert.ok(texto.includes("Suscriptor con Generación"));
  assert.ok(texto.includes("Tramitación MIEM y UTE"));
  assert.ok(texto.includes("Grandes Consumidores GC2 (media tensión, 6,4 kV)"));
  assert.ok(texto.includes("85 % de lo generado"));
  assert.ok(texto.includes("precio spot"));
  assert.ok(texto.includes("a coordinar con UTE"));
  assert.ok(!texto.includes("al mismo precio al que UTE vende"));
  assert.ok(!texto.includes("Por la carga impositiva"));
  assert.ok(!texto.includes("Triple Horario"));
  assert.ok(!texto.includes("3 días"));
});

test("MICRO: conserva sus textos, con la tarifa real y sin precio spot", () => {
  const texto = textoDe("EMPRESA", {
    regimen: "MICRO",
    factura: { ...facturaGc2, tarifaUte: "MC1", tensionKv: undefined },
  });
  assert.ok(!texto.includes("Suscriptor con Generación"));
  assert.ok(texto.includes("al mismo precio al que UTE vende"));
  assert.ok(texto.includes("MC1"));
  assert.ok(!texto.includes("precio spot"));
});

test("EMPRESA: pagos 5/45/30/20, precio sin IVA y sin BBVA, en los dos regímenes", () => {
  for (const regimen of ["MICRO", "SUSCRIPTOR"]) {
    for (const render of [renderProposalFull, renderProposalSummary]) {
      const texto = textoDe("EMPRESA", { regimen, factura: facturaGc2 }, render);
      assert.ok(!texto.includes("BBVA"), `${regimen}: no va BBVA`);
      assert.ok(!texto.includes("50% de pago inicial"));
      assert.ok(texto.includes("Total sin IVA"));
      assert.ok(texto.includes("45%"));
    }
  }
});

test("EMPRESA: la financiación BBVA sale solo si se eligió mostrarla, y sin el plan de granizo", () => {
  for (const render of [renderProposalFull, renderProposalSummary]) {
    const con = textoDe("EMPRESA", { incluirFinanciacion: true }, render);
    assert.ok(con.includes("BBVA") && con.includes("60 cuotas"));
    assert.ok(con.includes("45%"), "los pagos por avance siguen estando");
    assert.ok(!con.includes("Plan de Protección contra Granizo"));
    assert.ok(!textoDe("EMPRESA", { incluirFinanciacion: false }, render).includes("BBVA"));
  }
});

test("EMPRESA: la página de baterías solo sale si se pidió, y si no está nadie remite a ella", () => {
  assert.ok(textoDe("EMPRESA", { incluirBess: true }).includes("Sistema de baterías (BESS)"));
  for (const regimen of ["MICRO", "SUSCRIPTOR"]) {
    assert.ok(!textoDe("EMPRESA", { regimen, incluirBess: false }).includes("BESS"));
  }
});

test("EMPRESA: el % del consumo sale del cálculo y no se afirma sin el dato", () => {
  assert.match(textoDe("EMPRESA", { factura: facturaGc2 }), /cerca del \d+ % del consumo anual/);
  const sinDato = textoDe("EMPRESA");
  assert.ok(!sinDato.includes("cerca del"));
  assert.ok(!sinDato.includes("undefined") && !sinDato.includes("NaN"));
});

test("EMPRESA: en suscriptor no sale el plazo automático, pero se respeta el escrito a mano", () => {
  const con = (plazoEntrega: string) =>
    textoDe("EMPRESA", {
      regimen: "SUSCRIPTOR",
      cotizacion: { distanciaInstalacionKm: 35, cotizacionDolar: 40, markupPorcentaje: 30, plazoEntrega },
    });
  assert.ok(con("4 a 5 semanas").includes("a coordinar según la autorización del MIEM"));
  assert.ok(con("20 a 24 semanas").includes("20 a 24 semanas"));
});

test("con ítems adicionales, el resumen de empresa muestra la inversión del sistema base", () => {
  const itemsAdicionales = [{ id: "1", nombre: "Cargador", descripcion: "", precioSinIvaUsd: 5000 }];
  const extra = { factura: facturaGc2, incluirFinanciacion: true };
  const resumen = (t: string) => t.slice(t.indexOf("Inversión (sin IVA)"), t.indexOf("Generación anual"));
  const base = textoDe("EMPRESA", extra);
  const conItems = textoDe("EMPRESA", { ...extra, itemsAdicionales });
  assert.ok(resumen(base).length > 0);
  assert.equal(resumen(conItems), resumen(base));
  assert.ok(conItems.includes("No incluye los ítems adicionales opcionales"));
  assert.ok(conItems.includes("Las cuotas corresponden al sistema base"));
  assert.ok(!base.includes("Las cuotas corresponden al sistema base"));
});
