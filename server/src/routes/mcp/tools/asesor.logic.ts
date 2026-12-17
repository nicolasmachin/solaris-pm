// Elegir el asesor de un lead por nombre o mail, desde el conector.
//
// Lógica pura (sin base) para poder probarla: quien llama le pasa los usuarios
// que pueden ser asesores (internos, activos, con permiso de Ventas).

export interface CandidatoAsesor {
  id: string;
  name: string;
  email: string | null;
}

export type ResultadoAsesor = { ok: true; asesor: CandidatoAsesor } | { ok: false; error: string };

const plano = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

/**
 * Busca, en orden: el mail exacto, el nombre completo exacto y, por último,
 * nombres que contengan todas las palabras pedidas ("martin" → "Martín Pérez").
 * Sin tildes ni mayúsculas. Si no hay ninguno o hay más de uno, error con la
 * lista de asesores válidos: no se adivina.
 */
export function elegirAsesor(pedido: string, candidatos: CandidatoAsesor[]): ResultadoAsesor {
  const q = plano(pedido);
  const lista = () => candidatos.map((c) => (c.email ? `${c.name} (${c.email})` : c.name)).join("; ");
  if (!q) return { ok: false, error: `Falta el asesor. Los válidos son: ${lista()}.` };

  const porMail = candidatos.filter((c) => c.email && plano(c.email) === q);
  if (porMail.length === 1) return { ok: true, asesor: porMail[0] };

  const exactos = candidatos.filter((c) => plano(c.name) === q);
  if (exactos.length === 1) return { ok: true, asesor: exactos[0] };

  const palabras = q.split(" ");
  const parciales = exactos.length > 1 ? exactos : candidatos.filter((c) => palabras.every((p) => plano(c.name).includes(p)));
  if (parciales.length === 1) return { ok: true, asesor: parciales[0] };

  if (parciales.length > 1) {
    return {
      ok: false,
      error: `"${pedido}" puede ser más de un asesor: ${parciales.map((c) => (c.email ? `${c.name} (${c.email})` : c.name)).join("; ")}. Pasá el nombre completo o el mail.`,
    };
  }
  return { ok: false, error: `No hay ningún asesor "${pedido}". Los válidos son: ${lista()}.` };
}
