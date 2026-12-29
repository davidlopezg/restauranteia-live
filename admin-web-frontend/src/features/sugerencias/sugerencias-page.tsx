import { useEffect, useMemo, useState } from "react";
import { getSupabase } from "@/lib/supabase";

type Idea = { id: string; titulo: string; descripcion: string | null; categorias: string[] | null };
type Suggestion = {
    id: string;
    semana_inicio: string;
    semana_fin: string;
    categoria: string;
    idea_id: string | null;
    titulo: string;
    descripcion: string | null;
    observaciones: string | null;
    estado: "pendiente" | "en_valoracion" | "seleccionada" | "descartada";
    created_at: string;
};

const STATUS: Record<Suggestion["estado"], string> = {
    pendiente: "Pendiente",
    en_valoracion: "En valoración",
    seleccionada: "Seleccionada",
    descartada: "Descartada",
};
const STATUS_STYLE: Record<Suggestion["estado"], string> = {
    pendiente: "bg-secondary text-secondary",
    en_valoracion: "bg-warning-secondary text-warning-primary",
    seleccionada: "bg-success-secondary text-success-primary",
    descartada: "bg-secondary text-tertiary",
};

function localDate(date: Date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}
function mondayOf(value: string) {
    const date = new Date(`${value}T12:00:00`);
    const day = (date.getDay() + 6) % 7;
    date.setDate(date.getDate() - day);
    return localDate(date);
}
function addDays(value: string, days: number) {
    const date = new Date(`${value}T12:00:00`);
    date.setDate(date.getDate() + days);
    return localDate(date);
}
function formatDate(value: string) {
    return new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", year: "numeric" })
        .format(new Date(`${value}T12:00:00`));
}

export const SugerenciasPage = () => {
    const supabase = getSupabase();
    const [week, setWeek] = useState(() => mondayOf(localDate(new Date())));
    const [items, setItems] = useState<Suggestion[]>([]);
    const [ideas, setIdeas] = useState<Idea[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [source, setSource] = useState<"new" | "library">("new");
    const [editing, setEditing] = useState<string | null>(null);
    const [librarySearch, setLibrarySearch] = useState("");
    const [selectedIdea, setSelectedIdea] = useState("");
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("");
    const [notes, setNotes] = useState("");

    const weekEnd = addDays(week, 6);
    const grouped = useMemo(() => {
        const map = new Map<string, Suggestion[]>();
        for (const item of items) map.set(item.categoria, [...(map.get(item.categoria) ?? []), item]);
        return [...map.entries()].sort(([a], [b]) => a.localeCompare(b, "es"));
    }, [items]);
    const filteredIdeas = useMemo(() => {
        const term = librarySearch.trim().toLocaleLowerCase("es");
        return ideas.filter(idea => !term || idea.titulo.toLocaleLowerCase("es").includes(term)
            || (idea.descripcion ?? "").toLocaleLowerCase("es").includes(term));
    }, [ideas, librarySearch]);

    const load = async () => {
        if (!supabase) {
            setError("Supabase no está configurado en esta aplicación.");
            setLoading(false);
            return;
        }
        setLoading(true);
        setError("");
        const [suggestionsResult, ideasResult] = await Promise.all([
            supabase.from("sugerencias_semanales").select("*").eq("semana_inicio", week).order("created_at", { ascending: true }),
            supabase.from("ideas").select("id,titulo,descripcion,categorias").order("titulo", { ascending: true }).limit(500),
        ]);
        if (suggestionsResult.error) setError(suggestionsResult.error.message);
        else setItems((suggestionsResult.data ?? []) as Suggestion[]);
        if (!ideasResult.error) setIdeas((ideasResult.data ?? []) as Idea[]);
        setLoading(false);
    };

    useEffect(() => { void load(); }, [week]);

    const resetForm = () => {
        setShowForm(false);
        setEditing(null);
        setSource("new");
        setSelectedIdea("");
        setTitle("");
        setDescription("");
        setCategory("");
        setNotes("");
        setLibrarySearch("");
    };

    const startCreate = () => {
        resetForm();
        setShowForm(true);
    };

    const chooseIdea = (idea: Idea) => {
        setSelectedIdea(idea.id);
        setTitle(idea.titulo);
        setDescription(idea.descripcion ?? "");
        setCategory(idea.categorias?.[0] ?? "");
    };

    const save = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!supabase) return;
        const cleanTitle = title.trim();
        const cleanCategory = category.trim();
        if (!cleanTitle || !cleanCategory) {
            setError("El título y la categoría son obligatorios.");
            return;
        }
        setError("");
        const payload = {
            semana_inicio: week,
            semana_fin: weekEnd,
            categoria: cleanCategory,
            idea_id: source === "library" ? selectedIdea || null : null,
            titulo: cleanTitle,
            descripcion: description.trim() || null,
            observaciones: notes.trim() || null,
            updated_at: new Date().toISOString(),
        };
        const result = editing
            ? await supabase.from("sugerencias_semanales").update(payload).eq("id", editing)
            : await supabase.from("sugerencias_semanales").insert({ ...payload, estado: "pendiente" });
        if (result.error) {
            setError(result.error.message);
            return;
        }
        setNotice(editing ? "Sugerencia actualizada." : "Sugerencia añadida.");
        resetForm();
        await load();
    };

    const edit = (item: Suggestion) => {
        setEditing(item.id);
        setSource(item.idea_id ? "library" : "new");
        setSelectedIdea(item.idea_id ?? "");
        setTitle(item.titulo);
        setDescription(item.descripcion ?? "");
        setCategory(item.categoria);
        setNotes(item.observaciones ?? "");
        setShowForm(true);
    };

    const updateStatus = async (item: Suggestion, status: Suggestion["estado"]) => {
        if (!supabase) return;
        const { error: updateError } = await supabase.from("sugerencias_semanales")
            .update({ estado: status, updated_at: new Date().toISOString() }).eq("id", item.id);
        if (updateError) setError(updateError.message);
        else { setNotice("Estado actualizado."); await load(); }
    };

    const remove = async (item: Suggestion) => {
        if (!supabase || !window.confirm(`¿Quieres eliminar «${item.titulo}» de esta semana? La idea original no se eliminará.`)) return;
        const { error: deleteError } = await supabase.from("sugerencias_semanales").delete().eq("id", item.id);
        if (deleteError) setError(deleteError.message);
        else { setNotice("Sugerencia eliminada."); await load(); }
    };

    return (
        <div className="mx-auto w-full max-w-6xl space-y-6">
            <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-tertiary">Planificació gastronòmica</p>
                    <h2 className="mt-1 text-2xl font-semibold text-primary">Sugerencias</h2>
                    <p className="mt-1 max-w-2xl text-sm text-tertiary">Planificación semanal para decidir qué merece atención y qué propuestas conviene impulsar. La sugerencia no modifica por sí misma el estado del elemento de origen.</p>
                </div>
                <button onClick={startCreate} className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-solid px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90">
                    <span aria-hidden>＋</span> Añadir sugerencia
                </button>
            </section>

            <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-secondary bg-primary p-4">
                <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-tertiary">Semana seleccionada</p>
                    <p className="mt-1 text-base font-semibold text-primary">{formatDate(week)} — {formatDate(weekEnd)}</p>
                </div>
                <div className="flex items-center gap-2">
                    <button aria-label="Semana anterior" onClick={() => setWeek(addDays(week, -7))} className="rounded-lg border border-secondary px-3 py-2 text-sm text-secondary hover:bg-secondary">←</button>
                    <input aria-label="Seleccionar semana" type="date" value={week} onChange={event => setWeek(mondayOf(event.target.value))} className="rounded-lg border border-secondary bg-primary px-3 py-2 text-sm text-primary" />
                    <button aria-label="Semana siguiente" onClick={() => setWeek(addDays(week, 7))} className="rounded-lg border border-secondary px-3 py-2 text-sm text-secondary hover:bg-secondary">→</button>
                    <button onClick={() => setWeek(mondayOf(localDate(new Date())))} className="rounded-lg px-3 py-2 text-sm font-medium text-brand-primary hover:bg-brand-secondary">Hoy</button>
                </div>
            </section>

            {notice && <p role="status" className="text-sm text-success-primary">{notice}</p>}
            {error && <p role="alert" className="rounded-lg border border-error-secondary bg-error-primary p-3 text-sm text-error-primary">{error}</p>}

            {showForm && (
                <section className="rounded-xl border border-brand-solid/30 bg-primary p-5 shadow-sm">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h3 className="font-semibold text-primary">{editing ? "Editar sugerencia" : "Nueva sugerencia"}</h3>
                            <p className="text-sm text-tertiary">Puedes escribir una propuesta o recuperar una idea de la biblioteca.</p>
                        </div>
                        <button onClick={resetForm} className="rounded-md px-2 py-1 text-sm text-tertiary hover:bg-secondary">Cerrar ×</button>
                    </div>
                    {!editing && (
                        <div className="mb-4 inline-flex rounded-lg bg-secondary p-1">
                            <button type="button" onClick={() => { setSource("new"); setSelectedIdea(""); setTitle(""); setDescription(""); }} className={`rounded-md px-3 py-1.5 text-sm ${source === "new" ? "bg-primary font-semibold text-primary shadow-sm" : "text-secondary"}`}>Crear nueva</button>
                            <button type="button" onClick={() => setSource("library")} className={`rounded-md px-3 py-1.5 text-sm ${source === "library" ? "bg-primary font-semibold text-primary shadow-sm" : "text-secondary"}`}>De la biblioteca</button>
                        </div>
                    )}
                    {source === "library" && (
                        <div className="mb-4 space-y-2">
                            <input value={librarySearch} onChange={event => setLibrarySearch(event.target.value)} placeholder="Buscar una idea..." className="w-full rounded-lg border border-secondary bg-primary px-3 py-2 text-sm text-primary" />
                            <div className="max-h-44 overflow-y-auto rounded-lg border border-secondary">
                                {filteredIdeas.length === 0 ? <p className="p-3 text-sm text-tertiary">No se han encontrado ideas.</p> : filteredIdeas.map(idea => (
                                    <button key={idea.id} type="button" onClick={() => chooseIdea(idea)} className={`block w-full border-b border-secondary px-3 py-2 text-left last:border-0 hover:bg-secondary ${selectedIdea === idea.id ? "bg-brand-secondary" : ""}`}>
                                        <span className="block text-sm font-medium text-primary">{idea.titulo}</span>
                                        <span className="block truncate text-xs text-tertiary">{idea.descripcion || idea.categorias?.join(" · ") || "Sin descripción"}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                    <form onSubmit={save} className="grid gap-3 md:grid-cols-2">
                        <label className="space-y-1 text-sm text-secondary md:col-span-2">Título
                            <input required value={title} onChange={event => setTitle(event.target.value)} className="w-full rounded-lg border border-secondary bg-primary px-3 py-2 text-primary" placeholder="Nombre de la propuesta" />
                        </label>
                        <label className="space-y-1 text-sm text-secondary">Categoria
                            <input required list="sugerencias-categories" value={category} onChange={event => setCategory(event.target.value)} className="w-full rounded-lg border border-secondary bg-primary px-3 py-2 text-primary" placeholder="Pizzes, entrants, vins..." />
                            <datalist id="sugerencias-categories">{[...new Set(ideas.flatMap(idea => idea.categorias ?? []))].map(value => <option key={value} value={value} />)}</datalist>
                        </label>
                        <label className="space-y-1 text-sm text-secondary">Descripción
                            <input value={description} onChange={event => setDescription(event.target.value)} className="w-full rounded-lg border border-secondary bg-primary px-3 py-2 text-primary" placeholder="Descripción breve" />
                        </label>
                        <label className="space-y-1 text-sm text-secondary md:col-span-2">Observacions
                            <textarea rows={2} value={notes} onChange={event => setNotes(event.target.value)} className="w-full rounded-lg border border-secondary bg-primary px-3 py-2 text-primary" placeholder="Coste, temporada, pruebas pendientes..." />
                        </label>
                        <div className="flex justify-end gap-2 md:col-span-2">
                            <button type="button" onClick={resetForm} className="rounded-lg border border-secondary px-4 py-2 text-sm text-secondary">Cancelar</button>
                            <button type="submit" className="rounded-lg bg-brand-solid px-4 py-2 text-sm font-semibold text-white">{editing ? "Guardar cambios" : "Añadir a la semana"}</button>
                        </div>
                    </form>
                </section>
            )}

            {loading ? <div className="rounded-xl border border-secondary p-10 text-center text-sm text-tertiary">Cargando sugerencias…</div>
                : grouped.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-secondary px-6 py-14 text-center">
                        <p className="text-base font-semibold text-primary">Todavía no hay sugerencias para esta semana</p>
                        <p className="mt-1 text-sm text-tertiary">Añade una idea nueva o recupera una de la biblioteca.</p>
                        <button onClick={startCreate} className="mt-4 rounded-lg bg-brand-solid px-4 py-2 text-sm font-semibold text-white">Añadir la primera sugerencia</button>
                    </div>
                ) : (
                    <div className="space-y-5">
                        <div className="flex items-center justify-between text-sm text-tertiary">
                            <span>{items.length} sugerencia{items.length === 1 ? "" : "s"}</span>
                            <span>{grouped.length} categorías</span>
                        </div>
                        {grouped.map(([name, suggestions]) => (
                            <section key={name} className="overflow-hidden rounded-xl border border-secondary bg-primary">
                                <header className="flex items-center justify-between border-b border-secondary bg-secondary/40 px-4 py-3">
                                    <h3 className="text-sm font-semibold uppercase tracking-wide text-primary">{name}</h3>
                                    <span className="rounded-full bg-primary px-2.5 py-1 text-xs text-tertiary">{suggestions.length}</span>
                                </header>
                                <div className="divide-y divide-secondary">
                                    {suggestions.map(item => (
                                        <article key={item.id} className="flex flex-col gap-3 p-4 lg:flex-row lg:items-start lg:justify-between">
                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h4 className="font-semibold text-primary">{item.titulo}</h4>
                                                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[item.estado]}`}>{STATUS[item.estado]}</span>
                                                    {item.idea_id && <span className="text-xs text-tertiary">Biblioteca</span>}
                                                </div>
                                                {item.descripcion && <p className="mt-1 text-sm text-secondary">{item.descripcion}</p>}
                                                {item.observaciones && <p className="mt-2 whitespace-pre-wrap text-xs text-tertiary">{item.observaciones}</p>}
                                            </div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <select aria-label={`Estado de ${item.titulo}`} value={item.estado} onChange={event => void updateStatus(item, event.target.value as Suggestion["estado"])} className="rounded-lg border border-secondary bg-primary px-2 py-1.5 text-xs text-secondary">
                                                    {Object.entries(STATUS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                                                </select>
                                                <button onClick={() => edit(item)} className="rounded-lg border border-secondary px-3 py-1.5 text-xs text-secondary hover:bg-secondary">Editar</button>
                                                <button onClick={() => void remove(item)} className="rounded-lg px-3 py-1.5 text-xs text-error-primary hover:bg-error-primary">Eliminar</button>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            </section>
                        ))}
                    </div>
                )}
        </div>
    );
};
