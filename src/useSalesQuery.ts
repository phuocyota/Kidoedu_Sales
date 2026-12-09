import { useEffect, useState } from 'react';
import { api } from './api';

type Result<T> = { data: T; error?: never } | { data?: never; error: string };

export function useSalesQuery<T>(path: string) {
  const [revision, setRevision] = useState(0);
  const [response, setResponse] = useState<{ path: string; revision: number; result: Result<T> }>();

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const data = await api<T>(path, { signal: controller.signal });
        if (!controller.signal.aborted) setResponse({ path, revision, result: { data } });
      } catch (err) {
        if (controller.signal.aborted) return;
        const error = err instanceof Error ? err.message : 'Không tải được dữ liệu.';
        setResponse({ path, revision, result: { error } });
      }
    }

    void load();
    return () => controller.abort();
  }, [path, revision]);

  const result = response?.path === path && response.revision === revision ? response.result : undefined;
  return {
    data: result?.data,
    error: result?.error,
    loading: !result,
    reload: () => setRevision((value) => value + 1),
  };
}
