/**
 * CatchKit Form Embed SDK — Vanilla JS
 *
 * Embeds a CatchKit hosted form in any web app via an iframe + postMessage.
 * Designed for enterprise clients who need CSS isolation, white-labeling,
 * theme control, pre-fill, and JavaScript callbacks.
 *
 * Usage:
 *   import { CatchKitForm } from "@catchkit/sdk/form";
 *
 *   const form = new CatchKitForm("#my-container", {
 *     formId: "contact-form",
 *     theme: { primaryColor: "#0ea5e9" },
 *     prefill: { email: currentUser.email },
 *     onSuccess: (r) => console.log("Submitted:", r.submissionId),
 *   });
 *   form.destroy(); // cleanup
 *
 * @see https://catchkit.online/docs/formcatch/embed
 */
interface FormTheme {
    /** Primary/accent colour used for buttons, focus rings, progress bar */
    primaryColor?: string;
    /** Font family applied to all form text */
    fontFamily?: string;
    /** CSS border-radius for inputs and buttons (e.g. "4px", "8px", "9999px") */
    borderRadius?: string;
    /** Override the submit button label */
    submitText?: string;
}
interface FormReadyInfo {
    formId: string;
    slug: string;
    totalSteps: number;
    fieldCount: number;
}
interface CatchKitFormOptions {
    /** Public form slug (e.g. "contact-form") or form ID */
    formId: string;
    /** Short-lived embed JWT from POST /api/sdk/embed-sessions (optional for public forms) */
    token?: string;
    /** Initial field values to pre-populate */
    prefill?: Record<string, unknown>;
    /** Visual theme overrides */
    theme?: FormTheme;
    /** Automatically resize the iframe height to match form content. Default: true */
    autoHeight?: boolean;
    /** Fixed iframe height (e.g. "600px"). Ignored when autoHeight is true */
    height?: string;
    /** Called once the form has loaded and is ready for interaction */
    onReady?: (info: FormReadyInfo) => void;
    /** Called immediately before the form data is submitted to the API */
    onSubmit?: (data: Record<string, unknown>) => void;
    /** Called after a successful submission */
    onSuccess?: (response: {
        submissionId: string;
    }) => void;
    /** Called when a submission error occurs */
    onError?: (err: {
        code: string;
        message: string;
    }) => void;
    /** Called when the user navigates between pages in a multi-step form */
    onPageChange?: (page: number, total: number) => void;
    /** Base URL of the CatchKit instance. Default: https://catchkit.online */
    baseUrl?: string;
}
declare class CatchKitForm {
    private _iframe;
    private container;
    private options;
    private isReady;
    private pendingMessages;
    private messageHandler;
    constructor(container: string | HTMLElement, options: CatchKitFormOptions);
    /** The underlying <iframe> element */
    get iframe(): HTMLIFrameElement;
    /** Pre-populate form fields. Can be called after instantiation. */
    prefill(data: Record<string, unknown>): void;
    /** Update the form's visual theme at runtime */
    setTheme(theme: FormTheme): void;
    /** Clear all field values and return to page 1 */
    reset(): void;
    /** Remove the iframe from the DOM and clean up all event listeners */
    destroy(): void;
    /** The CatchKit origin — used as targetOrigin for postMessage so messages
     *  are only delivered to the CatchKit iframe, never to rogue listeners. */
    private get embedOrigin();
    private createIframe;
    private postToEmbed;
    private flushPending;
    private handleMessage;
}

export { CatchKitForm, type CatchKitFormOptions, type FormReadyInfo, type FormTheme };
