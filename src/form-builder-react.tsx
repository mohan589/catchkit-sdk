/**
 * CatchKit Form Builder SDK — React wrapper
 *
 * Usage:
 *   import { FormBuilderEmbed } from "@catchkit/sdk/react-form-builder";
 *
 *   <FormBuilderEmbed
 *     token="eyJ..."
 *     formId="existing-form-id"    // optional — omit for a new blank form
 *     onSave={(data) => console.log("Saved:", data)}
 *     style={{ height: "100%" }}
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
import { CatchKitFormBuilder, CatchKitFormBuilderOptions, FormBuilderData } from "./form-builder";

// ── Props ─────────────────────────────────────────────────────────────────

export interface FormBuilderEmbedProps
  extends Omit<CatchKitFormBuilderOptions, "baseUrl"> {
  /** Additional CSS styles applied to the iframe wrapper div */
  style?: CSSProperties;
  /** Additional class name applied to the iframe wrapper div */
  className?: string;
  /** Base URL of the CatchKit instance (defaults to https://catchkit.online) */
  baseUrl?: string;
}

// ── Imperative handle exposed via ref ────────────────────────────────────

export interface FormBuilderEmbedHandle {
  /** Trigger a save in the embedded editor */
  save(): void;
  /** Update the editor theme */
  setTheme(theme: { primaryColor?: string }): void;
  /** Request the current editor state (fires onSave callback with current data) */
  requestState(): void;
}

export type { FormBuilderData };

// ── Component ─────────────────────────────────────────────────────────────

export const FormBuilderEmbed = forwardRef<FormBuilderEmbedHandle, FormBuilderEmbedProps>(
  function FormBuilderEmbed(
    {
      token,
      formId,
      onReady,
      onSave,
      onChange,
      onError,
      theme,
      style,
      className,
      baseUrl,
    }: FormBuilderEmbedProps,
    ref: ForwardedRef<FormBuilderEmbedHandle>
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const builderRef = useRef<CatchKitFormBuilder | null>(null);

    // Keep callbacks in refs to avoid recreating the builder on every render
    const onReadyRef = useRef(onReady);
    const onSaveRef = useRef(onSave);
    const onChangeRef = useRef(onChange);
    const onErrorRef = useRef(onError);

    useEffect(() => { onReadyRef.current = onReady; }, [onReady]);
    useEffect(() => { onSaveRef.current = onSave; }, [onSave]);
    useEffect(() => { onChangeRef.current = onChange; }, [onChange]);
    useEffect(() => { onErrorRef.current = onError; }, [onError]);

    // Create/destroy CatchKitFormBuilder instance when token or formId changes
    useEffect(() => {
      if (!containerRef.current) return;

      builderRef.current = new CatchKitFormBuilder(containerRef.current, {
        token,
        formId,
        theme,
        baseUrl,
        onReady: (info) => onReadyRef.current?.(info),
        onSave: (data) => onSaveRef.current?.(data),
        onChange: (data) => onChangeRef.current?.(data),
        onError: (err) => onErrorRef.current?.(err),
      });

      return () => {
        builderRef.current?.destroy();
        builderRef.current = null;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token, formId]); // Only recreate when token or formId changes

    // Expose imperative handle
    useImperativeHandle(ref, () => ({
      save: () => builderRef.current?.save(),
      setTheme: (t) => builderRef.current?.setTheme(t),
      requestState: () => builderRef.current?.requestState(),
    }));

    return (
      <div
        ref={containerRef}
        className={className}
        style={{ width: "100%", height: 600, ...style }}
      />
    );
  }
);
