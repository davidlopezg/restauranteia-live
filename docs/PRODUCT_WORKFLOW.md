# PRODUCT_WORKFLOW — Flujo de desarrollo de productos

> Documento vivo. Describe el ciclo de vida operativo que la app soporta.
> Cualquier cambio en el flujo debe actualizar este archivo.

---

## Flujo oficial de producto

El ciclo de vida gastronómico de Sol de Nit se entiende en cinco etapas:

```
IDEA → CONCEPTO → PRUEBAS → PRODUCTO APROBADO → CATÁLOGO
```

| Etapa | Significado | Dónde vive |
|---|---|---|
| **Idea** | Inspiración o descubrimiento que puede proceder de cualquier fuente. Todavía no existe el compromiso de desarrollarla. | `ideas` |
| **Concepto** | Idea que se decide desarrollar y se concreta como propuesta gastronómica: objetivo, combinación, ingredientes y planteamiento inicial. | `agendas`, estado `CONCEPTO` |
| **Pruebas** | Experimentación y validación de receta, ingredientes, cantidades, proveedores, costes, presentación y resultado. Se conserva el historial de iteraciones. | `agendas` + `development_tests` |
| **Producto aprobado** | Desarrollo que ha superado el checklist y tiene receta e imagen definitivas; está listo para incorporarse al catálogo. | `agendas`, estado `VALIDACION` |
| **Catálogo** | Producto incorporado formalmente, con su ficha y datos definitivos para consulta y comercialización. | `catalogos` |

### Ejemplo

Una pizza de higos, prosciutto y queso azul encontrada en una revista comienza como **Idea**. Cuando decidimos trabajarla para Sol de Nit, pasa a **Concepto**. Después realizamos las **Pruebas** necesarias. Si cumple los criterios, queda como **Producto aprobado** (validación completa) y finalmente se incorpora al **Catálogo**.

### Reglas que no se deben confundir

- Una **Idea** no es todavía una propuesta comprometida.
- Un **Concepto** es una idea seleccionada para desarrollar; no significa que ya esté probada.
- Las **Pruebas** son el trabajo experimental del concepto, no una biblioteca de ideas diferente.
- **Producto aprobado** es el resultado de la validación (`VALIDACION`); **Catálogo** es su incorporación formal. El estado técnico `PRODUCTO` identifica el desarrollo cuya entrada de catálogo ya se ha creado.
- El flujo describe el ciclo de vida del producto. La planificación semanal de Sugerencias es una capa transversal y no una etapa adicional.

## Sugerencias: planificación transversal

Sugerencias organiza qué propuestas queremos valorar o priorizar en una semana. No crea por sí misma un concepto, no inicia pruebas y no cambia el estado de desarrollo de un producto.

**Criterio funcional recomendado:** el buscador de Sugerencias debe poder localizar elementos de toda la biblioteca del ciclo de vida:
- Ideas todavía no desarrolladas.
- Conceptos y desarrollos en curso, identificando su estado.
- Desarrollos en `VALIDACION` (producto aprobado) y productos ya incorporados al Catálogo.

Cada resultado debe mostrar claramente su origen y fase. Si un desarrollo aprobado ya tiene su ficha de Catálogo, se debe mostrar una sola entrada canónica para evitar duplicados.

**Modelo de origen de Sugerencias:** `public.sugerencias_semanales` conserva una referencia opcional y mutuamente excluyente:
- `idea_id` → `notion_migration.ideas(id)`.
- `agenda_id` → `notion_migration.agendas(id)`.
- `catalogo_id` → `notion_migration.catalogos(id)`.

Las relaciones de trazabilidad del ciclo ya existentes se reutilizan: `idea_agenda` vincula Ideas con Conceptos y `agenda_catalogo` vincula Conceptos con Catálogo. No se relacionan registros por coincidencia de título. En el buscador, un Concepto que tenga una relación explícita con Catálogo se oculta como opción independiente y se muestra el registro de Catálogo como entrada canónica. Las Ideas se mantienen como origen diferenciado.

La migración `admin-web/migration/phase-11-sugerencias-origen.sql` añade las dos referencias y la restricción de origen único. Debe ejecutarse manualmente en el proyecto Supabase `iprvxvsqpvsbvqbnfvly` antes de desplegar la versión de interfaz que escribe esas columnas. La aplicación no cambia estados ni registros de origen al añadir una sugerencia.

---

## 0. Glosario rápido

| Término | Qué es |
|---|---|
| **Idea** | Inspiración o referencia encontrada en cualquier fuente. Vive en `ideas`. |
| **Concepto** | Propuesta concreta que decidimos desarrollar. En la aplicación se guarda técnicamente como Agenda, en `agendas`. |
| **Producto aprobado** | Concepto que ha superado las pruebas y la validación final (`VALIDACION`), pendiente de incorporarse al Catálogo. |
| **Prueba** | Una iteración concreta del concepto. #1, #2, #3… cada una con su receta + resultado. Vive en `development_tests`. |
| **Ficha de prueba** | Texto técnico generado por IA para esa iteración (ingredientes, pasos, tiempos, temperaturas). Vive en `development_tests.ficha_generada`. |
| **Comentario** | Nota libre cronológica de la prueba (ej: "David dice subir sal", "el horno tardó más de lo esperado"). Vive en `test_comments`. |
| **Feedback de mesa** | Datos estructurados por mesa servida (valoración 1-5, criterio, observación). Vive en `test_feedback`. |
| **Evaluación de mínimos** | Checklist de 5 puntos para saber si la receta es apta para servicio. Vive en `development_tests.evaluacion`. |
| **Imagen de prueba** | Foto/documento adjunto a la prueba (plato emplatado, mise en place, gráfica de feedback). Vive en `test_images`. |

⚠️ **"Ficha" se usa para dos cosas distintas:**
- **Ficha técnica de la idea** (en `ideas.receta_estructurada` / `catalogos.receta_estructurada`): la receta definitiva.
- **Ficha de prueba** (en `development_tests.ficha_generada`): la receta técnica de ESA iteración concreta.

En la UI, la primera se llama "Ficha técnica" y la segunda "Ficha de prueba" para distinguirlas.

---

## 1. Visión general

```
IDEA
  ↓ (origen conceptual)
CONCEPTO
  ↓ (primera prueba)
PRUEBA 1
  ↓ (evaluada en mesa)
EVALUACIÓN 1
  ↓ (analizada)
MODIFICACIÓN
  ↓ (receta ajustada)
PRUEBA 2
  ↓ (validada)
VALIDACIÓN
  ↓ (aprobada como producto)
PRODUCTO
  ↓ (con receta definitiva)
EMPLATADO (IA)
  ↓ (propuesta elegida)
VAJILLA (IA)
```

---

## 2. Estados y transiciones

### 2.1 Estados permitidos

| Estado | Significado |
|---|---|
| `CONCEPTO` | La idea está aterrizada. Sin pruebas todavía. |
| `PRUEBA_1` | Primera prueba en cocina. |
| `EVALUACION_1` | Evaluada en mesa (1-2 mesas, feedback recogido). |
| `MODIFICACION` | Receta ajustada tras feedback. |
| `PRUEBA_2` | Segunda prueba con receta modificada. |
| `VALIDACION` | Checklist + receta definitiva + imagen definitiva. |
| `PRODUCTO` | Entrada en Catálogo creada. |

### 2.2 Transiciones válidas

```
CONCEPTO     → PRUEBA_1
PRUEBA_1     → EVALUACION_1
EVALUACION_1 → MODIFICACION | PRUEBA_2 (si OK en primera)
MODIFICACION → PRUEBA_2
PRUEBA_2     → VALIDACION
VALIDACION   → PRODUCTO
```

### 2.3 Reglas

- **NO** se puede saltar estados (excepto: si la primera evaluación es
  excelente, `EVALUACION_1 → PRUEBA_2` está permitido).
- **NO** se puede volver atrás una vez creado el `PRODUCTO` en catálogo.
  Si hay que rehacer, se crea un nuevo desarrollo.
- **Las pruebas se conservan siempre** (historial completo en
  `development_tests`).

---

## 3. Acciones contextuales

Cada estado sugiere la siguiente acción lógica:

| Estado | Botón principal |
|---|---|
| `CONCEPTO` | `[ Crear Prueba 1 ]` |
| `PRUEBA_1` | `[ Registrar resultado ]` |
| `EVALUACION_1` | `[ Crear evaluación de mesa ]` |
| `MODIFICACION` | `[ Crear Prueba 2 ]` |
| `PRUEBA_2` | `[ Validar producto ]` |
| `VALIDACION` | `[ Crear producto en catálogo ]` |
| `PRODUCTO` | `[ Generar propuestas de emplatado ]` |

---

## 4. Validación

Antes de permitir crear el producto en catálogo, la app muestra un
checklist de requisitos:

- [ ] Prueba 1 realizada
- [ ] Feedback recogido
- [ ] Modificaciones realizadas
- [ ] Prueba 2 realizada
- [ ] Feedback revisado
- [ ] Receta definitiva (jsonb `receta_final`)
- [ ] Imagen definitiva (al menos 1 imagen en `catalogo_images`)

Solo cuando todos los checks están marcados, el botón `[ Crear producto ]`
se habilita.

---

## 4b. Anatomía de una Prueba

Cada prueba (fila en `development_tests`) tiene:

| Campo | Tipo | Para qué |
|---|---|---|
| `numero` | smallint | Secuencia dentro de la agenda (1, 2, 3…). Único por agenda. |
| `fecha` | date | Cuándo se hizo. Por defecto hoy. |
| `estado` | enum | `PENDIENTE` / `REALIZADA` / `DESCARTADA`. |
| `objetivo` | text | Qué se quiere probar en esta vuelta ("subir el dulzor", "cambiar el emplatado"). |
| `receta_utilizada` | text | Versión de la receta que se probó (resumen libre). |
| `modificaciones` | text | Qué cambió respecto de la prueba anterior. |
| `resultado` | text | Cómo salió (observaciones gruesas). |
| `observaciones` | text | Notas libres adicionales (no estructuradas). |
| `ficha_generada` | jsonb | Texto técnico: ingredientes, cantidades, pasos, tiempos, temperaturas. Editable. |
| `evaluacion` | jsonb | `{respuestas: {…}, puntos: N, resultado: 'APTA'\|'REPASA'}`. |

Y ENLAZADO a la prueba:

| Tabla | Relación | Uso |
|---|---|---|
| `test_images` | 1:N | Fotos/documentos de la prueba (path en Storage). |
| `test_comments` | 1:N | Comentarios cronológicos libres con autor + timestamp. |
| `test_feedback` | 1:N | Datos por mesa servida: valoración, criterio, observación. |

**Diferencia entre Comentario y Feedback de mesa:**
- **Comentario**: nota libre del equipo ("probé con manzana Reineta en vez de Golden — mejor acidez"). Es interno.
- **Feedback de mesa**: datos estructurados del cliente en servicio real. Mide satisfacción externa.

**Diferencia entre `observaciones` y `Comentario`:**
- `observaciones` es un campo resumen de la prueba (1 valor por prueba).
- `test_comments` es un log cronológico (N valores por prueba).

---

## 4c. Flujo completo de una prueba

```
1. CREAR Prueba #N
   └─ objetivo + fecha (auto-hoy) + estado=PENDIENTE
   └─ se crea la fila; `numero` se asigna auto (siguiente al max de la agenda)

2. TRABAJAR en cocina
   └─ ir actualizando `receta_utilizada`, `modificaciones` durante el proceso
   └─ subir fotos: click "Subir" en la galería → Storage path = tests/{id}/{sha}.{ext}
   └─ dejar notas: click "+ Añadir" en Comentarios

3. EVALUAR resultado
   └─ marcar `resultado` y cambiar `estado` → REALIZADA o DESCARTADA

4. GENERAR Ficha de prueba (IA)
   └─ click "Generar ficha de prueba" → OpenRouter con PROMPT_FICHA_TEST
   └─ inputs: titulo agenda + objetivo + receta + modificaciones + ingredientes
   └─ output: ficha markdown estructurada (categoría, ingredientes,
              mise en place, pasos con °C y minutos, puntos críticos, emplatado)
   └─ editable: podés reescribirla y guardarla antes de cerrar

5. SERVIR en mesa (opcional)
   └─ por cada mesa servida, click "+ Añadir" en Feedback de mesa
   └─ mesa, nº personas, valoración 1-5, criterio, observación, fecha

6. EVALUAR MÍNIMOS (cuando creés que está lista)
   └─ click "Evaluar mínimos" → 5 checks
   └─ 5/5 → resultado="APTA para servicio" (verde)
   └─ <5/5 → "REPASA antes de servir" (amarillo)
   └─ se guarda en `evaluacion`

7. ITERAR o PROMOVER
   └─ si hay que ajustar → crear Prueba #N+1 copiando lo aprendido
   └─ si está APTA → mover agenda a estado MODIFICACION/VALIDACION/PRODUCTO
```

---

## 5. Conversión a producto

Al validar:

1. Estado de la agenda → `PRODUCTO`.
2. Se crea fila en `catalogos` con datos pre-rellenados desde la agenda.
3. Se crea fila en `agenda_catalogo` (relación N:M).
4. `receta_final` (jsonb de la agenda) → `receta_estructurada` (jsonb del catálogo).
5. Imágenes marcadas como definitivas → asociadas al catálogo.

---

## 6. Emplatado (IA)

Después de `PRODUCTO`:

1. Backend llama a MiniMax API con contexto (receta, ingredientes, objetivo).
2. IA devuelve 3 propuestas de emplatado (JSON).
3. Backend inserta 3 filas en `plating_proposals` con `orden=1,2,3`.
4. David revisa y marca una como `ELEGIDA`.

Si David quiere regenerar, se crean nuevas propuestas (orden 4,5,6) — las
anteriores se mantienen como historial.

---

## 7. Vajilla (IA)

Después de elegir propuesta de emplatado:

1. Backend lee inventario completo de `ware`.
2. Llama a MiniMax API con contexto (producto + emplatado + inventario).
3. IA devuelve 3 combinaciones de vajilla.
4. Backend inserta N filas en `catalogo_ware` con `estado='PROPUESTA'`.
5. David revisa y marca cada pieza como `ELEGIDA` o `DESCARTADA`.

---

## 8. Línea temporal

Cada cambio importante genera un evento en `agendas.timeline` (jsonb):

```json
[
  {"ts": "2026-09-22T19:00:00Z", "tipo": "CONCEPTO_CREADO", "desc": "..."},
  {"ts": "2026-09-22T20:00:00Z", "tipo": "PRUEBA_INICIADA", "desc": "Prueba 1"},
  {"ts": "2026-09-23T10:00:00Z", "tipo": "EVALUACION", "desc": "Mesa 12, 2 personas"},
  {"ts": "2026-09-24T15:00:00Z", "tipo": "MODIFICACION", "desc": "..."},
  {"ts": "2026-09-25T12:00:00Z", "tipo": "PRODUCTO_CREADO", "desc": "Catálogo #42"}
]
```

Eventos generados automáticamente por el backend al:
- crear agenda con `estado_desarrollo`
- cambiar `estado_desarrollo`
- crear prueba
- crear feedback
- validar
- crear producto
- generar propuesta de emplatado
- elegir propuesta de emplatado
- elegir vajilla

---

## 9. Reglas operativas

| Acción | Efecto |
|---|---|
| Borrar agenda (con FK CASCADE) | Borra todas sus pruebas, feedback y eventos. |
| Borrar idea | No afecta a agendas que la referencian (no CASCADE desde ideas). |
| Borrar catálogo | No afecta a agendas que lo producen (la relación se borra). |
| Cambiar `estado_desarrollo` | Genera evento en timeline automáticamente. |
| Validar producto | Inmutable: una vez creado el catálogo, no se vuelve atrás. |
| Regenerar propuestas de emplatado | Crea nuevas filas, NO sobrescribe. |

---

## 10. Pendientes (panel `/pendientes`)

El panel deriva su contenido del estado real de los desarrollos:

```
🔴 URGENTE (>3 días esperando)
🟠 HOY (1-3 días)
🟡 ESTA SEMANA (4-7 días)
🟢 LISTO PARA PRODUCTO (checklist completo)
```

**Reglas:**

- Una agenda está en `🔴 URGENTE` si su última acción fue hace más de 3
  días y no está en estado `PRODUCTO`.
- Una agenda está en `🟢 LISTO PARA PRODUCTO` si su estado es `VALIDACION`
  y el checklist está completo.
- Una agenda está en `🟠 HOY` si su última prueba / feedback es de hoy.
- El resto van a `🟡 ESTA SEMANA`.

---

## 11. Métricas operativas (futuro)

- Tiempo medio en cada estado
- Tasa de éxito en primera prueba
- Tiempo medio IDEA → PRODUCTO
- Número de propuestas de emplatado por producto
- Vajilla más usada

(Por implementar en versiones futuras. Hoy se derivan de `agendas.timeline`.)


---

## Flujo resumido de referencia

El ciclo principal tiene cinco etapas: **Idea → Concepto → Pruebas → Producto aprobado → Catálogo**. Idea corresponde a la Biblioteca de Ideas; Concepto se gestiona técnicamente como Agenda; Pruebas son las iteraciones vinculadas a ese Concepto; Producto aprobado corresponde a la validación final (`VALIDACION`); Catálogo contiene los productos aprobados que ya se han incorporado.

Las **Sugerencias semanales** son una capa transversal de planificación: pueden priorizar Ideas, Conceptos y productos aprobados del Catálogo. No son una etapa del ciclo, no son una Agenda ni una prueba y no modifican por sí mismas el estado del elemento de origen.

La guía funcional para el usuario está en la página `/documentacion` y el resumen del ciclo permanece visible en todas las páginas autenticadas.
