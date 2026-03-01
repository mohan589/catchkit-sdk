import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    form: "src/form.ts",
    react: "src/react.tsx",
    "form-react": "src/form-react.tsx",
    "form-builder": "src/form-builder.ts",
    "form-builder-react": "src/form-builder-react.tsx",
  },
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  splitting: false,
  external: ["react", "react-dom"],
  esbuildOptions(options) {
    options.jsx = "automatic";
  },
});
