import assert from "node:assert/strict";
import { test } from "node:test";

import { elegirAsesor } from "./asesor.logic.js";

const C = [
  { id: "1", name: "Martín Pérez", email: "martin@voltia.com.uy" },
  { id: "2", name: "Alejandra Gómez", email: "alejandra@voltia.com.uy" },
  { id: "3", name: "Nicolás Machín", email: "nicolas@voltia.com.uy" },
  { id: "4", name: "Nicolás Ruiz", email: null },
];

test("por mail, por nombre completo o por una parte del nombre, sin tildes", () => {
  const a = elegirAsesor("ALEJANDRA@voltia.com.uy", C);
  assert.ok(a.ok && a.asesor.id === "2");
  const m = elegirAsesor("martin", C);
  assert.ok(m.ok && m.asesor.id === "1");
  const n = elegirAsesor("nicolas machin", C);
  assert.ok(n.ok && n.asesor.id === "3");
});

test("ambiguo o inexistente: error con la lista, no adivina", () => {
  const a = elegirAsesor("Nicolás", C);
  assert.ok(!a.ok && a.error.includes("más de un asesor") && a.error.includes("Nicolás Ruiz"));
  const b = elegirAsesor("Pedro", C);
  assert.ok(!b.ok && b.error.includes("Martín Pérez (martin@voltia.com.uy)"));
  assert.ok(!elegirAsesor("  ", C).ok);
});
