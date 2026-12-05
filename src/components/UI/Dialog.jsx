import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";

/**
 * Jendela dialog yang ramah keyboard:
 * fokus masuk ke dialog, Tab berputar di dalamnya, Esc menutup,
 * dan fokus kembali ke tombol pembuka setelah ditutup.
 * variant "sheet" muncul dari bawah di HP (lembar bawah).
 */
// Tumpukan dialog yang sedang terbuka: hanya dialog paling atas yang menanggapi Esc dan Tab.
const tumpukan = [];
export const adaDialogTerbuka = () => tumpukan.length > 0;

const Dialog = ({
  open,
  onClose,
  title,
  children,
  className = "",
  variant = "center",
  labelledBy,
  size = "sm:max-w-lg",
}) => {
  const ref = useRef(null);
  const autoId = useId();
  const titleId = labelledBy || `dialog-${autoId}`;
  // onClose disimpan di ref supaya dialog tidak memasang ulang fokus setiap kali induknya render.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    const kembali = document.activeElement;
    const kunci = {};
    tumpukan.push(kunci);
    const fokusable = () =>
      ref.current?.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ) || [];

    const onKey = (e) => {
      if (tumpukan[tumpukan.length - 1] !== kunci) return;
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current?.();
      }
      if (e.key === "Tab") {
        const list = fokusable();
        if (!list.length) return;
        const pertama = list[0];
        const terakhir = list[list.length - 1];
        if (e.shiftKey && document.activeElement === pertama) {
          e.preventDefault();
          terakhir.focus();
        } else if (!e.shiftKey && document.activeElement === terakhir) {
          e.preventDefault();
          pertama.focus();
        }
      }
    };

    document.addEventListener("keydown", onKey);
    if (tumpukan.length === 1) document.body.style.overflow = "hidden";
    const target = ref.current?.querySelector("[data-autofocus]") || fokusable()[0] || ref.current;
    target?.focus();

    return () => {
      document.removeEventListener("keydown", onKey);
      tumpukan.splice(tumpukan.indexOf(kunci), 1);
      if (tumpukan.length === 0) document.body.style.overflow = "";
      kembali?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  const sheet = variant === "sheet";

  return createPortal(
    <div
      className={`fixed inset-0 z-[60] flex ${sheet ? "items-end sm:items-center" : "items-center"} justify-center sm:p-4`}
    >
      <div
        className="absolute inset-0 bg-ink-950/60 animate-[fade-in_180ms_ease-out]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : labelledBy}
        tabIndex={-1}
        className={`relative w-full bg-white dark:bg-slate-900 shadow-2xl outline-none ${
          sheet ? "max-h-[92vh] rounded-t-2xl sm:rounded-2xl" : "mx-4 max-h-[90vh] rounded-2xl"
        } ${size} overflow-hidden flex flex-col ${className}`}
      >
        {title && (
          <h2 id={titleId} className="sr-only">
            {title}
          </h2>
        )}
        {children}
      </div>
    </div>,
    document.body,
  );
};

export default Dialog;
