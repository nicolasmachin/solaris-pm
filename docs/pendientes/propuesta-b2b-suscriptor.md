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
- [ ] Textos por régimen · tarifa real · nota de supuestos
- [ ] Precio sin IVA destacado · pagos 5/45/30/20 · sin BBVA · página BESS
- [ ] Texto justificado · carta que no se pase de la hoja
- [ ] Render de los dos regímenes, revisado hoja por hoja
- [ ] Commit

## Parte 4 — Conector (`preparar_propuesta`)
- [ ] Campos nuevos en el conector
- [ ] Bug: `inversores: []` borra el costeo y vuelve la cantidad a 1
- [ ] Bug: el costeo fijado a mano se agrega a las notas
- [ ] Commit

## Cierre
- [ ] Cobros/onboarding: ¿el plan 5/45/30/20 aplica a B2B? (revisar)
- [ ] CHANGELOG, manual técnico, manuales del equipo
- [ ] Encargo marcado como hecho en el índice
- [ ] Sin deploy: queda para cuando Nicolás lo pida

## Notas
- El tope de 150 kW mira el menor entre paneles e inversores (criterio de Nicolás del 7-nov).
- En microgeneración lo inyectado se valora al precio de energía de la tarifa; en suscriptor, al spot (1,5).
- El costeo que se borraba (punto 9) era `mergeDraftData`, que no copiaba `costos`: afectaba también a la pantalla. Arreglado en la parte 1, con test.
- `tsc` en el server: correr UNO solo a la vez (usa 2 GB; dos juntos agotan la memoria de la VPS).
