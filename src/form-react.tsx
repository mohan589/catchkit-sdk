/**
 * CatchKit Form Embed SDK — React wrapper
 *
 * Usage:
 *   import { FormEmbed } from "@catchkit/sdk/react-form";
 *
 *   <FormEmbed
 *     formId="contact-form"
 *     theme={{ primaryColor: "#0ea5e9" }}
 *     prefill={{ email: user.email }}
 *     onSuccess={(r) => toast.success("Submitted!")}
 *   />
 */

import React, {
  forwardRef,
  ForwardedRef,
  useEffect,
  useImperativeHandle,
  useRef,
  CSSProperties,
} from "react";
import { CatchKitForm, CatchKitFormOptions, FormTheme } from "./form";

// ── Props ─────────────────────────────────────────────────────────────────

export interface FormEmbedProps
  extends Omit<CatchKitFormOptions, "baseUrl"> {
  /** Additional CSS styles applied to the iframe wrapper div */
  style?: CSSProperties;
  /** Additional class name applied to the iframe wrapper div */
  className?: string;
  /** Base URL of the CatchKit instance (defaults to https://catchkit.online) */
  baseUrl?: string;
}

// ── Imperative handle exposed via ref ────────────────────────────────────

export interface FormEmbedHandle {
  /** Pre-populate form fields */
  prefill(data: Record<string, unknown>): void;
  /** Clear all field values and return to page 1 */
  reset(): void;
  /** Update the form's visual theme at runtime */
  setTheme(theme: FormTheme): void;
}

// ── Component ─────────────────────────────────────────────────────────────

export const FormEmbed = forwardRef<FormEmbedHandle, FormEmbedProps>(
  function FormEmbed(
    {
      formId,
      token,
      prefill,
      theme,
      autoHeight = true,
      height,
      onReady,
      onSubmit,
      onSuccess,
      onError,
      onPageChange,
      style,
      className,
      baseUrl,
    }: FormEmbedProps,
    ref: ForwardedRef<FormEmbedHandle>
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const formRef = useRef<CatchKitForm | null>(null);

    // Keep callbacks in refs to avoid re-creating the CatchKitForm instance
    const onReadyRef = useRef(onReady);
    const onSubmitRef = useRef(onSubmit);
    const onSuccessRef = useRef(onSuccess);
    const onErrorRef = useRef(onError);
    const onPageChangeRef = useRef(onPageChange);

    useEffect(() => { onReadyRef.current = onReady; }, [onReady]);
    useEffect(() => { onSubmitRef.current = onSubmit; }, [onSubmit]);
    useEffect(() => { onSuccessRef.current = onSuccess; }, [onSuccess]);
    useEffect(() => { onErrorRef.current = onError; }, [onError]);
    useEffect(() => { onPageChangeRef.current = onPageChange; }, [onPageChange]);

    // Create/destroy CatchKitForm instance when token or formId changes
    useEffect(() => {
      if (!containerRef.current) return;

      formRef.current = new CatchKitForm(containerRef.current, {
        formId,
        token,
        prefill,
        theme,
        autoHeight,
        height,
        baseUrl,
        onReady: (info) => onReadyRef.current?.(info),
        onSubmit: (data) => onSubmitRef.current?.(data),
        onSuccess: (r) => onSuccessRef.current?.(r),
        onError: (err) => onErrorRef.current?.(err),
        onPageChange: (page, total) => onPageChangeRef.current?.(page, total),
      });

      return () => {
        formRef.current?.destroy();
        formRef.current = null;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token, formId]); // Only recreate when token or formId changes

    // Expose imperative handle to parent
    useImperativeHandle(ref, () => ({
      prefill: (data) => formRef.current?.prefill(data),
      reset: () => formRef.current?.reset(),
      setTheme: (t) => formRef.current?.setTheme(t),
    }));

    return (
      <div
        ref={containerRef}
        style={{ width: "100%", ...(style ?? {}) }}
        className={className}
      />
    );
  }
);
