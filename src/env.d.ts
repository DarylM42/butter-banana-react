/// <reference types="vite/client" />

// Tells TypeScript which VITE_ variables exist (values live in .env.local)
interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_PUBLISHABLE_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}