-- Recipe Book (Christmas 2026)
-- Additive only: new tables, a storage bucket, and one settings table.
-- Nothing existing is altered, so this is safe to run on the live DB on Dec 25.

-- One recipe per drink per author (Eric, Nick, Classic)
CREATE TABLE IF NOT EXISTS recipes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    menu_item_id UUID NOT NULL REFERENCES menu_items(id) ON DELETE CASCADE,
    author TEXT NOT NULL CHECK (author IN ('eric', 'nick', 'classic')),
    glass TEXT,
    method TEXT,
    ice TEXT,
    garnish TEXT,
    -- [{ "amount": "2", "unit": "oz", "item": "Rye whiskey", "note": "Rittenhouse" }]
    ingredients JSONB NOT NULL DEFAULT '[]'::jsonb,
    -- ["Stir 30 seconds", "Strain over a large cube"]
    steps JSONB NOT NULL DEFAULT '[]'::jsonb,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (menu_item_id, author)
);

CREATE INDEX IF NOT EXISTS idx_recipes_menu_item ON recipes(menu_item_id);

DROP TRIGGER IF EXISTS update_recipes_updated_at ON recipes;
CREATE TRIGGER update_recipes_updated_at
    BEFORE UPDATE ON recipes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Any number of photos per recipe; exactly one may be the headline
CREATE TABLE IF NOT EXISTS recipe_photos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipe_id UUID NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
    storage_path TEXT NOT NULL,
    is_headline BOOLEAN NOT NULL DEFAULT false,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_recipe_photos_recipe ON recipe_photos(recipe_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_recipe_photos_one_headline
    ON recipe_photos(recipe_id) WHERE is_headline;

-- Simple key/value settings (e.g. show_guest_photos)
CREATE TABLE IF NOT EXISTS app_settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO app_settings (key, value) VALUES ('show_guest_photos', 'false'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- Bartender-only: RLS on with no public policies.
-- All access goes through API routes using the service role key.
ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

-- Photo storage. Public read so <img> tags work (file names are random UUIDs);
-- uploads and deletes only happen server-side with the service role key.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('recipe-photos', 'recipe-photos', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;
