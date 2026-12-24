// Armado y publicación de propuestas comerciales desde el chat, con los dos
// cotizadores: residencial y empresa (B2B). Si no se dice cuál, se usa el del
// tipo de cliente del lead. El B2B pide además razón social y RUT para emitir,
// y suma el desglose de la comisión del asesor, como el panel del cotizador.
//
// Se puede pedir todo lo que tiene el formulario. La cotización del dólar
// respeta su candado: si administración la fijó, no se cambia y se avisa. Los
// costos de cada ítem (paneles, estructura, mano de obra…) igual que el
// panel "Costeo" del cotizador, con el mismo permiso (VENTAS:EDIT).

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { Action, Module, ProposalVariante } from "@prisma/client";
import { z } from "zod";

import { prisma } from "../../../lib/prisma.js";
import {
  computeDraftComision,
  computeDraftCosteo,
  computeDraftResumenComercial,
  draftMissingFields,
  draftQualityIssues,
  ensureDraft,
  upsertDraft,
} from "../../../services/proposal/draft.service.js";
import type { DraftDataPublish } from "../../../services/proposal/schemas/draft.schema.js";
import type { BalanceEnergia } from "../../../services/proposal/balance-energia.js";
import { interpretarMarkup } from "../../../services/proposal/calculator.js";
import {
  describirInversores,
  listaInversoresDistintos,
  sincronizarSistemaInversores,
} from "../../../services/proposal/inversores.js";
import {
  nombreTarifa,
  regimenEfectivo,
  TARIFAS_UTE_EMPRESA,
} from "../../../services/proposal/tarifas-ute.js";
import { publishVersion } from "../../../services/proposal/version.service.js";
import { requirePermission, type McpUser } from "../context.js";
import { buildDownloadUrl, nombrePdfPropuesta } from "../descargas.routes.js";
import { hasPermission } from "../../../middleware/authorize.middleware.js";
import { campos, pesos, porcentaje, texto, usd } from "../format.js";
import {
  ajustesComoCampos,
  aplicarAjustesCosteo,
  aplicarDatosGenerales,
  aplicarEmpresa,
  aplicarInversores,
  aplicarSuministroEmpresa,
  detalleAhorroEmpresa,
  elegirVariante,
  fijadoPorAdministracion,
  lineasCosteo,
  NOMBRE_REGIMEN,
  vinoAlgoDeCosteo,
  vinoAlgoDeEmpresa,
  vinoAlgoDeSuministroEmpresa,
  type AjustesCosteoPedido,
} from "./propuesta.logic.js";

const tipoSchema = z
  .enum(["residencial", "empresa"])
  .optional()
  .describe(
    "Qué cotizador: residencial o empresa (B2B). Si no se pasa, el del tipo de cliente del lead. " +
      "Cada uno tiene su propio borrador.",
  );

const nombreCotizador = (v: ProposalVariante) => (v === ProposalVariante.EMPRESA ? "empresa (B2B)" : "residencial");

/**
 * Cómo se llama cada campo en una conversación. Traduce los paths que devuelven
 * `draftMissingFields` y `draftQualityIssues`, que son útiles para un formulario
 * pero ilegibles en un chat.
 */
const NOMBRE_CAMPO: Record<string, string> = {
  "cliente.nombre": "el nombre del cliente",
  "cliente.ciudad": "la ciudad",
  "empresa.razonSocial": "la razón social de la empresa",
  "empresa.rut": "el RUT de la empresa",
  "factura.pagaMensualPesos": "cuánto paga de UTE por mes (en pesos)",
  "factura.tarifa": "la tarifa (Simple, Doble o Triple)",
  "factura.tarifaUte": "la tarifa real de UTE de la empresa (GS, GHE, MC1 a MC3, GC1 a GC5; figura en la factura)",
  "factura.suministro": "el suministro (monofásico o trifásico)",
  "factura.potenciaContratadaKw": "la potencia contratada en kW",
  "techo.descripcion": "de qué es el techo",
  "techo.tamanoM2": "los metros cuadrados de techo disponibles",
  "cotizacion.distanciaInstalacionKm": "la distancia hasta la obra en km",
  "cotizacion.cotizacionDolar": "la cotización del dólar",
  "cotizacion.markupPorcentaje": "el markup",
  "cotizacion.plazoEntrega": "el plazo de entrega",
  "sistema.cantidadPaneles": "cuántos paneles lleva",
  "sistema.potenciaPanelW": "la potencia de cada panel en W",
  "sistema.marcaPaneles": "la marca de los paneles",
  "sistema.potenciaInversorKw": "la potencia del inversor en kW",
  "sistema.marcaInversor": "la marca del inversor",
  "sistema.inversores":
    "los inversores: marca y potencia de cada uno, y que los paneles asignados sumen los del sistema",
  "sistema.tipoMontaje": "el tipo de montaje",
  fecha: "la fecha de la propuesta",
};

function nombrarCampos(paths: string[]): string {
  // Los errores de un inversor puntual llegan como "sistema.inversores.1.marca":
  // en el chat alcanza con decir que hay que revisar los inversores.
  const normalizados = paths.map((p) => (p.startsWith("sistema.inversores") ? "sistema.inversores" : p));
  return [...new Set(normalizados)].map((p) => NOMBRE_CAMPO[p] ?? p).join("\n- ");
}

function describirBalance(b: BalanceEnergia): string {
  return (
    `genera ${numeroUy(b.generacionKwh)} kWh por año y consume ${numeroUy(b.consumoKwh)} (${b.porcentaje}%): ` +
    (b.superaConsumo
      ? "se le vendería a UTE más energía de la que se le compra, y UTE no lo permite"
      : "se le vende a UTE menos energía de la que se le compra")
  );
}

/**
 * El resumen que se lee antes de confirmar.
 *
 * `verInterno` lo decide quien llama según el permiso: con él se agrega lo que
 * gana la empresa, que no se le muestra al cliente. El markup en porcentaje va
 * siempre — lo elige el propio asesor, y poder escribirlo sin poder leerlo era
 * una asimetría que obligaba a abrir la aplicación para saber con qué quedó.
 */
function bloqueResumen(
  r: NonNullable<Awaited<ReturnType<typeof computeDraftResumenComercial>>>,
  verInterno: boolean,
  esEmpresa: boolean,
  mostrarFinanciacion: boolean,
) {
  const sistema = campos([
    ...(esEmpresa ? ([["Precio final sin IVA", usd(r.precioFinalSinIva)]] as [string, string | null][]) : []),
    ["Precio final (IVA incluido)", usd(r.precioFinalConIva)],
    ["Potencia", `${r.potenciaKwp.toFixed(2)} kWp`],
    ["Paneles", `${r.cantidadPaneles} × ${r.potenciaPanelW} W ${r.marcaPaneles}`.trim()],
    ["Inversor", r.marcaInversor],
    [esEmpresa ? "Precio por watt (con IVA)" : "Precio por watt", `USD ${r.usdPorWatt.toFixed(2)}`],
    ["Markup aplicado", `${r.markupPorcentaje.toFixed(1)}%`],
    ["Plazo de entrega", r.plazoEntrega],
  ]);

  const ahorro = campos([
    ["Ahorro mensual", pesos(r.ahorroMensualPesos)],
    ["Ahorro anual", usd(r.ahorroAnualUsd)],
    ["Porcentaje de ahorro", porcentaje(r.porcentajeAhorro)],
    ["Nueva factura UTE", pesos(r.pagaNuevoUtePesos)],
    ["Retorno de la inversión", `${r.priAnios.toFixed(1)} años`],
    ...(r.balanceEnergia ? [["Balance de energía", describirBalance(r.balanceEnergia)] as [string, string]] : []),
    ...detalleAhorroEmpresa(r.ahorroEmpresa),
  ]);

  const cuotas = campos([
    ["24 cuotas", pesos(r.cuota24m)],
    ["36 cuotas", pesos(r.cuota36m)],
    ["60 cuotas", pesos(r.cuota60m)],
  ]);

  const interno = verInterno
    ? "\n\nINTERNO — no mostrar al cliente\n" +
      campos([
        ["Ganancia de la empresa", usd(r.interno.gananciaUsd)],
        ["Margen sobre la venta", porcentaje(r.interno.margenSobreVenta, 1)],
      ])
    : "";

  return (
    // La propuesta de empresa se paga 5/45/30/20; las cuotas van solo si se eligió mostrarlas.
    [sistema, `AHORRO Y RETORNO\n${ahorro}`, ...(!mostrarFinanciacion ? [] : [`FINANCIACIÓN BBVA\n${cuotas}`])].join("\n\n") + interno
  );
}

/**
 * La comisión del asesor en el B2B, igual que el panel del cotizador: base sobre
 * la venta más un excedente si el markup supera el de referencia. La ve el
 * propio asesor (mismo permiso que el panel), no va al cliente.
 */
// Los porcentajes de comisión del B2B vienen como fracción (0.04 = 4%); el
// markup de referencia, en cambio, ya viene en porcentaje. Igual que el panel.
const pctFraccion = (f: number) => `${(f * 100).toLocaleString("es-UY", { maximumFractionDigits: 2 })}%`;

function bloqueComisionB2B(c: NonNullable<Awaited<ReturnType<typeof computeDraftComision>>>): string {
  if (c.comisionFijadaAMano) {
    return "COMISIÓN DEL ASESOR — no mostrar al cliente\n" + campos([["Comisión (fijada a mano)", usd(c.comisionTotalUsd)]]);
  }
  return (
    "COMISIÓN DEL ASESOR — no mostrar al cliente\n" +
    campos([
      ["Base", `${usd(c.comisionBaseUsd)} (${pctFraccion(c.comisionBasePorcentaje)} de la venta sin IVA)`],
      [
        "Excedente",
        `${usd(c.comisionExcedenteUsd)} (${pctFraccion(c.comisionExcedentePorcentaje)} de lo que el markup pasa del ${c.markupReferenciaPorcentaje}% de referencia)`,
      ],
      ["Total", `${usd(c.comisionTotalUsd)} (${pctFraccion(c.comisionPctEfectivo)} efectivo)`],
      ["Con el markup de referencia sería", usd(c.comisionEnReferenciaUsd)],
    ])
  );
}

// usd() acepta vacíos y puede devolver null; para el costeo siempre hay número.
const usdTexto = (n: number) => usd(n) ?? "—";
const numeroUy = (n: number) => n.toLocaleString("es-UY", { maximumFractionDigits: 2 });

/**
 * Lo que ya está cargado en el borrador.
 *
 * Se muestra siempre, incluso cuando falta algo: hasta acá la herramienta solo
 * decía qué faltaba, así que no había forma de auditar lo cargado sin abrir la
 * aplicación — que es justo lo que el conector viene a evitar.
 */
function bloqueCargado(d: DraftDataPublish): string {
  const m2 = d.techo?.tamanoM2;
  return (
    "CARGADO EN EL BORRADOR\n" +
    campos([
      ["Cliente", d.cliente?.nombre],
      ["Ciudad", d.cliente?.ciudad || "—"],
      ["Fecha", d.fecha || "—"],
      ...(d.variante === "EMPRESA"
        ? ([
            ["Razón social", d.empresa?.razonSocial || "—"],
            ["RUT", d.empresa?.rut || "—"],
            ["Contacto", [d.empresa?.contactoNombre, d.empresa?.contactoCargo].filter(Boolean).join(", ") || "—"],
            ["Saludo de la carta", d.cliente?.dirigidoA || "—"],
          ] as [string, string][])
        : []),
      ["Tipo de techo", d.techo?.descripcion || "—"],
      ["Superficie de techo", m2 && m2 > 0 ? `${m2} m²` : "—"],
      ["Tipo de montaje", d.sistema?.tipoMontaje || "—"],
      [
        "Paneles",
        d.sistema?.cantidadPaneles
          ? `${d.sistema.cantidadPaneles} × ${d.sistema.potenciaPanelW ?? "?"} W ${d.sistema.marcaPaneles ?? ""}`.trim()
          : "—",
      ],
      [
        "Inversor",
        listaInversoresDistintos(d.sistema)
          ? describirInversores(listaInversoresDistintos(d.sistema)!)
          : d.sistema?.potenciaInversorKw
          ? `${(d.sistema.cantidadInversores ?? 1) > 1 ? `${d.sistema.cantidadInversores} × ` : ""}${d.sistema.potenciaInversorKw} kW ${d.sistema.marcaInversor ?? ""}`.trim()
          : (d.sistema?.marcaInversor ?? "—"),
      ],
      ["Suministro", d.factura?.suministro || "—"],
      [
        "Potencia contratada",
        d.factura?.potenciaContratadaKw ? `${d.factura.potenciaContratadaKw} kW` : "—",
      ],
      ...(d.variante === "EMPRESA"
        ? ([
            ["Tarifa de UTE", d.factura?.tarifaUte ? nombreTarifa(d.factura.tarifaUte, d.factura.tensionKv) : "—"],
            [
              "Régimen",
              `${NOMBRE_REGIMEN[regimenEfectivo(d)]} (${d.regimen ? "elegido a mano" : "según la tarifa y la potencia"})`,
            ],
            ["Consumo anual", d.factura?.consumoAnualKwh ? `${numeroUy(d.factura.consumoAnualKwh)} kWh` : "—"],
            [
              "Autoconsumo",
              d.autoconsumoPorcentaje !== undefined ? `${numeroUy(d.autoconsumoPorcentaje)}%` : "el de fábrica",
            ],
            [
              "Precio de lo inyectado",
              d.precioInyeccionPesos !== undefined
                ? `${numeroUy(d.precioInyeccionPesos)} pesos por kWh`
                : "el que corresponde al régimen",
            ],
            ["Página de baterías", d.incluirBess ? "sí" : "no"],
            ["Financiación BBVA", d.incluirFinanciacion ? "se muestra" : "no se muestra"],
          ] as [string, string][])
        : ([
            ["Tarifa", d.factura?.tarifa || "—"],
            ["Consumo anual", d.factura?.consumoAnualKwh ? `${numeroUy(d.factura.consumoAnualKwh)} kWh` : "—"],
          ] as [string, string][])),
      ["Factura mensual", d.factura?.pagaMensualPesos ? pesos(d.factura.pagaMensualPesos) : "—"],
      ["Markup", `${(interpretarMarkup(d.cotizacion?.markupPorcentaje ?? 0) * 100).toFixed(1)}%`],
      ["Cotización del dólar", d.cotizacion?.cotizacionDolar ? `${numeroUy(d.cotizacion.cotizacionDolar)} pesos` : "—"],
      ["Distancia", d.cotizacion?.distanciaInstalacionKm !== undefined ? `${d.cotizacion.distanciaInstalacionKm} km` : "—"],
      ["Plazo de entrega", d.cotizacion?.plazoEntrega || "—"],
      [
        "Ítems adicionales",
        d.itemsAdicionales?.length
          ? d.itemsAdicionales.map((i) => `${i.nombre} (${usd(i.precioSinIvaUsd)} sin IVA)`).join(", ")
          : "—",
      ],
      ["Notas", d.notas || "—"],
    ])
  );
}

/**
 * Los costos fijados a mano, aparte de lo cargado: pegados debajo de las notas
 * se leían como parte de ellas y terminaban copiados ahí.
 */
function bloqueAjustes(d: DraftDataPublish): string[] {
  const ajustes = ajustesComoCampos(d.costos, usdTexto);
  return ajustes.length > 0
    ? ["COSTOS FIJADOS A MANO, solo en esta cotización (no son notas)\n" + campos(ajustes)]
    : [];
}

/**
 * El costeo de la cotización, como el panel del cotizador. Lo ve quien cotiza
 * (VENTAS:EDIT, el mismo permiso que el panel): costo real, no va al cliente.
 */
async function bloqueCosteo(leadId: string, variante: ProposalVariante): Promise<string> {
  const { calc, fabrica, ajustes } = await computeDraftCosteo(leadId, variante);
  return (
    "COSTEO EN USD SIN IVA — no mostrar al cliente\n" + campos(lineasCosteo(calc, fabrica, ajustes, usdTexto))
  );
}

const costoSchema = z.number().min(0).nullable().optional();

export function registerPropuestaTools(server: McpServer, user: McpUser) {
  server.registerTool(
    "preparar_propuesta",
    {
      title: "Preparar propuesta (residencial o empresa)",
      description:
        "Consulta o corrige el borrador de la propuesta de un cliente potencial, con el " +
        "cotizador residencial o el de empresa (B2B). Llamada solo con el lead_id NO escribe " +
        "nada: devuelve el estado del borrador, qué hay cargado y qué falta. Con datos, los " +
        "guarda. El resto lo completa con los valores por defecto del cotizador y lo que ya " +
        "sabe del cliente. En empresa, para emitir hacen falta la razón social, el RUT y la tarifa " +
        "real de UTE (tarifa_ute); ahí también se elige microgeneración o suscriptor. El " +
        "contacto es opcional pero arma el saludo de la carta. Con `costeo` se pisan los " +
        "costos de los ítems (paneles, estructura, eléctrica, inversor, meter, costos fijos y " +
        "variables, mano de obra) solo para esta propuesta, como en el panel Costeo del " +
        "cotizador; ver_costeo muestra la tabla. Acepta todos los campos del formulario, también " +
        "ítems adicionales, fecha y cotización del dólar. No emite nada: para eso está " +
        "publicar_propuesta.",
      inputSchema: {
        lead_id: z.string().min(1).describe("Identificador del cliente potencial"),
        tipo: tipoSchema,
        razon_social: z.string().optional().describe("Solo empresa: razón social a la que va la propuesta"),
        rut: z.string().optional().describe("Solo empresa: RUT de la empresa"),
        contacto_nombre: z
          .string()
          .optional()
          .describe("Solo empresa: quién recibe la propuesta. La carta lo saluda a él/ella."),
        contacto_cargo: z.string().optional().describe("Solo empresa: cargo del contacto"),
        regimen: z
          .enum(["microgeneracion", "suscriptor", "automatico"])
          .optional()
          .describe(
            "Solo empresa: régimen de conexión. Si no se pasa, lo deduce el cotizador (media " +
              "tensión o más de 150 kW = suscriptor con generación). 'automatico' vuelve a deducirlo.",
          ),
        tarifa_ute: z
          .enum(TARIFAS_UTE_EMPRESA)
          .optional()
          .describe(
            "Solo empresa: tarifa real, como figura en la factura de UTE. GS General Simple, GHE " +
              "General Hora-Estacional, MC Medianos Consumidores, GC Grandes Consumidores. Hace " +
              "falta para emitir: de ella sale el ahorro.",
          ),
        tension_kv: z
          .number()
          .positive()
          .optional()
          .describe("Solo empresa: tensión del suministro en kV (0.23, 0.4, 6.4, 15, 22, 31.5…)"),
        consumo_anual_kwh: z.number().min(0).optional()
          .describe(
            "Consumo de UTE en kWh por año (residencial o empresa). Con este dato se compara lo que genera " +
              "el sistema con lo que consume el cliente. Es informativo: no hace falta para emitir.",
          ),
        autoconsumo_porcentaje: z
          .number()
          .min(0)
          .max(100)
          .nullable()
          .optional()
          .describe(
            "Solo empresa: qué parte de lo generado se consume en el momento, de 0 a 100. " +
              "null = volver al valor de fábrica.",
          ),
        precio_inyeccion_pesos: z
          .number()
          .min(0)
          .nullable()
          .optional()
          .describe(
            "Solo empresa: pesos por kWh sin IVA a los que se cobra lo inyectado. null = el que " +
              "corresponde al régimen.",
          ),
        pagina_baterias: z
          .boolean()
          .optional()
          .describe("Solo empresa: si la propuesta lleva la página de baterías (BESS). No cambia el precio."),
        mostrar_financiacion_bbva: z
          .boolean()
          .optional()
          .describe("Solo empresa: si la propuesta muestra las cuotas del BBVA. Por defecto no. No cambia el precio."),
        nombre_cliente: z
          .string()
          .trim()
          .min(1)
          .optional()
          .describe("Nombre del cliente en la propuesta. No cambia el del lead."),
        fecha: z
          .string()
          .date()
          .optional()
          .describe("Fecha de la propuesta, AAAA-MM-DD. Si ya pasó, al emitir sale con la del día."),
        ciudad: z.string().optional().describe("Ciudad donde se instala"),
        paga_ute_mensual_pesos: z
          .number()
          .positive()
          .optional()
          .describe("Cuánto paga de UTE por mes, EN PESOS"),
        cantidad_paneles: z.number().int().positive().optional(),
        potencia_panel_w: z.number().min(100).optional(),
        marca_paneles: z.string().optional(),
        potencia_inversor_kw: z
          .number()
          .positive()
          .optional()
          .describe("Potencia de UN inversor en kW, no la suma de todos"),
        cantidad_inversores: z
          .number()
          .int()
          .positive()
          .optional()
          .describe(
            "Cuántos inversores iguales lleva. Más de uno sirve para cotizar varias " +
              "instalaciones juntas: multiplica el costo del inversor y el de la " +
              "instalación eléctrica. Los paneles se cargan sumados en cantidad_paneles.",
          ),
        marca_inversor: z.string().optional(),
        inversores: z
          .array(
            z.object({
              marca: z.string().min(1),
              potencia_kw: z.number().positive(),
              paneles: z
                .number()
                .int()
                .min(0)
                .optional()
                .describe("Paneles de este inversor. Si no se pasa, se reparten solos por potencia."),
            }),
          )
          .optional()
          .describe(
            "Inversores DISTINTOS (marca y potencia propias), por ejemplo un Growatt de 8 kW y " +
              "un Huawei de 6 kW. Con dos o más reemplaza a potencia_inversor_kw, " +
              "cantidad_inversores y marca_inversor, y cada inversor se cotiza por separado. " +
              "Una lista vacía vuelve a inversores iguales; si ya eran iguales no cambia nada.",
          ),
        techo_m2: z.number().positive().optional().describe("Metros cuadrados disponibles"),
        techo_descripcion: z.string().optional().describe("De qué es el techo: chapa, losa…"),
        tipo_montaje: z.string().optional(),
        tarifa: z
          .enum(["Simple", "Doble", "Triple"])
          .optional()
          .describe("Solo residencial. En empresa va tarifa_ute."),
        suministro: z.enum(["monofásico", "trifásico"]).optional(),
        potencia_contratada_kw: z.number().min(0).optional(),
        distancia_km: z.number().min(0).optional(),
        plazo_entrega: z.string().optional(),
        markup_porcentaje: z
          .number()
          .min(0)
          .max(100)
          .optional()
          .describe("Margen del asesor. Solo si lo pide explícitamente."),
        cotizacion_dolar: z
          .number()
          .positive()
          .optional()
          .describe(
            "Pesos por dólar de esta propuesta. Mueve el precio: solo si lo pide " +
              "explícitamente. Si administración la fijó, no se cambia.",
          ),
        items_adicionales: z
          .array(
            z.object({
              nombre: z.string().trim().min(1),
              precio_usd_sin_iva: z.number().min(0),
              descripcion: z.string().optional(),
              potencia_w: z.number().min(0).optional(),
            }),
          )
          .optional()
          .describe(
            "Ítems adicionales (Variante B): algo que se suma al precio del sistema, por " +
              "ejemplo baterías. Es la lista COMPLETA: reemplaza a la cargada, así que para " +
              "agregar uno hay que mandar también los que ya están. Vacía los saca todos.",
          ),
        notas: z
          .string()
          .optional()
          .describe("Notas del asesor. Reemplaza las que haya. No copiar acá los costos ni los ajustes."),
        comision_vendedor_usd: z
          .number()
          .min(0)
          .nullable()
          .optional()
          .describe(
            "Comisión del asesor en USD sin IVA, solo para esta cotización. 0 = la venta no " +
              "lleva comisión. null = volver al cálculo normal. Solo si lo pide explícitamente.",
          ),
        comision_bbva_usd: z
          .number()
          .min(0)
          .nullable()
          .optional()
          .describe(
            "Comisión del BBVA en USD sin IVA, solo para esta cotización. 0 = no la lleva " +
              "(por ejemplo, el cliente no paga con el BBVA). null = volver al cálculo normal. " +
              "Solo si lo pide explícitamente.",
          ),
        costeo: z
          .object({
            paneles_costo_unitario_usd: costoSchema,
            paneles_cantidad: costoSchema,
            estructura_costo_unitario_usd: costoSchema,
            estructura_cantidad: costoSchema,
            electrica_costo_unitario_usd: costoSchema,
            electrica_cantidad: costoSchema,
            inversor_costo_unitario_usd: costoSchema,
            inversor_cantidad: costoSchema,
            meter_costo_unitario_usd: costoSchema,
            meter_cantidad: costoSchema,
            costos_fijos_usd: costoSchema,
            costos_variables_usd: costoSchema,
            mano_de_obra_usd: costoSchema,
          })
          .strict()
          .optional()
          .describe(
            "Costos de ESTA cotización, en USD sin IVA (los costos por unidad, los fijos, " +
              "los variables y la mano de obra en total). No cambian los valores por defecto " +
              "ni otras propuestas. null = volver al valor de fábrica de ese ítem. Mueven el " +
              "precio: solo si lo pide explícitamente.",
          ),
        restablecer_costeo: z
          .literal(true)
          .optional()
          .describe(
            "Borra todos los costos fijados a mano (incluidas las comisiones) y vuelve a los " +
              "valores de fábrica. Se aplica antes que costeo, si vienen los dos.",
          ),
        ver_costeo: z
          .boolean()
          .optional()
          .describe(
            "Muestra la tabla de costeo (costo real, no va al cliente). Sale sola si hay " +
              "costos fijados a mano o si se cambió alguno.",
          ),
      },
    },
    async (args) => {
      await requirePermission(user, Module.VENTAS, Action.EDIT);

      const lead = await prisma.salesLead.findFirst({
        where: { id: args.lead_id, deletedAt: null },
        select: { id: true, clientName: true, tipoCliente: true },
      });
      if (!lead) return texto(`No encontré ningún cliente potencial con el id ${args.lead_id}.`);
      const VARIANTE = elegirVariante(args.tipo, lead.tipoCliente);
      const esEmpresa = VARIANTE === ProposalVariante.EMPRESA;
      const avisoEmpresa =
        !esEmpresa && (vinoAlgoDeEmpresa(args) || vinoAlgoDeSuministroEmpresa({ ...args, consumo_anual_kwh: undefined }))
          ? "Ojo: los datos de empresa (razón social, RUT, contacto, régimen, tarifa de empresa, supuestos del ahorro) solo se usan en el cotizador de empresa; en esta propuesta residencial los ignoré."
          : null;

      // Trae el borrador completo (lo crea con la precarga si no existía).
      const draft = await ensureDraft(lead.id, user.id, VARIANTE);
      const actual = draft.data as DraftDataPublish;

      // Se arma el objeto entero y no un parche: el esquema del borrador es
      // estricto y un PUT parcial pisaría el resto.
      const data = {
        ...actual,
        cliente: {
          ...actual.cliente,
          ...(args.ciudad !== undefined && { ciudad: args.ciudad }),
        },
        factura: {
          ...actual.factura,
          ...(args.paga_ute_mensual_pesos !== undefined && {
            pagaMensualPesos: args.paga_ute_mensual_pesos,
          }),
          ...(args.tarifa !== undefined && { tarifa: args.tarifa }),
          ...(args.suministro !== undefined && { suministro: args.suministro }),
          ...(args.potencia_contratada_kw !== undefined && {
            potenciaContratadaKw: args.potencia_contratada_kw,
          }),
          ...(args.consumo_anual_kwh !== undefined && { consumoAnualKwh: args.consumo_anual_kwh }),
        },
        techo: {
          ...actual.techo,
          ...(args.techo_descripcion !== undefined && { descripcion: args.techo_descripcion }),
          ...(args.techo_m2 !== undefined && { tamanoM2: args.techo_m2 }),
        },
        cotizacion: {
          ...actual.cotizacion,
          ...(args.distancia_km !== undefined && { distanciaInstalacionKm: args.distancia_km }),
          ...(args.markup_porcentaje !== undefined && {
            markupPorcentaje: args.markup_porcentaje,
          }),
          ...(args.plazo_entrega !== undefined && { plazoEntrega: args.plazo_entrega }),
        },
        sistema: {
          ...actual.sistema,
          ...(args.cantidad_paneles !== undefined && { cantidadPaneles: args.cantidad_paneles }),
          ...(args.potencia_panel_w !== undefined && { potenciaPanelW: args.potencia_panel_w }),
          ...(args.marca_paneles !== undefined && { marcaPaneles: args.marca_paneles }),
          ...(args.tipo_montaje !== undefined && { tipoMontaje: args.tipo_montaje }),
        },
        ...(args.notas !== undefined && { notas: args.notas }),
      };
      // Costos y comisiones fijados a mano: viven en los ajustes del costeo,
      // igual que cuando se pisan en la aplicación. null borra el ajuste (vuelve
      // al valor de fábrica) y, si no queda ninguno, se saca el objeto entero.
      const pedidoCosteo: AjustesCosteoPedido = {
        ...args.costeo,
        comision_vendedor_usd: args.comision_vendedor_usd,
        comision_bbva_usd: args.comision_bbva_usd,
      };
      const tocoCosteo = vinoAlgoDeCosteo(pedidoCosteo, args.restablecer_costeo);
      if (tocoCosteo) {
        const costos = aplicarAjustesCosteo(actual.costos, pedidoCosteo, args.restablecer_costeo);
        if (costos) data.costos = costos;
        else delete data.costos;
      }
      data.sistema = aplicarInversores(data.sistema, args);
      // Lo mismo que hace upsertDraft al guardar: con la lista, cantidad /
      // potencia / marca clásicas se derivan de ella. Se aplica también acá para
      // que el "cargado" y los faltantes que se devuelven sean los guardados.
      data.sistema = sincronizarSistemaInversores(data.sistema);
      const defaults =
        args.cotizacion_dolar !== undefined
          ? await prisma.proposalDefaults.findUnique({ where: { id: "singleton" }, select: { data: true } })
          : null;
      const generales = aplicarDatosGenerales(
        data as DraftDataPublish,
        args,
        fijadoPorAdministracion(defaults?.data, "cotizacionDolarDefault"),
      );
      // Datos de la empresa (solo B2B) y saludo de la carta.
      const suministro = aplicarSuministroEmpresa(aplicarEmpresa(generales.data, args), args);
      const nuevo = suministro.data;
      const avisos = [avisoEmpresa, ...generales.avisos, suministro.aviso].filter((a): a is string => a !== null);

      // Solo se escribe si algo cambió de verdad. Antes se guardaba siempre y
      // la respuesta decía "guardé lo que me pasaste" aunque no hubiera venido
      // ningún dato: sugería una escritura que no había ocurrido.
      const huboCambios = JSON.stringify(nuevo) !== JSON.stringify(actual);
      if (huboCambios) await upsertDraft(lead.id, nuevo, user.id, VARIANTE);

      // Falta de campos (schema) + valores que el schema tolera pero producen
      // una propuesta sin sentido.
      const faltantes = draftMissingFields(nuevo) ?? [];
      const flojos = draftQualityIssues(nuevo);
      const pendientes = [...new Set([...faltantes, ...flojos])];

      const cotizador = `Cotizador ${nombreCotizador(VARIANTE)}.`;
      if (pendientes.length > 0) {
        return texto(
          huboCambios
            ? `Guardé lo que me pasaste para ${lead.clientName}. ${cotizador}`
            : `Borrador de ${lead.clientName} (no cambié nada). ${cotizador}`,
          ...avisos,
          bloqueCargado(nuevo),
          ...bloqueAjustes(nuevo),
          "FALTA PARA EMITIR\n- " + nombrarCampos(pendientes),
        );
      }

      const resumen = await computeDraftResumenComercial(lead.id, VARIANTE);
      if (!resumen) {
        return texto(
          "El borrador quedó guardado pero no pude calcular los números. " +
            "Revisalo desde la aplicación.",
        );
      }

      // La ganancia solo la ve quien ya tiene acceso al cálculo interno en la
      // aplicación. El markup en porcentaje se muestra siempre.
      const verInterno = await hasPermission(user.role, Module.VENTAS, Action.DEBUG_CALCULADORA);
      const comision = esEmpresa ? await computeDraftComision(lead.id, VARIANTE) : null;

      return texto(
        huboCambios
          ? `Propuesta lista para ${lead.clientName}. ${cotizador}`
          : `Borrador de ${lead.clientName} (no cambié nada), listo para emitir. ${cotizador}`,
        ...avisos,
        bloqueCargado(nuevo),
        ...bloqueAjustes(nuevo),
        bloqueResumen(resumen, verInterno, esEmpresa, !esEmpresa || nuevo.incluirFinanciacion === true),
        ...(comision ? [bloqueComisionB2B(comision)] : []),
        ...(args.ver_costeo || tocoCosteo || nuevo.costos ? [await bloqueCosteo(lead.id, VARIANTE)] : []),
        "Si está bien, decime que la emita y genero el PDF.",
      );
    },
  );

  server.registerTool(
    "publicar_propuesta",
    {
      title: "Emitir la propuesta",
      description:
        "Emite la propuesta (residencial o empresa, la misma que se preparó): genera el PDF definitivo y la registra como una " +
        "versión nueva. USAR SOLO después de que la persona haya visto los números que " +
        "devolvió preparar_propuesta y haya dicho explícitamente que los emita. " +
        "Nunca llamarla por iniciativa propia ni para 'ver cómo queda'.",
      inputSchema: {
        lead_id: z.string().min(1),
        tipo: tipoSchema,
        confirmar: z
          .literal(true)
          .describe("Solo true, y solo si la persona confirmó los números que ya vio."),
      },
    },
    async ({ lead_id, tipo }) => {
      await requirePermission(user, Module.VENTAS, Action.CREATE);

      const lead = await prisma.salesLead.findFirst({
        where: { id: lead_id, deletedAt: null },
        select: { id: true, clientName: true, stage: true, tipoCliente: true },
      });
      if (!lead) return texto(`No encontré ningún cliente potencial con el id ${lead_id}.`);
      const VARIANTE = elegirVariante(tipo, lead.tipoCliente);

      // Se revalida la calidad acá también: entre preparar y publicar puede
      // haber pasado cualquier cosa, incluida una edición desde la aplicación.
      const draft = await ensureDraft(lead.id, user.id, VARIANTE);
      const pendientes = [
        ...new Set([...(draftMissingFields(draft.data) ?? []), ...draftQualityIssues(draft.data)]),
      ];
      if (pendientes.length > 0) {
        return texto(
          `Todavía no puedo emitir la propuesta ${nombreCotizador(VARIANTE)} de ${lead.clientName}. Falta:`,
          `- ${nombrarCampos(pendientes)}`,
        );
      }

      const version = await publishVersion(lead.id, user.id, VARIANTE);
      const enlace = buildDownloadUrl(user.id, "proposal-version", version.id, nombrePdfPropuesta(version, lead.clientName));

      const movio =
        lead.stage === "NUEVO_LEAD"
          ? "\n\nAl emitirla, el cliente pasó solo a la etapa Cotizado y quedó registrada la fecha de envío."
          : "";

      return texto(
        `Emitida la propuesta ${nombreCotizador(VARIANTE)} v${version.versionNumber} de ${lead.clientName}.${movio}`,
        `PDF (el enlace vence en 15 minutos):\n${enlace}`,
      );
    },
  );
}
