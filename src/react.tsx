/**
 * CatchKit Email Builder SDK — React wrapper
 *
 * Usage:
 *   import { EmailBuilderEmbed } from "@catchkit/sdk/react";
 *
 *   <EmailBuilderEmbed
 *     token="eyJ..."
 *     onSave={(data) => console.log(data)}
 *     style={{ height: 700, borderRadius: 12 }}
 *   />
 */

import React, {
  useRef,
  useEffect,
  useImperativeHandle,
  forwardRef,
  ForwardedRef,
  CSSProperties,
} from "react";
import { HookCatchEmailBuilder, TemplateData } from "./index";

export type { TemplateData };

export interface EmailBuilderEmbedProps {
  /** Short-lived embed JWT from POST /api/sdk/embed-sessions */
  token: string;
  /** Initial template to load */
  templateData?: TemplateData;
  /** Called when the user saves */
  onSave?: (data: TemplateData) => void;
  /** Called whenever template content changes */
  onChange?: (data: TemplateData) => void;
  /** Called when user exports */
  onExport?: (data: { html: string; json: unknown }) => void;
  /** Theme overrides */
  theme?: { primaryColor?: string };
  /** Base URL of CatchKit instance (defaults to https://catchkit.online) */
  baseUrl?: string;
  /** Container style (default: width 100%, height 600px) */
  style?: CSSProperties;
  /** Additional className for the container div */
  className?: string;
}

/** Imperative handle — call builder.save(), builder.reset(), etc. from a ref */
export interface EmailBuilderEmbedHandle {
  save(): void;
  reset(): void;
  loadTemplate(data: TemplateData): void;
  setTheme(theme: { primaryColor?: string }): void;
}

export const EmailBuilderEmbed = forwardRef<
  EmailBuilderEmbedHandle,
  EmailBuilderEmbedProps
>(function EmailBuilderEmbed(
  {
    token,
    templateData,
    onSave,
    onChange,
    onExport,
    theme,
    baseUrl,
    style,
    className,
  }: EmailBuilderEmbedProps,
  ref: ForwardedRef<EmailBuilderEmbedHandle>
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const builderRef = useRef<HookCatchEmailBuilder | null>(null);

  // Stable callback refs so we don't recreate the builder on every render
  const onSaveRef = useRef(onSave);
  const onChangeRef = useRef(onChange);
  const onExportRef = useRef(onExport);
  onSaveRef.current = onSave;
  onChangeRef.current = onChange;
  onExportRef.current = onExport;

  useEffect(() => {
    if (!containerRef.current) return;

    const builder = new HookCatchEmailBuilder(containerRef.current, {
      token,
      templateData,
      theme,
      baseUrl,
      onSave: (data) => onSaveRef.current?.(data),
      onChange: (data) => onChangeRef.current?.(data),
      onExport: (data) => onExportRef.current?.(data),
    });
    builderRef.current = builder;

    return () => {
      builder.destroy();
      builderRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]); // Recreate only if the token changes

  useImperativeHandle(ref, () => ({
    save: () => builderRef.current?.save(),
    reset: () => builderRef.current?.reset(),
    loadTemplate: (data) => builderRef.current?.loadTemplate(data),
    setTheme: (t) => builderRef.current?.setTheme(t),
  }));

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        width: "100%",
        height: 600,
        ...style,
      }}
    />
  );
});
