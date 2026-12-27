# Manual de Voltia PM

Este es el documento de referencia de **cómo funciona la aplicación**: qué hace
cada módulo, cómo se usa desde la pantalla, qué pasa por debajo, quién tiene
permiso de qué y por qué cada cosa está resuelta como está.

Es el lugar donde consultar cuando algo no se entiende, cuando hay que retomar
una funcionalidad después de meses, o cuando hace falta saber si un
comportamiento raro es un error o una decisión.

---

## Cómo se relaciona con el resto de la documentación

| Documento | Responde a | Vive |
|---|---|---|
| **Este manual** | *¿Cómo funciona hoy?* | `docs/manual/` |
| `CHANGELOG.md` | *¿Qué cambió y cuándo, para el usuario?* | raíz (symlink a `client/public/`) |
| `CLAUDE.md` | *¿Cómo se trabaja en este repo?* | raíz |
| `docs/features/*/SPEC.md` | *¿Qué se planeó construir en su momento?* | histórico, **no** fuente de verdad |
| `docs/pendientes/` | *¿Qué falta hacer?* | tablero de trabajo |
| [Procedimiento General de Trabajo (PGT)](../Procedimiento-General-de-Trabajo-Voltia.md) | *¿Cómo se conectan las áreas? El detalle de cada una está en su "Manual de trabajo de…"* | `docs/`, para el equipo — no para desarrollo |
| [Manual de Posventa](../Manual-Posventa-Experiencia-Solar.md) | *¿Qué tiene que hacer el equipo con el cliente, y cuándo?* | `docs/`, para el equipo — no para desarrollo |
| `docs/DEPLOY.md`, `ROLLBACK.md` | *¿Cómo se pone en producción?* | operación |

**Los SPEC no mandan.** Son documentos de diseño escritos *antes* de construir, y
varios ya contradicen al código (el de tareas sueltas, por ejemplo, describe
campos que nunca se implementaron así). Sirven para entender por qué se decidió
algo, no para saber cómo funciona. Ante una diferencia, manda este manual; y si
el manual difiere del código, manda el código y **el manual se corrige**.

---

## Capítulos

| # | Capítulo | Cubre | Estado |
|---|---|---|---|
| 01 | [Fundamentos](01-fundamentos.md) | Autenticación, permisos, auditoría, archivos, versionado de documentos, arranque del servidor | ✅ Completo |
| 02 | [Ventas](02-ventas.md) | Leads, contactos y empresas, pipeline, reclamos, propuestas comerciales, conversión a proyecto, comisiones | 🟡 Parcial (fechas del proceso · origen del lead · cotizador: precargas y saludo · varios inversores (iguales o distintos) · costeo a medida · cotizaciones a medida · cotizador B2B · comisión al ganar · qué se le factura · presentación de Experiencia Solar · leads sin tomar · contactos y empresas) |
| 03 | [Proyectos](03-proyectos.md) | Pipeline de obra, etapas, subetapas, checklists, ampliaciones, traspasos | 🟡 Parcial (etapa mostrada · control de tiempos · documentos comerciales y contrato firmado) |
| 04 | [Tareas y tickets](04-tareas.md) | Tareas de proyecto, tareas sueltas, estado en espera, Mis tareas, tickets | ✅ Completo |
| 05 | [Ingeniería](05-ingenieria.md) | Unifilar, materiales, triángulos, pre-ingeniería, visitas técnicas, proyecto final | 🟡 Parcial (consolidador de materiales · catálogo de materiales · plantillas y lista de materiales · foto del material · gabinetes · justificación de potencia UTE) |
| 06 | [Operaciones](06-operaciones.md) | Obra, fotos, videos, stock, logística, agenda de instalación | 🟡 Parcial (calendario: obras y otros eventos · agenda de cargadores de autos eléctricos) |
| 07 | [Habilitación UTE](07-ute.md) | Trámite, subetapas dinámicas, formularios, documentos firmados | 🟡 Parcial (aumento de potencia contratada; trámites con UTE Comercial; varios suministros por proyecto; tiempos del trámite) |
| 08 | [Finanzas](08-finanzas.md) | Menú, cobros, facturación, compras y deuda con proveedores, banco, tarjetas, flujo de fondos, resultados, cierre de mes | 🟡 Parcial (menú · Inicio y por conciliar · posición · cobros y plan de pagos · facturación al cliente por Biller y cobrado vs facturado · facturas de proveedores: bandeja, cuenta corriente y notas de crédito · lo que se debe y un solo camino de pago · ajustes de deuda y arrancar cuenta · conciliación con proveedores · pagos a instaladores tercerizados · banco: lector, registro y parejas · conciliación mensual de cuenta · tarjetas, cuenta del socio y adelantos · estado de resultados · cierre de mes y archivo para la contadora · historial; faltan movimientos, aplicación FIFO de pagos, flujo de fondos y cotización) |
| 09 | [Experiencia del cliente](09-experiencia-cliente.md) | Proceso de posventa, interacciones, encuestas, mantenimientos, reportes fotovoltaicos, monitoreo diario de plantas, Plan de Protección contra Granizo | 🟡 Parcial (proceso de posventa · vista de energía · monitoreo diario · reportes FV: período y envío · plan de granizo) |
| 10 | [Portal del cliente](10-portal-cliente.md) | Acceso, Inicio, trámite, reclamos, documentos, encuestas, reportes, notificaciones | 🟡 Parcial (Inicio, vista de energía, mis documentos, videos, menú, vista como cliente) |
| 11 | [Métricas](11-metricas.md) | Dashboard, metas, reportes semanal y mensual, indicadores | 🟡 Parcial (panel de operaciones · reportes semanal y mensual por correo · definiciones compartidas de indicadores) |
| 12 | [Infraestructura](12-infraestructura.md) | Docker, base de datos, storage, jobs, correo, IA, respaldos | 🟡 Parcial (resumen diario por correo, con contratos pendientes de firma · gasto de IA) |
| 13 | [Conector MCP](13-conector-mcp.md) | Voltia PM dentro del chat de Claude: autorización, herramientas, permisos | ✅ Completo |
| 14 | [Capacitación](14-capacitacion.md) | Videos (Bunny Stream) y documentos por área, permisos por sección, progreso y seguimiento; videos para clientes en el portal | ✅ Completo |
| 15 | [WhatsApp](15-whatsapp.md) | Cloud API de Meta: webhook, envío, plantillas, números por bandeja (Administración), bandeja de Experiencia Solar y alerta de sin contestar en la ficha | 🟡 Parcial (falta la bandeja de Ventas; sin números reales conectados) |
| 16 | [Documentación (intranet)](16-documentacion.md) | Manuales y procedimientos con versiones, publicación automática en cada deploy, confirmación de lectura | ✅ Completo |
| 17 | [Recursos Humanos](17-rrhh.md) | Mi legajo, legajos completos, validación de documentos, vencimientos, recibos en lote, licencias y saldo, entregas de materiales con firma, privacidad | ✅ Completo |
| 18 | [Asistente del equipo](18-asistente.md) | Chat con IA dentro de Voltia PM: base de conocimiento, herramientas del conector en solo lectura, modelos, topes de gasto | ✅ Completo |
| 19 | [Soporte](19-soporte.md) | Mesa de monitoreo de plantas: revisión automática cada media hora, diagnóstico con el último dato del inversor, genera menos de lo normal, avisos al equipo y al cliente, pestaña de tickets y evolución en gráficas | 🟡 Parcial (Growatt y Huawei; falta el rol de Soporte y sumar los reclamos a la mesa) |
| 20 | [Marketing](20-marketing.md) | Instagram de punta a punta: el asistente con Claude (privados, lead magnets, comentarios, seguimiento, derivación), la bandeja, las automatizaciones en palabras, los contactos con etiquetas y las consultas por día; el token de Meta lo da el conector de indicadores; rol MARKETING | 🟡 Parcial (Instagram hecho, sin deploy; WhatsApp de anuncios sin empezar) |
| 20 | [Avisos automáticos al cliente](20-avisos-automaticos.md) | Disparadores del flujo → mensaje por WhatsApp (plantilla aprobada por Meta) o mail, registro de envíos | ✅ Completo |

Los capítulos pendientes existen con su esqueleto y se completan a medida que se
trabaja sobre cada módulo. Un capítulo marcado ⬜ **no significa que la
funcionalidad no exista**: significa que todavía no está documentada acá. 🟡
marca lo que está a medio documentar porque la funcionalidad misma está a medio
construir.

---

## Cómo se escribe un capítulo

Todos siguen la misma plantilla, para que buscar sea previsible:

```
# Módulo

## Para qué existe        ← el problema real que resuelve, en dos párrafos
## Cómo se usa            ← el recorrido del usuario, pantalla por pantalla
## Cómo funciona          ← modelo de datos, endpoints, servicios, archivos
## Permisos               ← quién puede qué, y qué pasa si no puede
## Reglas y decisiones    ← por qué es así y no de otra forma
## Casos borde            ← lo que sorprende, lo que rompe, lo que no cubre
```

Dos reglas de estilo que evitan que envejezca mal:

1. **Se referencian archivos y funciones, no números de línea.** `version.service.ts`
   → `publishVersion()` sigue siendo cierto dentro de un año; `version.service.ts:151`
   deja de serlo con el primer cambio arriba.
2. **Lo que no se verificó, no se afirma.** Si algo se supone pero no se leyó del
   código, se dice que es una suposición o no se escribe.

---

## Cuándo se actualiza

Al cerrar cada funcionalidad, junto con el CHANGELOG y antes de dar el trabajo
por terminado. La regla completa está en `CLAUDE.md`.

Si una funcionalidad ya documentada se modifica, **se corrige el capítulo
existente**; no se agrega una sección nueva que conviva con la vieja diciendo lo
contrario. El manual describe el presente, no acumula historia: para eso está el
CHANGELOG.
