"use client";

import { useState, useRef, type ReactNode } from "react";

import { AlertTriangle, AlertCircle, CheckCircle2, Info } from "lucide-react";

import Modal from "@/components/common/Modal";

import Button, { type ButtonVariant } from "@/components/common/Button";

// ==========================================
// CONFIRM DIALOG TYPES
// ==========================================

export type ConfirmDialogVariant =
  | "danger"
  | "warning"
  | "info"
  | "success"
  | "primary";

export interface ConfirmDialogProps {
  isOpen: boolean;

  onClose: () => void;

  onConfirm: () => void | Promise<void>;

  title?: ReactNode;

  description?: ReactNode;

  children?: ReactNode;

  confirmText?: string;

  cancelText?: string;

  loadingText?: string;

  variant?: ConfirmDialogVariant;

  icon?: ReactNode;

  loading?: boolean;

  disabled?: boolean;

  closeOnConfirm?: boolean;

  closeOnOutsideClick?: boolean;

  showCancelButton?: boolean;

  errorMessage?: string;

  onError?: (error: unknown) => void;

  className?: string;
}

// ==========================================
// VARIANT CONFIGURATION
// ==========================================

interface VariantConfig {
  icon: ReactNode;

  iconClassName: string;

  buttonVariant: ButtonVariant;

  buttonClassName: string;
}

const variantConfig: Record<ConfirmDialogVariant, VariantConfig> = {
  danger: {
    icon: <AlertCircle size={32} />,

    iconClassName: "bg-red-100 text-red-600",

    buttonVariant: "danger",

    buttonClassName: "",
  },

  warning: {
    icon: <AlertTriangle size={32} />,

    iconClassName: "bg-amber-100 text-amber-600",

    buttonVariant: "primary",

    buttonClassName: `
      !border-amber-700
      !bg-amber-700
      !text-white
      enabled:hover:!bg-amber-800
      enabled:hover:!border-amber-800
    `,
  },

  info: {
    icon: <Info size={32} />,

    iconClassName: "bg-blue-100 text-blue-600",

    buttonVariant: "primary",

    buttonClassName: `
      !border-blue-600
      !bg-blue-600
      !text-white
      enabled:hover:!bg-blue-700
      enabled:hover:!border-blue-700
    `,
  },

  success: {
    icon: <CheckCircle2 size={32} />,

    iconClassName: "bg-green-100 text-green-600",

    buttonVariant: "primary",

    buttonClassName: `
      !border-green-700
      !bg-green-700
      !text-white
      enabled:hover:!bg-green-800
      enabled:hover:!border-green-800
    `,
  },

  primary: {
    icon: <AlertCircle size={32} />,

    iconClassName: "bg-[#800020]/10 text-[#800020]",

    buttonVariant: "primary",

    buttonClassName: "",
  },
};

// ==========================================
// CONFIRM DIALOG CONTENT
// ==========================================

function ConfirmDialogContent({
  isOpen,

  onClose,

  onConfirm,

  title = "Are you sure?",

  description = "Are you sure you want to continue with this action?",

  children,

  confirmText = "Confirm",

  cancelText = "Cancel",

  loadingText = "Processing...",

  variant = "danger",

  icon,

  loading = false,

  disabled = false,

  closeOnConfirm = true,

  closeOnOutsideClick = false,

  showCancelButton = true,

  errorMessage = "Something went wrong. Please try again.",

  onError,

  className = "",
}: ConfirmDialogProps) {
  // ========================================
  // STATE & REFERENCES
  // ========================================

  const [internalLoading, setInternalLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const processingRef = useRef(false);

  const isProcessing = loading || internalLoading;

  const config = variantConfig[variant];

  // ========================================
  // CLOSE HANDLER
  // ========================================

  const handleClose = () => {
    if (isProcessing || processingRef.current) {
      return;
    }

    setError(null);

    onClose();
  };

  // ========================================
  // CONFIRM HANDLER
  // ========================================

  const handleConfirm = async () => {
    if (disabled || isProcessing || processingRef.current) {
      return;
    }

    processingRef.current = true;

    setInternalLoading(true);

    setError(null);

    try {
      await onConfirm();
    } catch (caughtError) {
      setError(errorMessage);

      onError?.(caughtError);

      return;
    } finally {
      processingRef.current = false;

      setInternalLoading(false);
    }

    if (closeOnConfirm) {
      onClose();
    }
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size="sm"
      hideHeader
      ariaLabel={typeof title === "string" ? title : "Confirmation dialog"}
      showCloseButton={!isProcessing}
      preventClose={isProcessing}
      closeOnEscape={!isProcessing}
      closeOnOutsideClick={closeOnOutsideClick && !isProcessing}
      className={["rounded-2xl", className].filter(Boolean).join(" ")}
      bodyClassName="!p-6 sm:!p-7"
    >
      <div className="flex flex-col items-center">
        {/* ==============================
            CONFIRMATION ICON
        ============================== */}

        <div
          aria-hidden="true"
          className={[
            "mb-5 mt-2",
            "flex h-[72px] w-[72px]",
            "shrink-0 items-center",
            "justify-center rounded-full",

            config.iconClassName,
          ].join(" ")}
        >
          {icon ?? config.icon}
        </div>

        {/* ==============================
            TITLE
        ============================== */}

        <h2
          className="
            text-center
            text-xl font-semibold
            leading-snug
            text-[#0D0D0D]
          "
        >
          {title}
        </h2>

        {/* ==============================
            DESCRIPTION
        ============================== */}

        {description && (
          <div
            className="
              mt-3
              text-center text-sm
              leading-relaxed
              text-gray-600
            "
          >
            {description}
          </div>
        )}

        {/* ==============================
            ADDITIONAL CONTENT
        ============================== */}

        {children && <div className="mt-4 w-full">{children}</div>}

        {/* ==============================
            ERROR MESSAGE
        ============================== */}

        {error && (
          <div
            role="alert"
            className="
              mt-4 flex w-full
              items-start gap-2
              rounded-lg
              border border-red-200
              bg-red-50 p-3
              text-xs leading-relaxed
              text-red-700
            "
          >
            <AlertCircle
              size={16}
              aria-hidden="true"
              className="mt-0.5 shrink-0"
            />

            <span>{error}</span>
          </div>
        )}

        {/* ==============================
            ACTION BUTTONS
        ============================== */}

        <div
          className="
            mt-7 flex w-full
            flex-col-reverse
            gap-3 sm:flex-row
          "
        >
          {showCancelButton && (
            <Button
              type="button"
              variant="outline"
              fullWidth
              disabled={isProcessing}
              onClick={handleClose}
              className="
                !border-[#DED9D3]
                !text-[#555555]
                enabled:hover:!bg-[#F5F1EC]
                enabled:hover:!text-[#0D0D0D]
              "
            >
              {cancelText}
            </Button>
          )}

          <Button
            type="button"
            variant={config.buttonVariant}
            fullWidth
            loading={isProcessing}
            loadingText={loadingText}
            disabled={disabled || isProcessing}
            onClick={handleConfirm}
            className={config.buttonClassName}
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export function ConfirmDialog(props: ConfirmDialogProps) {
  if (!props.isOpen) {
    return null;
  }

  return <ConfirmDialogContent {...props} />;
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default ConfirmDialog;
