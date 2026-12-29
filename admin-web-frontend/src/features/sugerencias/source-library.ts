export type SourceKind = "idea" | "agenda" | "catalogo";

type IdeaRow = {
    id: string;
    titulo: string;
    descripcion: string | null;
    categorias: string[] | null;
};
type AgendaRow = {
    id: string;
    titulo: string;
    estado_desarrollo: string | null;
    objetivo: string | null;
    etiquetas: string[] | null;
};
type CatalogoRow = {
    id: string;
    titulo: string;
    categorias: string[] | null;
    ingredientes: string | null;
};
type AgendaCatalogoRow = { agenda_id: string; catalogo_id: string };

export type LibrarySource = {
    key: string;
    kind: SourceKind;
    id: string;
    titulo: string;
    descripcion: string | null;
    categorias: string[] | null;
    etapa: string;
};

function agendaStage(state: string | null): string {
    const normalized = (state ?? "").trim().toUpperCase();
    if (normalized === "VALIDACION") return "Producto aprobado";
    if (normalized === "PRODUCTO") return "Producto en Catálogo";
    if (normalized === "CONCEPTO" || !normalized) return "Concepto";
    return "Pruebas · " + normalized.replaceAll("_", " ");
}

export function buildSuggestionLibrary(
    ideas: IdeaRow[],
    agendas: AgendaRow[],
    catalogos: CatalogoRow[],
    agendaCatalogo: AgendaCatalogoRow[],
): LibrarySource[] {
    const agendasInCatalog = new Set(agendaCatalogo.map(link => link.agenda_id));
    const sources: LibrarySource[] = [
        ...ideas.map(idea => ({
            key: "idea:" + idea.id,
            kind: "idea" as const,
            id: idea.id,
            titulo: idea.titulo,
            descripcion: idea.descripcion,
            categorias: idea.categorias,
            etapa: "Idea",
        })),
        ...agendas.filter(agenda => !agendasInCatalog.has(agenda.id)).map(agenda => ({
            key: "agenda:" + agenda.id,
            kind: "agenda" as const,
            id: agenda.id,
            titulo: agenda.titulo,
            descripcion: agenda.objetivo,
            categorias: agenda.etiquetas,
            etapa: agendaStage(agenda.estado_desarrollo),
        })),
        ...catalogos.map(catalogo => ({
            key: "catalogo:" + catalogo.id,
            kind: "catalogo" as const,
            id: catalogo.id,
            titulo: catalogo.titulo,
            descripcion: catalogo.ingredientes,
            categorias: catalogo.categorias,
            etapa: "Catálogo",
        })),
    ];
    return sources.sort((a, b) => a.titulo.localeCompare(b.titulo, "es"));
}
