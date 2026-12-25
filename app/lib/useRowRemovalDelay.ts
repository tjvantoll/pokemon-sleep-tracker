import { useEffect, useState } from 'react';

const ROW_REMOVAL_DELAY_MS = 350;

// Keep a row visible briefly after a local edit makes it fail the progress filter.
export function useRowRemovalDelay(scope: string) {
  const [pendingRows, setPendingRows] = useState(() => new Map<string, { scope: string; expires: number }>());

  useEffect(() => {
    if (!pendingRows.size) return;
    const nextRemoval = Math.min(...Array.from(pendingRows.values(), row => row.expires));
    const timer = window.setTimeout(() => {
      const now = Date.now();
      setPendingRows(rows => new Map([...rows].filter(([, row]) => row.expires > now)));
    }, Math.max(0, nextRemoval - Date.now()));
    return () => window.clearTimeout(timer);
  }, [pendingRows]);

  function setRetained(key: string, retain: boolean) {
    const expires = Date.now() + ROW_REMOVAL_DELAY_MS;
    setPendingRows(rows => {
      if (!retain && !rows.has(key)) return rows;
      const next = new Map(rows);
      if (retain) next.set(key, { scope, expires });
      else next.delete(key);
      return next;
    });
  }

  return {
    isRetained: (key: string) => pendingRows.get(key)?.scope === scope,
    setRetained,
  };
}
