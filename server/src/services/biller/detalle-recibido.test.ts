import assert from "node:assert/strict";
import { test } from "node:test";

import { lineasQueCoinciden, normalizarDetalle } from "./detalle-recibido.js";

// Respuesta real de Biller (The Green Company, 17-dic-2026), recortada.
const TGC = [{
  id: 27075512, tipo_comprobante: 111, serie: "A", numero: 5546, numero_interno: "10324", moneda: "USD", tasa_cambio: "40.784",
  items: [{ id: 66774569, codigo: null, cantidad: "20.000", concepto: "Par De Conectores MC4 Trisol", descripcion: [], precio: "2.460000",
    indicador_facturacion: 3, impuesto_tasa: "0.220", descuento_tipo: "$", descuento_cantidad: "0.000" }],
  descuentosRecargos: [{ es_recargo: 0, desc_rec_tipo: "$", glosa: "Redondeo (descuento) ind 3", valor: "0.02", indicador_facturacion: 3 }],
  total: "60.00", adenda: "Deposito Logístico: Estivao 1884.ÇObservaciones: |",
}];

test("normaliza las líneas de una factura de Biller", () => {
  const d = normalizarDetalle(TGC)!;
  assert.equal(d.lineas.length, 1);
  assert.deepEqual(
    { c: d.lineas[0].concepto, q: d.lineas[0].cantidad, p: d.lineas[0].precioUnitario, iva: d.lineas[0].ivaTasa, s: d.lineas[0].subtotal },
    { c: "Par De Conectores MC4 Trisol", q: 20, p: 2.46, iva: 0.22, s: 49.2 },
  );
  assert.equal(d.ajustes[0].monto, 0.02);
  assert.equal(d.tasaCambio, 40.784);
  assert.match(d.adenda!, /Estivao 1884\. · Observaciones/);
});

test("descuento en %, sin items y búsqueda sin tildes", () => {
  const d = normalizarDetalle({ items: [{ concepto: "Cable solar 6mm", cantidad: "100", precio: "1.5", descuento_tipo: "%", descuento_cantidad: "10" }] })!;
  assert.equal(d.lineas[0].subtotal, 135);
  assert.equal(normalizarDetalle([{ items: null }]), null);
  assert.equal(lineasQueCoinciden(normalizarDetalle(TGC)!, "conectores mc4").length, 1);
  assert.equal(lineasQueCoinciden(normalizarDetalle(TGC)!, "inversor").length, 0);
});
