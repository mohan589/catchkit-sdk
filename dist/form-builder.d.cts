/**
 * CatchKit Form Builder SDK — Vanilla JS
 *
 * Embeds the CatchKit drag-and-drop form builder in any web app via an iframe + postMessage.
 * Partners can let their end users build their own forms without leaving the partner's product.
 *
 * Usage:
 *   import { CatchKitFormBuilder } from "@catchkit/sdk/form-builder";
 *
 *   const builder = new CatchKitFormBuilder("#container", {
 *     token: "eyJ...",
 *     formId: "existing-form-id", // optional — omit to start a new blank form
 *     onSave: (data) => console.log("Saved:", data),
 *   });
 *   builder.save();    // trigger save from host
 *   builder.destroy(); // cleanup
 *
 * @see https://catchkit.online/docs/formcatch/embed-builder
 */
interface FormBuilderData {
    fields: unknown[];
    settings: Record<string, unknown>;
}
interface CatchKitFormBuilderOptions {
    /** Short-lived embed JWT from POST /api/sdk/embed-sessions (embed_type: "form-builder") */
    token: string;
    /** Optional form ID to pre-load an existing form for editing */
    formId?: string;
    /** Called when the editor is ready */
    onReady?: (info: {
        builderType: string;
        version: string;
    }) => void;
    /** Called when the user saves */
    onSave?: (data: FormBuilderData) => void;
    /** Called whenever form content changes (debounced) */
    onChange?: (data: {
        fields: unknown[];
        isDirty: boolean;
    }) => void;
    /** Called on save/API errors */
    onError?: (err: {
        code: string;
        message: string;
    }) => void;
    /** Theme customizations */
    theme?: {
        primaryColor?: string;
    };
    /** Base URL of the CatchKit instance (defaults to https://catchkit.online) */
    baseUrl?: string;
}
declare class CatchKitFormBuilder {
    private iframe;
    private container;
    private options;
    private isReady;
    private pendingMessages;
    private messageHandler;
    constructor(container: string | HTMLElement, options: CatchKitFormBuilderOptions);
    /** The underlying <iframe> element */
    get iframeEl(): HTMLIFrameElement;
    /** Trigger a save in the embedded form builder */
    save(): void;
    /** Request the current editor state */
    requestState(): void;
    /** Update the editor theme */
    setTheme(theme: {
        primaryColor?: string;
    }): void;
    /** Remove the iframe from the DOM and clean up event listeners */
    destroy(): void;
    private get embedOrigin();
    private createIframe;
    private postToEmbed;
    private flushPending;
    private handleMessage;
}

export { CatchKitFormBuilder, type CatchKitFormBuilderOptions, type FormBuilderData };
