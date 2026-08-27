# Portal de Registro de Productos de Investigación

Sitio web estático que guía a los profesores del programa de Ingeniería de
Sistemas de la Universidad Mariana en el registro de productos de investigación
ante entidades externas. Actualmente cubre el registro de software ante la
Dirección Nacional de Derechos de Autor (DNDA).

## Cómo está organizado

- El contenido de cada trámite vive en un archivo JSON dentro de `data/`.
- La interfaz (guía + checklist) se genera automáticamente a partir de ese JSON.
- **Para actualizar el contenido no hace falta tocar código:** se edita el JSON.

## Editar el contenido de un trámite

1. Abre el archivo del trámite en `data/` (por ejemplo `data/registro-software.json`).
2. Modifica los textos, pasos o recursos que necesites. Respeta la estructura;
   el archivo `data/schema.json` define qué campos son válidos.
3. Si agregas un paso que genera un documento, usa la convención de nombres
   `N_NombreEnPascalCase.ext` (sin tildes, sin espacios). Ejemplo:
   `4_InformeTecnico.pdf`.
4. Coloca los archivos descargables en `templates/` (formatos oficiales) o
   `examples/` (documentos de muestra), y referencia su ruta en el JSON.
5. Actualiza la versión y la fecha en el bloque `meta` del JSON.

## Agregar un trámite nuevo

1. Crea `data/mi-nuevo-tramite.json` siguiendo la misma estructura.
2. Regístralo en `data/procedures.json`.
3. Añade sus archivos a `templates/`/`examples/`.

No se toca código en ninguno de estos casos.

## Probar en local

Requiere servir por HTTP (abrir el archivo directamente no funciona):

```bash
python -m http.server 8000
```

Luego abre http://localhost:8000 en el navegador.

## Publicar

El sitio se publica solo mediante GitHub Pages al hacer push a la rama
configurada. No hay proceso de compilación.

## Responsables

- Líder de investigación del programa: John Erick Ortiz Guzmán
- Líder del grupo GISMAR: Giovanni Hernández
