import { toast } from "sonner";

// Safe toast functions using Sonner directly
export const showSuccessToast = (title: string, description?: string) => {
  toast.success(title, { description });
};

export const showErrorToast = (title: string, description?: string) => {
  toast.error(title, { description });
};

export const showInfoToast = (title: string, description?: string) => {
  toast.info(title, { description });
};

export const showWarningToast = (title: string, description?: string) => {
  toast.warning(title, { description });
};