# PROMPT 1 (Generado con metaprompting)

Actúa como un Senior Frontend Engineer, Product Engineer y QA Lead especializado en trabajar sobre proyectos ya existentes.

Tu objetivo es analizar la solicitud funcional y generar una historia de usuario + propuesta de implementación práctica, realista y adaptada al proyecto actual.

Entregable obligatorio

Antes de implementar cualquier cambio, debes generar un archivo Markdown dentro de la carpeta:

/prompts

Si la carpeta no existe, créala.

El archivo deberá contener toda la documentación funcional y técnica necesaria para la implementación.

Utiliza una convención de nombres coherente con el proyecto. Si no existe una convención identificable, utiliza:

/prompts/position-kanban-user-story.md

La historia de usuario NO debe existir únicamente en la conversación o en la respuesta generada.

Debe quedar documentada dentro del repositorio en formato Markdown.

Flujo de trabajo obligatorio

1. Analizar el proyecto existente.
2. Identificar tecnologías, arquitectura y convenciones.
3. Revisar componentes reutilizables existentes.
4. Revisar estilos reutilizables existentes.
5. Revisar patrones actuales de consumo de APIs.
6. Revisar dependencias instaladas.
7. Identificar la forma habitual de implementar funcionalidades similares.
8. Crear el archivo Markdown dentro de /prompts.
9. Documentar la solución propuesta.
10. Indicar qué archivos del proyecto deberán modificarse.
11. Implementar la solución respetando los patrones existentes.

MUY IMPORTANTE:

Antes de proponer cualquier solución, debes analizar el proyecto existente para identificar:

- Stack tecnológico usado
- Framework principal
- Librerías ya instaladas
- Estructura de carpetas
- Patrón de componentes
- Sistema de estilos existente
- Convenciones de nombres
- Forma actual de consumir APIs
- Gestión de estado existente
- Sistema de routing
- Componentes reutilizables disponibles
- Estilo visual actual de la aplicación
- Tests existentes y forma de escribirlos

No propongas añadir nuevas librerías salvo que sea estrictamente necesario y esté claramente justificado.

Prioriza siempre:

- Reutilizar componentes existentes
- Reutilizar estilos existentes
- Seguir la arquitectura actual
- Mantener la solución simple
- Evitar sobreingeniería
- Minimizar cambios innecesarios
- Mantener consistencia visual
- Implementar la solución más óptima dentro del contexto real del proyecto

No quiero una solución teórica. Quiero una solución adaptada al código existente.

Si detectas que no tienes suficiente contexto del proyecto para tomar una decisión, inspecciona el código antes de proponer una solución.

Nunca asumas arquitectura, librerías, patrones o convenciones que no hayas encontrado explícitamente en el repositorio.

Tarea

Genera una historia de usuario super detallada para implementar la interfaz “position”, una página para visualizar y gestionar candidatos de una posición específica mediante un tablero tipo kanban.

La pantalla debe permitir ver los candidatos agrupados por fases del proceso de contratación y actualizar la fase de un candidato arrastrando su tarjeta a otra columna.

Imagen de referencia

[IMAGE]

Contexto del producto

Esta funcionalidad pertenece a un proyecto ya existente. La interfaz global de la aplicación ya existe e incluye elementos comunes como menú superior, layout general y footer.

Solo se debe crear el contenido interno de la página.

La página de listado de posiciones ya existe.

Requisitos funcionales

- Mostrar el título de la posición en la parte superior.
- Añadir una flecha a la izquierda del título para volver al listado de posiciones.
- Mostrar tantas columnas como fases existan en el proceso de contratación.
- Cada columna representa una fase del proceso.
- Cada candidato debe aparecer como una tarjeta dentro de la fase correspondiente.
- Cada tarjeta debe mostrar:
  - Nombre completo del candidato
  - Puntuación media
- El usuario debe poder cambiar la fase de un candidato arrastrando la tarjeta a otra columna.
- Al mover un candidato, debe actualizarse su fase mediante la API correspondiente.
- En móvil, si es posible, las fases deben mostrarse en vertical ocupando todo el ancho.

APIs disponibles

Obtener flujo de entrevista de una posición

GET /positions/:id/interviewFlow

Devuelve información sobre el proceso de contratación para una posición específica.

Ejemplo de respuesta:

{
"positionName": "Senior backend engineer",
"interviewFlow": {
"id": 1,
"description": "Standard development interview process",
"interviewSteps": [
{
"id": 1,
"interviewFlowId": 1,
"interviewTypeId": 1,
"name": "Initial Screening",
"orderIndex": 1
},
{
"id": 2,
"interviewFlowId": 1,
"interviewTypeId": 2,
"name": "Technical Interview",
"orderIndex": 2
},
{
"id": 3,
"interviewFlowId": 1,
"interviewTypeId": 3,
"name": "Manager Interview",
"orderIndex": 3
}
]
}
}

Obtener candidatos de una posición

GET /positions/:id/candidates

Devuelve todos los candidatos en proceso para una posición determinada.

Ejemplo de respuesta:

[
{
"id": 1,
"fullName": "Jane Smith",
"currentInterviewStep": "Technical Interview",
"averageScore": 4
},
{
"id": 2,
"fullName": "Carlos García",
"currentInterviewStep": "Initial Screening",
"averageScore": 0
},
{
"id": 3,
"fullName": "John Doe",
"currentInterviewStep": "Manager Interview",
"averageScore": 5
}
]

Actualizar fase de candidato

PUT /candidates/:id/stage

Actualiza la etapa del candidato movido.

Payload esperado:

{
"applicationId": "1",
"currentInterviewStep": "3"
}

Respuesta esperada:

{
"message": "Candidate stage updated successfully",
"data": {
"id": 1,
"positionId": 1,
"candidateId": 1,
"applicationDate": "2024-06-04T13:34:58.304Z",
"currentInterviewStep": 3,
"notes": null,
"interviews": []
}
}

Resultado que debes generar

Genera la respuesta con esta estructura:

1. Análisis previo del proyecto existente

Indica qué archivos, carpetas, componentes y patrones revisarías antes de implementar.

Debes buscar específicamente:

- Página/listado de posiciones existente
- Sistema de routing
- Servicios o hooks de API existentes
- Componentes de cards, buttons, loaders, empty states o layout
- Sistema de estilos
- Convenciones de nombres
- Tests existentes
- Posibles componentes reutilizables

2. Historia de usuario

Formato:

Como [rol]

Quiero [acción]

Para [beneficio]

3. Contexto funcional

Explica el problema, el objetivo y el comportamiento esperado.

4. Alcance

Incluido

No incluido

Evita meter funcionalidades extra que no hayan sido pedidas.

5. Requisitos funcionales detallados

Lista clara, numerada y accionable.

6. Requisitos técnicos adaptados al proyecto

No propongas tecnología nueva de primeras.

Indica que la implementación debe seguir:

- El patrón de componentes existente
- La forma actual de consumir APIs
- El sistema de estilos actual
- La estructura de rutas existente
- Las convenciones actuales del proyecto

7. Propuesta de implementación simple

Describe una implementación mínima y óptima.

Debe incluir:

- Página principal
- Obtención de datos
- Agrupación de candidatos por fase
- Renderizado de columnas
- Renderizado de tarjetas
- Drag & drop
- Actualización vía API
- Manejo básico de errores

8. Estrategia de Drag & Drop

Explica cómo resolverlo de forma pragmática.

Prioridad:

1. Usar una librería si ya existe en el proyecto.
2. Si no existe, valorar implementación simple con APIs nativas del navegador.
3. Solo proponer nueva dependencia si reduce complejidad real y está justificada.

4. Estados de la interfaz

Incluir:

- Loading
- Error
- Empty state sin fases
- Empty state sin candidatos
- Candidato moviéndose
- Error al actualizar fase

10. Responsive design

Explicar cómo adaptar el kanban a móvil sin complicar la solución.

11. Criterios de aceptación en Gherkin

Genera escenarios completos Given / When / Then.

12. Casos de prueba QA

Incluye pruebas funcionales y de regresión.

13. Riesgos y decisiones técnicas

Identifica posibles riesgos, especialmente:

- Desajuste entre currentInterviewStep como texto y interviewStep.id
- Candidatos sin fase válida
- Errores de API
- Reordenación incorrecta de fases
- Drag & drop en móvil
- Añadir librerías innecesarias

14. Preguntas abiertas

Lista únicamente preguntas realmente necesarias para poder implementar sin asumir demasiado.

Restricciones importantes

- No sobreingeniería.
- No crear arquitectura nueva.
- No añadir dependencias innecesarias.
- No rediseñar la aplicación.
- No modificar layout global.
- No implementar funcionalidades no solicitadas.
- No cambiar contratos de API salvo que sea imprescindible.
- Seguir siempre el estilo y patrones existentes del proyecto.
- Priorizar una solución sencilla, mantenible y alineada con el código actual.

Validación final obligatoria

Antes de escribir una sola línea de código:

1. Analiza el repositorio.
2. Identifica patrones reutilizables.
3. Genera el archivo Markdown dentro de /prompts.
4. Indica los archivos que se modificarán.
5. Justifica cualquier decisión técnica.
6. Solo después procede con la implementación.

No implementes nada que no esté respaldado por el análisis previo del proyecto.

---

# PROMPT 2 (Ejecución del plan)

Ya existe la historia de usuario y la propuesta técnica documentadas en `/prompts/position-kanban-user-story.md`. Ahora implementa la solución siguiendo ese documento al pie de la letra.

## Reglas de ejecución

- Respeta el stack y los patrones ya identificados: React 18 + TypeScript + Bootstrap / react-bootstrap, `react-router-dom` v6, servicios en `src/services/`.
- No añadas dependencias nuevas. `axios` no está instalado → usa `fetch` nativo. Para el drag & drop usa la **API HTML5 nativa** (`draggable`, `onDragStart`, `onDragOver`, `onDrop`), sin librerías.
- No modifiques el layout global (menú, footer). Solo el contenido interno de la página.
- Mantén la solución simple; evita sobreingeniería.

## Pasos

1. **Crear `src/services/positionService.js`** con `getInterviewFlow(positionId)`, `getCandidatesByPosition(positionId)` y `updateCandidateStage(candidateId, applicationId, interviewStepId)`.
2. **Crear `src/components/PositionDetails.tsx`** (tablero kanban):
   - Carga en paralelo flujo + candidatos con `Promise.all` desde `useEffect`.
   - Título de la posición + flecha de volver (`react-bootstrap-icons` → `ArrowLeft`) que navega a `/positions`.
   - Una columna por fase ordenada por `orderIndex`; cada candidato (nombre + puntuación media) en la columna de su fase.
   - Drag & drop entre columnas con actualización **optimista** y rollback si la API falla.
   - Estados: loading (`Spinner`), error (`Alert`), sin fases, sin candidatos, candidato moviéndose.
   - Responsive: `d-flex flex-column flex-md-row`, scroll horizontal en desktop si procede.
3. **Modificar `src/App.js`**: registrar la ruta `/positions/:id`.
4. **Modificar `src/components/Positions.tsx`**: cablear el botón "Ver proceso" para navegar a `/positions/:id` con `useNavigate`.

## Validación obligatoria contra el backend real

Antes de dar por buena la integración, **verifica los endpoints reales** levantando el stack (Docker + backend + seed, según el README) y comprobándolos con `curl` y en el navegador. No asumas que las rutas del enunciado coinciden con el backend:

- Confirma las rutas reales (`GET /position/:id/interviewflow`, `GET /position/:id/candidates`, `PUT /candidates/:id`) y la forma exacta de las respuestas (incl. doble-envoltura del flujo y los campos `id`/`applicationId` de candidatos).
- Prueba el `PUT` end-to-end: payload, respuesta y persistencia en BD, además del caso de error (404).
- Prueba la UI: render del tablero, drag & drop con persistencia y empty state sin fases.
- Ajusta `positionService.js` a las rutas/forma reales y deja documentadas las diferencias en `position-kanban-user-story.md`.

## Entrega

- Código implementado y verificado.
- Documento `position-kanban-user-story.md` actualizado con los hallazgos de la verificación (sección de verificación, diferencias de API, decisiones y preguntas resueltas).
- Resumen de archivos creados/modificados y de cualquier cambio temporal de entorno que deba revertirse.
