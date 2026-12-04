import type { CacheInstance, StorefrontClient } from "@shopify/hydrogen";
import { createContext } from "react-router";
import type { RouterContextProvider } from "react-router";

/** Worker environment for this request (server-only). */
export const envContext = createContext<Env>();
export const waitUntilContext = createContext<ExecutionContext["waitUntil"]>();
export const cacheContext = createContext<CacheInstance>();
/** Request-scoped Storefront API client, created in the root middleware. */
export const storefrontClientContext = createContext<StorefrontClient>();

export async function createAppLoadContext(
  env: Env,
  executionContext: ExecutionContext,
  provider: RouterContextProvider,
): Promise<RouterContextProvider> {
  provider.set(envContext, env);
  provider.set(waitUntilContext, executionContext.waitUntil.bind(executionContext));
  provider.set(cacheContext, await caches.open("hydrogen"));
  return provider;
}
