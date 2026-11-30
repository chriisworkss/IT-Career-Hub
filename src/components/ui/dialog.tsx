import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ComponentProps } from "react";

// shadcn/ui's Radix dialog composition with the workspace's focus and sizing styles.
export const Dialog = DialogPrimitive.Root;
export const DialogTitle = DialogPrimitive.Title;
export const DialogDescription = DialogPrimitive.Description;

export function DialogContent({
  children,
  ...props
}: ComponentProps<typeof DialogPrimitive.Content>) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay
        className="dialog-overlay"
        data-slot="dialog-overlay"
      />
      <DialogPrimitive.Content
        {...props}
        className="dialog-content"
        data-slot="dialog-content"
      >
        {children}
        <DialogPrimitive.Close
          type="button"
          className="icon-button dialog-close"
          aria-label="Close"
        >
          <X size={20} aria-hidden="true" />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
