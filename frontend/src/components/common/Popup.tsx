import { useEffect, useId, useRef, type ReactNode } from "react";
import Button from "./forms/Button";

type PopUpProps = {
  isOpen: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
};

function PopUp({ isOpen, title, children, onClose }: PopUpProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();

    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none border-0 bg-transparent p-0 backdrop:bg-black/60"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div
        className="flex h-full w-full items-center justify-center p-4"
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <div className="max-h-full w-full max-w-md overflow-y-auto rounded-xl border border-[#c2c9d2] bg-[#e9edf2] p-6 text-[#1f2937] shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
          <div className="flex items-start justify-between gap-4">
            <h2 id={titleId} className="text-xl font-semibold text-[#16324f] dark:text-white">
              {title}
            </h2>
            <button
              type="button"
              aria-label="Close"
              className="cursor-pointer rounded p-1 text-xl leading-none hover:text-[#2f80ed] focus-visible:outline-2 focus-visible:outline-[#2f80ed]"
              onClick={onClose}
            >
              &times;
            </button>
          </div>
          <div className="mt-4">{children}</div>
          <div className="mt-6 flex justify-end">
            <Button className="rounded-lg px-4 py-2.5" type="button" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </dialog>
  );
}

export default PopUp;
