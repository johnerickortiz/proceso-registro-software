// fetch + parse + structural validation of procedure data. No DOM access.
// Hand-written validation (not a full JSON Schema engine) to stay dependency-free;
// mirrors the `required` fields in data/schema.json.

class ProcedureValidationError extends Error {}

function assert(condition, message) {
  if (!condition) throw new ProcedureValidationError(message);
}

function validateProcedure(data, sourcePath) {
  assert(data && typeof data === 'object', `${sourcePath}: el JSON no es un objeto.`);
  for (const field of ['id', 'titulo', 'descripcion', 'meta', 'envio', 'pasos']) {
    assert(field in data, `${sourcePath}: falta el campo requerido "${field}".`);
  }

  const { meta, envio, pasos } = data;
  for (const field of ['programa', 'responsables', 'version', 'fecha']) {
    assert(field in meta, `${sourcePath}: meta.${field} es requerido.`);
  }
  for (const field of ['email', 'asunto', 'instruccion']) {
    assert(field in envio, `${sourcePath}: envio.${field} es requerido.`);
  }

  assert(Array.isArray(pasos) && pasos.length > 0, `${sourcePath}: pasos debe ser un arreglo no vacío.`);
  pasos.forEach((paso, i) => {
    for (const field of ['n', 'titulo', 'descripcion', 'genera_documento']) {
      assert(field in paso, `${sourcePath}: pasos[${i}] falta el campo requerido "${field}".`);
    }
    if (paso.genera_documento === true) {
      assert('archivo' in paso, `${sourcePath}: pasos[${i}] tiene genera_documento=true pero falta "archivo".`);
    }
  });

  return data;
}

async function fetchJson(path) {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`No se pudo cargar ${path} (HTTP ${response.status}).`);
  }
  return response.json();
}

/** Loads and validates a single procedure JSON file. */
export async function loadProcedure(path) {
  const data = await fetchJson(path);
  return validateProcedure(data, path);
}

/** Loads the procedure index (data/procedures.json). */
export async function loadProcedureIndex(path = 'data/procedures.json') {
  const data = await fetchJson(path);
  assert(Array.isArray(data.procedures) && data.procedures.length > 0,
    `${path}: procedures debe ser un arreglo no vacío.`);
  return data.procedures;
}
