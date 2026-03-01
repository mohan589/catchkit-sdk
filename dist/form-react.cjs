'use strict';

var react = require('react');
var jsxRuntime = require('react/jsx-runtime');

// src/form-react.tsx

// src/form.ts
var EMBED_SOURCE = "catchkit-embed";
var EMBED_VERSION = "1.0";
var DEFAULT_BASE_URL = "https://catchkit.online";
var CatchKitForm = class {
  constructor(container, options) {
    this.isReady = false;
    this.pendingMessages = [];
    if (!options.formId) throw new Error("CatchKitForm: formId is required");
    this.container = typeof container === "string" ? document.querySelector(container) : container;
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
  get iframe() {
    return this._iframe;
  }
  /** Pre-populate form fields. Can be called after instantiation. */
  prefill(data) {
    this.postToEmbed("host:prefill", { fields: data });
  }
  /** Update the form's visual theme at runtime */
  setTheme(theme) {
    this.postToEmbed("host:setTheme", theme);
  }
  /** Clear all field values and return to page 1 */
  reset() {
    this.postToEmbed("host:reset", {});
  }
  /** Remove the iframe from the DOM and clean up all event listeners */
  destroy() {
    window.removeEventListener("message", this.messageHandler);
    if (this._iframe.parentNode) {
      this._iframe.parentNode.removeChild(this._iframe);
    }
  }
  // ── Private helpers ───────────────────────────────────────────────────────
  /** The CatchKit origin — used as targetOrigin for postMessage so messages
   *  are only delivered to the CatchKit iframe, never to rogue listeners. */
  get embedOrigin() {
    try {
      return new URL(this._iframe.src).origin;
    } catch {
      return DEFAULT_BASE_URL;
    }
  }
  createIframe() {
    const base = this.options.baseUrl ?? DEFAULT_BASE_URL;
    const src = new URL(`/f/${this.options.formId}`, base);
    src.searchParams.set("embed", "true");
    if (this.options.token) src.searchParams.set("token", this.options.token);
    const iframe = document.createElement("iframe");
    iframe.src = src.toString();
    iframe.style.cssText = [
      "width:100%",
      `height:${this.options.autoHeight !== false ? "0px" : this.options.height ?? "600px"}`,
      "border:none",
      "display:block",
      "transition:height 0.2s ease"
    ].join(";");
    iframe.setAttribute("title", "CatchKit Form");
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
    this._iframe.contentWindow?.postMessage(message, this.embedOrigin);
  }
  flushPending() {
    const origin = this.embedOrigin;
    for (const msg of this.pendingMessages) {
      this._iframe.contentWindow?.postMessage(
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
    if (event.source !== this._iframe.contentWindow) return;
    const data = event.data;
    if (data?.source !== EMBED_SOURCE) return;
    const { type, payload = {} } = data;
    switch (type) {
      case "form:ready":
        this.isReady = true;
        if (this.options.prefill) {
          this.postToEmbed("host:prefill", { fields: this.options.prefill });
        }
        if (this.options.theme) {
          this.postToEmbed("host:setTheme", this.options.theme);
        }
        this.flushPending();
        this.options.onReady?.(payload);
        break;
      case "form:submit":
        this.options.onSubmit?.(payload.data);
        break;
      case "form:success":
        this.options.onSuccess?.(payload);
        break;
      case "form:error":
        this.options.onError?.(payload);
        break;
      case "form:pageChange":
        this.options.onPageChange?.(
          payload.page,
          payload.total
        );
        break;
      case "form:height":
        if (this.options.autoHeight !== false) {
          const height = payload.height;
          this._iframe.style.height = `${height}px`;
        }
        break;
    }
  }
};
var FormEmbed = react.forwardRef(
  function FormEmbed2({
    formId,
    token,
    prefill,
    theme,
    autoHeight = true,
    height,
    onReady,
    onSubmit,
    onSuccess,
    onError,
    onPageChange,
    style,
    className,
    baseUrl
  }, ref) {
    const containerRef = react.useRef(null);
    const formRef = react.useRef(null);
    const onReadyRef = react.useRef(onReady);
    const onSubmitRef = react.useRef(onSubmit);
    const onSuccessRef = react.useRef(onSuccess);
    const onErrorRef = react.useRef(onError);
    const onPageChangeRef = react.useRef(onPageChange);
    react.useEffect(() => {
      onReadyRef.current = onReady;
    }, [onReady]);
    react.useEffect(() => {
      onSubmitRef.current = onSubmit;
    }, [onSubmit]);
    react.useEffect(() => {
      onSuccessRef.current = onSuccess;
    }, [onSuccess]);
    react.useEffect(() => {
      onErrorRef.current = onError;
    }, [onError]);
    react.useEffect(() => {
      onPageChangeRef.current = onPageChange;
    }, [onPageChange]);
    react.useEffect(() => {
      if (!containerRef.current) return;
      formRef.current = new CatchKitForm(containerRef.current, {
        formId,
        token,
        prefill,
        theme,
        autoHeight,
        height,
        baseUrl,
        onReady: (info) => onReadyRef.current?.(info),
        onSubmit: (data) => onSubmitRef.current?.(data),
        onSuccess: (r) => onSuccessRef.current?.(r),
        onError: (err) => onErrorRef.current?.(err),
        onPageChange: (page, total) => onPageChangeRef.current?.(page, total)
      });
      return () => {
        formRef.current?.destroy();
        formRef.current = null;
      };
    }, [token, formId]);
    react.useImperativeHandle(ref, () => ({
      prefill: (data) => formRef.current?.prefill(data),
      reset: () => formRef.current?.reset(),
      setTheme: (t) => formRef.current?.setTheme(t)
    }));
    return /* @__PURE__ */ jsxRuntime.jsx(
      "div",
      {
        ref: containerRef,
        style: { width: "100%", ...style ?? {} },
        className
      }
    );
  }
);

exports.FormEmbed = FormEmbed;
//# sourceMappingURL=form-react.cjs.map
//# sourceMappingURL=form-react.cjs.map