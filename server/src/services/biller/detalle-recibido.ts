// Detalle (líneas) de una factura que un proveedor le emitió a Voltia, tal
// como lo da Biller al pedir el comprobante por id
// (`GET /v2/comprobantes/obtener?id=…&recibidos=1`). El listado trae `items`
// en null: el detalle solo viene de a uno. Formato verificado el 17-dic-2026
// con facturas de MAPA y The Green Company.
//
// Lógica pura, con pruebas (detalle-recibido.test.ts).

type Obj = Record<string, unknown>;

export type LineaFactura = {
  concepto: string;
  codigo: string | null;
  cantidad: number;
  /** Precio unitario sin IVA (Biller lo da con 6 decimales). */
  precioUnitario: number;
  /** % de descuento, o monto si `descuentoEsMonto`. 0 = sin descuento. */
  descuento: number;
  descuentoEsMonto: boolean;
  /** Tasa de IVA (0,22 = básica, 0,10 = mínima, 0 = exento). */
  ivaTasa: number | null;
  /** cantidad × precio, con el descuento aplicado, sin IVA. */
  subtotal: number;
};

export type DetalleFactura = {
  lineas: LineaFactura[];
  /** Descuentos o recargos globales (redondeos, bonificaciones). */
  ajustes: Array<{ glosa: string; monto: number; esRecargo: boolean }>;
  adenda: string | null;
  numeroInterno: string | null;
  tasaCambio: number | null;
};

const num = (v: unknown): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : null);
const r2 = (n: number) => Math.round(n * 100) / 100;

/** Normaliza la respuesta de Biller (un objeto, o un array con uno). null si no trae líneas. */
export function normalizarDetalle(resp: unknown): DetalleFactura | null {
  const c = (Array.isArray(resp) ? resp[0] : resp) as Obj | undefined;
  if (!c || typeof c !== "object" || !Array.isArray(c.items)) return null;

  const lineas: LineaFactura[] = (c.items as Obj[]).map((it) => {
    const cantidad = num(it.cantidad) ?? 0;
    const precio = num(it.precio) ?? 0;
    const esMonto = it.descuento_tipo === "$";
    const desc = num(it.descuento_cantidad) ?? 0;
    const bruto = cantidad * precio;
    const renglones = Array.isArray(it.descripcion) ? (it.descripcion as unknown[]).map(str).filter(Boolean) : [];
    const concepto = [str(it.concepto) ?? "(sin concepto)", ...renglones].join(" — ");
    return {
      concepto,
      codigo: str(it.codigo),
      cantidad,
      precioUnitario: precio,
      descuento: desc,
      descuentoEsMonto: esMonto,
      ivaTasa: num(it.impuesto_tasa),
      subtotal: r2(esMonto ? bruto - desc : bruto * (1 - desc / 100)),
    };
  });

  const ajustes = Array.isArray(c.descuentosRecargos)
    ? (c.descuentosRecargos as Obj[]).map((d) => ({
        glosa: str(d.glosa) ?? "Ajuste",
        monto: num(d.valor) ?? 0,
        esRecargo: Number(d.es_recargo) === 1,
      }))
    : [];

  return {
    lineas,
    ajustes,
    // Biller separa renglones de la adenda con "Ç".
    adenda: str(c.adenda)?.replace(/Ç/g, " · ") ?? null,
    numeroInterno: str(c.numero_interno),
    tasaCambio: num(c.tasa_cambio),
  };
}

/** Las líneas cuyo concepto o código contienen el texto (sin tildes ni mayúsculas). */
export function lineasQueCoinciden(d: DetalleFactura, texto: string): LineaFactura[] {
  const plano = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const q = plano(texto.trim());
  if (!q) return [];
  return d.lineas.filter((l) => plano(`${l.concepto} ${l.codigo ?? ""}`).includes(q));
}
