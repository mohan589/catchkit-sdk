'use strict';

var react = require('react');
var jsxRuntime = require('react/jsx-runtime');

// src/form-builder-react.tsx

// src/form-builder.ts
var EMBED_SOURCE = "catchkit-embed";
var EMBED_VERSION = "1.0";
var DEFAULT_BASE_URL = "https://catchkit.online";
var CatchKitFormBuilder = class {
  constructor(container, options) {
    this.isReady = false;
    this.pendingMessages = [];
    this.container = typeof container === "string" ? document.querySelector(container) : container;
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
  get iframeEl() {
    return this.iframe;
  }
  /** Trigger a save in the embedded form builder */
  save() {
    this.postToEmbed("host:save", {});
  }
  /** Request the current editor state */
  requestState() {
    this.postToEmbed("host:requestState", {});
  }
  /** Update the editor theme */
  setTheme(theme) {
    this.postToEmbed("host:setTheme", theme);
  }
  /** Remove the iframe from the DOM and clean up event listeners */
  destroy() {
    window.removeEventListener("message", this.messageHandler);
    if (this.iframe.parentNode) {
      this.iframe.parentNode.removeChild(this.iframe);
    }
  }
  // ── Private helpers ───────────────────────────────────────────────────────
  get embedOrigin() {
    try {
      return new URL(this.iframe.src).origin;
    } catch {
      return DEFAULT_BASE_URL;
    }
  }
  createIframe() {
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
      "display:block"
    ].join(";");
    iframe.setAttribute("allow", "clipboard-write");
    iframe.setAttribute("title", "CatchKit Form Builder");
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
        if (this.options.theme) {
          this.postToEmbed("host:setTheme", this.options.theme);
        }
        this.flushPending();
        this.options.onReady?.(payload);
        break;
      case "editor:save":
        this.options.onSave?.(payload);
        break;
      case "editor:change":
        this.options.onChange?.(payload);
        break;
      case "editor:error":
        this.options.onError?.(payload);
        break;
    }
  }
};
var FormBuilderEmbed = react.forwardRef(
  function FormBuilderEmbed2({
    token,
    formId,
    onReady,
    onSave,
    onChange,
    onError,
    theme,
    style,
    className,
    baseUrl
  }, ref) {
    const containerRef = react.useRef(null);
    const builderRef = react.useRef(null);
    const onReadyRef = react.useRef(onReady);
    const onSaveRef = react.useRef(onSave);
    const onChangeRef = react.useRef(onChange);
    const onErrorRef = react.useRef(onError);
    react.useEffect(() => {
      onReadyRef.current = onReady;
    }, [onReady]);
    react.useEffect(() => {
      onSaveRef.current = onSave;
    }, [onSave]);
    react.useEffect(() => {
      onChangeRef.current = onChange;
    }, [onChange]);
    react.useEffect(() => {
      onErrorRef.current = onError;
    }, [onError]);
    react.useEffect(() => {
      if (!containerRef.current) return;
      builderRef.current = new CatchKitFormBuilder(containerRef.current, {
        token,
        formId,
        theme,
        baseUrl,
        onReady: (info) => onReadyRef.current?.(info),
        onSave: (data) => onSaveRef.current?.(data),
        onChange: (data) => onChangeRef.current?.(data),
        onError: (err) => onErrorRef.current?.(err)
      });
      return () => {
        builderRef.current?.destroy();
        builderRef.current = null;
      };
    }, [token, formId]);
    react.useImperativeHandle(ref, () => ({
      save: () => builderRef.current?.save(),
      setTheme: (t) => builderRef.current?.setTheme(t),
      requestState: () => builderRef.current?.requestState()
    }));
    return /* @__PURE__ */ jsxRuntime.jsx(
      "div",
      {
        ref: containerRef,
        className,
        style: { width: "100%", height: 600, ...style }
      }
    );
  }
);

exports.FormBuilderEmbed = FormBuilderEmbed;
//# sourceMappingURL=form-builder-react.cjs.map
//# sourceMappingURL=form-builder-react.cjs.map