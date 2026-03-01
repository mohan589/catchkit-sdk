# @catchkit/sdk

Embed CatchKit forms and email builders inside your product — with CSS isolation, theming, pre-fill, and JavaScript callbacks.

## Installation

```bash
npm install @catchkit/sdk
# or
yarn add @catchkit/sdk
# or
pnpm add @catchkit/sdk
```

No CDN script or build step required for npm users. For vanilla HTML sites, use the CDN instead:

```html
<script src="https://catchkit.online/catchkit-embed.js"></script>
```

---

## Form Embed

Let your users fill out and submit a CatchKit form inside your product — fully isolated in an iframe.

### Vanilla JS

`CatchKitForm` accepts a CSS selector string **or** an `HTMLElement` as the first argument.

```js
import { CatchKitForm } from "@catchkit/sdk/form";

const form = new CatchKitForm("#my-container", {
  formId: "contact-form",
  theme: { primaryColor: "#0ea5e9" },
  prefill: { email: currentUser.email },
  onReady: (info) => console.log(`Form loaded — ${info.totalSteps} steps`),
  onSuccess: (r) => console.log("Submitted:", r.submissionId),
  onError: (e) => console.error(e.message),
});

// Methods
form.prefill({ name: "Jane" });           // update field values
form.setTheme({ primaryColor: "#8b5cf6" }); // update theme at runtime
form.reset();                               // clear all values + go to page 1
form.destroy();                             // remove iframe + cleanup
```

### React / Next.js

```tsx
import { FormEmbed } from "@catchkit/sdk/react-form";

function MyPage() {
  return (
    <FormEmbed
      formId="contact-form"
      theme={{ primaryColor: "#0ea5e9" }}
      prefill={{ email: user.email }}
      onSuccess={(r) => toast.success("Submitted!")}
    />
  );
}
```

**With imperative handle (prefill / reset / setTheme at runtime):**

```tsx
import { useRef } from "react";
import { FormEmbed, FormEmbedHandle } from "@catchkit/sdk/react-form";

function MyPage() {
  const formRef = useRef<FormEmbedHandle>(null);

  return (
    <>
      <FormEmbed ref={formRef} formId="contact-form" />
      <button onClick={() => formRef.current?.prefill({ name: "Jane" })}>
        Pre-fill
      </button>
      <button onClick={() => formRef.current?.setTheme({ primaryColor: "#f59e0b" })}>
        Change theme
      </button>
      <button onClick={() => formRef.current?.reset()}>Reset</button>
    </>
  );
}
```

### Options (`CatchKitFormOptions`)

| Option | Type | Default | Description |
|---|---|---|---|
| `formId` | `string` | — | Public form slug or ID (**required**) |
| `token` | `string` | — | Embed JWT for private/enterprise forms |
| `prefill` | `Record<string, unknown>` | — | Initial field values |
| `theme` | `FormTheme` | — | Visual theme overrides |
| `autoHeight` | `boolean` | `true` | Auto-resize iframe to form content |
| `height` | `string` | — | Fixed height, e.g. `"600px"` (only when `autoHeight: false`) |
| `onReady` | `(info: FormReadyInfo) => void` | — | Form loaded and ready |
| `onSubmit` | `(data: Record<string, unknown>) => void` | — | Before API call |
| `onSuccess` | `(r: { submissionId: string }) => void` | — | After successful submission |
| `onError` | `(e: { code: string; message: string }) => void` | — | On submission error |
| `onPageChange` | `(page: number, total: number) => void` | — | Multi-step page navigation |
| `baseUrl` | `string` | `https://catchkit.online` | Override for self-hosted or local dev |

### `FormReadyInfo`

Passed to the `onReady` callback once the form iframe is fully loaded.

| Property | Type | Description |
|---|---|---|
| `formId` | `string` | The form's ID |
| `slug` | `string` | The form's public slug |
| `totalSteps` | `number` | Number of pages in a multi-step form |
| `fieldCount` | `number` | Total number of fields |

### `FormTheme`

| Property | Type | Description |
|---|---|---|
| `primaryColor` | `string` | Button/accent colour |
| `fontFamily` | `string` | Font applied to all form text |
| `borderRadius` | `string` | Input/button radius, e.g. `"8px"` |
| `submitText` | `string` | Override submit button label |

---

## Email Builder Embed

Let your users create and edit email templates inside your product.

### Vanilla JS

```js
import { HookCatchEmailBuilder } from "@catchkit/sdk";

const builder = new HookCatchEmailBuilder(containerEl, {
  token: "eyJ...",                          // from POST /api/sdk/embed-sessions
  templateData: myExistingTemplate,         // optional — pre-load a template
  theme: { primaryColor: "#0ea5e9" },
  onSave: (data) => console.log("Saved:", data),
  onChange: (data) => console.log("Changed:", data),
  onExport: ({ html, json }) => downloadFile(html),
});

// Methods
builder.save();                             // trigger save from host
builder.reset();                            // clear editor to blank state
builder.loadTemplate(templateData);         // load a new template at runtime
builder.setTheme({ primaryColor: "#8b5cf6" }); // update theme at runtime
builder.destroy();                          // remove iframe + cleanup
```

### React / Next.js

```tsx
import { EmailBuilderEmbed } from "@catchkit/sdk/react";

<EmailBuilderEmbed
  token="eyJ..."
  templateData={myTemplate}
  theme={{ primaryColor: "#0ea5e9" }}
  onSave={(data) => console.log("Saved:", data)}
  onChange={(data) => console.log("Changed:", data)}
  onExport={({ html }) => downloadFile(html)}
  style={{ height: 700 }}
/>
```

**With imperative handle (save / reset / loadTemplate / setTheme at runtime):**

```tsx
import { useRef } from "react";
import { EmailBuilderEmbed, EmailBuilderEmbedHandle } from "@catchkit/sdk/react";

function MyPage() {
  const builderRef = useRef<EmailBuilderEmbedHandle>(null);

  return (
    <>
      <EmailBuilderEmbed ref={builderRef} token="eyJ..." />
      <button onClick={() => builderRef.current?.save()}>Save</button>
      <button onClick={() => builderRef.current?.reset()}>Reset</button>
      <button onClick={() => builderRef.current?.loadTemplate(myTemplate)}>
        Load template
      </button>
      <button onClick={() => builderRef.current?.setTheme({ primaryColor: "#f59e0b" })}>
        Change theme
      </button>
    </>
  );
}
```

### Options (`HookCatchEmailBuilderOptions`)

| Option | Type | Default | Description |
|---|---|---|---|
| `token` | `string` | — | Short-lived embed JWT (**required**) |
| `templateData` | `TemplateData` | — | Initial template to load into the editor |
| `theme` | `{ primaryColor?: string }` | — | Visual theme overrides |
| `onSave` | `(data: TemplateData) => void` | — | Called when the user saves |
| `onChange` | `(data: TemplateData) => void` | — | Called on every content change |
| `onExport` | `(data: { html: string; json: unknown }) => void` | — | Called when the user exports |
| `baseUrl` | `string` | `https://catchkit.online` | Override for self-hosted or local dev |

### `TemplateData`

The shape of template data passed to/from the editor.

| Property | Type | Description |
|---|---|---|
| `blocks` | `unknown[]` | Email block tree |
| `settings` | `Record<string, unknown>` | Email-level settings (subject, preview text, etc.) |
| `design` | `Record<string, unknown>` | Global design tokens (colours, fonts, spacing) |

---

## Getting an Embed Token

For private or themed embeds, generate a short-lived JWT server-side:

```js
// Server-side (Node.js / Next.js API route)
const res = await fetch("https://api.catchkit.online/api/sdk/embed-sessions", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    sdk_key: process.env.CATCHKIT_SDK_KEY,
    sdk_secret: process.env.CATCHKIT_SDK_SECRET,
    end_user: { id: user.id, email: user.email },
    form_slug: "contact-form",   // omit for email builder
    prefill: { email: user.email },
    theme: { primaryColor: "#0ea5e9" },
  }),
});
const { token } = await res.json();
```

Never expose `sdk_secret` in the browser. Pass the token to the frontend instead.

---

## Local Development

Override the base URL before loading the SDK:

```js
import { CatchKitForm } from "@catchkit/sdk/form";

const form = new CatchKitForm("#container", {
  formId: "contact-form",
  baseUrl: "http://localhost:3000",
});
```

Add `http://localhost:PORT` to your embed token's Allowed Origins in the CatchKit dashboard.

---

## Links

- [Dashboard](https://catchkit.online)
- [GitHub](https://github.com/mohan589/catchkitcli)
