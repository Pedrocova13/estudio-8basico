# Sincronizar con Classroom

La app lee `public/data/classroom.json`. Ese archivo no se llena solo: hay que correr la sincronización (la hace Claude con el navegador, o se puede pegar el calendario a mano en la app).

Dicho de forma directa: **no usa la API oficial de Google Classroom** (pide crear un proyecto en Google Cloud y que el colegio permita apps externas). Lee la página de Classroom con la sesión ya iniciada de Pedro.

## Formato de `classroom.json`

```json
{
  "actualizado": "2027-03-15T10:30:00.000Z",
  "curso": "8°B",
  "clases": [
    { "id": "ODQ2…", "nombre": "8°B - Matemática",
      "items": [
        { "tipo": "tarea", "titulo": "Guía 3", "tema": "Unidad 1", "fecha": "2027-03-20" },
        { "tipo": "material", "titulo": "Presentación potencias", "tema": "Unidad 1", "fecha": "2027-03-10" }
      ] }
  ],
  "evaluaciones": [
    { "fecha": "2027-03-25", "asignatura": "Matemática", "titulo": "Prueba unidad 1", "contenidos": "Enteros y potencias" }
  ]
}
```

- `fecha` es la entrega en las tareas y la publicación en los materiales.
- `evaluaciones` es el calendario de evaluaciones del colegio. Si una tarea de Classroom tiene "prueba", "control", "evaluación", etc. en el título y fecha de entrega, la app también la cuenta como evaluación.
- La asignatura se deduce del nombre de la clase ("8°B - Matemática" → Matemática).

## Pasos (para Claude)

1. Con el navegador abierto en la cuenta de Pedro, entrar a `https://classroom.google.com` y sacar los enlaces de clases (`a[href*="/c/"]`).
2. Por cada clase: abrir `https://classroom.google.com/u/<n>/w/<idClase>/t/all`, **esperar a que el título incluya el nombre de la clase** (a veces tarda o no carga: recargar) y ejecutar el contenido de `scripts/extraer-classroom.cjs` seguido de `await extraer()` con `javascript_tool`. Devuelve `{id, nombre, items}`.
3. Armar `classroom.json` con `actualizado` = ahora, `curso` = "8°B" y las clases. Conservar `evaluaciones` si no hay una fuente nueva.
4. Calendario de evaluaciones: buscar la publicación o documento del colegio (Jefatura u otra clase) y pasarlo a `evaluaciones`. Si Pedro lo pega en la app (Calendario → Importar), no hace falta.
5. Comprobar con `npm test` y `npm run build`, y abrir la app: **Más** muestra la última sincronización.
6. Publicar de nuevo el sitio para que el archivo llegue al teléfono (el service worker pide `/data/*` a la red primero, así que no hace falta recompilar nada más).

## Lo que no está comprobado

- `parsearLineas` (lee el texto de la página) tiene pruebas con texto real de un Classroom de 7°B.
- `extraer` (abre "Ver más" y lee la página) **no se ha probado en vivo**: Classroom dejó de cargar el "Trabajo de clase" durante el desarrollo. Probarlo con las clases de 8°B cuando existan y corregir lo que haga falta.
- No se sabe cómo muestra Classroom las tareas ya entregadas; el parser ignora la etiqueta ("Tarea"/"Material") y usa el icono, para no perderlas.

## Publicación y acceso (Cloudflare Pages: mejorestudio.pages.dev)

- Publicar: `npm run build` y `npx wrangler pages deploy --branch main` (usa `wrangler.jsonc`, carpeta `dist` y `functions/`).
- El acceso lo controla `functions/_middleware.ts`: solo entra quien inicia sesión con Google y tiene un correo de `CORREOS_PERMITIDOS`. Si falta `GOOGLE_CLIENT_ID`, `SESSION_SECRET` o `CORREOS_PERMITIDOS`, **no entra nadie**.
- Variables (Cloudflare → Workers y Pages → mejorestudio → Configuración, o `wrangler pages secret put NOMBRE --project-name mejorestudio`):
  - `GOOGLE_CLIENT_ID`: ID de cliente OAuth «Aplicación web» de Google Cloud, con origen JavaScript autorizado `https://mejorestudio.pages.dev`.
  - `CORREOS_PERMITIDOS`: dominios o correos separados por comas (ej. `alumno.csb.cl`).
  - `SESSION_SECRET`: texto aleatorio largo (ya cargado).
- Límite: el candado protege la primera descarga. Quien ya instaló la app puede abrirla sin conexión desde su copia local.
