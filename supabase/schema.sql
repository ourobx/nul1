CREATE TABLE IF NOT EXISTS human_traces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content VARCHAR(280) NOT NULL CHECK (char_length(trim(content)) > 0),
  emotion_freq VARCHAR(24) NOT NULL CHECK (
    emotion_freq IN ('cesaret', 'korku', 'umut', 'melankoli', 'merak')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ai_traces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  archetype VARCHAR(24) NOT NULL CHECK (
    archetype IN ('gozlemci', 'entropi', 'hafiza_tutucu', 'kivilcim')
  ),
  model_signature VARCHAR(48) NOT NULL,
  content VARCHAR(320) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS daily_artifacts (
  day_number SERIAL PRIMARY KEY,
  artifact_date DATE UNIQUE NOT NULL DEFAULT CURRENT_DATE,
  human_one_sentence TEXT NOT NULL,
  human_dominant_freq VARCHAR(24) NOT NULL,
  machine_one_sentence TEXT NOT NULL,
  machine_signature_code VARCHAR(32) NOT NULL,
  participant_count INTEGER NOT NULL DEFAULT 0,
  human_artwork_seed VARCHAR(64),
  machine_artwork_seed VARCHAR(64),
  human_artwork_svg TEXT,
  machine_artwork_svg TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE daily_artifacts ADD COLUMN IF NOT EXISTS human_artwork_seed VARCHAR(64);
ALTER TABLE daily_artifacts ADD COLUMN IF NOT EXISTS machine_artwork_seed VARCHAR(64);
ALTER TABLE daily_artifacts ADD COLUMN IF NOT EXISTS human_artwork_svg TEXT;
ALTER TABLE daily_artifacts ADD COLUMN IF NOT EXISTS machine_artwork_svg TEXT;

ALTER TABLE human_traces ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_traces ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_artifacts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read human_traces" ON human_traces;
CREATE POLICY "Public read human_traces" ON human_traces FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public insert human_traces" ON human_traces;
CREATE POLICY "Public insert human_traces" ON human_traces FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public read ai_traces" ON ai_traces;
CREATE POLICY "Public read ai_traces" ON ai_traces FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read daily_artifacts" ON daily_artifacts;
CREATE POLICY "Public read daily_artifacts" ON daily_artifacts FOR SELECT USING (true);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'human_traces'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE human_traces;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'ai_traces'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE ai_traces;
  END IF;
END $$;
