-- Fase 11: permitir que una sugerencia semanal enlace cualquier etapa del ciclo.
-- Ejecutar en Supabase: iprvxvsqpvsbvqbnfvly.
-- Reutiliza idea_id y las relaciones existentes idea_agenda / agenda_catalogo.
-- No crea, cambia ni elimina registros de Ideas, Agendas o Catálogos.

ALTER TABLE public.sugerencias_semanales
    ADD COLUMN IF NOT EXISTS agenda_id uuid NULL,
    ADD COLUMN IF NOT EXISTS catalogo_id uuid NULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'sugerencias_semanales_agenda_id_fkey'
          AND conrelid = 'public.sugerencias_semanales'::regclass
    ) THEN
        ALTER TABLE public.sugerencias_semanales
            ADD CONSTRAINT sugerencias_semanales_agenda_id_fkey
            FOREIGN KEY (agenda_id)
            REFERENCES notion_migration.agendas(id)
            ON DELETE SET NULL;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'sugerencias_semanales_catalogo_id_fkey'
          AND conrelid = 'public.sugerencias_semanales'::regclass
    ) THEN
        ALTER TABLE public.sugerencias_semanales
            ADD CONSTRAINT sugerencias_semanales_catalogo_id_fkey
            FOREIGN KEY (catalogo_id)
            REFERENCES notion_migration.catalogos(id)
            ON DELETE SET NULL;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'sugerencias_semanales_origen_unico'
          AND conrelid = 'public.sugerencias_semanales'::regclass
    ) THEN
        ALTER TABLE public.sugerencias_semanales
            ADD CONSTRAINT sugerencias_semanales_origen_unico
            CHECK (num_nonnulls(idea_id, agenda_id, catalogo_id) <= 1);
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_sugerencias_agenda
    ON public.sugerencias_semanales (agenda_id)
    WHERE agenda_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_sugerencias_catalogo
    ON public.sugerencias_semanales (catalogo_id)
    WHERE catalogo_id IS NOT NULL;

COMMENT ON COLUMN public.sugerencias_semanales.idea_id IS
    'Origen de la sugerencia cuando procede de una Idea.';
COMMENT ON COLUMN public.sugerencias_semanales.agenda_id IS
    'Origen de la sugerencia cuando procede de un Concepto, desarrollo en pruebas o producto aprobado.';
COMMENT ON COLUMN public.sugerencias_semanales.catalogo_id IS
    'Origen de la sugerencia cuando procede de un producto incorporado al Catálogo.';
