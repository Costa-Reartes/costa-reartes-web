export interface PublicConfig {
  backendUrl: string;
  googleClientId: string;
}

let cached: PublicConfig | null = null;
let inflight: Promise<PublicConfig> | null = null;

/**
 * Configuración pública resuelta en runtime desde el Route Handler `/api/config`
 * (no se inlinea en build time). Cacheada por sesión de pestaña.
 */
export async function getPublicConfig(): Promise<PublicConfig> {
  if (cached) return cached;
  if (inflight) return inflight;

  inflight = fetch("/api/config")
    .then((res) => res.json())
    .then((data: PublicConfig) => {
      cached = data;
      inflight = null;
      return data;
    })
    .catch((err) => {
      inflight = null;
      throw err;
    });

  return inflight;
}

export async function getBackendUrl(): Promise<string> {
  return (await getPublicConfig()).backendUrl;
}
