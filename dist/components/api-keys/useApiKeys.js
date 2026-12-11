"use client";
import { useCallback, useEffect, useState } from "react";
async function readError(response, fallback) {
  const body = await response.json().catch(() => null);
  return typeof body?.error === "string" && body.error ? body.error : fallback;
}
function useApiKeys(api, enabled = true) {
  const [state, setState] = useState({ status: "loading" });
  const load = useCallback(async () => {
    try {
      const response = await fetch(api, { cache: "no-store" });
      if (response.status === 404) return setState({ status: "off" });
      if (!response.ok) return setState({ status: "error", message: await readError(response, "\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F\u3002") });
      setState({ status: "ready", data: await response.json() });
    } catch {
      setState({ status: "error", message: "\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F\u3002" });
    }
  }, [api]);
  useEffect(() => {
    if (!enabled) return;
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [enabled, load]);
  const issue = useCallback(async (input) => {
    try {
      const response = await fetch(api, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) });
      if (!response.ok) return { error: await readError(response, "\u767A\u884C\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002") };
      const body = await response.json();
      void load();
      return { key: body.key };
    } catch {
      return { error: "\u767A\u884C\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002" };
    }
  }, [api, load]);
  const revoke = useCallback(async (id) => {
    try {
      const response = await fetch(`${api}/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!response.ok) return readError(response, "\u6B62\u3081\u3089\u308C\u307E\u305B\u3093\u3067\u3057\u305F\u3002");
      void load();
      return null;
    } catch {
      return "\u6B62\u3081\u3089\u308C\u307E\u305B\u3093\u3067\u3057\u305F\u3002";
    }
  }, [api, load]);
  return { state, issue, revoke, reload: load };
}
export {
  useApiKeys
};
//# sourceMappingURL=useApiKeys.js.map