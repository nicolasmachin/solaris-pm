import { type ReactNode } from "react";
import { X } from "lucide-react";

import { useLockBodyScroll } from "../../hooks/useLockBodyScroll";

// Modal grande genérico (~90% del viewport; en el celular, pantalla completa). A propósito NO cierra con Escape ni
// con click en el backdrop: el único camino de salida es la X. Sin URL propia.
export function LargeModal({
  open,
  onClose,
  children,
  ariaLabel,
  size = "full",
  mobileTitle,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  ariaLabel?: string;
  // "full" = ~90% viewport (constructor). "wide" = centrado max-w-6xl (panel del lead).
  size?: "full" | "wide";
  // Título en la barra de la X, sólo en el celular: ahorra la cabecera propia.
  mobileTitle?: ReactNode;
}) {
  useLockBodyScroll(open);
  if (!open) return null;

  const panelSize =
    size === "wide"
      ? "h-[100dvh] w-full sm:h-[90vh] sm:max-w-6xl"
      : "h-[100dvh] w-full sm:h-[94vh] sm:w-[94vw] xl:h-[90vh] xl:w-[90vw]";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center sm:p-4">
      {/* Backdrop: sin onClick (no cierra por click afuera). */}
      <div className="absolute inset-0 bg-black/50" aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        className={`relative flex ${panelSize} flex-col overflow-hidden bg-[var(--color-bg-app)] shadow-2xl sm:rounded-xl`}
      >
        <div className="flex h-10 shrink-0 items-center justify-end gap-2 border-b border-[var(--color-border)] px-2">
          {mobileTitle ? (
            <div className="min-w-0 flex-1 truncate pl-1 font-display text-sm font-bold text-[var(--color-text-primary)] sm:hidden">
              {mobileTitle}
            </div>
          ) : null}
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-md p-1.5 text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-card)] hover:text-[var(--color-text-primary)]"
          >
            <X size={20} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-auto">{children}</div>
      </div>
    </div>
  );
}
