# Flujo de desarrollo gastronómico

> Documento de referencia del ciclo de vida de los productos de Sol de Nit.
> La documentación y las descripciones visibles de las páginas deben mantenerse alineadas con este flujo.

## Flujo principal

**Idea → Concepto → Pruebas → Producto aprobado → Catálogo**

Este orden representa el proceso de desarrollo. Cada etapa tiene una función distinta y no debe utilizarse como sinónimo de otra.

### 1. Idea — inspiración

Una idea es una referencia o inspiración que encontramos en cualquier fuente: Internet, Instagram, otro restaurante, un libro, una conversación o una experiencia.

- Se guarda en la biblioteca de Ideas.
- Puede contener texto, imágenes, enlaces, referencias y notas.
- Todavía no es una propuesta desarrollada para Sol de Nit.
- Una idea puede originar uno o varios conceptos, o no desarrollarse nunca.

**Ejemplo:** encontrar una pizza de higos, prosciutto y queso azul en una publicación.

### 2. Concepto — propuesta que queremos desarrollar

Un concepto es una idea aterrizada y convertida en una propuesta concreta para Sol de Nit. Aquí definimos qué queremos conseguir y qué producto queremos explorar.

- En el modelo actual de la aplicación, el concepto se registra como una **Agenda** (tabla agendas).
- Puede estar relacionado con una o varias ideas mediante la relación idea_agenda.
- Un concepto puede nacer también directamente, sin una idea previa.
- El concepto agrupa el objetivo y el historial de desarrollo.

**Ejemplo:** desarrollar una pizza de higos, prosciutto y queso azul adaptada a la identidad, el horno, los costes y el servicio de Sol de Nit.

### 3. Pruebas — experimentación y validación

Las pruebas son las iteraciones prácticas de un concepto. No son ideas nuevas ni conceptos independientes.

- Cada iteración se registra en development_tests y pertenece a una Agenda mediante agenda_id.
- Se documentan receta utilizada, cantidades, modificaciones, resultado, observaciones e imágenes.
- Se pueden añadir comentarios del equipo y feedback de mesas.
- Se conserva el historial: una prueba posterior no debe borrar la anterior.
- El objetivo es validar receta, sabor, presentación, operativa, coste y viabilidad de servicio.

Un concepto puede necesitar una o varias pruebas. No se convierte en producto aprobado solo por haber creado una prueba.

### 4. Producto aprobado — decisión de incorporación

Un producto está aprobado cuando el concepto ha superado las pruebas y la evaluación final confirma que está listo para incorporarse a la oferta.

La aprobación debe apoyarse en la validación definida por la aplicación: receta definitiva, requisitos operativos, coste y documentación necesaria. En el flujo técnico actual, el estado VALIDACION representa la revisión final previa a crear la entrada del catálogo.

**Aprobar no es todavía lo mismo que incorporar:** la decisión de aprobación precede a la creación/alta en Catálogo.

### 5. Catálogo — producto incorporado

El Catálogo contiene los productos que ya han sido aprobados e incorporados.

- En el modelo actual, el producto se registra en catalogos.
- Se conserva la receta definitiva y la información necesaria para operar y servir el producto.
- La relación con su concepto de origen se conserva mediante agenda_catalogo cuando corresponde.
- Desde aquí pueden gestionarse ficha técnica, precio, emplatado, vajilla y conservación.

Un producto del Catálogo no debe tratarse como una idea pendiente de desarrollar. Si se quiere modificar sustancialmente, se debe abrir un nuevo concepto de desarrollo vinculado al producto de origen, conservando el historial.

## Correspondencia entre términos y datos

| Término funcional | Nombre técnico actual | Función |
|---|---|---|
| Idea | ideas | Biblioteca de inspiración |
| Concepto | agendas | Propuesta concreta que se desarrolla |
| Prueba | development_tests | Iteración de experimentación de un concepto |
| Producto aprobado | Estado de validación del concepto (VALIDACION) | Decisión de que está listo para incorporarse |
| Catálogo | catalogos | Productos aprobados e incorporados |

Relaciones principales:

- idea_agenda: conecta ideas con conceptos. Una idea puede dar lugar a varios conceptos.
- development_tests.agenda_id: conecta cada prueba con su concepto.
- agenda_catalogo: conecta el concepto desarrollado con el producto incorporado al catálogo.

**Importante:** «Agenda» es el nombre técnico heredado de la entidad. En el lenguaje funcional y en las descripciones de la aplicación debemos hablar de **Concepto**. No debe confundirse con una agenda de calendario.

## Sugerencias semanales: planificación transversal

Sugerencias no es una etapa adicional del ciclo de vida. Es una herramienta de planificación que permite decidir qué merece atención durante una semana concreta.

La búsqueda para añadir sugerencias debe poder consultar tres orígenes:

| Origen seleccionable | Qué significa sugerirlo | Acción esperada al seleccionarlo |
|---|---|---|
| Idea | Merece la pena explorar esta inspiración | Valorar si se convierte en concepto |
| Concepto | Merece la pena avanzar en un desarrollo existente | Iniciar o continuar sus pruebas, o resolver el siguiente paso pendiente |
| Producto aprobado / Catálogo | Merece la pena revisar un producto existente | Valorar recuperación, actualización, estacionalidad, promoción o vuelta a la carta |

La selección semanal no cambia automáticamente el estado del elemento de origen ni lo convierte en tarea, prueba o producto. La sugerencia es una referencia de planificación; la decisión y la acción posterior se realizan explícitamente.

También debe poder crearse una sugerencia manual, sin vincularla inicialmente a un registro existente.

### Reglas para la página Sugerencias

1. Buscar en Ideas, Conceptos y Catálogo desde una única experiencia de búsqueda, con filtros o pestañas por tipo de origen.
2. Mostrar siempre una etiqueta visible del origen: **Idea**, **Concepto** o **Producto aprobado**.
3. Al elegir un registro, conservar su referencia y precargar título, descripción y categoría cuando existan; no duplicar el registro original.
4. Permitir añadir observaciones específicas de la semana: por qué se propone, qué se quiere conseguir o qué acción se plantea.
5. Mantener los estados de la sugerencia separados de los estados del ciclo de vida: pendiente, en valoración, seleccionada o descartada.
6. No convertir una sugerencia seleccionada automáticamente en una prueba ni alterar el estado de su Idea, Concepto o producto de Catálogo.
7. Evitar añadir el mismo registro varias veces a la misma semana, salvo que exista una razón explícita para ello.

### Consideración técnica antes de ampliar la búsqueda

La tabla actual public.sugerencias_semanales solo tiene idea_id. Por tanto, hoy puede vincular una sugerencia a una Idea, pero no puede referenciar correctamente un Concepto (agendas) ni un producto del Catálogo (catalogos).

Antes de implementar la búsqueda completa, hay que ampliar el modelo de datos. La opción preferida es añadir agenda_id y catalogo_id como claves foráneas, mantener idea_id y añadir una restricción CHECK que permita como máximo una referencia de origen no nula. Así se conservan las sugerencias manuales sin vínculo y se mantiene la integridad referencial.

**No se debe implementar la búsqueda de Conceptos y Catálogo guardando solo sus títulos en texto ni reutilizando idea_id.** Tampoco se debe modificar la base de datos desde el repositorio: la migración debe revisarse y ejecutarse expresamente en el proyecto Supabase correcto.

## Qué debe quedar claro en cada página

- **Ideas:** biblioteca de inspiración; todavía no son conceptos desarrollados ni productos aprobados.
- **Sugerencias:** planificación semanal transversal; puede proponer Ideas, Conceptos o productos del Catálogo, sin cambiar su estado.
- **Conceptos / Pruebas:** cada concepto agrupa su objetivo y sus pruebas; las pruebas son iteraciones del concepto.
- **Pipeline:** vista del avance de los conceptos por sus estados de desarrollo.
- **Pendientes:** acciones necesarias para avanzar conceptos existentes; no es una lista de ideas ni de sugerencias semanales.
- **Catálogo:** productos aprobados e incorporados; no es la biblioteca de ideas ni el espacio de experimentación.
- **Dashboard semanal:** seguimiento de objetivos y actividad; no sustituye al ciclo de desarrollo.
- **Documentación:** referencia oficial de estas definiciones y relaciones.

## Regla de mantenimiento

Cualquier cambio en nombres, estados, relaciones o comportamiento del ciclo de vida debe actualizar este documento y las descripciones de las páginas afectadas. Si la implementación real no coincide con lo documentado, debe señalarse como pendiente; no se debe presentar una funcionalidad futura como si ya estuviera disponible.
