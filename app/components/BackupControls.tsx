'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import { parseBackup, serializeBackup } from '../lib/backup.mjs';
import { replaceProgress, type Progress } from '../lib/progress';

export function BackupControls({ progress }: { progress: Progress }) {
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);

  function exportProgress() {
    const blob = new Blob([serializeBackup(progress)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pokemon-sleep-tracker-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setError(false);
    setMessage('Backup exported.');
  }

  async function importProgress(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const imported = parseBackup(await file.text());
      const caught = Object.values(imported.caught).filter(Boolean).length;
      const discovered = Object.values(imported.discovered).filter(Boolean).length;
      if (!window.confirm(`Replace your current progress with this backup?\n\n${caught} Pokémon caught, ${discovered} sleep styles discovered.\n\nThis will overwrite your current progress.`)) return;
      const saved = replaceProgress(imported);
      setError(!saved);
      setMessage(saved ? 'Progress imported.' : 'Progress imported for this session, but the browser could not save it.');
    } catch {
      setError(true);
      setMessage('Unable to import this file. Choose a valid Pokémon Sleep Tracker JSON backup.');
    }
  }

  return <div className="backup-controls">
    <div className="backup-buttons">
      <button type="button" onClick={exportProgress}>Export progress</button>
      <button type="button" onClick={() => input.current?.click()}>Import progress</button>
      <input ref={input} type="file" accept=".json,application/json" hidden onChange={importProgress} />
    </div>
    {message && <small role="status" className={error ? 'backup-error' : ''}>{message}</small>}
  </div>;
}
