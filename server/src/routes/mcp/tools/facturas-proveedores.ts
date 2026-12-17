// Facturas que los proveedores le emiten a Voltia (las trae Biller), con su
// detalle: cada línea con el artículo, la cantidad y el precio. Sirve para
// Compras y Logística ("¿a cuánto compramos los MC4?", "¿qué vino en la
// factura de TGC?") sin abrirles el resto de Finanzas.
//
// Permiso: FINANZAS:VIEW o FACTURAS_PROVEEDORES:VIEW (pedido de Nicolás,
// 17-dic-2026). Solo lectura: confirmar o descartar una factura sigue en la
// pantalla de Finanzas.

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { Action, Module, Prisma, type Moneda } from "@prisma/client";
import { z } from "zod";

import { prisma } from "../../../lib/prisma.js";
import { lineasQueCoinciden, type DetalleFactura, type LineaFactura } from "../../../services/biller/detalle-recibido.js";
import { billerConfigurado, guardarDetalle, TIPO_CFE_LABEL } from "../../../services/biller/recibidos.service.js";
import { requireAnyPermission, type McpUser } from "../context.js";
import { campos, fechaCorta, texto } from "../format.js";

const PERMISO = [
  { module: Module.FINANZAS, action: Action.VIEW },
  { module: Module.FACTURAS_PROVEEDORES, action: Action.VIEW },
];

const ESTADO_LABEL: Record<string, string> = {
  PENDIENTE: "pendiente de revisar en Finanzas",
  CONFIRMADA: "confirmada (cargada en la deuda)",
  DESCARTADA: "descartada",
};

/** "USD 1.234,56" o "$ 1.234,56", con los decimales que hagan falta (precios unitarios con hasta 4). */
function monto(n: number | null | undefined, moneda: Moneda, decimales = 2): string | null {
  if (n == null || !Number.isFinite(n)) return null;
  const txt = n.toLocaleString("es-UY", { minimumFractionDigits: 2, maximumFractionDigits: decimales });
  return moneda === "USD" ? `USD ${txt}` : `$ ${txt}`;
}


function lineaTexto(l: LineaFactura, moneda: Moneda): string {
  const desc = l.descuento ? ` (descuento ${l.descuentoEsMonto ? monto(l.descuento, moneda) : `${l.descuento} %`})` : "";
  const iva = l.ivaTasa != null ? ` · IVA ${Math.round(l.ivaTasa * 100)} %` : "";
  return `- ${l.cantidad.toLocaleString("es-UY")} × ${l.concepto}${l.codigo ? ` [${l.codigo}]` : ""} a ${monto(l.precioUnitario, moneda, 4)} c/u${desc} = ${monto(l.subtotal, moneda)} sin IVA${iva}`;
}

const nombreDe = (f: { supplier: { nombre: string } | null; razonSocialEmisor: string | null; rutEmisor: string }) =>
  f.supplier?.nombre ?? f.razonSocialEmisor ?? `RUT ${f.rutEmisor}`;
const comprobante = (f: { tipoCfe: number; serie: string; numero: number }) =>
  `${TIPO_CFE_LABEL[f.tipoCfe] ?? `CFE ${f.tipoCfe}`} ${f.serie}-${f.numero}`;

const incluir = {
  supplier: { select: { nombre: true } },
  movement: { select: { project: { select: { code: true, clientName: true } } } },
} satisfies Prisma.FacturaRecibidaInclude;

export function registerFacturasProveedoresTools(server: McpServer, user: McpUser) {
  server.registerTool(
    "facturas_proveedores",
    {
      title: "Facturas de proveedores",
      description:
        "Lista las facturas que los proveedores le emitieron a Voltia (las trae Biller de DGI y de la casilla de facturas), " +
        "las más nuevas primero. Filtra por proveedor (nombre o RUT), por fechas y por `buscar`: un texto que se busca en " +
        "las LÍNEAS de las facturas (\"conectores MC4\", \"cable 6mm\", \"Huawei\"), y devuelve esas líneas con cantidad y " +
        "precio unitario: sirve para saber a cuánto se compró algo y a quién. Las que llegaron por mail traen el detalle " +
        "(las líneas); las que solo están en DGI, solo los totales. Para ver una factura entera, factura_proveedor.",
      inputSchema: {
        proveedor: z.string().trim().min(2).optional().describe("Nombre (o parte) o RUT del proveedor"),
        desde: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().describe("Fecha de emisión desde, AAAA-MM-DD"),
        hasta: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().describe("Fecha de emisión hasta, AAAA-MM-DD"),
        buscar: z.string().trim().min(2).optional().describe("Texto a buscar en las líneas (artículo o código)"),
        solo_con_detalle: z.boolean().optional().describe("Solo las que tienen el desglose de líneas"),
        limite: z.number().int().min(1).max(100).optional().describe("Cuántas facturas como máximo (por defecto 30)"),
      },
    },
    async (args) => {
      await requireAnyPermission(user, PERMISO);
      const limite = args.limite ?? 30;

      const where: Prisma.FacturaRecibidaWhereInput = {};
      if (args.desde || args.hasta) {
        where.fechaEmision = {
          ...(args.desde && { gte: new Date(`${args.desde}T00:00:00Z`) }),
          ...(args.hasta && { lte: new Date(`${args.hasta}T00:00:00Z`) }),
        };
      }
      if (args.proveedor) {
        const soloDigitos = args.proveedor.replace(/\D/g, "");
        where.OR = [
          { razonSocialEmisor: { contains: args.proveedor, mode: "insensitive" } },
          { supplier: { nombre: { contains: args.proveedor, mode: "insensitive" } } },
          ...(soloDigitos.length >= 6 ? [{ rutEmisor: { contains: soloDigitos } }] : []),
        ];
      }
      if (args.solo_con_detalle || args.buscar) where.detalle = { not: Prisma.AnyNull };

      // La búsqueda en las líneas se hace acá (el detalle es JSON): se traen
      // las candidatas por los demás filtros y se filtran.
      const candidatas = await prisma.facturaRecibida.findMany({
        where,
        include: incluir,
        orderBy: [{ fechaEmision: "desc" }, { numero: "desc" }],
        take: args.buscar ? 2000 : limite,
      });

      if (args.buscar) {
        const filas: string[] = [];
        let facturas = 0;
        for (const f of candidatas) {
          const lineas = lineasQueCoinciden(f.detalle as unknown as DetalleFactura, args.buscar);
          if (!lineas.length) continue;
          if (++facturas > limite) break;
          filas.push(
            `${fechaCorta(f.fechaEmision)} · ${nombreDe(f)} · ${comprobante(f)} (id ${f.id})\n` +
              lineas.map((l) => `  ${lineaTexto(l, f.moneda)}`).join("\n"),
          );
        }
        if (!filas.length) {
          return texto(`No encontré "${args.buscar}" en las líneas de las facturas con detalle${args.proveedor ? ` de ${args.proveedor}` : ""}.`);
        }
        return texto(
          `Líneas con "${args.buscar}" (precios sin IVA, en la moneda de cada factura; las más nuevas primero):`,
          filas.join("\n\n"),
        );
      }

      if (!candidatas.length) return texto("No hay facturas de proveedores con esos filtros.");
      const lineas = candidatas.map((f) => {
        const det = f.detalle as unknown as DetalleFactura | null;
        const proyecto = f.movement?.project ? ` · proyecto ${f.movement.project.code}` : "";
        return (
          `- ${fechaCorta(f.fechaEmision)} · ${nombreDe(f)} · ${comprobante(f)} · ${monto(Number(f.total), f.moneda)}` +
          ` · ${det ? `${det.lineas.length} línea${det.lineas.length === 1 ? "" : "s"}` : "sin detalle"}` +
          ` · ${ESTADO_LABEL[f.estado] ?? f.estado}${proyecto} (id ${f.id})`
        );
      });
      return texto(`${candidatas.length} factura${candidatas.length === 1 ? "" : "s"} de proveedores (totales con IVA):`, lineas.join("\n"));
    },
  );

  server.registerTool(
    "factura_proveedor",
    {
      title: "Factura de proveedor, con su detalle",
      description:
        "Una factura de proveedor entera: cada línea (artículo, cantidad, precio unitario sin IVA, descuento, IVA y " +
        "subtotal), los ajustes, la adenda, los totales, el vencimiento y si ya se cargó en la deuda (y a qué proyecto). " +
        "Se pide con el `id` que da facturas_proveedores, o con el proveedor y el número. Si el detalle todavía no se " +
        "bajó de Biller, lo baja en el momento.",
      inputSchema: {
        id: z.string().optional(),
        proveedor: z.string().trim().min(2).optional().describe("Nombre o RUT del proveedor (con `numero`)"),
        numero: z.number().int().positive().optional().describe("Número del comprobante (con `proveedor`)"),
      },
    },
    async (args) => {
      await requireAnyPermission(user, PERMISO);
      let f;
      if (args.id) {
        f = await prisma.facturaRecibida.findUnique({ where: { id: args.id }, include: incluir });
      } else if (args.proveedor && args.numero) {
        const digitos = args.proveedor.replace(/\D/g, "");
        const posibles = await prisma.facturaRecibida.findMany({
          where: {
            numero: args.numero,
            OR: [
              { razonSocialEmisor: { contains: args.proveedor, mode: "insensitive" } },
              { supplier: { nombre: { contains: args.proveedor, mode: "insensitive" } } },
              ...(digitos.length >= 6 ? [{ rutEmisor: { contains: digitos } }] : []),
            ],
          },
          include: incluir,
          take: 5,
        });
        if (posibles.length > 1) {
          return texto(
            `Hay ${posibles.length} facturas número ${args.numero} que coinciden. Pedila por id:`,
            posibles.map((p) => `- ${nombreDe(p)} · ${comprobante(p)} · ${fechaCorta(p.fechaEmision)} (id ${p.id})`).join("\n"),
          );
        }
        f = posibles[0] ?? null;
      } else {
        return texto("Pasame el id de la factura (lo da facturas_proveedores), o el proveedor y el número.");
      }
      if (!f) return texto("No encontré esa factura de proveedor.");

      let det = f.detalle as unknown as DetalleFactura | null;
      let nota: string | null = null;
      if (!det && !f.detalleEn && f.billerId && billerConfigurado()) {
        try {
          det = await guardarDetalle(f.id, f.billerId);
        } catch (err) {
          nota = `No se pudo bajar el detalle de Biller ahora (${(err as Error).message.slice(0, 120)}).`;
        }
      }
      if (!det && !nota) {
        nota = f.billerId
          ? "Biller no trae líneas para esta factura."
          : "Esta factura solo está registrada en DGI (no llegó a la casilla de facturas): hay totales pero no el detalle de líneas.";
      }

      const p = f.movement?.project;
      const cabecera = campos([
        ["Proveedor", `${nombreDe(f)} (RUT ${f.rutEmisor})`],
        ["Comprobante", comprobante(f)],
        ["Número interno del proveedor", det?.numeroInterno],
        ["Emitida", fechaCorta(f.fechaEmision)],
        ["Vence", fechaCorta(f.fechaVencimiento)],
        ["Moneda", f.moneda === "USD" ? `dólares${det?.tasaCambio && det.tasaCambio !== 1 ? ` (tipo de cambio ${det.tasaCambio})` : ""}` : "pesos"],
        ["Neto", monto(f.totalNeto != null ? Number(f.totalNeto) : null, f.moneda)],
        ["IVA", monto(f.totalIva != null ? Number(f.totalIva) : null, f.moneda)],
        ["Total", monto(Number(f.total), f.moneda)],
        ["En Voltia PM", ESTADO_LABEL[f.estado] ?? f.estado],
        ["Proyecto", p ? `${p.code} · ${p.clientName}` : null],
        ["Estado en DGI", f.estadoDgi],
      ]);
      const lineas = det?.lineas.length ? `Detalle (${det.lineas.length} línea${det.lineas.length === 1 ? "" : "s"}, precios sin IVA):\n${det.lineas.map((l) => lineaTexto(l, f.moneda)).join("\n")}` : null;
      const ajustes = det?.ajustes.length
        ? `Ajustes: ${det.ajustes.map((a) => `${a.glosa} ${a.esRecargo ? "+" : "−"}${monto(a.monto, f.moneda)}`).join("; ")}`
        : null;
      return texto(cabecera, lineas, ajustes, det?.adenda ? `Adenda: ${det.adenda}` : null, nota);
    },
  );
}
