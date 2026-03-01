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

export interface TemplateData {
  blocks: unknown[];
  settings: Record<string, unknown>;
  design: Record<string, unknown>;
}

export interface HookCatchEmailBuilderOptions {
  /** Short-lived embed JWT from POST /api/sdk/embed-sessions */
  token: string;
  /** Initial template data to load into the editor */
  templateData?: TemplateData;
  /** Called when the user saves the template */
  onSave?: (data: TemplateData) => void;
  /** Called whenever the template content changes */
  onChange?: (data: TemplateData) => void;
  /** Called when the user exports the template */
  onExport?: (data: { html: string; json: unknown }) => void;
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

export class HookCatchEmailBuilder {
  private iframe: HTMLIFrameElement;
  private container: HTMLElement;
  private options: HookCatchEmailBuilderOptions;
  private isReady = false;
  private pendingMessages: Array<{ type: string; payload: Record<string, unknown> }> = [];
  private messageHandler: (event: MessageEvent) => void;

  constructor(container: HTMLElement, options: HookCatchEmailBuilderOptions) {
    this.container = container;
    this.options = options;

    this.iframe = this.createIframe();
    this.container.appendChild(this.iframe);

    this.messageHandler = this.handleMessage.bind(this);
    window.addEventListener("message", this.messageHandler);
  }

  // --------------------------------------------------------------------------
  // Public API
  // --------------------------------------------------------------------------

  /** Trigger a save in the embedded editor */
  save(): void {
    this.postToEmbed("host:save", {});
  }

  /** Update the editor theme */
  setTheme(theme: { primaryColor?: string }): void {
    this.postToEmbed("host:setTheme", theme as unknown as Record<string, unknown>);
  }

  /** Load template data into the editor */
  loadTemplate(templateData: TemplateData): void {
    this.postToEmbed("host:init", { templateData: templateData as unknown as Record<string, unknown> });
  }

  /** Reset the editor to a blank state */
  reset(): void {
    this.postToEmbed("host:reset", {});
  }

  /** Tear down the iframe and event listener */
  destroy(): void {
    window.removeEventListener("message", this.messageHandler);
    if (this.iframe.parentNode) {
      this.iframe.parentNode.removeChild(this.iframe);
    }
  }

  // --------------------------------------------------------------------------
  // Private helpers
  // --------------------------------------------------------------------------

  private get embedOrigin(): string {
    try {
      return new URL(this.iframe.src).origin;
    } catch {
      return DEFAULT_BASE_URL;
    }
  }

  private createIframe(): HTMLIFrameElement {
    const base = this.options.baseUrl ?? DEFAULT_BASE_URL;
    const src = new URL("/embed/builder", base);
    src.searchParams.set("token", this.options.token);

    const iframe = document.createElement("iframe");
    iframe.src = src.toString();
    iframe.style.cssText = [
      "width:100%",
      "height:100%",
      "border:none",
      "display:block",
    ].join(";");
    iframe.setAttribute("allow", "clipboard-write");
    iframe.setAttribute("title", "CatchKit Email Builder");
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
        if (this.options.templateData) {
          this.postToEmbed("host:init", {
            templateData: this.options.templateData as unknown as Record<string, unknown>,
          });
        }
        if (this.options.theme) {
          this.postToEmbed("host:setTheme", this.options.theme as unknown as Record<string, unknown>);
        }
        this.flushPending();
        break;

      case "editor:save":
        this.options.onSave?.(payload as unknown as TemplateData);
        break;

      case "editor:change":
        this.options.onChange?.(payload as unknown as TemplateData);
        break;

      case "editor:export":
        this.options.onExport?.(
          payload as unknown as { html: string; json: unknown }
        );
        break;
    }
  }
}
