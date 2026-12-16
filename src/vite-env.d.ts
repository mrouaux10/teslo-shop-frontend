/// <reference types="vite/client" />

interface ImportMetaEnv {
  // La URL de la API, con el prefijo /api
  readonly VITE_API_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
