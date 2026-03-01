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

export interface FormBuilderData {
  fields: unknown[];
  settings: Record<string, unknown>;
}

export interface CatchKitFormBuilderOptions {
  /** Short-lived embed JWT from POST /api/sdk/embed-sessions (embed_type: "form-builder") */
  token: string;
  /** Optional form ID to pre-load an existing form for editing */
  formId?: string;
  /** Called when the editor is ready */
  onReady?: (info: { builderType: string; version: string }) => void;
  /** Called when the user saves */
  onSave?: (data: FormBuilderData) => void;
  /** Called whenever form content changes (debounced) */
  onChange?: (data: { fields: unknown[]; isDirty: boolean }) => void;
  /** Called on save/API errors */
  onError?: (err: { code: string; message: string }) => void;
  /** Theme customizations */
  theme?: { primaryColor?: string };
  /** Base URL of the CatchKit instance (defaults to https://catchkit.online) */
  baseUrl?: string;
}

const EMBED_SOURCE = "catchkit-embed";
const EMBED_VERSION = "1.0";
const DEFAULT_BASE_URL = "https://catchkit.online";

type EmbedMessage = {
  source: typeof EMBED_SOURCE;
  version: string;
  type: string;
  payload: Record<string, unknown>;
};

export class CatchKitFormBuilder {
  private iframe: HTMLIFrameElement;
  private container: HTMLElement;
  private options: CatchKitFormBuilderOptions;
  private isReady = false;
  private pendingMessages: Array<{ type: string; payload: Record<string, unknown> }> = [];
  private messageHandler: (event: MessageEvent) => void;

  constructor(container: string | HTMLElement, options: CatchKitFormBuilderOptions) {
    this.container =
      typeof container === "string"
        ? (document.querySelector(container) as HTMLElement)
        : container;

    if (!this.container) {
      throw new Error(`CatchKitFormBuilder: container "${container}" not found`);
    }

    this.options = options;
    this.iframe = this.createIframe();
    this.container.appendChild(this.iframe);

    this.messageHandler = this.handleMessage.bind(this);
    window.addEventListener("message", this.messageHandler);
  }

  // ── Public API ────────────────────────────────────────────────────────────

  /** The underlying <iframe> element */
  get iframeEl(): HTMLIFrameElement {
    return this.iframe;
  }

  /** Trigger a save in the embedded form builder */
  save(): void {
    this.postToEmbed("host:save", {});
  }

  /** Request the current editor state */
  requestState(): void {
    this.postToEmbed("host:requestState", {});
  }

  /** Update the editor theme */
  setTheme(theme: { primaryColor?: string }): void {
    this.postToEmbed("host:setTheme", theme as unknown as Record<string, unknown>);
  }

  /** Remove the iframe from the DOM and clean up event listeners */
  destroy(): void {
    window.removeEventListener("message", this.messageHandler);
    if (this.iframe.parentNode) {
      this.iframe.parentNode.removeChild(this.iframe);
    }
  }

  // ── Private helpers ───────────────────────────────────────────────────────

  private get embedOrigin(): string {
    try {
      return new URL(this.iframe.src).origin;
    } catch {
      return DEFAULT_BASE_URL;
    }
  }

  private createIframe(): HTMLIFrameElement {
    const base = this.options.baseUrl ?? DEFAULT_BASE_URL;
    const src = new URL("/embed/form-builder", base);
    src.searchParams.set("token", this.options.token);
    if (this.options.formId) src.searchParams.set("id", this.options.formId);

    const iframe = document.createElement("iframe");
    iframe.src = src.toString();
    iframe.style.cssText = [
      "width:100%",
      "height:100%",
      "border:none",
      "display:block",
    ].join(";");
    iframe.setAttribute("allow", "clipboard-write");
    iframe.setAttribute("title", "CatchKit Form Builder");
    return iframe;
  }

  private postToEmbed(type: string, payload: Record<string, unknown>): void {
    const message: EmbedMessage = {
      source: EMBED_SOURCE,
      version: EMBED_VERSION,
      type,
      payload,
    };

    if (!this.isReady) {
      this.pendingMessages.push({ type, payload });
      return;
    }

    this.iframe.contentWindow?.postMessage(message, this.embedOrigin);
  }

  private flushPending(): void {
    const origin = this.embedOrigin;
    for (const msg of this.pendingMessages) {
      this.iframe.contentWindow?.postMessage(
        {
          source: EMBED_SOURCE,
          version: EMBED_VERSION,
          type: msg.type,
          payload: msg.payload,
        } satisfies EmbedMessage,
        origin
      );
    }
    this.pendingMessages = [];
  }

  private handleMessage(event: MessageEvent): void {
    if (event.source !== this.iframe.contentWindow) return;

    const data = event.data as Partial<EmbedMessage>;
    if (data?.source !== EMBED_SOURCE) return;

    const { type, payload = {} } = data;

    switch (type) {
      case "editor:ready":
        this.isReady = true;
        if (this.options.theme) {
          this.postToEmbed("host:setTheme", this.options.theme as unknown as Record<string, unknown>);
        }
        this.flushPending();
        this.options.onReady?.(payload as unknown as { builderType: string; version: string });
        break;

      case "editor:save":
        this.options.onSave?.(payload as unknown as FormBuilderData);
        break;

      case "editor:change":
        this.options.onChange?.(payload as unknown as { fields: unknown[]; isDirty: boolean });
        break;

      case "editor:error":
        this.options.onError?.(payload as unknown as { code: string; message: string });
        break;
    }
  }
}
