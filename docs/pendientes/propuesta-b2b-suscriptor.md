# Propuesta B2B: microgeneración o suscriptor (encargo de Venancio, 24-dic-2026)

Encargo: `~/Dev/voltia-asesores/encargos/2026-12-24-venancio-propuesta-b2b-suscriptor.md`
(la plantilla de referencia, validada por Nicolás, está en la carpeta del mismo nombre).

Criterio de Nicolás: **un solo cotizador de empresas**, donde se elige
microgeneración o suscriptor. Las tarifas de empresa y el cálculo nuevo del
ahorro van en los dos regímenes.

Se trabaja por partes: cada una se termina, se prueba y se guarda (commit) antes
de abrir la siguiente.

## Parte 1 — Cálculo (server/src/services/proposal)
- [x] Tarifas del pliego 2026 y régimen (`tarifas-ute.ts`), precios verificados contra el pliego
- [x] Ahorro por energía en `calculator.ts` (autoconsumo × llano + resto × inyección)
- [x] Parámetros en los defaults (85 % y 1,5 pesos)
- [x] Test con el caso Vindeluz (354.800 pesos/mes, 26 %, 3,6 años)
- [x] Commit

## Parte 2 — Datos (borrador y formulario)
- [x] Campos en el formulario B2B: régimen, tarifa real, tensión, consumo anual, autoconsumo, precio de inyección, baterías
- [x] Saludo al directorio sin contacto
- [x] Commit

## Parte 3 — Plantilla (`server/src/templates/proposal-v2-empresa`)
- [x] Textos por régimen · tarifa real · nota de supuestos
- [x] Precio sin IVA destacado · pagos 5/45/30/20 · sin BBVA · página BESS
- [x] Texto justificado · carta que no se pase de la hoja
- [x] Render de los dos regímenes, revisado hoja por hoja
- [x] Commit

## Parte 4 — Conector (`preparar_propuesta`)
- [x] Campos nuevos en el conector
- [x] Bug: `inversores: []` borra el costeo y vuelve la cantidad a 1
- [x] Bug: el costeo fijado a mano se agrega a las notas
- [x] Commit

## Cierre
- [x] Cobros/onboarding: revisado. El plan se corrige a mano; contrato, sugerencia del plan y aviso previo a la obra siguen residenciales (a decidir por Nicolás)
- [x] CHANGELOG, manual técnico, manuales del equipo
- [x] Encargo marcado como hecho en el índice
- [x] Sin deploy: queda para cuando Nicolás lo pida

## Notas
- El tope de 150 kW mira el menor entre paneles e inversores (criterio de Nicolás del 7-nov).
- En microgeneración lo inyectado se valora al precio de energía de la tarifa; en suscriptor, al spot (1,5).
- El costeo que se borraba (punto 9) era `mergeDraftData`, que no copiaba `costos`: afectaba también a la pantalla. Arreglado en la parte 1, con test.
- `tsc` en el server: correr UNO solo a la vez (usa 2 GB; dos juntos agotan la memoria de la VPS).
- El retorno: el repago y la TIR usan la inversión base, pero el gráfico a 15 años arranca del total con ítems adicionales. Es así en todas las propuestas (también residenciales), viene de antes y no se tocó: contárselo a Nicolás.
- El precio B2B sigue incluyendo la comisión BBVA aunque la propuesta ya no ofrece BBVA. No se tocó porque cambia precios: contárselo a Nicolás.
