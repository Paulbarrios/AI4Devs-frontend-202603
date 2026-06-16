# Interfaz "Position" — Tablero Kanban de candidatos

> Historia de usuario + propuesta de implementación adaptada al proyecto **AI4Devs-frontend** (LTI).
> Documento generado **antes** de implementar. Toda decisión está respaldada por el análisis del repositorio.

---

## 1. Análisis previo del proyecto existente

Archivos y patrones revisados (todos confirmados en el repo, nada asumido):

| Área | Hallazgo | Archivo |
|------|----------|---------|
| Framework | React 18 + Create React App (`react-scripts`) | `frontend/package.json` |
| Lenguaje | TypeScript 4.9 (coexisten `.tsx` y `.js`) | `tsconfig.json`, `Positions.tsx`, `*.js` |
| UI / estilos | **Bootstrap 5** + **react-bootstrap** + `react-bootstrap-icons` | `package.json`, `App.js` (`import 'bootstrap/dist/css/bootstrap.min.css'`) |
| Routing | `react-router-dom` v6, rutas planas sin parámetros | `src/App.js` |
| Listado de posiciones | Existe, con datos **mock**, botón "Ver proceso" **sin acción** | `src/components/Positions.tsx` |
| Patrón componentes | Componente funcional, `Container/Row/Col/Card/Button`, clases utilitarias Bootstrap | `RecruiterDashboard.js`, `Positions.tsx` |
| Patrón servicios API | Archivo en `src/services/`, funciones `async`, base `http://localhost:3010` | `src/services/candidateService.js` |
| Cliente HTTP | `candidateService.js` importa **axios**, pero axios **no está** en `dependencies` ni en `package-lock.json` (sin `node_modules`) | `package.json` |
| Gestión de estado | No hay store global (Redux/Zustand/Context). Estado local con hooks | — |
| Tests | `npm test` apunta a `jest.config.js` **inexistente**; no hay tests `*.test.*` | `package.json` |
| Iconos | `react-bootstrap-icons` disponible (para la flecha de volver) | `package.json` |

### Decisiones derivadas del análisis
1. **No se añaden librerías.** axios ni siquiera está instalado, así que el nuevo servicio usa **`fetch` nativo** (cero dependencias) manteniendo el patrón de archivo en `src/services/`.
2. **Drag & drop con HTML5 nativo** (`draggable`, `onDragStart`, `onDragOver`, `onDrop`). No hay ninguna lib de DnD instalada y el alcance no la justifica.
3. Componente nuevo en **`.tsx`** para alinearse con `Positions.tsx` (la pantalla hermana) y aprovechar tipado.
4. Reutilizo `Container/Row/Col/Card/Button` y clases Bootstrap ya usadas. Sin layout global nuevo (menú/footer ya existen fuera del alcance).

---

## 2. Historia de usuario

**Como** reclutador de LTI
**quiero** ver los candidatos de una posición agrupados por fase del proceso en un tablero kanban y arrastrar sus tarjetas entre columnas
**para** consultar de un vistazo en qué fase está cada candidato y actualizar su fase de forma rápida sin formularios.

---

## 3. Contexto funcional

El listado de posiciones ya existe (`Positions.tsx`) pero "Ver proceso" no navega a ningún sitio. Falta la pantalla de detalle que muestre el embudo de contratación de una posición.

La nueva pantalla `position` muestra:
- El nombre de la posición y una flecha para volver al listado.
- Una columna por cada fase del `interviewFlow`.
- Cada candidato como tarjeta en la columna de su fase actual.
- Arrastrar una tarjeta a otra columna cambia su fase y lo persiste vía API.

---

## 4. Alcance

### Incluido
- Ruta `/positions/:id` y componente de detalle.
- Carga de `interviewFlow` y `candidates` de la posición.
- Render de columnas (fases) y tarjetas (candidatos: nombre + puntuación media).
- Drag & drop entre columnas + `PUT` de cambio de fase.
- Estados: loading, error, vacío (sin fases / sin candidatos), tarjeta moviéndose, error al actualizar.
- Diseño responsive (vertical en móvil).
- Cableado del botón "Ver proceso" del listado para navegar al detalle.

### No incluido
- Crear/editar/borrar candidatos o posiciones.
- Filtros, búsqueda o paginación dentro del kanban.
- Detalle/expansión de candidato, notas, entrevistas.
- Reordenar candidatos dentro de una misma columna.
- Cambios en menú superior, layout global o footer.
- Tests automatizados de DnD (no hay runner de tests configurado; se documenta plan QA manual).
- Sustituir mocks de `Positions.tsx` por API real (fuera de alcance).

---

## 5. Requisitos funcionales detallados

1. Al entrar en `/positions/:id` se cargan en paralelo el flujo de entrevista y los candidatos de esa posición.
2. Mostrar el `positionName` como título en la parte superior.
3. A la izquierda del título, una flecha que vuelve al listado `/positions`.
4. Renderizar una columna por cada `interviewStep`, ordenadas por `orderIndex`.
5. Cada columna muestra el `name` de la fase como cabecera.
6. Cada candidato se coloca en la columna cuya fase coincide con su `currentInterviewStep`.
7. Cada tarjeta muestra: **nombre completo** (`fullName`) y **puntuación media** (`averageScore`).
8. El usuario puede arrastrar una tarjeta a otra columna.
9. Al soltar en otra columna se llama a `PUT /candidates/:id/stage` con la nueva fase.
10. Actualización **optimista**: la tarjeta se mueve al instante; si la API falla, se revierte y se muestra error.
11. Soltar una tarjeta en su misma columna no dispara llamada.
12. En móvil, las columnas se apilan en vertical ocupando todo el ancho.

---

## 6. Requisitos técnicos adaptados al proyecto

La implementación **debe** seguir lo existente:
- **Componentes**: funcionales + react-bootstrap (`Container/Row/Col/Card/Button`) y clases utilitarias Bootstrap, igual que `Positions.tsx`/`RecruiterDashboard.js`.
- **API**: nuevo archivo en `src/services/` con funciones `async`, base `http://localhost:3010` (igual que `candidateService.js`), usando **`fetch`** (axios no está instalado).
- **Estilos**: Bootstrap; CSS extra mínimo solo para scroll horizontal del tablero.
- **Routing**: añadir `<Route path="/positions/:id">` en `src/App.js`; usar `useParams` y `useNavigate`.
- **Convenciones**: componentes PascalCase, servicios `camelCaseService.js`, idioma de UI en español como el resto.

---

## 7. Propuesta de implementación simple

### Archivos a crear
- `src/services/positionService.js` (rutas **reales** del backend, ver §15)
  - `getInterviewFlow(positionId)` → `GET /position/:id/interviewflow` (respuesta doble-envuelta; el service desenvuelve un nivel)
  - `getCandidatesByPosition(positionId)` → `GET /position/:id/candidates`
  - `updateCandidateStage(candidateId, applicationId, interviewStepId)` → `PUT /candidates/:id` body `{ applicationId, currentInterviewStep }`
- `src/components/PositionDetails.tsx` — componente de la pantalla kanban.

### Archivos a modificar
- `src/App.js` — registrar la ruta `/positions/:id`.
- `src/components/Positions.tsx` — el botón "Ver proceso" navega a `/positions/${id}`.

### Flujo del componente
1. `useParams()` → `id` de la posición.
2. `useEffect` carga en paralelo flujo + candidatos (`Promise.all`), set `loading`/`error`.
3. **Agrupación**: por cada `interviewStep`, filtrar candidatos cuyo `currentInterviewStep === step.name`.
4. **Render columnas**: `steps.sort(orderIndex).map(...)`, cada columna es zona de drop.
5. **Render tarjetas**: `Card` `draggable` con `fullName` + `averageScore`.
6. **Drag & drop** (HTML5): `onDragStart` guarda el `candidateId`; columna con `onDragOver={e=>e.preventDefault()}` y `onDrop` lee el id, calcula la nueva fase.
7. **Update API**: optimista — mover en estado local, llamar `updateCandidateStage`, revertir si falla.
8. **Errores**: banner/`Alert` arriba para errores de carga y de actualización.

---

## 8. Estrategia de Drag & Drop

Prioridad aplicada:
1. ¿Librería existente? **No hay ninguna** instalada → descartado.
2. **HTML5 Drag & Drop nativo** → elegido. Coste cero, suficiente para mover tarjetas entre columnas.
3. ¿Nueva dependencia (`react-beautiful-dnd`/`dnd-kit`)? **No**: no reduce complejidad real para este alcance y añadiría peso. Documentado como mejora futura si se requiere accesibilidad/teclado o móvil táctil robusto.

Mecánica:
- Tarjeta: `draggable`, `onDragStart` → `e.dataTransfer.setData('candidateId', id)` y guardar en estado.
- Columna: `onDragOver` → `e.preventDefault()` (habilita drop); `onDrop` → leer id, obtener fase destino, si difiere de la actual → mover + persistir.

---

## 9. Estados de la interfaz

| Estado | Comportamiento |
|--------|----------------|
| Loading | Spinner centrado mientras cargan flujo + candidatos. |
| Error de carga | `Alert` de error con mensaje; sin tablero. |
| Sin fases | Mensaje "Esta posición no tiene fases configuradas." |
| Sin candidatos | Tablero con columnas vacías + texto "Sin candidatos" en cada columna. |
| Candidato moviéndose | Tarjeta con opacidad reducida mientras se arrastra; al soltar, deshabilitada (spinner pequeño) hasta respuesta API. |
| Error al actualizar | Revertir la tarjeta a su columna original + `Alert` "No se pudo actualizar la fase". |

---

## 10. Responsive design

- Contenedor del tablero: `d-flex` con `flex-column` en móvil y `flex-row` desde `md` (`flex-md-row`).
- En móvil cada columna ocupa el 100% del ancho (apiladas en vertical), como pide el requisito.
- En desktop: fila horizontal; si hay muchas fases, `overflow-x: auto` (única regla CSS extra) para scroll lateral sin romper el layout.
- Reutiliza spacing/utilities de Bootstrap; sin breakpoints custom.

---

## 11. Criterios de aceptación (Gherkin)

```gherkin
Feature: Tablero kanban de candidatos de una posición

  Scenario: Ver el tablero con candidatos agrupados por fase
    Given una posición con id 1 con flujo de entrevista y candidatos
    When abro la ruta "/positions/1"
    Then veo el nombre de la posición en la parte superior
    And veo una columna por cada fase ordenada por orderIndex
    And cada candidato aparece en la columna de su fase actual
    And cada tarjeta muestra el nombre completo y la puntuación media

  Scenario: Volver al listado
    Given estoy en "/positions/1"
    When pulso la flecha de volver
    Then navego a "/positions"

  Scenario: Mover un candidato a otra fase
    Given veo a "Jane Smith" en la columna "Technical Interview"
    When arrastro su tarjeta a la columna "Manager Interview"
    Then la tarjeta aparece de inmediato en "Manager Interview"
    And se llama a PUT /candidates/:id con { applicationId, currentInterviewStep }
    And la tarjeta se confirma al recibir respuesta correcta

  Scenario: Error al actualizar la fase
    Given arrastro a "Jane Smith" a otra columna
    When la API responde con error
    Then la tarjeta vuelve a su columna original
    And veo un mensaje de error

  Scenario: Soltar en la misma columna
    Given arrastro a "John Doe" dentro de su misma columna
    When suelto la tarjeta
    Then no se realiza ninguna llamada a la API

  Scenario: Posición sin candidatos
    Given una posición con fases pero sin candidatos
    When abro su tablero
    Then veo las columnas vacías con el texto "Sin candidatos"

  Scenario: Carga
    Given los datos aún no han llegado
    When abro "/positions/1"
    Then veo un indicador de carga
```

---

## 12. Casos de prueba QA

**Funcionales**
1. Carga correcta: título, nº de columnas == nº de fases, orden por `orderIndex`.
2. Cada candidato en la columna correcta según `currentInterviewStep`.
3. Tarjeta muestra `fullName` y `averageScore` (incluido `0`).
4. Drag entre columnas mueve la tarjeta y dispara el `PUT` con el `step.id` destino.
5. Drop en misma columna: sin llamada API.
6. Error de `PUT`: revertir + alerta.
7. Flecha de volver → `/positions`.
8. Estados vacíos (sin fases / sin candidatos).
9. Error de carga inicial → alerta, sin tablero.

**Regresión**
10. El listado `/positions` sigue renderizando y filtros intactos.
11. "Ver proceso" navega al id correcto.
12. Rutas existentes (`/`, `/add-candidate`, `/positions`) sin cambios.
13. Estilos Bootstrap globales no alterados.
14. Responsive: en móvil columnas apiladas a ancho completo; en desktop fila con scroll si procede.

---

## 13. Riesgos y decisiones técnicas

| Riesgo | Mitigación |
|--------|------------|
| **`currentInterviewStep` es texto** (`"Technical Interview"`) pero el `PUT` espera el **id** de la fase | Agrupar por `step.name`; al mover, enviar `step.id` de la columna destino. Si el backend devolviera ids o nombres distintos, ajustar el matcher en un único punto. |
| Candidato con fase que **no coincide** con ninguna columna | **Decisión:** no se muestra (no se renderiza fuera de columnas). Confirmado con el usuario. |
| **Discrepancia API**: el prompt define rutas que **no coinciden** con el backend real | **Resuelto** verificando el backend en vivo. El frontend usa las rutas reales (ver §15). Todo centralizado en `positionService.js`. |
| Errores de API / red | `try/catch`, estado `error`, actualización optimista con rollback. |
| Reordenación incorrecta de fases | Ordenar siempre por `orderIndex`. **Bug en el seed**: los steps 2 y 3 tienen ambos `orderIndex: 2` (debería ser 3). El sort de JS es estable → se respeta el orden de inserción, pero conviene corregir el seed. |
| Drag & drop en **móvil táctil** | HTML5 DnD tiene soporte táctil limitado; se prioriza desktop. Documentado; mejora futura con librería si se requiere. |
| Añadir librerías innecesarias | Evitado: `fetch` nativo + DnD HTML5, cero nuevas deps. |
| `applicationId` vs `candidateId` | **Resuelto** (ver §15): la ruta `:id` = `candidate.id`; el body `applicationId` = `Application.id`. **Ambos** los devuelve `GET /position/:id/candidates` (`id` y `applicationId`). |

---

## 14. Preguntas abiertas (resueltas tras verificar el backend)

1. **¿`:id` del PUT es candidateId o applicationId?** → **Resuelto.** La ruta es `PUT /candidates/:id` donde `:id` = `candidate.id`; el body lleva `applicationId` = `Application.id`. Ambos vienen en `GET /position/:id/candidates`.
2. **¿Candidato sin fase válida?** → **Decisión del usuario: no se muestra.** Ya implementado (no se renderiza fuera de columnas).
3. **¿`Positions.tsx` tendrá ids reales?** → En BD existen las posiciones con id **1** y **2** (seed). El listado hoy usa mocks; "Ver proceso" enlaza con `index + 1`, que coincide con esos ids reales para las dos primeras tarjetas. Cuando el listado consuma la API real, bastará usar el `id` real de cada posición (sin más cambios en el detalle).
4. **¿Qué endpoints prevalecen?** → **El backend real** (verificado), no los del prompt ni los de `api-spec.yaml`. Ver §15.

> Sin preguntas abiertas pendientes para implementar.

---

## 15. Verificación contra el backend real (probado en vivo)

Se levantó el stack completo (PostgreSQL en Docker + backend Express + seed) y se probó cada endpoint con `curl`, además del frontend con drag & drop real en navegador. **Las rutas del prompt no coinciden con el backend**; el frontend se alineó a las reales:

| Función | Prompt (incorrecto) | Backend **real** (implementado) |
|---------|---------------------|---------------------------------|
| Flujo | `GET /positions/:id/interviewFlow` | `GET /position/:id/interviewflow` (singular, minúsculas) |
| Candidatos | `GET /positions/:id/candidates` | `GET /position/:id/candidates` (singular) |
| Cambio de fase | `PUT /candidates/:id/stage` | `PUT /candidates/:id` (**sin** `/stage`) |

Diferencias adicionales detectadas y resueltas en `positionService.js`:
- **Respuesta de `interviewflow` doble-envuelta**: `{ interviewFlow: { positionName, interviewFlow: { interviewSteps } } }`. El service desenvuelve un nivel.
- **`GET candidates`** devuelve además de lo documentado los campos `id` (candidato) y `applicationId` (aplicación), necesarios para el PUT.
- **PUT**: `:id` = candidateId; body `{ applicationId, currentInterviewStep }` donde `currentInterviewStep` es el **id** de la fase destino. CORS habilitado para `http://localhost:3000`.

### Pruebas ejecutadas (todas ✅)
- `GET /position/1/interviewflow` → posición + 3 fases.
- `GET /position/1/candidates` → 3 candidatos con `id` y `applicationId`.
- `GET /position/2/interviewflow` → `interviewSteps: []` (empty state "sin fases").
- `PUT /candidates/1` con `{"applicationId":"1","currentInterviewStep":"3"}` → respuesta **idéntica** a la documentada (`message` + `data` con `currentInterviewStep:3`, `notes:null`, `interviews:[]`); persistido en BD.
- `PUT` con `applicationId` inexistente → **404**.
- **Frontend E2E**: `/positions/1` renderiza título + 3 columnas + candidatos en su fase; arrastrar "Jane Smith" de *Technical* a *Initial Screening* la mueve en UI **y persiste en BD** (`Application.id=3` → step 1); `/positions/2` muestra el empty state de "sin fases".

### Cómo levantar el entorno para probar (resumen del README)
```bash
# 1. Base de datos (PostgreSQL en Docker)
docker-compose up -d           # usa el puerto DB_PORT del .env (5432 por defecto)

# 2. Backend (http://localhost:3010)
cd backend
npm install
npx prisma generate
npx prisma migrate deploy      # o: npx prisma migrate dev
npx ts-node --transpile-only prisma/seed.ts   # poblar datos de ejemplo
npm run dev

# 3. Frontend (http://localhost:3000)
cd frontend
npm install
npm start
```
**Nota de entorno:** `schema.prisma` tiene la URL de BD **hardcodeada** (no usa la variable de entorno). Si el puerto 5432 está ocupado, hay que ajustar el puerto tanto en `docker-compose` (`DB_PORT`) como en la URL de `schema.prisma`. El seed requiere `--transpile-only` con Node 22 (incompatibilidad de versión de `ts-node`/TypeScript).
