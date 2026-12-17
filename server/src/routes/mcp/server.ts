// Construcción del servidor MCP y registro de herramientas.
//
// Se arma uno por request (modo sin sesión): cada llamada trae su token, se
// resuelve el usuario, se responde y se cierra. Sin estado entre llamadas no
// hay sesiones que expirar ni memoria que se acumule, y el servidor puede
// reiniciarse sin cortarle la conexión a nadie.

import { registerWhatsAppTools } from "./tools/whatsapp.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import { entornoLabel, esProduccion, issuerUrl } from "./config.js";
import { VERSION } from "./version.js";
import type { McpUser } from "./context.js";
import { registerCasosTecnicosTools } from "./tools/casos-tecnicos.js";
import { registerDiagnosticTools } from "./tools/diagnostico.js";
import { registerDocumentosTools } from "./tools/documentos.js";
import { registerExperienciaSolarTools } from "./tools/experiencia-solar.js";
import { registerFacturacionTools } from "./tools/facturacion.js";
import { registerFacturasProveedoresTools } from "./tools/facturas-proveedores.js";
import { registerFinanzasTools } from "./tools/finanzas.js";
import { registerMarketingTools } from "./tools/marketing.js";
import { registerMetricasTools } from "./tools/metricas.js";
import { registerMiDiaTools } from "./tools/mi-dia.js";
import { registerMinutaTools } from "./tools/minuta.js";
import { registerObraTools } from "./tools/obra.js";
import { registerOperacionesTools } from "./tools/operaciones.js";
import { registerPendientesTools } from "./tools/pendientes.js";
import { registerPesoObrasTools } from "./tools/peso-obras.js";
import { registerPlantasTools } from "./tools/plantas.js";
import { registerPlantasGestionTools } from "./tools/plantas-gestion.js";
import { registerSoporteTools } from "./tools/soporte.js";
import { registerPropuestaTools } from "./tools/propuesta.js";
import { registerProyectosTools } from "./tools/proyectos.js";
import { registerVentasTools } from "./tools/ventas.js";

/** Texto que ve el modelo sobre qué es este servidor. */
function instructions(): string {
  // El entorno va primero y en mayúsculas cuando NO es producción: es la única
  // señal que distingue una instalación de la otra, porque las herramientas se
  // llaman igual en las dos.
  const aviso = esProduccion()
    ? `Esta conexión apunta a PRODUCCIÓN (${issuerUrl()}): todo lo que se cree o
modifique es real y lo ve el equipo.`
    : `⚠️ Esta conexión apunta a un entorno de DESARROLLO (${issuerUrl()}), NO a
producción. Los datos son una copia: lo que se cargue acá no lo ve el equipo y
puede desaparecer. Aclarale esto al usuario si te pide cargar algo real.`;

  return `Herramientas de Voltia PM, el sistema interno de gestión de proyectos
fotovoltaicos de Voltia (Uruguay).

${aviso}

Reglas de uso:
- Las acciones se ejecutan en nombre del usuario conectado y quedan auditadas.
- Antes de escribir sobre un cliente potencial, confirmá con el usuario cuál es
  si hay más de una coincidencia posible. No adivines.
- Los importes están en dólares salvo que se indique lo contrario.
- Para analizar cómo funciona una planta ("algo raro hay", "genera poco"):
  generacion_planta (días y comparación con la cartera) → curva_horaria (forma
  del día) → estado_en_vivo (inversor, strings y medidor ahora). Lo que es
  físicamente imposible (exportar más de lo que se genera, exportar de noche)
  apunta a un medidor mal conectado. En los Growatt, alarmas_planta (qué
  fallas tuvo, de meses) e historial_inversor (cada 5 minutos: en falla con
  sol, aislamiento bajo, entradas vacías, strings en paralelo o caídos,
  cortes de comunicación). Mirar los datos antes de opinar. Decir siempre qué
  es dato y qué es deducción.
- Si un cliente no tiene planta: plantas_sin_vincular → confirmar con el
  usuario → vincular_planta. Para mandar a alguien a revisar:
  crear_ticket_soporte (lo técnico en la nota interna, no en la descripción).
- Registro común de problemas técnicos resueltos (lo comparten todas las
  conversaciones del equipo): ANTES de diagnosticar un problema técnico de obra
  o de planta, buscar_casos_tecnicos con la marca, el modelo o el código de
  error. Cuando en la conversación un problema técnico queda RESUELTO (se sabe
  qué lo arregló), registrar_caso_tecnico sin esperar a que lo pidan y avisar
  en una línea; si después se corrige algo, corregir_caso_tecnico.
- Historial técnico por cliente: en Google Drive, en la carpeta del cliente
  (unidad compartida → PROYECTOS → <año> → "Apellido, Nombre"), hay un archivo
  "Historial técnico.md" con la ficha rápida de la planta, los pendientes
  abiertos y cada problema, análisis o informe ya trabajado (el más nuevo
  arriba). ANTES de trabajar cualquier problema o consulta de un cliente
  (planta, UTE, obra, reclamo), leerlo si hay acceso a Drive, sin esperar a que
  lo pidan: evita repetir análisis y proponer lo que ya se descartó. Al cerrar
  el tema, agregarle una entrada (fecha, qué se
  consultó, qué se concluyó separando dato ✅ de deducción ⚠️, enlace al
  informe) y actualizar los pendientes. Si el cliente no lo tiene, crearlo.`;
}

export function buildMcpServer(user: McpUser): McpServer {
  const server = new McpServer(
    // El nombre se ve en la lista de conectores del usuario. Con el sufijo, dos
    // conectores agregados a la vez se distinguen de un vistazo.
    { name: esProduccion() ? "voltia-pm" : `voltia-pm (${entornoLabel()})`, version: VERSION },
    { instructions: instructions() },
  );

  registerDiagnosticTools(server, user);
  registerMiDiaTools(server, user);
  registerVentasTools(server, user);
  registerMinutaTools(server, user);
  registerPropuestaTools(server, user);
  registerPendientesTools(server, user);
  registerProyectosTools(server, user);
  registerDocumentosTools(server, user);
  registerOperacionesTools(server, user);
  registerObraTools(server, user);
  registerExperienciaSolarTools(server, user);
  registerPlantasTools(server, user);
  registerPlantasGestionTools(server, user);
  registerSoporteTools(server, user);
  registerCasosTecnicosTools(server, user);
  registerFinanzasTools(server, user);
  registerFacturacionTools(server, user);
  registerFacturasProveedoresTools(server, user);
  registerMetricasTools(server, user);
  registerPesoObrasTools(server, user);
  registerMarketingTools(server, user);
  registerWhatsAppTools(server, user);

  return server;
}
