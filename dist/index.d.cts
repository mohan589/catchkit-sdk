/**
 * CatchKit Email Builder SDK — Vanilla JS
 *
 * Embeds the CatchKit email builder in any web app via an iframe + postMessage.
 *
 * Usage:
 *   import { HookCatchEmailBuilder } from "@catchkit/sdk";
 *
 *   const builder = new HookCatchEmailBuilder(container, {
 *     token: "eyJ...",
 *     onSave: (data) => console.log(data),
 *   });
 *   builder.save();    // trigger save from host
 *   builder.destroy(); // cleanup
 *
 * @see https://catchkit.online/docs/embed/getting-started
 */
interface TemplateData {
    blocks: unknown[];
    settings: Record<string, unknown>;
    design: Record<string, unknown>;
}
interface HookCatchEmailBuilderOptions {
    /** Short-lived embed JWT from POST /api/sdk/embed-sessions */
    token: string;
    /** Initial template data to load into the editor */
    templateData?: TemplateData;
    /** Called when the user saves the template */
    onSave?: (data: TemplateData) => void;
    /** Called whenever the template content changes */
    onChange?: (data: TemplateData) => void;
    /** Called when the user exports the template */
    onExport?: (data: {
        html: string;
        json: unknown;
    }) => void;
    /** Theme customizations */
    theme?: {
        primaryColor?: string;
    };
    /** Base URL of the CatchKit instance (defaults to https://catchkit.online) */
    baseUrl?: string;
}
declare class HookCatchEmailBuilder {
    private iframe;
    private container;
    private options;
    private isReady;
    private pendingMessages;
    private messageHandler;
    constructor(container: HTMLElement, options: HookCatchEmailBuilderOptions);
    /** Trigger a save in the embedded editor */
    save(): void;
    /** Update the editor theme */
    setTheme(theme: {
        primaryColor?: string;
    }): void;
    /** Load template data into the editor */
    loadTemplate(templateData: TemplateData): void;
    /** Reset the editor to a blank state */
    reset(): void;
    /** Tear down the iframe and event listener */
    destroy(): void;
    private get embedOrigin();
    private createIframe;
    private postToEmbed;
    private flushPending;
    private handleMessage;
}

export { HookCatchEmailBuilder, type HookCatchEmailBuilderOptions, type TemplateData };
