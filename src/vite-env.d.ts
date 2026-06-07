/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ANTHROPIC_API_KEY: string;
  readonly VITE_ANTHROPIC_MODEL: string;
  readonly VITE_ALLOW_TEST_BYPASS: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
