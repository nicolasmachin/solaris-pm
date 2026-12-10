import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { UbicacionGps } from "../components/ubicacion/UbicacionGps";
import type { HTMLAttributes } from "react";
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, Trash2 } from "lucide-react";
import {
  DndContext,
  PointerSensor,
  pointerWithin,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  addReclamo,
  createLead,
  deleteLead,
  getLead,
  getLeads,
  patchLead,
  patchLeadStage,
} from "../api/leads.api";
import { getUsers } from "../api/users.api";
import { EnlacesModulos } from "../components/layout/EnlacesModulos";
import { CommentThread } from "../components/comments/CommentThread";
import { LeadAttachments } from "../components/sales/LeadAttachments";
import { LeadVisitaMedia } from "../components/sales/LeadVisitaMedia";
import { LeadToProjectModal } from "../components/sales/LeadToProjectModal";
import { LostReasonModal } from "../components/sales/LostReasonModal";
import { MarkAsWonModal } from "../components/sales/MarkAsWonModal";
import { CommissionCaptureModal } from "../components/sales/CommissionCaptureModal";
import { getLeadCommission } from "../api/comisiones.api";
import { LeadProposalsList } from "../components/sales/LeadProposalsList";
import { LeadTasks } from "../components/sales/LeadTasks";
import { OrigenLeadField, origenIncompleto } from "../components/sales/OrigenLeadField";
import { LineaNegocioField } from "../components/sales/LineaNegocio";
import { PedidoCargadorLead } from "../components/sales/PedidoCargadorLead";
import { LargeModal } from "../components/ui/LargeModal";
import { PresentacionExperienciaSolar } from "../components/sales/PresentacionExperienciaSolar";
import { DeleteConfirmModal } from "../components/ui/DeleteConfirmModal";
import { ProposalBuilderModal } from "../components/proposals-v2/ProposalBuilderModal";
import type { ProposalVariante } from "../types/proposals-v2";
import { StageSelect } from "../components/sales/StageSelect";
import { usePermission } from "../hooks/usePermission";
import { diaUruguay, inicioDiaUruguayIso } from "../utils/date";
import { useIsMobile } from "../hooks/useIsMobile";
import { Sheet } from "../components/ui/Sheet";
import { Button } from "../components/ui/Button";
import { CanAccess } from "../components/ui/CanAccess";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { Spinner } from "../components/ui/Spinner";
import { useAuthStore } from "../store/auth.store";
import type { User } from "../types/api.types";
import type { LeadListItem, LeadStageGroup, LineaNegocio, OrigenLead, SalesStage } from "../types/leads.types";
import { KANBAN_COLUMNS, STAGE_COLORS, STAGE_LABELS } from "../types/leads.types";
import { LeadsListView } from "../components/sales/LeadsListView";
import { SalesViewToggle, useSalesView } from "../components/sales/SalesViewToggle";
import { PriorityView } from "../components/sales/PriorityView";
import { LeadRow } from "../components/sales/LeadRow";
import { LeadCard } from "../components/sales/LeadCard";
import { LeadsSinTomar } from "../components/sales/LeadsSinTomar";
import { InstagramParaVentas } from "../components/sales/InstagramParaVentas";
import { TarjetaCliente } from "../components/crm/TarjetaCliente";
import { LeadWhatsAppCard } from "../components/sales/LeadWhatsAppCard";
import { WhatsAppParaVentas } from "../components/sales/WhatsAppParaVentas";

const WON_STAGE = "CERRADO_GANADO";
const LOST_STAGE = "CERRADO_PERDIDO";

// Alias local: los colores ahora viven en leads.types para que también
// los use la vista de lista. Se mantiene el nombre histórico para no
// tocar los call sites del Kanban.
const COLUMN_COLORS = STAGE_COLORS;

/** El mensaje del backend si vino uno (p. ej. "Otro" sin detalle), o el genérico. */
function apiErrorMessage(err: unknown, fallback: string): string {
  return (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? fallback;
}

function formatMoney(value: number | null) {
  if (value === null) return "—";
  return new Intl.NumberFormat("es-UY", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatRelative(value: string) {
  const diffMs = Date.now() - new Date(value).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "hace instantes";
  if (minutes < 60) return `hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `hace ${hours} h`;
  const days = Math.floor(hours / 24);
  return `hace ${days} día${days === 1 ? "" : "s"}`;
}

function useLeadGroups(
  params: { search?: string; assignedTo?: "me"; ownerId?: string; lineaNegocio?: LineaNegocio } = {},
) {
  const search = params.search?.trim() || undefined;
  const ownerId = params.ownerId || undefined;
  return useQuery({
    queryKey: ["lead-groups", search ?? "", params.assignedTo ?? "all", ownerId ?? "all", params.lineaNegocio ?? "all"],
    queryFn: () => getLeads({ search, assignedTo: params.assignedTo, ownerId, lineaNegocio: params.lineaNegocio }),
    staleTime: 30_000,
  });
}

function findLead(groups: LeadStageGroup[], leadId: string) {
  for (const group of groups) {
    const found = group.leads.find((lead) => lead.id === leadId);
    if (found) return found;
  }
  return null;
}

function NewLeadModal({
  onClose,
  users,
}: {
  onClose: () => void;
  users: User[];
}) {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [form, setForm] = useState({
    clientName: "",
    clientEmail: "",
    clientPhone: "",
    address: "",
    estimatedKwp: "",
    estimatedBudgetUsd: "",
    uteBillMonthlyUsd: "",
    roofType: "",
    notes: "",
    assignedToId: user?.id ?? "",
    origen: "" as OrigenLead | "",
    origenDetalle: "",
    lineaNegocio: "FOTOVOLTAICA" as LineaNegocio,
  });
  // "¿Cómo nos conoció?" es obligatorio al crear desde acá: sin ese dato no se
  // puede medir qué canal trae ventas.
  const origenValido = Boolean(form.origen) && !origenIncompleto(form.origen, form.origenDetalle);

  const createMutation = useMutation({
    mutationFn: () =>
      createLead({
        clientName: form.clientName.trim(),
        clientEmail: form.clientEmail || null,
        clientPhone: form.clientPhone || null,
        address: form.address || null,
        estimatedKwp: form.estimatedKwp ? Number(form.estimatedKwp) : null,
        estimatedBudgetUsd: form.estimatedBudgetUsd ? Number(form.estimatedBudgetUsd) : null,
        uteBillMonthlyUsd: form.uteBillMonthlyUsd ? Number(form.uteBillMonthlyUsd) : null,
        roofType: form.roofType || null,
        notes: form.notes || null,
        assignedToId: form.assignedToId || null,
        origen: form.origen || null,
        origenDetalle: form.origenDetalle.trim() || null,
        lineaNegocio: form.lineaNegocio,
      }),
    onSuccess: () => {
      toast.success("Lead creado");
      queryClient.invalidateQueries({ queryKey: ["lead-groups"] });
      onClose();
    },
    onError: (err) => toast.error(apiErrorMessage(err, "No se pudo crear el lead")),
  });

  return (
    <Sheet
      open
      onClose={onClose}
      title="Nuevo lead"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button
            onClick={() => createMutation.mutate()}
            disabled={!form.clientName.trim() || !origenValido}
            title={!origenValido ? "Falta completar cómo nos conoció" : undefined}
            loading={createMutation.isPending}
          >
            Crear lead
          </Button>
        </>
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        {[
          ["Nombre del cliente", "clientName"],
          ["Email", "clientEmail"],
          ["Teléfono", "clientPhone"],
          ["Dirección", "address"],
          ["kWp estimados", "estimatedKwp"],
          ["Presupuesto estimado USD", "estimatedBudgetUsd"],
          ["Factura UTE mensual USD", "uteBillMonthlyUsd"],
          ["Tipo de techo", "roofType"],
        ].map(([label, key]) => (
          <label key={key} className={key === "address" || key === "roofType" ? "md:col-span-2" : ""}>
            <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]">{label}</span>
            <input
              className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg-app)] px-3 py-2 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-accent)] focus:outline-none"
              value={form[key as keyof typeof form]}
              onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))}
            />
          </label>
        ))}

        <LineaNegocioField
          className="md:col-span-2"
          value={form.lineaNegocio}
          onChange={(lineaNegocio) => setForm((current) => ({ ...current, lineaNegocio }))}
        />

        <OrigenLeadField
          className="md:col-span-2"
          required
          origen={form.origen}
          detalle={form.origenDetalle}
          onChange={({ origen, detalle }) =>
            setForm((current) => ({ ...current, origen, origenDetalle: detalle }))
          }
        />

        <label className="md:col-span-2">
          <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]">Asignar a</span>
          <select
            className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg-app)] px-3 py-2 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-accent)] focus:outline-none"
            value={form.assignedToId}
            onChange={(event) => setForm((current) => ({ ...current, assignedToId: event.target.value }))}
          >
            <option value="">Sin asignar</option>
            {users.map((option) => (
              <option key={option.id} value={option.id}>
                {option.name}
              </option>
            ))}
          </select>
        </label>

        <label className="md:col-span-2">
          <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]">Notas iniciales</span>
          <textarea
            className="min-h-[96px] w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg-app)] px-3 py-2 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-accent)] focus:outline-none"
            value={form.notes}
            onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
          />
        </label>
      </div>
    </Sheet>
  );
}

function SortableLeadCard(props: {
  lead: LeadListItem;
  onOpen: (leadId: string) => void;
  onMove: (leadId: string, stage: SalesStage) => void;
  onReclamo: (leadId: string) => void;
  onCloseRequest: (leadId: string) => void;
}) {
  // Wrapper draggable: usa la misma LeadCard visual que la vista priorizada,
  // pasándole los bindings de dnd-kit. activationConstraint distance=8 en el
  // PointerSensor distingue click de drag, así el onClick sigue abriendo el
  // lead cuando el mouse no se mueve.
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: props.lead.id,
    data: { type: "lead", leadId: props.lead.id, stage: props.lead.stage },
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };
  return (
    <LeadCard
      {...props}
      dragRef={setNodeRef}
      dragStyle={style}
      dragProps={{ ...attributes, ...listeners } as HTMLAttributes<HTMLDivElement>}
      isDragging={isDragging}
    />
  );
}

function KanbanColumn({
  stage,
  leads,
  onOpen,
  onMove,
  onReclamo,
  onCloseRequest,
  isCollapsed,
  onToggle,
}: {
  stage: SalesStage;
  leads: LeadListItem[];
  onOpen: (leadId: string) => void;
  onMove: (leadId: string, stage: SalesStage) => void;
  onReclamo: (leadId: string) => void;
  onCloseRequest: (leadId: string) => void;
  isCollapsed: boolean;
  onToggle: () => void;
}) {
  // useDroppable se llama incondicionalmente: la columna nunca se
  // desmonta, solo cambia su render. El ref de drop sigue activo aún
  // colapsada, así un drag-over una barra fina sigue funcionando.
  const { setNodeRef, isOver } = useDroppable({
    id: stage,
    data: {
      type: "column",
      stage,
    },
  });

  const totalBudget = leads.reduce(
    (sum, lead) => sum + (lead.estimatedBudgetUsd ?? 0),
    0,
  );

  const borderColor = isOver ? "var(--color-accent)" : COLUMN_COLORS[stage].border;

  if (isCollapsed) {
    // Barra fina vertical. Toda la columna es clickeable para expandir.
    // El nombre se rota con writing-mode (más robusto que rotate(-90deg)
    // porque respeta el flujo del layout y soporta ellipsis nativo).
    return (
      <div
        ref={setNodeRef}
        role="button"
        tabIndex={0}
        onClick={onToggle}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onToggle();
          }
        }}
        title={`Expandir ${STAGE_LABELS[stage]}`}
        aria-label={`Expandir ${STAGE_LABELS[stage]}`}
        className="flex h-full w-12 shrink-0 snap-start cursor-pointer flex-col items-center justify-between rounded-xl border bg-[var(--color-bg-card)] py-3 transition-all duration-200 hover:bg-[var(--color-bg-card-hover)]/40 focus:outline-none focus:ring-1 focus:ring-[var(--color-accent)]"
        style={{ borderColor }}
      >
        <div className="flex flex-col items-center gap-2">
          <ChevronRight size={14} className="text-[var(--color-text-muted)]" />
          <span className="h-2 w-2 rounded-full" style={{ background: COLUMN_COLORS[stage].dot }} />
          <span className="text-xs font-semibold text-[var(--color-text-primary)]">{leads.length}</span>
        </div>
        <p
          className="overflow-hidden font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]"
          style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
        >
          {STAGE_LABELS[stage]}
        </p>
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      className="flex h-full w-[calc(100vw-5rem)] shrink-0 snap-start flex-col rounded-xl border bg-[var(--color-bg-card)] p-3 transition-all duration-200 md:w-[280px]"
      style={{ borderColor }}
    >
      <div className="mb-3 flex shrink-0 items-center gap-2">
        <span className="h-2 w-2 rounded-full" style={{ background: COLUMN_COLORS[stage].dot }} />
        <p className="font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]">{STAGE_LABELS[stage]}</p>
        <span className="ml-auto text-xs font-semibold text-[var(--color-text-primary)]">{leads.length}</span>
        <button
          type="button"
          onClick={onToggle}
          title={`Colapsar ${STAGE_LABELS[stage]}`}
          aria-label={`Colapsar ${STAGE_LABELS[stage]}`}
          className="rounded p-0.5 text-[var(--color-text-muted)] hover:bg-[var(--color-bg-app)] hover:text-[var(--color-text-primary)]"
        >
          <ChevronLeft size={14} />
        </button>
      </div>

      <SortableContext items={leads.map((lead) => lead.id)} strategy={verticalListSortingStrategy}>
        <div className="flex-1 space-y-2 overflow-y-auto pr-1">
          {leads.map((lead) => (
            <SortableLeadCard key={lead.id} lead={lead} onOpen={onOpen} onMove={onMove} onReclamo={onReclamo} onCloseRequest={onCloseRequest} />
          ))}
          {leads.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[var(--color-border)] px-3 py-6 text-center text-sm text-[var(--color-text-muted)]">
              Sin leads en esta etapa
            </div>
          ) : null}
        </div>
      </SortableContext>

      <div className="mt-3 shrink-0 border-t border-[var(--color-border)] pt-2 font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]">
        {formatMoney(totalBudget)} · {leads.length} lead{leads.length === 1 ? "" : "s"}
      </div>
    </div>
  );
}

// Columna "Cerrado" del kanban: agrupa ganados + perdidos (cada tarjeta con su
// badge). Es un drop-zone: al soltar un lead activo, no mueve el stage directo,
// sino que dispara el selector Ganado/Perdido (data.type="closed" lo detecta
// handleDragEnd). Las tarjetas cerradas no son arrastrables.
function ClosedColumn({
  leads,
  onOpen,
}: {
  leads: LeadListItem[];
  onOpen: (leadId: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: "__CLOSED__", data: { type: "closed" } });
  const borderColor = isOver ? "var(--color-accent)" : "var(--color-border)";
  return (
    <div
      ref={setNodeRef}
      className="flex h-full w-[calc(100vw-5rem)] shrink-0 snap-start flex-col rounded-xl border bg-[var(--color-bg-card)] p-3 transition-all duration-200 md:w-[280px]"
      style={{ borderColor }}
    >
      <div className="mb-3 flex shrink-0 items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-[var(--color-text-muted)]" />
        <p className="font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]">Cerrado</p>
        <span className="ml-auto text-xs font-semibold text-[var(--color-text-primary)]">{leads.length}</span>
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto pr-1">
        {leads.map((lead) => (
          <LeadRow key={lead.id} lead={lead} onOpen={onOpen} showStageBadge />
        ))}
        {leads.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[var(--color-border)] px-3 py-6 text-center text-sm text-[var(--color-text-muted)]">
            Arrastrá un lead acá para cerrarlo
          </div>
        ) : null}
      </div>
    </div>
  );
}

type LeadPanelTab = "datos" | "propuestas" | "archivos" | "seguimiento";
const LEAD_PANEL_TABS: { id: LeadPanelTab; label: string }[] = [
  { id: "datos", label: "Datos" },
  { id: "propuestas", label: "Propuestas" },
  { id: "archivos", label: "Archivos" },
  { id: "seguimiento", label: "Seguimiento" },
];

function LeadPanel({
  leadId,
  onClose,
  initialClose = null,
}: {
  leadId: string;
  onClose: () => void;
  // Intención de cierre disparada desde afuera (al mandar el lead a la columna
  // "Cerrado" del kanban): abre el flujo de cierre apenas carga el lead —
  // "lost" pide el motivo, "won" abre la captura de comisión + pase a proyecto.
  initialClose?: "won" | "lost" | null;
}) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const canEditSales = usePermission("VENTAS", "EDIT");
  const canDeleteSales = usePermission("VENTAS", "DELETE");
  const deleteLeadMut = useMutation({
    mutationFn: () => deleteLead(leadId),
    onSuccess: () => {
      toast.success("Lead eliminado");
      queryClient.invalidateQueries({ queryKey: ["lead-groups"] });
      queryClient.invalidateQueries({ queryKey: ["leads-flat"] });
      onClose();
    },
    onError: () => toast.error("No se pudo eliminar el lead"),
  });
  const [showDeleteLead, setShowDeleteLead] = useState(false);
  // En el celular el panel va por pestañas (en la compu, las dos columnas).
  const [mobileTab, setMobileTab] = useState<LeadPanelTab>("datos");
  // Las secciones que no son de la pestaña activa se esconden sólo en el celular.
  const enTab = (t: LeadPanelTab) => (mobileTab === t ? "" : "hidden lg:block");
  // Qué cotizador está abierto: null, el residencial o el B2B. Son dos botones
  // distintos y cada uno tiene su propio borrador.
  const [builderVariante, setBuilderVariante] = useState<ProposalVariante | null>(null);
  const [lostReason, setLostReason] = useState("");
  const [pendingStage, setPendingStage] = useState<SalesStage | null>(null);
  const [confirmConvert, setConfirmConvert] = useState(false);
  const [showConversionModal, setShowConversionModal] = useState(false);
  const [showCommissionModal, setShowCommissionModal] = useState(false);
  // Etapa destino pendiente de confirmar al reabrir un lead ganado con comisión.
  const [reopenTarget, setReopenTarget] = useState<SalesStage | null>(null);
  // ADMIN/FINANZAS pueden cargar la comisión manual (propuestas viejas).
  const canManualCommission = usePermission("FINANZAS", "VIEW");

  // Comisión del lead (para el aviso al reabrir un ganado).
  const leadCommissionQuery = useQuery({
    queryKey: ["lead-commission", leadId],
    queryFn: () => getLeadCommission(leadId),
  });
  const [dates, setDates] = useState({ leadCreatedAt: "", proposalSentAt: "", visitScheduledAt: "", visitCompletedAt: "", closedAt: "" });

  const { data: lead, isLoading } = useQuery({
    queryKey: ["lead-detail", leadId],
    queryFn: () => getLead(leadId),
  });

  // Dispara el flujo de cierre cuando el lead se abre con una intención de
  // cierre (desde la columna "Cerrado" del kanban). Solo una vez y solo si el
  // lead todavía no está cerrado.
  const closeTriggered = useRef(false);
  useEffect(() => {
    if (closeTriggered.current || !initialClose || !lead) return;
    if (lead.stage === WON_STAGE || lead.stage === LOST_STAGE) return;
    closeTriggered.current = true;
    if (initialClose === "lost") setPendingStage(LOST_STAGE);
    else setConfirmConvert(true);
  }, [initialClose, lead]);

  const usersQuery = useQuery({
    queryKey: ["sales-users-panel"],
    queryFn: getUsers,
    retry: false,
  });

  const [form, setForm] = useState({
    clientName: "",
    clientEmail: "",
    clientPhone: "",
    address: "",
    estimatedKwp: "",
    estimatedBudgetUsd: "",
    uteBillMonthlyUsd: "",
    roofType: "",
    notes: "",
    assignedToId: "",
    tipoCliente: "RESIDENCIAL" as ProposalVariante,
    origen: "" as OrigenLead | "",
    origenDetalle: "",
    lineaNegocio: "FOTOVOLTAICA" as LineaNegocio,
  });

  useEffect(() => {
    if (!lead) return;
    setForm({
      clientName: lead.clientName,
      clientEmail: lead.clientEmail ?? "",
      clientPhone: lead.clientPhone ?? "",
      address: lead.address ?? "",
      estimatedKwp: lead.estimatedKwp?.toString() ?? "",
      estimatedBudgetUsd: lead.estimatedBudgetUsd?.toString() ?? "",
      uteBillMonthlyUsd: lead.uteBillMonthlyUsd?.toString() ?? "",
      roofType: lead.roofType ?? "",
      notes: lead.notes ?? "",
      assignedToId: lead.assignedTo?.id ?? "",
      tipoCliente: lead.tipoCliente ?? "RESIDENCIAL",
      origen: lead.origen ?? "",
      origenDetalle: lead.origenDetalle ?? "",
      lineaNegocio: lead.lineaNegocio ?? "FOTOVOLTAICA",
    });
    setLostReason(lead.lostReason ?? "");
    setDates({
      leadCreatedAt: diaUruguay(lead.leadCreatedAt),
      proposalSentAt: diaUruguay(lead.proposalSentAt),
      visitScheduledAt: diaUruguay(lead.visitScheduledAt),
      visitCompletedAt: diaUruguay(lead.visitCompletedAt),
      closedAt: diaUruguay(lead.closedAt),
    });
  }, [lead]);

  const saveMutation = useMutation({
    mutationFn: () =>
      patchLead(leadId, {
        clientName: form.clientName,
        clientEmail: form.clientEmail || null,
        clientPhone: form.clientPhone || null,
        address: form.address || null,
        estimatedKwp: form.estimatedKwp ? Number(form.estimatedKwp) : null,
        estimatedBudgetUsd: form.estimatedBudgetUsd ? Number(form.estimatedBudgetUsd) : null,
        uteBillMonthlyUsd: form.uteBillMonthlyUsd ? Number(form.uteBillMonthlyUsd) : null,
        roofType: form.roofType || null,
        notes: form.notes || null,
        assignedToId: form.assignedToId || null,
        tipoCliente: form.tipoCliente,
        origen: form.origen || null,
        origenDetalle: form.origenDetalle.trim() || null,
        lineaNegocio: form.lineaNegocio,
      }),
    onSuccess: () => {
      toast.success("Lead actualizado");
      queryClient.invalidateQueries({ queryKey: ["lead-detail", leadId] });
      queryClient.invalidateQueries({ queryKey: ["lead-groups"] });
    },
    onError: (err) => toast.error(apiErrorMessage(err, "No se pudo guardar el lead")),
  });

  const datesMutation = useMutation({
    mutationFn: () =>
      patchLead(leadId, {
        leadCreatedAt: dates.leadCreatedAt ? inicioDiaUruguayIso(dates.leadCreatedAt) : null,
        proposalSentAt: dates.proposalSentAt ? inicioDiaUruguayIso(dates.proposalSentAt) : null,
        visitScheduledAt: dates.visitScheduledAt ? inicioDiaUruguayIso(dates.visitScheduledAt) : null,
        visitCompletedAt: dates.visitCompletedAt ? inicioDiaUruguayIso(dates.visitCompletedAt) : null,
        closedAt: dates.closedAt ? inicioDiaUruguayIso(dates.closedAt) : null,
      }),
    onSuccess: () => {
      toast.success("Fechas actualizadas");
      queryClient.invalidateQueries({ queryKey: ["lead-detail", leadId] });
    },
  });

  const stageMutation = useMutation({
    mutationFn: ({ stage, reason }: { stage: SalesStage; reason?: string }) =>
      patchLeadStage(leadId, {
        stage,
        lostReason: stage === LOST_STAGE ? (reason ?? lostReason) : null,
      }),
    onSuccess: () => {
      setPendingStage(null);
      toast.success("Etapa actualizada");
      queryClient.invalidateQueries({ queryKey: ["lead-detail", leadId] });
      queryClient.invalidateQueries({ queryKey: ["lead-groups"] });
    },
    onError: () => toast.error("No se pudo cambiar la etapa"),
  });

  // Sólo cambia la etapa a CERRADO_GANADO. La creación del proyecto pasa
  // por el modal LeadToProjectModal, que pide los datos que falten.
  const markAsWonMutation = useMutation({
    mutationFn: async () => {
      if (lead && lead.stage !== WON_STAGE) {
        await patchLeadStage(leadId, { stage: "CERRADO_GANADO" as SalesStage });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lead-detail", leadId] });
      queryClient.invalidateQueries({ queryKey: ["lead-groups"] });
      setConfirmConvert(false);
      // Etapa 2: primero capturar la comisión; al cerrar ese modal se ofrece
      // convertir a proyecto.
      setShowCommissionModal(true);
    },
    onError: (err) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg ?? "No se pudo cambiar la etapa");
    },
  });

  if (isLoading || !lead) {
    return (
      <LargeModal open onClose={onClose} size="wide" ariaLabel="Detalle del lead">
        <div className="flex h-full items-center justify-center gap-2 text-sm text-[var(--color-text-secondary)]">
          <Spinner size={18} /> Cargando lead...
        </div>
      </LargeModal>
    );
  }

  const selectStage = (value: SalesStage) => {
    if (value === LOST_STAGE) {
      setPendingStage(value);
      return;
    }
    if (value === WON_STAGE) {
      setConfirmConvert(true);
      return;
    }
    // Reapertura de un lead ganado con comisión registrada: avisar (la comisión
    // y su pendiente en Finanzas se mantienen).
    if (lead.stage === WON_STAGE && leadCommissionQuery.data) {
      setReopenTarget(value);
      return;
    }
    stageMutation.mutate({ stage: value });
  };

  const availableUsers = usersQuery.data ?? [];

  return (
    <>
      <LargeModal open onClose={onClose} size="wide" ariaLabel="Detalle del lead" mobileTitle={lead.clientName}>
        <div className="flex h-full flex-col">
        <div className="shrink-0 border-b border-[var(--color-border)] px-3 py-2 sm:px-5 sm:py-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 sm:block">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 sm:mb-1">
              <h2 className="hidden min-w-0 break-words font-display text-base font-bold sm:block text-[var(--color-text-primary)] sm:text-lg">{lead.clientName}</h2>
              <StageSelect
                currentStage={lead.stage}
                onChange={selectStage}
                disabled={stageMutation.isPending || markAsWonMutation.isPending}
              />
            </div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]">{lead.code}</p>
          </div>

        {lead.stage === WON_STAGE || lead.stage === LOST_STAGE ? (
          <div className="mt-2 flex flex-col items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] p-3 sm:mb-2 sm:p-4">
            <span className={`rounded-full px-4 py-1.5 text-sm font-semibold ${lead.stage === WON_STAGE ? "bg-green-500/15 text-green-400" : "bg-red-500/15 text-red-400"}`}>
              {lead.stage === WON_STAGE ? "✓ Cerrado como Ganado" : "✗ Cerrado como Perdido"}
            </span>
            {lead.convertedToProject ? (
              <>
                <p className="font-mono text-[11px] text-[var(--color-text-muted)]">
                  Convertido al proyecto {lead.convertedToProject.code}
                </p>
                {/* La misma fila de enlaces que en el resto de la app, en vez de
                    un link suelto que sólo llevaba al proyecto. */}
                <EnlacesModulos
                  actual="ventas"
                  projectId={lead.convertedToProject.id}
                  leadId={lead.id}
                  className="justify-center"
                />
              </>
            ) : lead.stage === WON_STAGE ? (
              <button
                type="button"
                onClick={() => setShowConversionModal(true)}
                className="text-xs text-[var(--color-accent)] hover:underline"
              >
                Convertir a proyecto
              </button>
            ) : null}
            {lead.stage === WON_STAGE ? (
              leadCommissionQuery.data ? (
                <p className="text-xs text-[var(--color-text-secondary)]">
                  Comisión:{" "}
                  <span className="font-semibold text-[var(--color-text-primary)]">
                    US$ {leadCommissionQuery.data.montoUsd.toLocaleString("es-UY", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>{" "}
                  · {leadCommissionQuery.data.status === "PAGADA" ? "Pagada" : "Pendiente"}
                </p>
              ) : canEditSales ? (
                <button
                  type="button"
                  onClick={() => setShowCommissionModal(true)}
                  className="text-xs text-[var(--color-accent)] hover:underline"
                >
                  Registrar comisión del asesor
                </button>
              ) : null
            ) : null}
          </div>
        ) : (
          <div className="mt-2 grid grid-cols-2 gap-2 sm:mb-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setConfirmConvert(true)}
              disabled={markAsWonMutation.isPending}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-green-600 px-2 py-2 text-xs font-semibold sm:gap-2 sm:px-4 sm:py-3 sm:text-sm text-white hover:bg-green-500 active:bg-green-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              ✓ {markAsWonMutation.isPending ? "Procesando…" : (<>Marcar<span className="hidden sm:inline"> como</span> Ganado</>)}
            </button>
            <button
              type="button"
              onClick={() => setPendingStage(LOST_STAGE)}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-red-600 px-2 py-2 text-xs font-semibold sm:gap-2 sm:px-4 sm:py-3 sm:text-sm text-white hover:bg-red-500 active:bg-red-700 transition-colors"
            >
              ✗ Marcar<span className="hidden sm:inline"> como</span> Perdido
            </button>
          </div>
        )}
        </div>

        <nav className="flex shrink-0 border-b border-[var(--color-border)] lg:hidden" aria-label="Secciones del lead">
          {LEAD_PANEL_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setMobileTab(t.id)}
              className={`flex-1 border-b-2 px-1 py-2.5 text-xs font-semibold transition-colors ${
                mobileTab === t.id
                  ? "border-[var(--color-accent)] text-[var(--color-accent)]"
                  : "border-transparent text-[var(--color-text-secondary)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="min-h-0 flex-1 overflow-y-auto lg:grid lg:grid-cols-2 lg:overflow-hidden">
        <div className={`${enTab("datos")} p-3 pb-24 sm:p-5 lg:min-h-0 lg:overflow-y-auto lg:border-r lg:border-[var(--color-border)]`}>

        {/* Al ganar: el mensaje para presentarle Experiencia Solar al cliente. */}
        {lead.stage === WON_STAGE && (
          <div className="mb-5">
            <PresentacionExperienciaSolar clientName={lead.clientName} />
          </div>
        )}

        {lead.lineaNegocio === "MOVILIDAD_ELECTRICA" ? <PedidoCargadorLead leadId={lead.id} /> : null}

        <TarjetaCliente
          destino={{ leadId: lead.id }}
          vinculo={{ contacto: lead.contacto ?? null, empresaCliente: lead.empresaCliente ?? null }}
          sugerencia={{ nombre: lead.clientName, telefono: lead.clientPhone, email: lead.clientEmail }}
          puedeEditar={canEditSales}
          queryKey={["lead-detail", lead.id]}
        />

        <div className="mb-3 text-[var(--color-text-secondary)]">
          <UbicacionGps
            destino={{ leadId: lead.id }}
            lat={lead.ubicacionLat}
            lng={lead.ubicacionLng}
            en={lead.ubicacionEn}
            origen={lead.ubicacionOrigen}
            puedeEditar={canEditSales}
            queryKey={["lead-detail", lead.id]}
          />
        </div>

        <section className="mb-5 space-y-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
          <div className="grid gap-3">
            {[
              ["Nombre", "clientName"],
              ["Email", "clientEmail"],
              ["Teléfono", "clientPhone"],
              ["Dirección", "address"],
              ["kWp estimados", "estimatedKwp"],
              ["Presupuesto USD", "estimatedBudgetUsd"],
              ["UTE mensual USD", "uteBillMonthlyUsd"],
              ["Tipo de techo", "roofType"],
            ].map(([label, key]) => (
              <label key={key}>
                <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]">{label}</span>
                <input
                  className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg-app)] px-3 py-2 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-accent)] focus:outline-none"
                  value={form[key as keyof typeof form]}
                  onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))}
                />
              </label>
            ))}
            <label>
              <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]">Tipo de cliente</span>
              <select
                className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg-app)] px-3 py-2 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-accent)] focus:outline-none"
                value={form.tipoCliente}
                onChange={(event) =>
                  setForm((current) => ({ ...current, tipoCliente: event.target.value as ProposalVariante }))
                }
              >
                <option value="RESIDENCIAL">Residencial</option>
                <option value="EMPRESA">Empresa (B2B)</option>
              </select>
            </label>
            <LineaNegocioField
              value={form.lineaNegocio}
              onChange={(lineaNegocio) => setForm((current) => ({ ...current, lineaNegocio }))}
            />
            <OrigenLeadField
              origen={form.origen}
              detalle={form.origenDetalle}
              onChange={({ origen, detalle }) =>
                setForm((current) => ({ ...current, origen, origenDetalle: detalle }))
              }
            />
            <label>
              <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]">Asignado a</span>
              <select
                className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg-app)] px-3 py-2 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-accent)] focus:outline-none"
                value={form.assignedToId}
                onChange={(event) => setForm((current) => ({ ...current, assignedToId: event.target.value }))}
              >
                <option value="">Sin asignar</option>
                {availableUsers.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]">Notas</span>
              <textarea
                className="min-h-[88px] w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg-app)] px-3 py-2 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-accent)] focus:outline-none"
                value={form.notes}
                onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
              />
            </label>
          </div>

          <Button
            loading={saveMutation.isPending}
            disabled={origenIncompleto(form.origen, form.origenDetalle)}
            onClick={() => saveMutation.mutate()}
            className="w-full"
          >
            Guardar cambios
          </Button>
        </section>

        <section className="mb-5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
          <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]">Cambiar etapa</p>
          <select
            className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg-app)] px-3 py-2 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-accent)] focus:outline-none"
            value={lead.stage}
            onChange={(event) => selectStage(event.target.value as SalesStage)}
          >
            {Object.entries(STAGE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </section>

        <section className="mb-5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
          <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]">Fechas del proceso</p>
          <div className="grid gap-3">
            {(
              [
                { key: "leadCreatedAt", label: "Fecha de creación", auto: !!lead.leadCreatedAt },
                { key: "proposalSentAt", label: "Propuesta enviada", auto: !!lead.proposalSentAt },
                { key: "visitScheduledAt", label: "Visita agendada", auto: !!lead.visitScheduledAt },
                { key: "visitCompletedAt", label: "Visita realizada", auto: !!lead.visitCompletedAt },
                { key: "closedAt", label: "Fecha de cierre", auto: !!lead.closedAt },
              ] as { key: keyof typeof dates; label: string; auto: boolean }[]
            ).map(({ key, label, auto }) => (
              <label key={key}>
                <span className="mb-1 flex items-center gap-1 font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]">
                  {label}
                  {auto && <span className="rounded bg-sky-500/20 px-1 py-0.5 text-[9px] text-sky-400 font-bold normal-case tracking-normal">Auto</span>}
                </span>
                <input
                  type="date"
                  className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg-app)] px-3 py-2 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-accent)] focus:outline-none"
                  value={dates[key]}
                  onChange={(e) => setDates((d) => ({ ...d, [key]: e.target.value }))}
                />
              </label>
            ))}
          </div>
          <Button loading={datesMutation.isPending} onClick={() => datesMutation.mutate()} className="mt-3 w-full">
            Guardar fechas
          </Button>
        </section>
        </div>

        <div className={`${mobileTab === "datos" ? "hidden lg:block" : ""} p-3 pb-24 sm:p-5 lg:min-h-0 lg:overflow-y-auto`}>

        <section className={`${enTab("propuestas")} mb-5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] p-3 sm:p-4`}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]">Propuestas comerciales</p>
            <div className="flex flex-wrap items-center gap-2">
              {canEditSales && (
                <>
                  <Button
                    size="sm"
                    variant={lead.tipoCliente === "EMPRESA" ? "ghost" : "secondary"}
                    onClick={() => setBuilderVariante("RESIDENCIAL")}
                  >
                    Armar propuesta
                  </Button>
                  <Button
                    size="sm"
                    variant={lead.tipoCliente === "EMPRESA" ? "secondary" : "ghost"}
                    onClick={() => setBuilderVariante("EMPRESA")}
                  >
                    Cotizador B2B
                  </Button>
                </>
              )}
            </div>
          </div>
          <LeadProposalsList leadId={leadId} clientName={lead.clientName} />
        </section>

        <div className={enTab("seguimiento")}>
          <LeadWhatsAppCard leadId={lead.id} />

          <LeadTasks leadId={lead.id} canEdit={canEditSales} />
        </div>

        <section className={`${enTab("archivos")} mb-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-3 sm:p-4`}>
          <h3 className="mb-1 text-sm font-semibold text-[var(--color-text-primary)]">
            Fotos y videos de la visita
          </h3>
          <p className="mb-3 text-[11px] text-[var(--color-text-muted)]">
            Relevamiento de la visita comercial. Al ganar el lead pasa al proyecto: las fotos a la
            galería de obra y los videos a la sección Videos.
          </p>
          <LeadVisitaMedia leadId={lead.id} canEdit={canEditSales} />
        </section>

        <section className={`${enTab("archivos")} mb-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-3 sm:p-4`}>
          <h3 className="mb-3 text-sm font-semibold text-[var(--color-text-primary)]">Adjuntos</h3>
          <LeadAttachments leadId={lead.id} canEdit={canEditSales} />
        </section>

        <div className={enTab("seguimiento")}>
        <section className="mb-5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] p-3 sm:p-4">
          <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]">Historial de actividad</p>
          <div className="space-y-2">
            {lead.activities.map((activity) => (
              <div key={activity.id} className="rounded-md border border-[var(--color-border)] bg-[var(--color-bg-app)] p-3">
                <p className="text-sm text-[var(--color-text-primary)]">{activity.action}</p>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  {activity.user.name} · {formatRelative(activity.createdAt)}
                </p>
                {activity.notes ? <p className="mt-1 text-xs text-[var(--color-text-muted)]">{activity.notes}</p> : null}
              </div>
            ))}
          </div>
        </section>

        <CommentThread leadId={lead.id} level="lead" />

        {canDeleteSales ? (
          <section className="mt-5 rounded-lg border border-red-500/30 bg-red-500/5 p-4">
            <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]">
              Zona de peligro
            </p>
            <button
              type="button"
              disabled={deleteLeadMut.isPending}
              onClick={() => setShowDeleteLead(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/40 px-3 py-2 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/15 disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" />
              {deleteLeadMut.isPending ? "Eliminando…" : "Borrar lead"}
            </button>
          </section>
        ) : null}
        </div>
        </div>
        </div>
        </div>
      </LargeModal>

      <DeleteConfirmModal
        open={showDeleteLead}
        title="Borrar lead"
        description={`Se va a borrar el lead de "${lead.clientName}". Desaparece de todas las listas de la app (queda recuperable en la base).`}
        loading={deleteLeadMut.isPending}
        onConfirm={() => deleteLeadMut.mutate()}
        onClose={() => !deleteLeadMut.isPending && setShowDeleteLead(false)}
      />

      <LostReasonModal
        open={pendingStage === LOST_STAGE}
        initialReason={lostReason}
        onCancel={() => setPendingStage(null)}
        onConfirm={(reason) => {
          setLostReason(reason);
          stageMutation.mutate({ stage: LOST_STAGE, reason });
        }}
        isPending={stageMutation.isPending}
      />

      <MarkAsWonModal
        open={confirmConvert}
        onCancel={() => setConfirmConvert(false)}
        onConfirm={() => markAsWonMutation.mutate()}
        isPending={markAsWonMutation.isPending}
      />

      <ConfirmDialog
        open={reopenTarget !== null}
        title="Reabrir lead ganado"
        description="Este lead tiene una comisión registrada. Se mantiene junto con su pendiente en Finanzas; revisala si corresponde. ¿Reabrir igual?"
        confirmLabel="Reabrir"
        loading={stageMutation.isPending}
        onConfirm={() => {
          if (reopenTarget) stageMutation.mutate({ stage: reopenTarget });
          setReopenTarget(null);
        }}
        onClose={() => setReopenTarget(null)}
      />

      <CommissionCaptureModal
        open={showCommissionModal}
        leadId={lead.id}
        leadClientName={lead.clientName}
        canManual={canManualCommission}
        onClose={() => {
          setShowCommissionModal(false);
          // Si el lead aún no fue convertido, ofrecer la conversión a proyecto.
          if (!lead.convertedToProject) setShowConversionModal(true);
        }}
      />

      {showConversionModal ? (
        <LeadToProjectModal
          leadId={lead.id}
          onClose={() => setShowConversionModal(false)}
        />
      ) : null}

      {builderVariante ? (
        <ProposalBuilderModal
          leadId={leadId}
          variante={builderVariante}
          onClose={() => setBuilderVariante(null)}
        />
      ) : null}
    </>
  );
}

export function Sales() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  // Búsqueda/filtro del Kanban (la vista Lista tiene los suyos en la URL).
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [onlyMine, setOnlyMine] = useState(false);
  // Filtro por vendedor asignado ("" = todos, "unassigned" = sin asignar, o userId).
  const [ownerId, setOwnerId] = useState("");
  // Línea de negocio ("" = todas): para ver solo los cargadores o solo lo fotovoltaico.
  const [linea, setLinea] = useState<LineaNegocio | "">("");
  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => clearTimeout(t);
  }, [searchInput]);
  const { data = [], isLoading } = useLeadGroups({
    search,
    assignedTo: onlyMine ? "me" : undefined,
    ownerId: ownerId || undefined,
    lineaNegocio: linea || undefined,
  });
  // El panel del lead se puede abrir por URL (`/ventas?lead=<id>`), que es lo que
  // permite enlazar a un cliente desde los otros módulos. Sin esto, el panel sólo
  // se abría desde adentro y no había forma de apuntarle un enlace.
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedLeadId = searchParams.get("lead");
  const setSelectedLeadId = (id: string | null) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (id) next.set("lead", id);
        else next.delete("lead");
        return next;
      },
      { replace: true },
    );
  };
  const [showNewLead, setShowNewLead] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [view, setView] = useSalesView();
  // Cierre desde la columna "Cerrado" del kanban: `closeSelector` es el leadId
  // al que se le está por elegir Ganado/Perdido; `closeIntent` es la intención
  // que se pasa al panel del lead para disparar el flujo de cierre.
  const [closeSelector, setCloseSelector] = useState<string | null>(null);
  const [closeIntent, setCloseIntent] = useState<{ leadId: string; kind: "won" | "lost" } | null>(null);
  // Filtros activos del Kanban para el badge del botón "Filtros" en móvil.
  const activeFilterCount = (searchInput.trim() ? 1 : 0) + (onlyMine ? 1 : 0) + (ownerId ? 1 : 0) + (linea ? 1 : 0);

  // Set de stages con columna colapsada. No se persiste: cada refresh
  // arranca con todas las columnas abiertas (decisión del usuario).
  const [collapsedColumns, setCollapsedColumns] = useState<Set<SalesStage>>(new Set());
  const toggleColumn = useCallback((stage: SalesStage) => {
    setCollapsedColumns((prev) => {
      const next = new Set(prev);
      if (next.has(stage)) next.delete(stage);
      else next.add(stage);
      return next;
    });
  }, []);

  // En móvil el drag arranca con long-press (delay) para NO secuestrar el scroll
  // vertical; en desktop con un pequeño desplazamiento (distance), como hoy.
  const isMobile = useIsMobile();
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: isMobile ? { delay: 200, tolerance: 8 } : { distance: 8 },
    }),
  );

  const canListUsers = user?.role === "ADMIN";
  const usersQuery = useQuery({
    queryKey: ["sales-users"],
    queryFn: getUsers,
    enabled: canListUsers,
  });

  // Solo usuarios internos: se excluyen los del portal (rol CLIENT), que no son
  // vendedores ni asignables a un lead.
  const users = (canListUsers ? usersQuery.data ?? [] : user ? [user] : []).filter(
    (u) => u.role !== "CLIENT",
  );

  const stageMap = useMemo(() => new Map(data.map((group) => [group.stage, group])), [data]);
  const activeGroups = KANBAN_COLUMNS.map((stage) => stageMap.get(stage) ?? { stage, count: 0, leads: [] });
  const wonLeads = stageMap.get(WON_STAGE)?.leads ?? [];
  const lostLeads = stageMap.get(LOST_STAGE)?.leads ?? [];
  // Una sola pestaña "Cerrados": ganados + perdidos juntos, cada uno con su
  // badge de estado. Ordenados por días (más recientes en la etapa arriba).
  const closedLeads = useMemo(
    () => [...wonLeads, ...lostLeads].sort((a, b) => a.daysInStage - b.daysInStage),
    [wonLeads, lostLeads],
  );

  const stageMutation = useMutation({
    mutationFn: ({ leadId, stage }: { leadId: string; stage: SalesStage }) => patchLeadStage(leadId, { stage }),
    onSuccess: () => {
      toast.success("Lead movido");
      queryClient.invalidateQueries({ queryKey: ["lead-groups"] });
      if (selectedLeadId) queryClient.invalidateQueries({ queryKey: ["lead-detail", selectedLeadId] });
    },
    onError: () => toast.error("No se pudo mover el lead"),
  });

  const reclamoMutation = useMutation({
    mutationFn: (leadId: string) => addReclamo(leadId),
    onSuccess: (res) => {
      toast.success(`Reclamo registrado (${res.reclamosCount})`);
      queryClient.invalidateQueries({ queryKey: ["lead-groups"] });
      if (selectedLeadId) queryClient.invalidateQueries({ queryKey: ["lead-detail", selectedLeadId] });
    },
    onError: () => toast.error("No se pudo registrar el reclamo"),
  });
  const handleReclamo = useCallback((leadId: string) => reclamoMutation.mutate(leadId), [reclamoMutation]);


  const handleDragEnd = (event: DragEndEvent) => {
    if (!event.over) return;
    const activeId = String(event.active.id);

    // El destino puede ser una card (SortableLeadCard expuso
    // data={type:"lead", stage}) o la columna entera (KanbanColumn
    // expuso data={type:"column", stage}). En ambos casos derivamos
    // el stage destino del data.current — más robusto que comparar
    // over.id contra KANBAN_COLUMNS, porque cuando se suelta sobre
    // una card específica over.id es el id del lead, no el del stage.
    const overData = event.over.data?.current as
      | { type: "lead"; stage: SalesStage }
      | { type: "column"; stage: SalesStage }
      | { type: "closed" }
      | undefined;
    if (!overData) return;

    const lead = findLead(data, activeId);
    if (!lead) return;

    // Soltar sobre la columna "Cerrado": no se mueve el stage directo — se abre
    // el selector Ganado/Perdido, que luego abre el lead con su flujo de cierre.
    if (overData.type === "closed") {
      if (lead.stage === WON_STAGE || lead.stage === LOST_STAGE) return; // ya cerrado
      setCloseSelector(lead.id);
      return;
    }

    if (overData.type !== "lead" && overData.type !== "column") return;
    const destStage = overData.stage;
    if (lead.stage === destStage) return;
    stageMutation.mutate({ leadId: lead.id, stage: destStage });
  };

  return (
    <div className="relative flex h-[calc(100vh-52px)] min-h-0 flex-col p-6">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]">Ventas</p>
          <h1 className="font-display text-2xl font-bold text-[var(--color-text-primary)]">Pipeline comercial</h1>
        </div>
        <CanAccess module="VENTAS" action="CREATE">
          <Button onClick={() => setShowNewLead(true)}>Nuevo lead</Button>
        </CanAccess>
      </div>

      <div className="mb-4 flex shrink-0 flex-wrap items-center gap-3">
        <SalesViewToggle view={view} onChange={setView} />
        {/* Kanban y Priorizada comparten los mismos filtros (search + Solo
            míos) porque leen el mismo dataset. La vista Lista tiene los suyos. */}
        {view !== "list" ? (
          <>
            {/* Desktop: búsqueda + "Solo míos" inline. En móvil van al sheet. */}
            <div className="relative hidden md:block">
              <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-text-muted)]" />
              <input
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Buscar lead…"
                className="w-52 rounded-md border border-[var(--color-border)] bg-[var(--color-bg-app)] py-1.5 pl-8 pr-2 text-xs text-[var(--color-text-primary)] focus:border-[var(--color-accent)] focus:outline-none"
              />
            </div>
            <label className="hidden cursor-pointer items-center gap-1.5 text-xs text-[var(--color-text-secondary)] md:inline-flex">
              <input
                type="checkbox"
                checked={onlyMine}
                onChange={(event) => setOnlyMine(event.target.checked)}
                className="cursor-pointer"
              />
              Solo míos
            </label>
            {canListUsers && users.length > 1 ? (
              <select
                value={ownerId}
                onChange={(event) => setOwnerId(event.target.value)}
                title="Filtrar por vendedor asignado"
                className="hidden rounded-md border border-[var(--color-border)] bg-[var(--color-bg-app)] py-1.5 px-2 text-xs text-[var(--color-text-primary)] focus:border-[var(--color-accent)] focus:outline-none md:block"
              >
                <option value="">Todos los vendedores</option>
                <option value="unassigned">Sin asignar</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            ) : null}
            <select
              value={linea}
              onChange={(event) => setLinea(event.target.value as LineaNegocio | "")}
              title="Filtrar por línea de negocio"
              className="hidden rounded-md border border-[var(--color-border)] bg-[var(--color-bg-app)] py-1.5 px-2 text-xs text-[var(--color-text-primary)] focus:border-[var(--color-accent)] focus:outline-none md:block"
            >
              <option value="">Todas las líneas</option>
              <option value="FOTOVOLTAICA">Fotovoltaica</option>
              <option value="MOVILIDAD_ELECTRICA">Cargadores</option>
            </select>
            {/* Móvil: botón "Filtros" que abre el sheet (búsqueda + "Solo míos"). */}
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className="tap-target inline-flex items-center gap-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-bg-app)] px-3 text-xs text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-card-hover)] md:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filtros
              {activeFilterCount > 0 ? (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--color-accent)] px-1 text-[10px] font-bold text-black">
                  {activeFilterCount}
                </span>
              ) : null}
            </button>
          </>
        ) : null}
      </div>

      <LeadsSinTomar onOpenLead={setSelectedLeadId} />
      <InstagramParaVentas />
      <WhatsAppParaVentas />

      {view === "list" ? (
        <LeadsListView onOpenLead={setSelectedLeadId} />
      ) : isLoading ? (
        <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
          <Spinner size={18} /> Cargando pipeline...
        </div>
      ) : view === "priority" ? (
        <PriorityView
          groups={data}
          onOpenLead={setSelectedLeadId}
          onMove={(leadId, stage) => stageMutation.mutate({ leadId, stage })}
          onReclamo={handleReclamo}
          onCloseRequest={setCloseSelector}
        />
      ) : (
        <DndContext sensors={sensors} collisionDetection={pointerWithin} onDragEnd={handleDragEnd}>
          <div className="flex min-h-0 flex-1 snap-x snap-mandatory gap-4 overflow-x-auto pb-4">
            {activeGroups.map((group) => (
              <KanbanColumn
                key={group.stage}
                stage={group.stage}
                leads={group.leads}
                onOpen={setSelectedLeadId}
                onMove={(leadId, stage) => stageMutation.mutate({ leadId, stage })}
                onReclamo={handleReclamo}
                onCloseRequest={setCloseSelector}
                isCollapsed={collapsedColumns.has(group.stage)}
                onToggle={() => toggleColumn(group.stage)}
              />
            ))}
            <ClosedColumn leads={closedLeads} onOpen={setSelectedLeadId} />
          </div>
        </DndContext>
      )}

      {selectedLeadId ? (
        <LeadPanel
          leadId={selectedLeadId}
          onClose={() => {
            setSelectedLeadId(null);
            setCloseIntent(null);
          }}
          initialClose={closeIntent && closeIntent.leadId === selectedLeadId ? closeIntent.kind : null}
        />
      ) : null}

      {/* Selector Ganado/Perdido al mandar un lead a la columna "Cerrado". */}
      <Sheet open={closeSelector != null} onClose={() => setCloseSelector(null)} title="Cerrar lead">
        <p className="mb-3 text-[11px] text-[var(--color-text-muted)]">
          ¿Cómo querés cerrar este lead? Se abre el lead para completar el cierre.
        </p>
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => {
              const id = closeSelector;
              setCloseSelector(null);
              if (id) {
                setCloseIntent({ leadId: id, kind: "won" });
                setSelectedLeadId(id);
              }
            }}
            className="flex w-full items-center gap-2 rounded border border-[var(--color-border)] bg-[var(--color-bg-app)] px-3 py-2 text-left text-sm text-[var(--color-text-primary)] hover:bg-[var(--color-bg-card-hover)]"
          >
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: STAGE_COLORS.CERRADO_GANADO.dot }} />
            Cerrar como <strong>Ganado</strong>
          </button>
          <button
            type="button"
            onClick={() => {
              const id = closeSelector;
              setCloseSelector(null);
              if (id) {
                setCloseIntent({ leadId: id, kind: "lost" });
                setSelectedLeadId(id);
              }
            }}
            className="flex w-full items-center gap-2 rounded border border-[var(--color-border)] bg-[var(--color-bg-app)] px-3 py-2 text-left text-sm text-[var(--color-text-primary)] hover:bg-[var(--color-bg-card-hover)]"
          >
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: STAGE_COLORS.CERRADO_PERDIDO.dot }} />
            Cerrar como <strong>Perdido</strong>
          </button>
        </div>
      </Sheet>
      {showNewLead ? <NewLeadModal onClose={() => setShowNewLead(false)} users={users} /> : null}

      <Sheet
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title="Filtros"
        footer={<Button onClick={() => setFiltersOpen(false)}>Listo</Button>}
      >
        <label className="block">
          <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]">Buscar lead</span>
          <div className="relative">
            <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-text-muted)]" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Buscar lead…"
              className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg-app)] py-2 pl-8 pr-2 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-accent)] focus:outline-none"
            />
          </div>
        </label>
        <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm text-[var(--color-text-secondary)]">
          <input
            type="checkbox"
            checked={onlyMine}
            onChange={(event) => setOnlyMine(event.target.checked)}
            className="h-4 w-4 cursor-pointer"
          />
          Solo míos
        </label>
        {canListUsers && users.length > 1 ? (
          <label className="mt-4 block">
            <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]">Vendedor asignado</span>
            <select
              value={ownerId}
              onChange={(event) => setOwnerId(event.target.value)}
              className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg-app)] py-2 px-2 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-accent)] focus:outline-none"
            >
              <option value="">Todos los vendedores</option>
              <option value="unassigned">Sin asignar</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </label>
        ) : null}
        <label className="mt-4 block">
          <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]">Línea de negocio</span>
          <select
            value={linea}
            onChange={(event) => setLinea(event.target.value as LineaNegocio | "")}
            className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg-app)] py-2 px-2 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-accent)] focus:outline-none"
          >
            <option value="">Todas las líneas</option>
            <option value="FOTOVOLTAICA">Fotovoltaica</option>
            <option value="MOVILIDAD_ELECTRICA">Cargadores</option>
          </select>
        </label>
      </Sheet>
    </div>
  );
}
