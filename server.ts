import { createRequestHandler, RouterContextProvider } from "react-router";
import * as serverBuild from "virtual:react-router/server-build";

import { createAppLoadContext } from "./app/lib/context";

/** Oxygen module Worker: one request in, one Response out. */
export default {
  async fetch(request: Request, env: Env, executionContext: ExecutionContext): Promise<Response> {
    try {
      const handleRequest = createRequestHandler(serverBuild, import.meta.env.MODE);
      const context = await createAppLoadContext(env, executionContext, new RouterContextProvider());
      return await handleRequest(request, context);
    } catch (error) {
      console.error(error);
      return new Response("An unexpected error occurred", { status: 500 });
    }
  },
};
