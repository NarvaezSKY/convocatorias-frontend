export const BACKEND_URL = import.meta.env.MODE === "development"
  ? (import.meta.env.VITE_API_URL_DEV || "http://localhost:3000/api")
  : (import.meta.env.VITE_API_URL_PROD || "https://convocatorias-api.vercel.app/api");
