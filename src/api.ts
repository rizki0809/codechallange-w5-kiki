import catalogData from "./data/catalog.json";
import type { Catalog } from "./types";

const LATENCY_MS = 300;

/** Simulates a network request for the catalog JSON. */
export function fetchCatalog(signal?: AbortSignal): Promise<Catalog> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve(catalogData as Catalog), LATENCY_MS);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });
}
