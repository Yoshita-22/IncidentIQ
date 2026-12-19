import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import * as RadixToast from "@radix-ui/react-toast";
import { cn } from "../../lib/cn.js";

const ToastContext = createContext(null);

let nextId = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const push = useCallback((variant, message) => {
    nextId += 1;
    const id = nextId;
    setToasts((current) => [...current, { id, message, variant }]);
  }, []);

  const value = useMemo(
    () => ({
      success: (message) => push("success", message),
      error: (message) => push("error", message),
    }),
    [push]
  );

  return (
    <ToastContext.Provider value={value}>
      <RadixToast.Provider duration={4000} swipeDirection="right">
        {children}
        <RadixToast.Viewport className="fixed bottom-4 right-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm list-none flex-col gap-2 p-0 outline-none">
          {toasts.map((toast) => (
            <RadixToast.Root
              key={toast.id}
              open={true}
              onOpenChange={(open) => {
                if (!open) remove(toast.id);
              }}
              className={cn(
                "rounded-xl border px-4 py-3 text-sm shadow-lg",
                toast.variant === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-red-200 bg-red-50 text-red-800"
              )}
            >
              <RadixToast.Title className="font-medium">
                {toast.message}
              </RadixToast.Title>
            </RadixToast.Root>
          ))}
        </RadixToast.Viewport>
      </RadixToast.Provider>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
