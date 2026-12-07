// Pure render functions: data object -> DOM. No fetch, no localStorage access,
// no side effects beyond building/returning elements.

function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', `assets/icons/sprite.svg#ti-${name}`);
  svg.appendChild(use);
  return svg;
}

/** meta -> compact institutional header (title, program, version/date). */
export function renderHeader(procedure) {
  const el = document.createElement('div');
  el.className = 'app-header__inner';

  const iconWrap = document.createElement('div');
  iconWrap.className = 'app-header__icon';
  iconWrap.appendChild(icon('certificate'));

  const text = document.createElement('div');
  text.className = 'app-header__text';

  const title = document.createElement('h1');
  title.className = 'app-header__title';
  title.textContent = procedure.titulo;

  const meta = document.createElement('p');
  meta.className = 'app-header__meta';
  // The update date supersedes the creation date when present: readers care about freshness.
  const { programa, version, fecha, actualizacion } = procedure.meta;
  const dateLabel = actualizacion ? `actualizado ${actualizacion}` : fecha;
  meta.textContent = `${programa} · v${version} · ${dateLabel}`;

  text.append(title, meta);
  el.append(iconWrap, text);
  return el;
}

function progressLabel(completed, total) {
  return `${completed} de ${total} documentos`;
}

/** completed/total -> progress bar (label + proportional track). */
export function renderProgressBar(completed, total) {
  const el = document.createElement('div');
  el.className = 'progress-bar';
  el.setAttribute('role', 'progressbar');
  el.setAttribute('aria-valuemin', '0');
  el.setAttribute('aria-valuemax', String(total));
  el.setAttribute('aria-valuenow', String(completed));
  el.setAttribute('aria-label', 'Progreso del trámite');

  const label = document.createElement('p');
  label.className = 'progress-bar__label';
  label.textContent = progressLabel(completed, total);

  const track = document.createElement('div');
  track.className = 'progress-bar__track';
  const fill = document.createElement('div');
  fill.className = 'progress-bar__fill';
  fill.style.width = `${total ? (completed / total) * 100 : 0}%`;
  track.appendChild(fill);

  el.append(label, track);
  return el;
}

/** Updates an existing progress bar element in place to reflect new counts. */
export function updateProgressBar(el, completed, total) {
  el.setAttribute('aria-valuemax', String(total));
  el.setAttribute('aria-valuenow', String(completed));
  el.querySelector('.progress-bar__label').textContent = progressLabel(completed, total);
  el.querySelector('.progress-bar__fill').style.width = `${total ? (completed / total) * 100 : 0}%`;
}

function renderPrerequisito(prerrequisito) {
  const el = document.createElement('div');
  el.className = 'step-card__prerequisito';

  const text = document.createElement('p');
  text.textContent = prerrequisito.texto;
  el.appendChild(text);

  if (prerrequisito.enlace) {
    const link = document.createElement('a');
    link.className = 'step-card__prerequisito-link';
    link.href = prerrequisito.enlace;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';

    const label = document.createElement('span');
    label.textContent = prerrequisito.enlace_texto || 'Abrir enlace externo';

    link.append(label, icon('external-link'));
    el.appendChild(link);
  }

  return el;
}

function renderContenidoRequerido(items) {
  const el = document.createElement('div');
  el.className = 'step-card__contenido';

  const heading = document.createElement('h4');
  heading.className = 'step-card__subheading';
  heading.textContent = 'Contenido requerido';

  const list = document.createElement('ul');
  list.className = 'step-card__contenido-list';
  for (const item of items) {
    const li = document.createElement('li');
    li.textContent = item;
    list.appendChild(li);
  }

  el.append(heading, list);
  return el;
}

function renderRecursoButton(recurso) {
  const isPlantilla = recurso.tipo === 'plantilla';
  const link = document.createElement('a');
  link.className = `resource-btn resource-btn--${isPlantilla ? 'fill' : 'outline'}`;
  link.href = recurso.ruta;
  if (isPlantilla) {
    link.setAttribute('download', '');
  } else {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }

  const label = document.createElement('span');
  label.textContent = recurso.etiqueta;
  link.append(icon(isPlantilla ? 'download' : 'eye'), label);

  if (!isPlantilla) {
    return link;
  }

  const wrap = document.createElement('div');
  wrap.className = 'resource';
  const filename = document.createElement('span');
  filename.className = 'resource__filename';
  filename.textContent = recurso.ruta.split('/').pop();
  wrap.append(link, filename);
  return wrap;
}

function renderRecursos(recursos) {
  const el = document.createElement('div');
  el.className = 'step-card__recursos';
  for (const recurso of recursos) {
    el.appendChild(renderRecursoButton(recurso));
  }
  return el;
}

function renderStepCard(paso, isCompleted) {
  const li = document.createElement('li');
  li.className = 'step-card';
  li.dataset.step = String(paso.n);
  li.classList.toggle('step-card--done', isCompleted);

  const control = document.createElement('div');
  control.className = 'step-card__control';

  const checkboxId = `step-${paso.n}-toggle`;
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.id = checkboxId;
  checkbox.className = 'step-card__checkbox';
  checkbox.checked = isCompleted;
  checkbox.setAttribute('aria-label', `Paso ${paso.n}: ${paso.titulo}`);
  control.appendChild(checkbox);

  const body = document.createElement('div');
  body.className = 'step-card__body';

  const header = document.createElement('label');
  header.className = 'step-card__header';
  header.htmlFor = checkboxId;

  const number = document.createElement('span');
  number.className = 'step-card__number';
  number.textContent = `Paso ${paso.n}`;
  header.appendChild(number);

  const badge = document.createElement('span');
  badge.className = 'step-card__badge';
  badge.textContent = 'Completado';
  header.appendChild(badge);

  const title = document.createElement('h3');
  title.className = 'step-card__title';
  title.textContent = paso.titulo;

  const description = document.createElement('p');
  description.className = 'step-card__description';
  description.textContent = paso.descripcion;

  body.append(header, title, description);

  if (paso.prerrequisito) {
    body.appendChild(renderPrerequisito(paso.prerrequisito));
  }
  if (paso.contenido_requerido?.length) {
    body.appendChild(renderContenidoRequerido(paso.contenido_requerido));
  }
  if (paso.recursos?.length) {
    body.appendChild(renderRecursos(paso.recursos));
  }

  li.append(control, body);
  return li;
}

/** Syncs a step card's visual state (badge, strikethrough, checkbox) with isCompleted. */
export function setStepCardCompleted(cardEl, isCompleted) {
  cardEl.classList.toggle('step-card--done', isCompleted);
  const checkbox = cardEl.querySelector('.step-card__checkbox');
  if (checkbox) checkbox.checked = isCompleted;
}

/** pasos[] + completed step set -> ordered list of step cards. */
export function renderSteps(pasos, completedSteps) {
  const fragment = document.createDocumentFragment();
  const sorted = [...pasos].sort((a, b) => a.n - b.n);
  for (const paso of sorted) {
    fragment.appendChild(renderStepCard(paso, completedSteps.has(paso.n)));
  }
  return fragment;
}

/** envio + pasos -> final mailto block with the list of documents to attach. */
export function renderEnvio(envio, pasos) {
  const section = document.createElement('div');
  section.className = 'envio-block__inner';

  const title = document.createElement('h2');
  title.className = 'envio-block__title';
  title.textContent = 'Enviar el registro';

  // Composed here (not stored in data) so envio.email/envio.asunto stay defined
  // once, feeding both this sentence and the Gmail/mailto buttons below.
  const text = document.createElement('p');
  text.className = 'envio-block__text';
  text.append(`${envio.instruccion} `);
  const instruccionEmail = document.createElement('strong');
  instruccionEmail.textContent = envio.email;
  text.append(instruccionEmail, ' con el asunto ');
  const instruccionAsunto = document.createElement('strong');
  instruccionAsunto.textContent = envio.asunto;
  text.append(instruccionAsunto, '.');

  const attachments = document.createElement('div');
  attachments.className = 'envio-block__attachments';
  const attachmentsHeading = document.createElement('h3');
  attachmentsHeading.className = 'envio-block__subheading';
  attachmentsHeading.textContent = 'Documentos a adjuntar en el correo';
  const attachmentsList = document.createElement('ul');
  const archivos = [...pasos]
    .filter((paso) => paso.genera_documento)
    .sort((a, b) => a.n - b.n);
  for (const paso of archivos) {
    const li = document.createElement('li');
    li.textContent = paso.archivo;
    attachmentsList.appendChild(li);
  }
  attachments.append(attachmentsHeading, attachmentsList);

  const note = document.createElement('p');
  note.className = 'envio-block__note';
  note.textContent = 'El correo no adjunta los archivos automáticamente: agrégalos manualmente antes de enviarlo.';

  const actions = document.createElement('div');
  actions.className = 'envio-block__actions';

  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(envio.email)}&su=${encodeURIComponent(envio.asunto)}`;
  const mailtoUrl = `mailto:${envio.email}?subject=${encodeURIComponent(envio.asunto)}`;

  const gmailAction = document.createElement('div');
  gmailAction.className = 'envio-block__action';
  const gmailCta = document.createElement('a');
  gmailCta.className = 'envio-block__cta envio-block__cta--primary';
  gmailCta.href = gmailUrl;
  gmailCta.target = '_blank';
  gmailCta.rel = 'noopener noreferrer';
  gmailCta.textContent = 'Abrir en Gmail';
  const gmailHint = document.createElement('p');
  gmailHint.className = 'envio-block__cta-hint';
  gmailHint.textContent = 'Recomendado: funciona en el navegador, sin depender de una app instalada.';
  gmailAction.append(gmailCta, gmailHint);

  const mailtoAction = document.createElement('div');
  mailtoAction.className = 'envio-block__action';
  const mailtoCta = document.createElement('a');
  mailtoCta.className = 'envio-block__cta envio-block__cta--secondary';
  mailtoCta.href = mailtoUrl;
  mailtoCta.textContent = 'Abrir en mi aplicación de correo';
  const mailtoHint = document.createElement('p');
  mailtoHint.className = 'envio-block__cta-hint';
  mailtoHint.textContent = 'Si usas Outlook u otro cliente de correo instalado en tu computador.';
  mailtoAction.append(mailtoCta, mailtoHint);

  actions.append(gmailAction, mailtoAction);

  section.append(title, text, attachments, note, actions);
  return section;
}
