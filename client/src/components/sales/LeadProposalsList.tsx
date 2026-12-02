import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { Download, Eye, FileSpreadsheet, FileText, RotateCcw, Trash2 } from "lucide-react";

import { discardProposal, downloadProposal, downloadProposalExcel, restoreProposal } from "../../api/leads.api";
import { proposalsV2BuilderApi } from "../../api/proposals-v2-builder.api";
import { proposalExcelFilename, proposalPdfFilename } from "../../lib/proposalFilename";
import { useLeadProposals } from "../../hooks/useLeadProposals";
import type { ProposalListItem } from "../../types/leads.types";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { Spinner } from "../ui/Spinner";
import { ProposalPreviewModal } from "./ProposalPreviewModal";

function relative(iso: string): string {
  const s = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return "recién";
  const m = Math.round(s / 60);
  if (m < 60) return `hace ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.round(h / 24);
  if (d < 30) return `hace ${d} día${d === 1 ? "" : "s"}`;
  const mo = Math.round(d / 30);
  return `hace ${mo} mes${mo === 1 ? "" : "es"}`;
}

function IconBtn({ title, onClick, danger, children }: { title: string; onClick: () => void; danger?: boolean; children: React.ReactNode }) {
  return (
    <button
      title={title}
      onClick={onClick}
      className={`inline-flex min-h-[36px] items-center gap-1 rounded border border-[var(--color-border)] px-2.5 py-1.5 text-xs sm:min-h-0 sm:border-transparent sm:p-1.5 hover:bg-[var(--color-bg-card)] ${
        danger ? "text-[var(--color-danger-text)]" : "text-[var(--color-text-secondary)]"
      }`}
    >
      {children}
    </button>
  );
}

export function LeadProposalsList({ leadId, clientName }: { leadId: string; clientName: string }) {
  const [includeDiscarded, setIncludeDiscarded] = useState(false);
  const [preview, setPreview] = useState<{ url: string; title: string } | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState<ProposalListItem | null>(null);
  const q = useLeadProposals(leadId, includeDiscarded);
  const qc = useQueryClient();

  const invalidate = () => qc.invalidateQueries({ queryKey: ["lead-proposals", leadId] });
  const discardMut = useMutation({
    mutationFn: (p: ProposalListItem) =>
      p.tipo === "nueva" ? proposalsV2BuilderApi.discardVersion(p.id) : discardProposal(p.id),
    onSuccess: () => { toast.success("Propuesta descartada"); invalidate(); setConfirmDiscard(null); },
    onError: () => toast.error("No se pudo descartar"),
  });
  const restoreMut = useMutation({
    mutationFn: (p: ProposalListItem) =>
      p.tipo === "nueva" ? proposalsV2BuilderApi.restoreVersion(p.id) : restoreProposal(p.id),
    onSuccess: () => { toast.success("Propuesta restaurada"); invalidate(); },
    onError: () => toast.error("No se pudo restaurar"),
  });

  function downloadExcel(p: ProposalListItem) {
    downloadProposalExcel(p.id, proposalExcelFilename(clientName, p.versionNumber)).catch(() =>
      toast.error("No se pudo descargar el Excel"),
    );
  }

  function downloadFull(p: ProposalListItem) {
    const fn = proposalPdfFilename(clientName, p.versionNumber, "full");
    const task = p.tipo === "nueva"
      ? proposalsV2BuilderApi.downloadVersionPdf(p.id, "full", fn)
      : downloadProposal(p.id, fn);
    task.catch(() => toast.error("No se pudo descargar el PDF"));
  }
  function downloadSummary(p: ProposalListItem) {
    proposalsV2BuilderApi
      .downloadVersionPdf(p.id, "summary", proposalPdfFilename(clientName, p.versionNumber, "summary"))
      .catch(() => toast.error("No se pudo descargar el resumen"));
  }
  function openPreview(p: ProposalListItem) {
    const url = p.tipo === "nueva" ? `/api/proposals-v2/versions/${p.id}/pdf/full` : `/api/proposals/${p.id}/download`;
    setPreview({ url, title: proposalPdfFilename(clientName, p.versionNumber, "full") });
  }

  const rows = q.data ?? [];

  return (
    <div>
      <div className="mb-2 flex items-center justify-end">
        <label className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
          <input type="checkbox" checked={includeDiscarded} onChange={(e) => setIncludeDiscarded(e.target.checked)} />
          Ver descartadas
        </label>
      </div>

      {q.isLoading ? (
        <Spinner size={18} />
      ) : rows.length === 0 ? (
        <p className="text-sm text-[var(--color-text-muted)]">Sin propuestas generadas todavía.</p>
      ) : (
        <div className="space-y-2">
          {rows.map((p) => (
            <div key={p.id} className="rounded-md border border-[var(--color-border)] bg-[var(--color-bg-app)] p-3">
              {/* En el celular las acciones van debajo y con su texto, para poder tocarlas. */}
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                        p.tipo === "nueva"
                          ? "bg-[var(--color-accent)]/15 text-[var(--color-accent)]"
                          : "bg-[var(--color-bg-card-hover)] text-[var(--color-text-muted)]"
                      }`}
                    >
                      {p.tipo === "nueva" ? "V2" : "Excel"}
                    </span>
                    <span className="text-sm font-semibold text-[var(--color-text-primary)]">
                      {p.versionNumber != null ? `v${p.versionNumber}` : "Propuesta"}
                    </span>
                    {p.status === "descartada" ? (
                      <span className="rounded bg-[var(--color-bg-card-hover)] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[var(--color-text-muted)] line-through">
                        Descartada
                      </span>
                    ) : p.status === "activa" ? (
                      <span className="rounded bg-[var(--color-state-done-bg)] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[var(--color-state-done-text)]">
                        Activa
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                    {relative(p.createdAt)}
                    {p.totalConIva != null ? ` · USD ${Math.round(p.totalConIva).toLocaleString("es-UY")}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0 sm:flex-nowrap sm:gap-0.5">
                  {p.actions.canPreview && (
                    <IconBtn title="Previsualizar" onClick={() => openPreview(p)}>
                      <Eye size={15} /> <span className="sm:hidden">Ver</span>
                    </IconBtn>
                  )}
                  {p.actions.canDownloadFull && (
                    <IconBtn title="Descargar PDF completo" onClick={() => downloadFull(p)}>
                      <Download size={15} /> Full
                    </IconBtn>
                  )}
                  {p.actions.canDownloadSummary && (
                    <IconBtn title="Descargar resumen (1 página)" onClick={() => downloadSummary(p)}>
                      <FileText size={15} /> Resumen
                    </IconBtn>
                  )}
                  {p.actions.canDownloadExcel && (
                    <IconBtn title="Descargar Excel" onClick={() => downloadExcel(p)}>
                      <FileSpreadsheet size={15} /> Excel
                    </IconBtn>
                  )}
                  {p.actions.canDiscard && (
                    <IconBtn title="Descartar" danger onClick={() => setConfirmDiscard(p)}>
                      <Trash2 size={15} /> <span className="sm:hidden">Descartar</span>
                    </IconBtn>
                  )}
                  {p.actions.canRestore && (
                    <IconBtn title="Restaurar" onClick={() => restoreMut.mutate(p)}>
                      <RotateCcw size={15} /> <span className="sm:hidden">Restaurar</span>
                    </IconBtn>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ProposalPreviewModal
        open={Boolean(preview)}
        onClose={() => setPreview(null)}
        pdfUrl={preview?.url ?? ""}
        title={preview?.title ?? ""}
      />

      <ConfirmDialog
        open={confirmDiscard !== null}
        title="Descartar propuesta"
        description="La propuesta se marca como descartada. Podés restaurarla después con el toggle 'Ver descartadas'."
        confirmLabel="Descartar"
        destructive
        loading={discardMut.isPending}
        onConfirm={() => confirmDiscard && discardMut.mutate(confirmDiscard)}
        onClose={() => setConfirmDiscard(null)}
      />
    </div>
  );
}
