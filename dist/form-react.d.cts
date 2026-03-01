import React, { CSSProperties } from 'react';
import { CatchKitFormOptions, FormTheme } from './form.cjs';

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

interface FormEmbedProps extends Omit<CatchKitFormOptions, "baseUrl"> {
    /** Additional CSS styles applied to the iframe wrapper div */
    style?: CSSProperties;
    /** Additional class name applied to the iframe wrapper div */
    className?: string;
    /** Base URL of the CatchKit instance (defaults to https://catchkit.online) */
    baseUrl?: string;
}
interface FormEmbedHandle {
    /** Pre-populate form fields */
    prefill(data: Record<string, unknown>): void;
    /** Clear all field values and return to page 1 */
    reset(): void;
    /** Update the form's visual theme at runtime */
    setTheme(theme: FormTheme): void;
}
declare const FormEmbed: React.ForwardRefExoticComponent<FormEmbedProps & React.RefAttributes<FormEmbedHandle>>;

export { FormEmbed, type FormEmbedHandle, type FormEmbedProps };
