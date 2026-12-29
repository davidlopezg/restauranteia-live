// Estructura de navegación del sidebar. Coincide 1:1 con el frontend actual
// (admin-web/frontend/index.html) y con las rutas del backend.
// Cada item apunta a una ruta SPA. Los grupos son collapsables.
//
// Los iconos se asignan en app-sidebar.tsx para no acoplar este módulo a la
// librería de iconos (mantiene `nav-config` puro y testeable).

export type CountKey = "ideas" | "agendas" | "catalogos" | "pendientes";

export interface NavLeaf {
    /** Identificador estable, único dentro del sidebar. */
    id: string;
    /** Etiqueta visible. */
    label: string;
    /** Ruta SPA (`/ideas`, `/agendas/{id}`…). */
    href: string;
    /** Si true, este item aporta un contador al sidebar. */
    countable?: CountKey;
    /** Si true, marca como ruta hija (indentación bajo un grupo). */
    nested?: boolean;
}

export interface NavGroup {
    id: string;
    label: string;
    children: NavLeaf[];
}

export type NavItem = NavLeaf | NavGroup;

export function isGroup(item: NavItem): item is NavGroup {
    return "children" in item;
}

/** Items raíz, en el orden en que aparecen en el sidebar. */
export const NAV_ITEMS: NavItem[] = [
    { id: "dashboard", label: "Dashboard", href: "/cadencia" },
    { id: "ideas", label: "Ideas", href: "/ideas", countable: "ideas" },
    { id: "sugerencias", label: "Sugerencias", href: "/sugerencias" },
    {
        id: "pruebas",
        label: "Desarrollo",
        children: [
            { id: "agendas", label: "Conceptos", href: "/agendas", countable: "agendas", nested: true },
            { id: "pipeline", label: "Pipeline", href: "/desarrollo", nested: true },
            { id: "pendientes", label: "Pendientes", href: "/pendientes", countable: "pendientes", nested: true },
        ],
    },
    {
        id: "catalogo",
        label: "Catálogo",
        children: [
            { id: "catalogo", label: "Catálogo", href: "/catalogos", countable: "catalogos", nested: true },
            { id: "conservacion", label: "Conservación", href: "/conservacion", nested: true },
        ],
    },
    {
        id: "analisis",
        label: "Análisis",
        children: [
            { id: "evaluaciones", label: "Evaluaciones", href: "/evaluaciones", nested: true },
            { id: "emplatado", label: "Emplatado", href: "/emplatado", nested: true },
            { id: "vajilla", label: "Vajilla", href: "/vajilla", nested: true },
        ],
    },
    {
        id: "ia",
        label: "IA Creativa",
        children: [
            { id: "ideas-creativas", label: "Ideas creativas", href: "/ideas-creativas", nested: true },
            { id: "ideas-cientificas", label: "Ideas científicas", href: "/ideas-cientificas", nested: true },
        ],
    },
    {
        id: "docs",
        label: "Documentación",
        children: [
            { id: "documentacion", label: "Cómo funciona", href: "/documentacion", nested: true },
            { id: "settings", label: "Configuración", href: "/settings", nested: true },
        ],
    },
];

/** Aplana la navegación para iterar sobre todas las hojas (usado por use-active-nav). */
export function flattenLeaves(items: NavItem[] = NAV_ITEMS): NavLeaf[] {
    const out: NavLeaf[] = [];
    for (const item of items) {
        if (isGroup(item)) out.push(...flattenLeaves(item.children));
        else out.push(item);
    }
    return out;
}

/** Etiqueta de topbar para una sección (sin el id concreto). */
/** Descripción breve y funcional que acompaña al título de cada sección en la barra superior. */
export const PAGE_DESCRIPTIONS: Record<string, string> = {
    "/": "Estado de conexión y acceso al entorno de administración.",
    "/cadencia": "Seguimiento semanal de objetivos, productos completados y deuda acumulada.",
    "/ideas": "Biblioteca de inspiración y oportunidades. Una idea pasa a concepto cuando decides desarrollarla.",
    "/sugerencias": "Planificación semanal de propuestas. Organiza prioridades sin alterar la fase de desarrollo de cada producto.",
    "/agendas": "Conceptos y desarrollos gastronómicos: concreta ideas y registra sus pruebas hasta la aprobación.",
    "/desarrollo": "Vista del avance de los conceptos y productos que están en proceso de desarrollo.",
    "/pendientes": "Acciones que requieren atención, priorizadas según el estado y el tiempo sin actividad.",
    "/catalogos": "Productos aprobados e incorporados al catálogo, con sus fichas y datos definitivos.",
    "/conservacion": "Consulta pautas y recomendaciones de conservación de productos y elaboraciones.",
    "/evaluaciones": "Consulta las valoraciones y el feedback recogido durante las pruebas y el servicio.",
    "/emplatado": "Generación y revisión de propuestas de emplatado para productos aprobados.",
    "/vajilla": "Inventario y selección de vajilla para las propuestas de emplatado.",
    "/ideas-creativas": "Genera ideas mediante métodos creativos y guarda las que quieras desarrollar.",
    "/ideas-cientificas": "Explora combinaciones de ingredientes desde la química y la ciencia de los alimentos.",
    "/documentacion": "Criterios, conceptos y procesos que explican cómo funciona la aplicación y su flujo gastronómico.",
    "/settings": "Configuración de proveedores de IA, modelos y plantillas.",
};

export const SECTION_TITLES: Record<string, string> = {
    "/cadencia": "Dashboard",
    "/desarrollo": "Pipeline",
    "/pendientes": "Pendientes",
    "/ideas": "Ideas",
    "/sugerencias": "Sugerencias",
    "/ideas-creativas": "Ideas creativas",
    "/ideas-cientificas": "Ideas científicas",
    "/agendas": "Conceptos",
    "/catalogos": "Catálogo",
    "/conservacion": "Conservación",
    "/evaluaciones": "Evaluaciones",
    "/emplatado": "Emplatado IA",
    "/vajilla": "Vajilla",
    "/documentacion": "Documentación",
    "/settings": "Configuración",
};
