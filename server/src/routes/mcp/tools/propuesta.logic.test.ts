import assert from "node:assert/strict";
import { describe, it } from "node:test";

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
  vinoAlgoDeCosteo,
  vinoAlgoDeEmpresa,
  vinoAlgoDeSuministroEmpresa,
} from "./propuesta.logic.js";

const base = {
  variante: "EMPRESA",
  cliente: { nombre: "Estación Axion Ruta 11.", dirigidoA: "", ciudad: "Canelones" },
  empresa: { razonSocial: "", rut: "", contactoNombre: "", contactoCargo: "" },
} as any;

describe("elegirVariante", () => {
  it("respeta el tipo pedido", () => {
    assert.equal(elegirVariante("empresa", "RESIDENCIAL"), "EMPRESA");
    assert.equal(elegirVariante("residencial", "EMPRESA"), "RESIDENCIAL");
  });
  it("sin tipo, usa el del lead", () => {
    assert.equal(elegirVariante(undefined, "EMPRESA"), "EMPRESA");
    assert.equal(elegirVariante(undefined, "RESIDENCIAL"), "RESIDENCIAL");
    assert.equal(elegirVariante(undefined, null), "RESIDENCIAL");
  });
});

describe("aplicarEmpresa", () => {
  it("carga los datos y saluda al contacto", () => {
    const r = aplicarEmpresa(base, { razon_social: " IWILL S.A. ", rut: "214876200016", contacto_nombre: "Rossina Zaffaroni" });
    assert.equal(r.empresa!.razonSocial, "IWILL S.A.");
    assert.equal(r.empresa!.rut, "214876200016");
    assert.equal(r.cliente.dirigidoA, "Estimada Rossina,");
  });
  it("sin contacto, saluda a la empresa", () => {
    assert.equal(aplicarEmpresa(base, {}).cliente.dirigidoA, "Estimados,");
  });
  it("en residencial no toca la empresa", () => {
    const res = { ...base, variante: "RESIDENCIAL", cliente: { ...base.cliente, nombre: "Ana Pérez" } };
    const r = aplicarEmpresa(res, { razon_social: "X" });
    assert.equal(r.empresa!.razonSocial, "");
    assert.equal(r.cliente.dirigidoA, "Estimada Ana,");
  });
  it("detecta si vino algún dato de empresa", () => {
    assert.equal(vinoAlgoDeEmpresa({}), false);
    assert.equal(vinoAlgoDeEmpresa({ rut: "1" }), true);
  });
});

describe("aplicarDatosGenerales", () => {
  const con = {
    ...base,
    fecha: "2026-12-24",
    cotizacion: { cotizacionDolar: 40, markupPorcentaje: 20 },
    itemsAdicionales: [{ id: "a", nombre: "Batería", descripcion: "10 kWh", precioSinIvaUsd: 3000, potenciaW: 5000 }],
  } as any;
  it("sin nada pedido no cambia nada", () => {
    const r = aplicarDatosGenerales(con, {}, false);
    assert.equal(JSON.stringify(r.data), JSON.stringify(con));
    assert.deepEqual(r.avisos, []);
  });
  it("cambia nombre, fecha y dólar", () => {
    const r = aplicarDatosGenerales(con, { nombre_cliente: "Axion", fecha: "2999-01-02", cotizacion_dolar: 41.5 }, false);
    assert.equal(r.data.cliente.nombre, "Axion");
    assert.equal(r.data.cliente.ciudad, "Canelones");
    assert.equal(r.data.fecha, "2999-01-02");
    assert.equal(r.data.cotizacion.cotizacionDolar, 41.5);
    assert.equal(r.data.cotizacion.markupPorcentaje, 20);
    assert.deepEqual(r.avisos, []);
  });
  it("avisa si la fecha ya pasó", () => {
    assert.equal(aplicarDatosGenerales(con, { fecha: "2020-01-01" }, false).avisos.length, 1);
  });
  it("con el dólar fijado por administración no lo cambia y avisa", () => {
    const r = aplicarDatosGenerales(con, { cotizacion_dolar: 41.5 }, true);
    assert.equal(r.data.cotizacion.cotizacionDolar, 40);
    assert.match(r.avisos[0]!, /administración/);
  });
  it("los ítems reemplazan la lista y el repetido conserva id y descripción", () => {
    const r = aplicarDatosGenerales(
      con,
      { items_adicionales: [{ nombre: "batería ", precio_usd_sin_iva: 3500 }, { nombre: "Cargador", precio_usd_sin_iva: 900 }] },
      false,
    );
    const [bat, cargador] = r.data.itemsAdicionales;
    assert.deepEqual(bat, { id: "a", nombre: "batería", descripcion: "10 kWh", precioSinIvaUsd: 3500, potenciaW: 5000 });
    assert.ok(cargador!.id);
    assert.equal(cargador!.descripcion, "");
    assert.deepEqual(aplicarDatosGenerales(con, { items_adicionales: [] }, false).data.itemsAdicionales, []);
  });
  it("lee el candado de los valores por defecto", () => {
    assert.equal(fijadoPorAdministracion({ x: { value: 1, asesorCanOverride: false } }, "x"), true);
    assert.equal(fijadoPorAdministracion({ x: { value: 1, asesorCanOverride: true } }, "x"), false);
    assert.equal(fijadoPorAdministracion(null, "x"), false);
  });
});

describe("aplicarAjustesCosteo", () => {
  it("pisa costos y mantiene los que ya estaban", () => {
    const r = aplicarAjustesCosteo(
      { comisionBbva: 0 },
      { estructura_costo_unitario_usd: 45, mano_de_obra_usd: 900, paneles_cantidad: 12 },
    );
    assert.deepEqual(r, { comisionBbva: 0, estructuraPrecioUnitario: 45, manoDeObra: 900, panelCantidad: 12 });
  });
  it("null vuelve al valor de fábrica y sin ajustes no queda objeto", () => {
    assert.deepEqual(aplicarAjustesCosteo({ manoDeObra: 900, inversorPrecioUnitario: 1200 }, { mano_de_obra_usd: null }), {
      inversorPrecioUnitario: 1200,
    });
    assert.equal(aplicarAjustesCosteo({ manoDeObra: 900 }, { mano_de_obra_usd: null }), undefined);
  });
  it("0 es un valor válido, no un borrado", () => {
    assert.deepEqual(aplicarAjustesCosteo(undefined, { comision_vendedor_usd: 0 }), { comisionVentas: 0 });
  });
  it("restablecer borra todo antes de aplicar lo nuevo", () => {
    assert.equal(aplicarAjustesCosteo({ manoDeObra: 900, comisionBbva: 0 }, {}, true), undefined);
    assert.deepEqual(aplicarAjustesCosteo({ manoDeObra: 900 }, { costos_fijos_usd: 300 }, true), {
      costoFijoAsignado: 300,
    });
  });
  it("detecta si vino algo del costeo", () => {
    assert.equal(vinoAlgoDeCosteo({ comision_bbva_usd: undefined }), false);
    assert.equal(vinoAlgoDeCosteo({ meter_cantidad: null }), true);
    assert.equal(vinoAlgoDeCosteo({}, true), true);
  });
});

describe("costeo en texto", () => {
  const u = (n: number) => `USD ${n}`;
  it("lista los ajustes con cantidades sin USD", () => {
    assert.deepEqual(ajustesComoCampos({ panelCantidad: 12, manoDeObra: 900 }, u), [
      ["Paneles, cantidad (fijado a mano)", "12"],
      ["Mano de obra (fijado a mano)", "USD 900"],
    ]);
  });
  it("marca las líneas pisadas con el valor de fábrica", () => {
    const base = {
      panelPrecioUnitario: 100, panelCantidad: 10,
      estructuraPrecioUnitario: 40, estructuraCantidad: 10,
      electricaPrecioUnitario: 300, electricaCantidad: 1,
      inversorPrecioUnitario: 1000, inversorCantidad: 1,
      meterPrecioUnitario: 150, meterCantidad: 1,
      costoEquipamientoSinIva: 2850, costoFijoAsignadoUsdSinIva: 200, costoVariableUsdSinIva: 100,
      manoDeObraUsdSinIva: 800, comisionVentasUsdSinIva: 150, comisionBbvaUsdSinIva: 50,
    };
    const calc = { ...base, estructuraPrecioUnitario: 45, costoEquipamientoSinIva: 2900, manoDeObraUsdSinIva: 900 };
    const filas = Object.fromEntries(
      lineasCosteo(calc, base, { estructuraPrecioUnitario: 45, manoDeObra: 900 }, u),
    );
    assert.equal(filas["Estructuras"], "10 × USD 45 = USD 450 — fijado a mano, de fábrica 10 × USD 40");
    assert.equal(filas["Paneles"], "10 × USD 100 = USD 1000");
    assert.equal(filas["Mano de obra"], "USD 900 — fijado a mano, de fábrica USD 800");
    assert.equal(filas["Equipamiento"], "USD 2900");
  });
});

describe("aplicarInversores", () => {
  const iguales = { cantidadPaneles: 1000, cantidadInversores: 4, potenciaInversorKw: 150, marcaInversor: "Growatt" } as any;
  const distintos = {
    cantidadPaneles: 20,
    cantidadInversores: 2,
    potenciaInversorKw: 14,
    marcaInversor: "Growatt + Huawei",
    inversores: [
      { marca: "Growatt", potenciaKw: 8 },
      { marca: "Huawei", potenciaKw: 6 },
    ],
  } as any;

  it("la lista vacía no toca los inversores iguales", () => {
    assert.deepEqual(aplicarInversores(iguales, { inversores: [] }), iguales);
  });
  it("la lista vacía respeta la cantidad que viene en la misma llamada", () => {
    assert.equal(aplicarInversores(iguales, { inversores: [], cantidad_inversores: 5 }).cantidadInversores, 5);
  });
  it("al salir de distintos parte del primero, no de la suma ni de la marca combinada", () => {
    const r = aplicarInversores(distintos, { inversores: [] });
    assert.deepEqual(
      [r.cantidadInversores, r.potenciaInversorKw, r.marcaInversor, (r as any).inversores],
      [2, 8, "Growatt", undefined],
    );
  });
  it("un dato suelto también saca del modo distintos", () => {
    const r = aplicarInversores(distintos, { marca_inversor: "Deye" });
    assert.deepEqual([r.cantidadInversores, r.potenciaInversorKw, r.marcaInversor], [2, 8, "Deye"]);
  });
  it("sin nada de inversores deja la lista como está", () => {
    assert.deepEqual(aplicarInversores(distintos, {}), distintos);
  });
  it("una lista de uno es ese inversor", () => {
    const r = aplicarInversores(iguales, { inversores: [{ marca: "Huawei", potencia_kw: 100 }] });
    assert.deepEqual([r.cantidadInversores, r.potenciaInversorKw, r.marcaInversor], [1, 100, "Huawei"]);
  });
  it("con dos o más pasa a distintos", () => {
    const r = aplicarInversores(iguales, {
      inversores: [{ marca: "Growatt", potencia_kw: 8 }, { marca: "Huawei", potencia_kw: 6, paneles: 9 }],
    });
    assert.deepEqual((r as any).inversores, [
      { marca: "Growatt", potenciaKw: 8 },
      { marca: "Huawei", potenciaKw: 6, paneles: 9 },
    ]);
  });
});

describe("aplicarSuministroEmpresa", () => {
  const b2b = { ...base, factura: { pagaMensualPesos: 1, tarifa: "Simple" } } as any;

  it("carga régimen, tarifa y supuestos", () => {
    const { data, aviso } = aplicarSuministroEmpresa(b2b, {
      regimen: "suscriptor",
      tarifa_ute: "GC2",
      tension_kv: 6.4,
      consumo_anual_kwh: 3000000,
      autoconsumo_porcentaje: 80,
      precio_inyeccion_pesos: 1.2,
      pagina_baterias: false,
      mostrar_financiacion_bbva: true,
    });
    assert.equal(aviso, null);
    assert.equal(data.regimen, "SUSCRIPTOR");
    assert.equal(data.factura.tarifaUte, "GC2");
    assert.equal(data.factura.tensionKv, 6.4);
    assert.equal(data.factura.consumoAnualKwh, 3000000);
    assert.deepEqual([data.autoconsumoPorcentaje, data.precioInyeccionPesos, data.incluirBess], [80, 1.2, false]);
    assert.equal(data.incluirFinanciacion, true);
  });
  it("automatico y null vuelven a lo que resuelve el cotizador", () => {
    const { data } = aplicarSuministroEmpresa(
      { ...b2b, regimen: "MICRO", autoconsumoPorcentaje: 50, precioInyeccionPesos: 3 },
      { regimen: "automatico", autoconsumo_porcentaje: null, precio_inyeccion_pesos: null },
    );
    assert.ok(!("regimen" in data) && !("autoconsumoPorcentaje" in data) && !("precioInyeccionPesos" in data));
  });
  it("descarta con aviso una tensión que la tarifa no tiene", () => {
    const { data, aviso } = aplicarSuministroEmpresa(b2b, { tarifa_ute: "MC1", tension_kv: 15 });
    assert.equal(data.factura.tensionKv, undefined);
    assert.match(aviso!, /MC1/);
  });
  it("al cambiar de tarifa saca la tensión vieja, y pone la única posible", () => {
    const con = { ...b2b, factura: { ...b2b.factura, tarifaUte: "GC2", tensionKv: 15 } };
    assert.ok(!("tensionKv" in aplicarSuministroEmpresa(con, { tarifa_ute: "GC1" }).data.factura));
    assert.equal(aplicarSuministroEmpresa(con, { tarifa_ute: "MC3" }).data.factura.tensionKv, 31.5);
  });
  it("en residencial no hace nada", () => {
    const res = { ...b2b, variante: "RESIDENCIAL" };
    assert.equal(aplicarSuministroEmpresa(res, { regimen: "suscriptor" }).data, res);
    assert.equal(vinoAlgoDeSuministroEmpresa({}), false);
    assert.equal(vinoAlgoDeSuministroEmpresa({ autoconsumo_porcentaje: null }), true);
  });
});

describe("detalleAhorroEmpresa", () => {
  it("sin datos no agrega nada, y con datos dice el régimen", () => {
    assert.deepEqual(detalleAhorroEmpresa(undefined), []);
    const filas = detalleAhorroEmpresa({
      regimen: "SUSCRIPTOR",
      autoconsumoPorcentaje: 85,
      autoconsumoKwh: 85000,
      inyeccionKwh: 15000,
      precioAutoconsumoPesos: 4.441,
      precioInyeccionPesos: 1.5,
      cobertura: 0.31,
    });
    assert.equal(filas[0][1], "Suscriptor con generación");
    assert.equal(filas.at(-1)![1], "31%");
  });
});
