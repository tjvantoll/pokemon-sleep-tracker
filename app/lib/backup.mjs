const FORMAT = 'pokemon-sleep-tracker';
const VERSION = 1;

/** @typedef {{ caught: Record<string, boolean>, discovered: Record<string, boolean> }} Progress */

/** @param {unknown} value @returns {value is Record<string, unknown>} */
function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/** @param {unknown} value @returns {Record<string, boolean>} */
function readFlags(value) {
  if (!isRecord(value)) throw new Error('The backup is missing its progress data.');
  return Object.fromEntries(Object.entries(value).map(([id, flag]) => {
    if (typeof flag !== 'boolean') throw new Error('The backup contains invalid progress values.');
    return [id, flag];
  }));
}

/** @param {Progress} progress */
export function serializeBackup(progress) {
  return JSON.stringify({ format: FORMAT, version: VERSION, progress }, null, 2);
}

/** @param {string} contents @returns {Progress} */
export function parseBackup(contents) {
  const data = JSON.parse(contents);
  if (!isRecord(data)) throw new Error('This is not a Pokémon Sleep Tracker backup.');
  let progress = data;
  if ('format' in data || 'version' in data) {
    if (data.format !== FORMAT || data.version !== VERSION) throw new Error('This backup format or version is not supported.');
    if (!isRecord(data.progress)) throw new Error('The backup is missing its progress data.');
    progress = data.progress;
  }
  // Accept the raw progress object from older versions of the tracker as well.
  return { caught: readFlags(progress.caught), discovered: readFlags(progress.discovered) };
}
