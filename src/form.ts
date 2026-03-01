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

export interface FormTheme {
  /** Primary/accent colour used for buttons, focus rings, progress bar */
  primaryColor?: string;
  /** Font family applied to all form text */
  fontFamily?: string;
  /** CSS border-radius for inputs and buttons (e.g. "4px", "8px", "9999px") */
  borderRadius?: string;
  /** Override the submit button label */
  submitText?: string;
}

export interface FormReadyInfo {
  formId: string;
  slug: string;
  totalSteps: number;
  fieldCount: number;
}

export interface CatchKitFormOptions {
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
  onSuccess?: (response: { submissionId: string }) => void;
  /** Called when a submission error occurs */
  onError?: (err: { code: string; message: string }) => void;
  /** Called when the user navigates between pages in a multi-step form */
  onPageChange?: (page: number, total: number) => void;
  /** Base URL of the CatchKit instance. Default: https://catchkit.online */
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

export class CatchKitForm {
  private _iframe: HTMLIFrameElement;
  private container: HTMLElement;
  private options: CatchKitFormOptions;
  private isReady = false;
  private pendingMessages: Array<{ type: string; payload: Record<string, unknown> }> = [];
  private messageHandler: (event: MessageEvent) => void;

  constructor(container: string | HTMLElement, options: CatchKitFormOptions) {
    if (!options.formId) throw new Error("CatchKitForm: formId is required");

    this.container =
      typeof container === "string"
        ? (document.querySelector(container) as HTMLElement)
        : container;

    if (!this.container) {
      throw new Error(`CatchKitForm: container "${container}" not found`);
    }

    this.options = { autoHeight: true, ...options };
    this._iframe = this.createIframe();
    this.container.appendChild(this._iframe);

    this.messageHandler = this.handleMessage.bind(this);
    window.addEventListener("message", this.messageHandler);
  }

  // ── Public API ────────────────────────────────────────────────────────────

  /** The underlying <iframe> element */
  get iframe(): HTMLIFrameElement {
    return this._iframe;
  }

  /** Pre-populate form fields. Can be called after instantiation. */
  prefill(data: Record<string, unknown>): void {
    this.postToEmbed("host:prefill", { fields: data });
  }

  /** Update the form's visual theme at runtime */
  setTheme(theme: FormTheme): void {
    this.postToEmbed("host:setTheme", theme as unknown as Record<string, unknown>);
  }

  /** Clear all field values and return to page 1 */
  reset(): void {
    this.postToEmbed("host:reset", {});
  }

  /** Remove the iframe from the DOM and clean up all event listeners */
  destroy(): void {
    window.removeEventListener("message", this.messageHandler);
    if (this._iframe.parentNode) {
      this._iframe.parentNode.removeChild(this._iframe);
    }
  }

  // ── Private helpers ───────────────────────────────────────────────────────

  /** The CatchKit origin — used as targetOrigin for postMessage so messages
   *  are only delivered to the CatchKit iframe, never to rogue listeners. */
  private get embedOrigin(): string {
    try {
      return new URL(this._iframe.src).origin;
    } catch {
      return DEFAULT_BASE_URL;
    }
  }

  private createIframe(): HTMLIFrameElement {
    const base = this.options.baseUrl ?? DEFAULT_BASE_URL;
    const src = new URL(`/f/${this.options.formId}`, base);
    src.searchParams.set("embed", "true");
    if (this.options.token) src.searchParams.set("token", this.options.token);

    const iframe = document.createElement("iframe");
    iframe.src = src.toString();
    iframe.style.cssText = [
      "width:100%",
      `height:${this.options.autoHeight !== false ? "0px" : (this.options.height ?? "600px")}`,
      "border:none",
      "display:block",
      "transition:height 0.2s ease",
    ].join(";");
    iframe.setAttribute("title", "CatchKit Form");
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

    this._iframe.contentWindow?.postMessage(message, this.embedOrigin);
  }

  private flushPending(): void {
    const origin = this.embedOrigin;
    for (const msg of this.pendingMessages) {
      this._iframe.contentWindow?.postMessage(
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
    if (event.source !== this._iframe.contentWindow) return;

    const data = event.data as Partial<EmbedMessage>;
    if (data?.source !== EMBED_SOURCE) return;

    const { type, payload = {} } = data;

    switch (type) {
      case "form:ready":
        this.isReady = true;
        if (this.options.prefill) {
          this.postToEmbed("host:prefill", { fields: this.options.prefill });
        }
        if (this.options.theme) {
          this.postToEmbed("host:setTheme", this.options.theme as unknown as Record<string, unknown>);
        }
        this.flushPending();
        this.options.onReady?.(payload as unknown as FormReadyInfo);
        break;

      case "form:submit":
        this.options.onSubmit?.(payload.data as Record<string, unknown>);
        break;

      case "form:success":
        this.options.onSuccess?.(payload as unknown as { submissionId: string });
        break;

      case "form:error":
        this.options.onError?.(payload as unknown as { code: string; message: string });
        break;

      case "form:pageChange":
        this.options.onPageChange?.(
          payload.page as number,
          payload.total as number
        );
        break;

      case "form:height":
        if (this.options.autoHeight !== false) {
          const height = payload.height as number;
          this._iframe.style.height = `${height}px`;
        }
        break;
    }
  }
}
