import React, { CSSProperties } from 'react';
import { CatchKitFormBuilderOptions } from './form-builder.cjs';
export { FormBuilderData } from './form-builder.cjs';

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

interface FormBuilderEmbedProps extends Omit<CatchKitFormBuilderOptions, "baseUrl"> {
    /** Additional CSS styles applied to the iframe wrapper div */
    style?: CSSProperties;
    /** Additional class name applied to the iframe wrapper div */
    className?: string;
    /** Base URL of the CatchKit instance (defaults to https://catchkit.online) */
    baseUrl?: string;
}
interface FormBuilderEmbedHandle {
    /** Trigger a save in the embedded editor */
    save(): void;
    /** Update the editor theme */
    setTheme(theme: {
        primaryColor?: string;
    }): void;
    /** Request the current editor state (fires onSave callback with current data) */
    requestState(): void;
}

declare const FormBuilderEmbed: React.ForwardRefExoticComponent<FormBuilderEmbedProps & React.RefAttributes<FormBuilderEmbedHandle>>;

export { FormBuilderEmbed, type FormBuilderEmbedHandle, type FormBuilderEmbedProps };
