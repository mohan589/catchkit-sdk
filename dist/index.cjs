'use strict';

// src/index.ts
var EMBED_SOURCE = "catchkit-embed";
var EMBED_VERSION = "1.0";
var DEFAULT_BASE_URL = "https://catchkit.online";
var HookCatchEmailBuilder = class {
  constructor(container, options) {
    this.isReady = false;
    this.pendingMessages = [];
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
  save() {
    this.postToEmbed("host:save", {});
  }
  /** Update the editor theme */
  setTheme(theme) {
    this.postToEmbed("host:setTheme", theme);
  }
  /** Load template data into the editor */
  loadTemplate(templateData) {
    this.postToEmbed("host:init", { templateData });
  }
  /** Reset the editor to a blank state */
  reset() {
    this.postToEmbed("host:reset", {});
  }
  /** Tear down the iframe and event listener */
  destroy() {
    window.removeEventListener("message", this.messageHandler);
    if (this.iframe.parentNode) {
      this.iframe.parentNode.removeChild(this.iframe);
    }
  }
  // --------------------------------------------------------------------------
  // Private helpers
  // --------------------------------------------------------------------------
  get embedOrigin() {
    try {
      return new URL(this.iframe.src).origin;
    } catch {
      return DEFAULT_BASE_URL;
    }
  }
  createIframe() {
    const base = this.options.baseUrl ?? DEFAULT_BASE_URL;
    const src = new URL("/embed/builder", base);
    src.searchParams.set("token", this.options.token);
    const iframe = document.createElement("iframe");
    iframe.src = src.toString();
    iframe.style.cssText = [
      "width:100%",
      "height:100%",
      "border:none",
      "display:block"
    ].join(";");
    iframe.setAttribute("allow", "clipboard-write");
    iframe.setAttribute("title", "CatchKit Email Builder");
    return iframe;
  }
  postToEmbed(type, payload) {
    const message = {
      source: EMBED_SOURCE,
      version: EMBED_VERSION,
      type,
      payload
    };
    if (!this.isReady) {
      this.pendingMessages.push({ type, payload });
      return;
    }
    this.iframe.contentWindow?.postMessage(message, this.embedOrigin);
  }
  flushPending() {
    const origin = this.embedOrigin;
    for (const msg of this.pendingMessages) {
      this.iframe.contentWindow?.postMessage(
        {
          source: EMBED_SOURCE,
          version: EMBED_VERSION,
          type: msg.type,
          payload: msg.payload
        },
        origin
      );
    }
    this.pendingMessages = [];
  }
  handleMessage(event) {
    if (event.source !== this.iframe.contentWindow) return;
    const data = event.data;
    if (data?.source !== EMBED_SOURCE) return;
    const { type, payload = {} } = data;
    switch (type) {
      case "editor:ready":
        this.isReady = true;
        if (this.options.templateData) {
          this.postToEmbed("host:init", {
            templateData: this.options.templateData
          });
        }
        if (this.options.theme) {
          this.postToEmbed("host:setTheme", this.options.theme);
        }
        this.flushPending();
        break;
      case "editor:save":
        this.options.onSave?.(payload);
        break;
      case "editor:change":
        this.options.onChange?.(payload);
        break;
      case "editor:export":
        this.options.onExport?.(
          payload
        );
        break;
    }
  }
};

exports.HookCatchEmailBuilder = HookCatchEmailBuilder;
//# sourceMappingURL=index.cjs.map
//# sourceMappingURL=index.cjs.map