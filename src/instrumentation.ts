import type { Instrumentation } from "next";
// Fixed categories only. No raw exception, user, path, query, headers or body.
export const onRequestError: Instrumentation.onRequestError = (
  _error,
  _request,
  context,
) => {
  console.error("urdugo.request_failed", {
    kind: context.routeType,
    router: context.routerKind,
  });
};
