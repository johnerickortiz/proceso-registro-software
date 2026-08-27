// localStorage read/write, keyed by procedure id. No DOM access, no fetch.

const STORAGE_PREFIX = 'um-registro-progress:';

function storageKey(procedureId) {
  return `${STORAGE_PREFIX}${procedureId}`;
}

/** @returns {Set<number>} completed step numbers for a procedure */
export function getCompletedSteps(procedureId) {
  try {
    const raw = localStorage.getItem(storageKey(procedureId));
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    // Corrupted or blocked storage (e.g. private browsing): treat as empty.
    return new Set();
  }
}

export function isStepCompleted(procedureId, stepNumber) {
  return getCompletedSteps(procedureId).has(stepNumber);
}

export function setStepCompleted(procedureId, stepNumber, completed) {
  const steps = getCompletedSteps(procedureId);
  if (completed) {
    steps.add(stepNumber);
  } else {
    steps.delete(stepNumber);
  }
  try {
    localStorage.setItem(storageKey(procedureId), JSON.stringify([...steps]));
  } catch {
    // Storage unavailable: progress just won't persist across reloads.
  }
  return steps;
}

export function getProgressCount(procedureId, totalSteps) {
  return { completed: getCompletedSteps(procedureId).size, total: totalSteps };
}
