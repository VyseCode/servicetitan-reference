"use client";

import { createElement, useCallback, useEffect, useState } from "react";

export function useApiData<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  const reload = useCallback(() => {
    setLoading(true);
    setError("");
    setVersion((value) => value + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch(path, { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to load records.");
        return (await response.json()) as T;
      })
      .then((result) => setData(result))
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : "Unable to load records.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [path, version]);

  return { data, loading, error, reload };
}

export async function requestJson<T>(path: string, method: "POST" | "PATCH", body: unknown) {
  const response = await fetch(path, {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const payload = (await response.json()) as T | { error?: string };
  if (!response.ok) {
    throw new Error(
      typeof payload === "object" && payload && "error" in payload
        ? payload.error ?? "Request could not be completed."
        : "Request could not be completed.",
    );
  }
  return payload as T;
}

export function useNotice() {
  const [notice, setNotice] = useState("");
  const notify = useCallback((message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3200);
  }, []);
  return {
    notify,
    notice: notice
      ? createElement("div", { className: "toast", role: "status" }, notice)
      : null,
  };
}
