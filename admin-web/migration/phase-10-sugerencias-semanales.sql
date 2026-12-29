-- Sugerencias gastronómicas por semana.
-- Ejecutar en el proyecto Supabase iprvxvsqpvsbvqbnfvly.
-- Tabla nueva en public: no altera ideas, agendas, catalogos ni weekly_objectives.

CREATE TABLE IF NOT EXISTS public.sugerencias_semanales (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    semana_inicio date NOT NULL,
    semana_fin date NOT NULL,
    categoria text NOT NULL CHECK (length(trim(categoria)) > 0),
    idea_id uuid NULL REFERENCES notion_migration.ideas(id) ON DELETE SET NULL,
    titulo text NOT NULL CHECK (length(trim(titulo)) > 0),
    descripcion text NULL,
    observaciones text NULL,
    estado text NOT NULL DEFAULT 'pendiente'
        CHECK (estado IN ('pendiente', 'en_valoracion', 'seleccionada', 'descartada')),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT sugerencias_semana_valida CHECK (semana_fin = semana_inicio + 6),
    CONSTRAINT sugerencias_semana_lunes CHECK (extract(isodow FROM semana_inicio) = 1)
);

CREATE INDEX IF NOT EXISTS idx_sugerencias_semana_categoria
    ON public.sugerencias_semanales (semana_inicio, categoria);

CREATE INDEX IF NOT EXISTS idx_sugerencias_idea
    ON public.sugerencias_semanales (idea_id)
    WHERE idea_id IS NOT NULL;

ALTER TABLE public.sugerencias_semanales ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "sugerencias_select_authenticated" ON public.sugerencias_semanales;
CREATE POLICY "sugerencias_select_authenticated"
    ON public.sugerencias_semanales FOR SELECT TO authenticated
    USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "sugerencias_insert_authenticated" ON public.sugerencias_semanales;
CREATE POLICY "sugerencias_insert_authenticated"
    ON public.sugerencias_semanales FOR INSERT TO authenticated
    WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "sugerencias_update_authenticated" ON public.sugerencias_semanales;
CREATE POLICY "sugerencias_update_authenticated"
    ON public.sugerencias_semanales FOR UPDATE TO authenticated
    USING (auth.uid() IS NOT NULL)
    WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "sugerencias_delete_authenticated" ON public.sugerencias_semanales;
CREATE POLICY "sugerencias_delete_authenticated"
    ON public.sugerencias_semanales FOR DELETE TO authenticated
    USING (auth.uid() IS NOT NULL);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.sugerencias_semanales TO authenticated;

COMMENT ON TABLE public.sugerencias_semanales IS
    'Propostes gastronòmiques assignades a una setmana i categoria. idea_id és opcional per admetre suggeriments creats directament.';
