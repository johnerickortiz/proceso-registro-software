// Orchestrator: load -> validate -> render -> wire progress.
import { loadProcedure, loadProcedureIndex } from './loader.js';
import { renderHeader, renderSteps, renderProgressBar, updateProgressBar, setStepCardCompleted, renderEnvio } from './render.js';
import { getCompletedSteps, setStepCompleted } from './progress.js';

function showError(message) {
  const errorEl = document.getElementById('app-error');
  errorEl.textContent = message;
  errorEl.hidden = false;
}

function wireStepToggles(stepsEl, progressBarEl, procedure, totalSteps) {
  stepsEl.addEventListener('change', (event) => {
    const checkbox = event.target;
    if (!checkbox.classList.contains('step-card__checkbox')) return;

    const card = checkbox.closest('.step-card');
    const stepNumber = Number(card.dataset.step);
    const completedSteps = setStepCompleted(procedure.id, stepNumber, checkbox.checked);

    setStepCardCompleted(card, checkbox.checked);
    updateProgressBar(progressBarEl, completedSteps.size, totalSteps);
  });
}

async function init() {
  const headerEl = document.getElementById('app-header');
  const progressEl = document.getElementById('progress-section');
  const stepsEl = document.getElementById('steps-list');
  const envioEl = document.getElementById('envio-section');

  let procedure;
  try {
    // Go through the index so a second procedure never requires touching this file.
    const [{ archivo }] = await loadProcedureIndex();
    procedure = await loadProcedure(archivo);
  } catch (err) {
    console.error('Error al cargar el trámite:', err);
    showError('No se pudo cargar la guía del trámite. Intenta recargar la página.');
    return;
  }

  headerEl.appendChild(renderHeader(procedure));

  const totalSteps = procedure.pasos.length;
  const completedSteps = getCompletedSteps(procedure.id);

  const progressBar = renderProgressBar(completedSteps.size, totalSteps);
  progressEl.appendChild(progressBar);

  stepsEl.appendChild(renderSteps(procedure.pasos, completedSteps));

  wireStepToggles(stepsEl, progressBar, procedure, totalSteps);

  envioEl.appendChild(renderEnvio(procedure.envio, procedure.pasos));
}

init();
