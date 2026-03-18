import { Toaster } from "@/components/ui/sonner";

export function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          background: "#0F1A2B",
          border: "1px solid #1C2A40",
          color: "#E6EEF9",
        },
      }}
      richColors
    />
  );
}
