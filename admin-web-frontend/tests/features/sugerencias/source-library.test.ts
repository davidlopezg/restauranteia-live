import { describe, expect, it } from "vitest";
import { buildSuggestionLibrary } from "@/features/sugerencias/source-library";

describe("buildSuggestionLibrary", () => {
    const ideas = [{ id: "i1", titulo: "Idea de carpaccio", descripcion: null, categorias: ["Entrantes"] }];
    const agendas = [
        { id: "a1", titulo: "Carpaccio de calabacín", estado_desarrollo: "CONCEPTO", objetivo: "Desarrollar el plato", etiquetas: ["Entrantes"] },
        { id: "a2", titulo: "Pizza de temporada", estado_desarrollo: "VALIDACION", objetivo: null, etiquetas: null },
    ];
    const catalogos = [{ id: "c1", titulo: "Carpaccio de Calabacín", categorias: ["Entrantes"], ingredientes: "Calabacín, aceite" }];

    it("mantiene las etapas como fuentes distintas y oculta el desarrollo vinculado al catálogo", () => {
        const result = buildSuggestionLibrary(ideas, agendas, catalogos, [{ agenda_id: "a1", catalogo_id: "c1" }]);

        expect(result.map(item => item.key)).toContain("idea:i1");
        expect(result.map(item => item.key)).not.toContain("agenda:a1");
        expect(result.map(item => item.key)).toContain("catalogo:c1");
        expect(result.find(item => item.key === "agenda:a2")?.etapa).toBe("Producto aprobado");
    });

    it("no deduplica por título cuando no existe una relación explícita", () => {
        const result = buildSuggestionLibrary([], [agendas[0]], catalogos, []);

        expect(result.map(item => item.key)).toContain("agenda:a1");
        expect(result.map(item => item.key)).toContain("catalogo:c1");
    });
});
