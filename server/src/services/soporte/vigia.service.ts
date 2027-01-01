// Vigía de Soporte: cada media hora con sol mira toda la cartera Growatt.
//
// Costo: `plant/list` trae potencia, energía total y estado de TODAS las
// plantas en 2 llamadas (100 por página). Solo para las que quedan sospechosas
// se pide además el estado del inversor (`tlx_last_data`, una llamada por
// equipo) para leer el código de falla. Medido el 28-oct-2026: 185 plantas
// visibles, ~80 vinculadas a clientes.

import { SoporteCasoTipo } from "@prisma/client";

import { prisma } from "../../lib/prisma.js";
import { listarPlantas, muestrasInversorDelDia, ultimoDatoInversor } from "../reportesFv/growatt/client.js";
import { huaweiConfigurado, kpiTiempoReal } from "../reportesFv/huawei/client.js";
import { evaluarHuawei } from "./vigia-huawei.js";
import { pausasDePlantas } from "./pausas.js";
import { descartarCasosNoHabilitadas, proyectosHabilitados } from "./habilitadas.js";
import { kwpEfectivo } from "./kwp.js";
import { analizarSiCorresponde } from "./analisisIa.js";
import { avisarClientesAutomatico } from "./aviso-cliente.js";
import { abrirOActualizar, cerrarAutomatico, marcarSiSeRepite, TIPOS_CAIDA, type NuevoCaso } from "./casos.service.js";
import { diagnosticarInversor, referenciaDelDia, type Diagnostico } from "./diagnostico.js";
import { ARRANQUE_V, BAJA_FRACCION_KWP, evaluarLectura, medianaCartera, SOL_MIN, type LecturaPlanta } from "./vigia.js";


const horaUy = (d: Date) =>
  d.toLocaleTimeString("es-UY", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "America/Montevideo" });
const diaUy = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "America/Montevideo" });

export type ResultadoVigia = {
  plantas: number;
  plantasHuawei: number;
  mediana: number | null;
  casosNuevos: number;
  casosCerrados: number;
  consultasInversor: number;
};

let corriendo = false;

/**
 * Tope de una vuelta. Cada consulta a Growatt ya tiene 30 s de límite y 5
 * reintentos, pero si hubiera muchas plantas sospechosas a la vez la vuelta
 * corta acá y deja el resto para la siguiente: nunca queda nada colgado ni se
 * pisan dos vueltas.
 */
const TOPE_VUELTA_MS = 10 * 60_000;

export async function correrVigia(ahora = new Date()): Promise<ResultadoVigia> {
  if (corriendo) throw new Error("El vigía ya está corriendo");
  corriendo = true;
  try {
    // Una marca que falla no frena a la otra. Huawei usa la mediana de
    // Growatt para saber si hay sol (es el mismo cielo).
    let r: ResultadoVigia = { plantas: 0, plantasHuawei: 0, mediana: null, casosNuevos: 0, casosCerrados: 0, consultasInversor: 0 };
    // Las plantas en trámite con UTE no se vigilan (ver habilitadas.ts).
    await descartarCasosNoHabilitadas().catch((err) => console.error("[soporte] descartar no habilitadas:", err));
    try {
      r = await vuelta(ahora);
    } catch (err) {
      console.error("[soporte] vuelta Growatt:", err);
    }
    if (huaweiConfigurado()) {
      try {
        const h = await vueltaHuawei(r.mediana, ahora);
        r = { ...r, plantasHuawei: h.plantas, casosNuevos: r.casosNuevos + h.casosNuevos, casosCerrados: r.casosCerrados + h.casosCerrados };
      } catch (err) {
        console.error("[soporte] vuelta Huawei:", err);
      }
    }
    // Al final de la pasada: los avisos automáticos al cliente (llave, sin internet).
    await avisarClientesAutomatico(ahora).catch((err) => console.error("[soporte] aviso automático al cliente:", err));
    return r;
  } finally {
    corriendo = false;
  }
}

async function vuelta(ahora: Date): Promise<ResultadoVigia> {
  const [growatt, vinculadas] = await Promise.all([
    listarPlantas(),
    prisma.growattPlant.findMany({
      where: { projectId: { not: null }, ignorada: false, project: { deletedAt: null } },
      select: {
        plantId: true,
        projectId: true,
        monitoreoSilenciadoHasta: true,
        peakPowerKw: true,
        project: { select: { clientName: true, capacityKwp: true, reporteFvConfig: { select: { potenciaInstaladaKwp: true } } } },
        devices: { select: { deviceSn: true, tipo: true } },
      },
    }),
  ]);
  const porId = new Map(growatt.map((g) => [g.plantId, g]));
  // En trámite con UTE: la llave está baja y Growatt la da en falla. Fuera.
  const habilitadas = await proyectosHabilitados(vinculadas.flatMap((v) => (v.projectId ? [v.projectId] : [])), ahora);

  const filas = vinculadas
    .map((v) => {
      const g = porId.get(String(v.plantId));
      if (!g || !v.projectId || !habilitadas.has(v.projectId)) return null;
      const kwp = kwpEfectivo({
        config: v.project?.reporteFvConfig?.potenciaInstaladaKwp,
        proyecto: v.project?.capacityKwp,
        growatt: v.peakPowerKw,
      });
      const lectura: LecturaPlanta = { status: g.statusNum ?? null, potenciaW: g.potenciaW ?? null, kwp };
      return { v, g, lectura, projectId: v.projectId };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const mediana = medianaCartera(filas.map((f) => f.lectura));
  const previos = new Map(
    (await prisma.soporteEstadoPlanta.findMany({ where: { growattPlantId: { in: filas.map((f) => f.v.plantId) } } })).map(
      (e) => [e.growattPlantId, e],
    ),
  );
  const abiertos = new Set(
    (await prisma.soporteCaso.findMany({ where: { estado: "ABIERTO" }, select: { projectId: true } })).map((c) => c.projectId),
  );

  const hoy = diaUy(ahora);
  const pausas = await pausasDePlantas(
    filas.map((f) => f.projectId),
    hoy,
    new Map(filas.map((f) => [f.projectId, f.v.monitoreoSilenciadoHasta])),
  );
  let casosNuevos = 0;
  let casosCerrados = 0;
  let consultasInversor = 0;

  const inicio = Date.now();
  for (const { v, g, lectura, projectId } of filas) {
    if (Date.now() - inicio > TOPE_VUELTA_MS) {
      console.warn("[soporte] la vuelta pasó los 10 minutos: el resto queda para la próxima");
      break;
    }
    const previo = previos.get(v.plantId);
    const ev = evaluarLectura(
      {
        factorNormal: previo?.factorNormal ?? null,
        ceroConSol: previo?.ceroConSol ?? 0,
        desconectadaConSol: previo?.desconectadaConSol ?? 0,
        bajaConSol: previo?.bajaConSol ?? 0,
      },
      lectura,
      mediana,
      // Con un caso abierto no se aprende: si no, "lo normal" bajaría hasta
      // parecerse a la planta rota.
      { aprender: !abiertos.has(projectId) },
    );

    const nuevoDia = !previo?.diaInicio || diaUy(previo.diaInicio) !== hoy;
    const datos = {
      projectId,
      status: lectura.status,
      potenciaW: lectura.potenciaW,
      energiaTotalKwh: g.energiaTotalKwh ?? null,
      energiaInicioDiaKwh: nuevoDia ? g.energiaTotalKwh ?? null : previo!.energiaInicioDiaKwh,
      diaInicio: nuevoDia ? new Date(`${hoy}T00:00:00Z`) : previo!.diaInicio,
      leidoEn: ahora,
      factorNormal: ev.factorNormal,
      ceroConSol: ev.ceroConSol,
      desconectadaConSol: ev.desconectadaConSol,
      bajaConSol: ev.bajaConSol,
      ultimaGeneracionEn: ev.generaBien ? ahora : previo?.ultimaGeneracionEn ?? null,
    };
    await prisma.soporteEstadoPlanta.upsert({
      where: { growattPlantId: v.plantId },
      create: { growattPlantId: v.plantId, ...datos },
      update: datos,
    });

    // Solo si genera de verdad: volver a comunicar con la generación plana
    // no es haberse arreglado (Cardozo, 10-dic-2026).
    if (ev.generaBien) {
      casosCerrados += await cerrarAutomatico(projectId, TIPOS_CAIDA, `Volvió a generar a las ${horaUy(ahora)}.`);
      continue;
    }
    if (!ev.alerta) continue;
    // En obra o silenciada: no se abre caso (la mesa lo muestra así).
    if (pausas.has(projectId)) continue;

    // Con un caso abierto y revisado hace menos de una hora, no se vuelve a
    // preguntar: el aviso ya salió y cada consulta gasta cupo de Growatt.
    const abierto = await prisma.soporteCaso.findFirst({
      where: { projectId, estado: "ABIERTO", tipo: { in: TIPOS_CAIDA } },
      select: { ultimaVezEn: true },
    });
    if (abierto && ahora.getTime() - abierto.ultimaVezEn.getTime() < 60 * 60_000) continue;

    // Se confirma con el último dato de cada inversor (MIN o MAX). Con
    // generación plana, "genera" es pasar el 3 % del kWp, no los 10 W.
    const potenciaMinW =
      ev.alerta === "BAJA_PLANA" && lectura.kwp ? lectura.kwp * 1000 * BAJA_FRACCION_KWP : undefined;
    const diagnosticos: Diagnostico[] = [];
    let vpvMax = 0;
    let generandoEn: Date | null = null;
    let ultimaBuenaEn: Date | null = null;
    for (const d of v.devices.filter((d) => d.tipo === 7 || d.tipo === 4)) {
      try {
        consultasInversor++;
        const dato = await ultimoDatoInversor(d.deviceSn, d.tipo);
        if (!dato) continue;
        vpvMax = Math.max(vpvMax, dato.vpvMax ?? 0);
        // Generación plana: las muestras del día dicen la tensión normal de
        // los paneles (sombra o límite) y cuándo generó bien por última vez.
        let vpvNormalV: number | null = null;
        if (ev.alerta === "BAJA_PLANA" && potenciaMinW) {
          try {
            consultasInversor++;
            const ref = referenciaDelDia(await muestrasInversorDelDia(d.deviceSn, d.tipo, hoy), potenciaMinW);
            vpvNormalV = ref.vpvNormalV;
            if (ref.ultimaBuenaEn && (!ultimaBuenaEn || ref.ultimaBuenaEn > ultimaBuenaEn)) ultimaBuenaEn = ref.ultimaBuenaEn;
          } catch (err) {
            console.error(`[soporte] no se pudieron leer las muestras del día de ${d.deviceSn}:`, (err as Error).message);
          }
        }
        const diag = diagnosticarInversor(dato, ahora, { potenciaMinW, vpvNormalV });
        if (diag.tipo === "GENERA" && dato.ultimoDatoEn && (!generandoEn || dato.ultimoDatoEn > generandoEn)) generandoEn = dato.ultimoDatoEn;
        diagnosticos.push(diag);
      } catch (err) {
        console.error(`[soporte] no se pudo leer el inversor ${d.deviceSn}:`, (err as Error).message);
      }
    }
    const peor = elegirPeor(diagnosticos);
    // La lista venía atrasada (o su estado no era "en línea"): el inversor
    // genera. No es un caso, pero sí cuenta como "generó por última vez"
    // (Soler, 31-dic-2026: la lista no daba "genera bien" y el aviso decía 07:30).
    if (peor?.tipo === "GENERA") {
      if (generandoEn) {
        await prisma.soporteEstadoPlanta.update({ where: { growattPlantId: v.plantId }, data: { ultimaGeneracionEn: generandoEn } });
      }
      continue;
    }
    // Sombra o poco sol sobre esta planta: no es algo que Soporte arregle, y
    // con sombra fija el aviso saldría todos los días a la misma hora. La baja
    // sostenida la ve el rendimiento diario.
    if (peor?.tipo === "SOMBRA") continue;
    // En falla, mirado en el primer sondeo: solo es caso si el inversor
    // informa una falla (o no ve la red) con los paneles con tensión, que es
    // la prueba de que hay luz. Si no, se espera a la regla de la hora.
    if (ev.alerta === "REVISAR_YA") {
      const confirmada = peor && (peor.tipo === "FALLA_INVERSOR" || (peor.tipo === "SIN_GENERACION" && peor.llaveDelCliente));
      if (!confirmada || vpvMax < ARRANQUE_V) continue;
    }

    const nombre = v.project?.clientName ?? g.name;
    const sol = mediana != null ? ` Mientras tanto la cartera genera al ${Math.round(mediana * 100)} % de su potencia.` : "";
    // Con generación plana, "la última vez" es la última vez que generó bien
    // según las muestras del inversor, no la lista.
    const desde = ultimaBuenaEn
      ? `Generó bien por última vez ${diaUy(ultimaBuenaEn) === hoy ? "hoy" : `el ${diaUy(ultimaBuenaEn).slice(8, 10)}/${diaUy(ultimaBuenaEn).slice(5, 7)}`} a las ${horaUy(ultimaBuenaEn)}.`
      : await ultimaGeneracion(projectId, previo?.ultimaGeneracionEn ?? null, hoy);

    let caso: NuevoCaso;
    if (peor) {
      caso = {
        projectId,
        growattPlantId: v.plantId,
        tipo: SoporteCasoTipo[peor.tipo],
        titulo: peor.titulo,
        // El último dato del inversor ya dice desde cuándo: no se suma el día.
        detalle: `${nombre}: ${peor.detalle}${sol}${peor.tipo === "SIN_COMUNICACION" ? "" : ` ${desde}`}`.trim(),
        codigoFalla: "codigo" in peor ? peor.codigo : null,
        llaveDelCliente: "llaveDelCliente" in peor ? peor.llaveDelCliente : false,
      };
    } else if (ev.alerta === "SIN_COMUNICACION") {
      caso = {
        projectId,
        growattPlantId: v.plantId,
        tipo: SoporteCasoTipo.SIN_COMUNICACION,
        titulo: "No comunica",
        detalle: `${nombre} está desconectada de Growatt hace más de una hora con sol.${sol} ${desde} Suele ser el wifi de la casa, el datalogger o un corte de luz.`,
      };
    } else {
      caso = {
        projectId,
        growattPlantId: v.plantId,
        tipo: SoporteCasoTipo.SIN_GENERACION,
        titulo: ev.alerta === "BAJA_PLANA" ? "Genera casi nada, y parejo" : "No genera",
        detalle:
          ev.alerta === "BAJA_PLANA"
            ? `${nombre} lleva dos horas generando menos del ${Math.round(BAJA_FRACCION_KWP * 100)} % de su potencia, y no se pudo leer el inversor.${sol} Una generación plana suele ser la potencia limitada (el inversor no ve el medidor), no sombra.`
            : `${nombre} figura en línea pero sin generar hace más de una hora, y no se pudo leer el inversor.${sol} ${desde}`,
      };
    }
    const r = await abrirOActualizar(caso);
    if (r.nuevo) {
      casosNuevos++;
      // ¿Es algo que se repite? (Martín González: aislación baja cada mañana.)
      if (caso.tipo !== SoporteCasoTipo.SIN_COMUNICACION) {
        await marcarSiSeRepite(r.id, projectId, v.plantId, caso.codigoFalla ?? null);
      }
    }
    // Que llegue a la mesa ya mirado (no espera: va a una cola).
    await analizarSiCorresponde(r.id);
  }

  return { plantas: filas.length, plantasHuawei: 0, mediana, casosNuevos, casosCerrados, consultasInversor };
}

/** Con varios inversores, el problema más grave manda. */
function elegirPeor(ds: Diagnostico[]): Diagnostico | null {
  const orden = ["FALLA_INVERSOR", "SIN_GENERACION", "SIN_COMUNICACION", "SOMBRA", "GENERA"];
  return [...ds].sort((a, b) => orden.indexOf(a.tipo) - orden.indexOf(b.tipo))[0] ?? null;
}

/** "Generó por última vez…": la lectura del vigía, o el último día con generación en la base. */
async function ultimaGeneracion(projectId: string, vista: Date | null, hoy: string): Promise<string> {
  if (vista) {
    const dia = diaUy(vista);
    return `Generó por última vez ${dia === hoy ? "hoy" : `el ${dia.slice(8, 10)}/${dia.slice(5, 7)}`} a las ${horaUy(vista)}.`;
  }
  const ultimo = await prisma.reporteFvGeneracionDiaria.findFirst({
    where: { projectId, generacionKwh: { gt: 0 } },
    orderBy: { fecha: "desc" },
    select: { fecha: true },
  });
  if (!ultimo) return "";
  const d = ultimo.fecha.toISOString().slice(0, 10);
  return `Último día con generación registrada: ${d.slice(8, 10)}/${d.slice(5, 7)}.`;
}

/** Plantas Huawei: una llamada para todas. Ver vigia-huawei.ts. */
export async function vueltaHuawei(mediana: number | null, ahora: Date) {
  const todas = await prisma.huaweiPlant.findMany({
    where: { projectId: { not: null }, ignorada: false, project: { deletedAt: null } },
    select: { plantCode: true, projectId: true, monitoreoSilenciadoHasta: true, project: { select: { clientName: true } } },
  });
  // En trámite con UTE: no se vigila (ver habilitadas.ts).
  const habilitadas = await proyectosHabilitados(todas.map((v) => v.projectId!), ahora);
  const vinculadas = todas.filter((v) => habilitadas.has(v.projectId!));
  if (vinculadas.length === 0) return { plantas: 0, casosNuevos: 0, casosCerrados: 0 };

  const kpis = await kpiTiempoReal(vinculadas.map((v) => v.plantCode));
  const previos = new Map(
    (await prisma.soporteEstadoHuawei.findMany({ where: { plantCode: { in: vinculadas.map((v) => v.plantCode) } } })).map((e) => [
      e.plantCode,
      e,
    ]),
  );
  const hoy = diaUy(ahora);
  const pausas = await pausasDePlantas(
    vinculadas.map((v) => v.projectId!),
    hoy,
    new Map(vinculadas.map((v) => [v.projectId!, v.monitoreoSilenciadoHasta])),
  );
  const haySol = mediana != null && mediana >= SOL_MIN;
  const sol = mediana != null ? ` Mientras tanto la cartera genera al ${Math.round(mediana * 100)} % de su potencia.` : "";
  let casosNuevos = 0;
  let casosCerrados = 0;

  for (const v of vinculadas) {
    const k = kpis.get(v.plantCode);
    if (!k || !v.projectId) continue;
    const p = previos.get(v.plantCode);
    const ev = evaluarHuawei(
      {
        diaKwh: p?.diaKwh ?? null,
        dia: p?.diaLectura ? p.diaLectura.toISOString().slice(0, 10) : null,
        leidoEn: p?.leidoEn ?? null,
        sinComunicacionConSol: p?.sinComunicacionConSol ?? 0,
        conFallaConSol: p?.conFallaConSol ?? 0,
        sinSumarConSol: p?.sinSumarConSol ?? 0,
      },
      { salud: k.salud, diaKwh: k.diaKwh },
      hoy,
      ahora,
      haySol,
    );
    const datos = {
      projectId: v.projectId,
      salud: k.salud,
      diaKwh: k.diaKwh,
      totalKwh: k.totalKwh,
      potenciaW: ev.potenciaW,
      leidoEn: ahora,
      diaLectura: new Date(`${hoy}T00:00:00Z`),
      sinComunicacionConSol: ev.sinComunicacionConSol,
      conFallaConSol: ev.conFallaConSol,
      sinSumarConSol: ev.sinSumarConSol,
      ultimaGeneracionEn: ev.genera ? ahora : p?.ultimaGeneracionEn ?? null,
    };
    await prisma.soporteEstadoHuawei.upsert({ where: { plantCode: v.plantCode }, create: { plantCode: v.plantCode, ...datos }, update: datos });

    if (ev.genera && k.salud === 3) {
      casosCerrados += await cerrarAutomatico(v.projectId, TIPOS_CAIDA, `Volvió a generar a las ${horaUy(ahora)}.`);
      continue;
    }
    if (!ev.alerta) continue;
    if (pausas.has(v.projectId)) continue;

    const nombre = v.project?.clientName ?? v.plantCode;
    const hoyKwh = k.diaKwh != null ? ` Hoy lleva ${k.diaKwh.toLocaleString("es-UY", { maximumFractionDigits: 1 })} kWh.` : "";
    const desde = p?.ultimaGeneracionEn ? ` Sumó energía por última vez a las ${horaUy(p.ultimaGeneracionEn)}.` : "";
    const caso: NuevoCaso =
      ev.alerta === "SIN_COMUNICACION"
        ? {
            projectId: v.projectId,
            huaweiPlantCode: v.plantCode,
            tipo: SoporteCasoTipo.SIN_COMUNICACION,
            titulo: "No comunica",
            detalle: `${nombre}: FusionSolar (Huawei) la marca sin comunicación hace más de una hora.${hoyKwh}${sol}${desde} Suele ser el wifi del inversor o un corte de luz; no quiere decir que la planta esté rota.`,
          }
        : ev.alerta === "FALLA_INVERSOR"
          ? {
              projectId: v.projectId,
              huaweiPlantCode: v.plantCode,
              tipo: SoporteCasoTipo.FALLA_INVERSOR,
              titulo: "FusionSolar marca una falla",
              detalle: `${nombre}: FusionSolar (Huawei) marca la planta con falla hace más de una hora.${hoyKwh}${sol}${desde} Ver las alarmas del inversor en FusionSolar.`,
            }
          : {
              projectId: v.projectId,
              huaweiPlantCode: v.plantCode,
              tipo: SoporteCasoTipo.SIN_GENERACION,
              titulo: "No genera",
              detalle: `${nombre}: FusionSolar (Huawei) la ve sana pero no sumó energía en la última hora.${hoyKwh}${sol}${desde} Puede ser la llave, el lado de los paneles o el inversor apagado.`,
            };
    const r = await abrirOActualizar(caso);
    if (r.nuevo) {
      casosNuevos++;
      // Como en Growatt: ¿se cayó otras veces en la semana? (Sin el historial de
      // alarmas de la web, que es solo de Growatt.)
      if (caso.tipo !== SoporteCasoTipo.SIN_COMUNICACION) await marcarSiSeRepite(r.id, caso.projectId, null, null);
    }
    await analizarSiCorresponde(r.id);
  }
  return { plantas: vinculadas.length, casosNuevos, casosCerrados };
}
