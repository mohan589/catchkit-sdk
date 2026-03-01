import React, { CSSProperties } from 'react';
import { TemplateData } from './index.cjs';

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

interface EmailBuilderEmbedProps {
    /** Short-lived embed JWT from POST /api/sdk/embed-sessions */
    token: string;
    /** Initial template to load */
    templateData?: TemplateData;
    /** Called when the user saves */
    onSave?: (data: TemplateData) => void;
    /** Called whenever template content changes */
    onChange?: (data: TemplateData) => void;
    /** Called when user exports */
    onExport?: (data: {
        html: string;
        json: unknown;
    }) => void;
    /** Theme overrides */
    theme?: {
        primaryColor?: string;
    };
    /** Base URL of CatchKit instance (defaults to https://catchkit.online) */
    baseUrl?: string;
    /** Container style (default: width 100%, height 600px) */
    style?: CSSProperties;
    /** Additional className for the container div */
    className?: string;
}
/** Imperative handle — call builder.save(), builder.reset(), etc. from a ref */
interface EmailBuilderEmbedHandle {
    save(): void;
    reset(): void;
    loadTemplate(data: TemplateData): void;
    setTheme(theme: {
        primaryColor?: string;
    }): void;
}
declare const EmailBuilderEmbed: React.ForwardRefExoticComponent<EmailBuilderEmbedProps & React.RefAttributes<EmailBuilderEmbedHandle>>;

export { EmailBuilderEmbed, type EmailBuilderEmbedHandle, type EmailBuilderEmbedProps, TemplateData };
