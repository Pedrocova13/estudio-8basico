# Estudio 8°

App web (PWA, React + Vite + TypeScript, sin backend) para estudiar 8° básico: calendario de evaluaciones, resúmenes, práctica, tarjetas (Leitner), simulacros con nota 1–7 y datos de Google Classroom.

- Comandos: `npm run dev`, `npm test`, `npm run build`, `npm run iconos`.
- Contenido de estudio: `src/contenido/<asignatura>.ts` (resumen + preguntas + tarjetas) y se registra en `src/contenido/index.ts`. `npm test` valida ids únicos y respuestas.
- Datos de Classroom: `public/data/classroom.json`. Para actualizarlo, seguir `SINCRONIZAR.md`.
- Es el curso de Pedro: su Classroom es de uso libre. No tocar nada de Tomás.
- El contenido es una base general; si no coincide con lo que enseña el profesor, manda el profesor.
