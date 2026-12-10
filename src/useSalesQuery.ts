import { useEffect, useState } from 'react';
import { ApiError, api } from './api';

type Result<T> = { data: T; error?: never } | { data?: never; error: string };

export function useSalesQuery<T>(path: string | null, authenticated = true) {
  const [revision, setRevision] = useState(0);
  const [response, setResponse] = useState<{ path: string; revision: number; result: Result<T> }>();

  useEffect(() => {
    if (path === null) return;
    const requestPath = path;
    const controller = new AbortController();

    async function load() {
      try {
        const data = await api<T>(requestPath, { signal: controller.signal }, { authenticated });
        if (!controller.signal.aborted) setResponse({ path: requestPath, revision, result: { data } });
      } catch (err) {
        if (controller.signal.aborted) return;
        const error = err instanceof ApiError ? err.message : 'Không tải được dữ liệu.';
        setResponse({ path: requestPath, revision, result: { error } });
      }
    }

    void load();
    return () => controller.abort();
  }, [path, revision, authenticated]);

  const result = response?.path === path && response.revision === revision ? response.result : undefined;
  return {
    data: result?.data,
    error: result?.error,
    loading: path !== null && !result,
    reload: () => setRevision((value) => value + 1),
  };
}
