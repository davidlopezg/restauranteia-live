import { NavLink, useLocation } from "react-router";

const STEPS = [
    { number: "01", title: "Idea", detail: "Inspiración", href: "/ideas", paths: ["/ideas", "/ideas-creativas", "/ideas-cientificas"] },
    { number: "02", title: "Concepto", detail: "Propuesta concreta", href: "/agendas", paths: ["/agendas"] },
    { number: "03", title: "Pruebas", detail: "Experimentar y validar", href: "/desarrollo", paths: ["/desarrollo", "/evaluaciones"] },
    { number: "04", title: "Producto aprobado", detail: "Validación final", href: "/agendas", paths: [] },
    { number: "05", title: "Catálogo", detail: "Producto incorporado", href: "/catalogos", paths: ["/catalogos", "/emplatado", "/vajilla"] },
] as const;

/** Recordatorio compacto del ciclo de vida, visible desde todas las páginas autenticadas. */
export const WorkflowRibbon = () => {
    const { pathname } = useLocation();
    const active = STEPS.findIndex(step => step.paths.some(path => pathname === path || pathname.startsWith(path + "/")));

    return (
        <nav aria-label="Proceso de desarrollo de productos" className="border-b border-secondary bg-secondary/30 px-4 py-2 md:px-6">
            <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto">
                <span className="mr-1 hidden shrink-0 text-[10px] font-semibold uppercase tracking-wider text-tertiary lg:inline">Ciclo de producto</span>
                {STEPS.map((step, index) => (
                    <div key={step.number} className="flex shrink-0 items-center gap-2">
                        {index > 0 && <span aria-hidden className="text-tertiary">→</span>}
                        <NavLink
                            to={step.href}
                            aria-current={active === index ? "step" : undefined}
                            className={({ isActive }) =>
                                `inline-flex items-center gap-2 rounded-md px-2 py-1 transition-colors hover:bg-primary ${active === index || (step.paths.length > 0 && isActive) ? "bg-primary text-primary shadow-xs" : "text-tertiary"}`
                            }
                        >
                            <span className={`text-[10px] font-semibold ${active === index ? "text-brand-primary" : "text-tertiary"}`}>{step.number}</span>
                            <span className="text-xs font-semibold">{step.title}</span>
                            <span className="hidden text-[11px] text-tertiary sm:inline">{step.detail}</span>
                        </NavLink>
                    </div>
                ))}
                <NavLink to="/documentacion" className="ml-auto shrink-0 rounded-md px-2 py-1 text-xs font-medium text-brand-primary hover:bg-primary">
                    Cómo funciona
                </NavLink>
            </div>
        </nav>
    );
};

const stages = [
    {
        number: "01",
        title: "IDEA",
        subtitle: "Inspiración que merece ser explorada",
        description: "Es una observación, referencia, ingrediente, combinación o posibilidad que despierta interés. Todavía no es una propuesta de producto ni implica que vayamos a desarrollarla.",
        example: "Encontramos una combinación que nos atrae: higos, prosciutto y queso azul.",
        destination: "Biblioteca de Ideas",
        href: "/ideas",
        action: "Guardar la referencia y su contexto para no perderla.",
    },
    {
        number: "02",
        title: "CONCEPTO",
        subtitle: "Propuesta que queremos desarrollar",
        description: "La idea se convierte en una propuesta concreta para Sol de Nit. Definimos qué queremos conseguir, para quién, por qué encaja en la carta y cómo podría funcionar. En el modelo de datos de la app, este concepto se gestiona como una Agenda.",
        example: "Desarrollar una pizza de higos, prosciutto y queso azul para valorar su incorporación a la carta.",
        destination: "Conceptos / Desarrollo",
        href: "/agendas",
        action: "Definir el objetivo y preparar la primera prueba.",
    },
    {
        number: "03",
        title: "PRUEBAS",
        subtitle: "Experimentación y validación",
        description: "Se realizan una o varias iteraciones en cocina. En cada prueba registramos receta utilizada, cantidades, cambios, costes, fotografías, resultado y, cuando corresponda, feedback de mesa. Comparamos lo obtenido con el objetivo del concepto.",
        example: "Probar el equilibrio entre dulzor, salinidad y potencia del queso; ajustar cantidades, valorar el coste y comprobar el resultado al salir del horno.",
        destination: "Desarrollo / Pruebas",
        href: "/desarrollo",
        action: "Registrar cada iteración y conservar su historial. Si no alcanza el nivel esperado, ajustar y volver a probar.",
    },
    {
        number: "04",
        title: "PRODUCTO APROBADO",
        subtitle: "Decisión después de validar las pruebas",
        description: "El concepto ha superado las pruebas y la revisión final confirma que está listo para incorporarse a la oferta. La aprobación es una decisión explícita y todavía no significa que el producto ya esté dado de alta en el Catálogo. En el modelo actual corresponde al estado VALIDACION.",
        example: "La receta, el coste, la operativa y la presentación han alcanzado el nivel esperado; se aprueba el producto para su incorporación.",
        destination: "Validación del concepto",
        href: "/agendas",
        action: "Confirmar la validación y autorizar su alta en el Catálogo.",
    },
    {
        number: "05",
        title: "CATÁLOGO",
        subtitle: "Producto aprobado e incorporado",
        description: "Aquí queda la versión definitiva del producto, con su receta técnica e imagen aprobadas. A partir de este punto ya forma parte de la oferta del restaurante y se conserva su ficha operativa.",
        example: "La pizza aprobada se da de alta en el Catálogo y queda disponible para su gestión en la carta.",
        destination: "Catálogo",
        href: "/catalogos",
        action: "Mantener la ficha definitiva y gestionar sus elementos asociados.",
    },
] as const;

export const ProductWorkflowGuide = () => (
    <div className="mx-auto w-full max-w-5xl space-y-6">
        <header className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-tertiary">Método de trabajo · Sol de Nit</p>
            <h1 className="text-2xl font-semibold text-primary">De una idea a un producto</h1>
            <p className="max-w-3xl text-sm leading-6 text-secondary">
                Todo producto nuevo sigue cinco etapas: Idea → Concepto → Pruebas → Producto aprobado → Catálogo. La aprobación es una decisión explícita después de las pruebas; el Catálogo es el registro del producto ya incorporado.
            </p>
        </header>

        <div className="grid gap-2 sm:grid-cols-5">
            {stages.map((stage, index) => (
                <div key={stage.number} className="flex items-center gap-2 rounded-lg border border-secondary bg-primary p-3">
                    <span className="text-xs font-semibold text-brand-primary">{stage.number}</span>
                    <span className="text-sm font-semibold text-primary">{stage.title}</span>
                    {index < stages.length - 1 && <span className="ml-auto text-tertiary sm:hidden">→</span>}
                </div>
            ))}
        </div>

        <div className="space-y-3">
            {stages.map(stage => (
                <section key={stage.number} className="rounded-xl border border-secondary bg-primary p-4 md:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <p className="text-xs font-semibold tracking-wider text-brand-primary">ETAPA {stage.number}</p>
                            <h2 className="mt-1 text-lg font-semibold text-primary">{stage.title}</h2>
                            <p className="text-sm font-medium text-secondary">{stage.subtitle}</p>
                        </div>
                        <NavLink to={stage.href} className="rounded-md border border-secondary px-3 py-1.5 text-xs font-medium text-secondary hover:bg-secondary">
                            Abrir sección →
                        </NavLink>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-secondary">{stage.description}</p>
                    <div className="mt-3 rounded-lg bg-secondary/50 p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-tertiary">Ejemplo · Pizza de higos, prosciutto y queso azul</p>
                        <p className="mt-1 text-sm leading-5 text-primary">{stage.example}</p>
                    </div>
                    <div className="mt-3 grid gap-2 text-sm sm:grid-cols-[150px_1fr]">
                        <span className="text-xs font-medium text-tertiary">Dónde vive en la app</span>
                        <span className="text-secondary">{stage.destination}</span>
                        <span className="text-xs font-medium text-tertiary">Qué hacemos</span>
                        <span className="text-secondary">{stage.action}</span>
                    </div>
                </section>
            ))}
        </div>

        <section className="rounded-xl border border-secondary bg-primary p-4 md:p-5">
            <h2 className="text-base font-semibold text-primary">No confundir las secciones</h2>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-secondary">
                <li><strong className="text-primary">Ideas:</strong> biblioteca de referencias e inspiraciones. Guardar una idea no significa que se vaya a desarrollar.</li>
                <li><strong className="text-primary">Sugerencias semanales:</strong> planificación transversal para priorizar Ideas, Conceptos y productos aprobados del Catálogo. No es una etapa del ciclo ni modifica el estado del elemento.</li>
                <li><strong className="text-primary">Concepto:</strong> es la propuesta concreta que se decide desarrollar. En el modelo técnico se guarda como Agenda; de ella cuelgan las pruebas y su evolución.</li>
                <li><strong className="text-primary">Pruebas:</strong> son iteraciones reales de cocina vinculadas a un Concepto. No se sobrescriben: se conserva el historial.</li>
                <li><strong className="text-primary">Producto aprobado:</strong> ha superado las pruebas y la validación final (`VALIDACION`); todavía está pendiente de incorporarse al Catálogo.</li>
                <li><strong className="text-primary">Catálogo:</strong> contiene productos aprobados, no ideas pendientes ni conceptos en experimentación.</li>
            </ul>
        </section>

        <section className="rounded-xl border border-secondary bg-primary p-4 md:p-5">
            <h2 className="text-base font-semibold text-primary">Cuándo avanza un producto</h2>
            <p className="mt-2 text-sm leading-6 text-secondary">
                Una idea avanza cuando decidimos convertirla en concepto. Un concepto pasa a pruebas cuando está suficientemente definido para experimentar. Las pruebas pueden repetirse hasta conseguir un resultado satisfactorio. Solo después de revisar los mínimos, la receta definitiva y la imagen final se aprueba su incorporación al catálogo.
            </p>
            <p className="mt-2 text-sm font-medium text-primary">Regla práctica: primero interés, después intención, luego evidencia y finalmente aprobación.</p>
        </section>
    </div>
);
