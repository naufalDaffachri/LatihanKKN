-- Buat tabel untuk aduan masyarakat
CREATE TABLE IF NOT EXISTS complaints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  photo_url TEXT,
  reporter_phone TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Mengatur Row Level Security (RLS) pada tabel complaints
ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;

-- Kebijakan (Policy) agar siapa saja (anon) dapat MENAMBAH data aduan
CREATE POLICY "Publik dapat menambah aduan" 
  ON complaints FOR INSERT 
  TO anon, authenticated
  WITH CHECK (true);

-- Kebijakan agar hanya admin (authenticated) yang bisa MELIHAT aduan
CREATE POLICY "Admin dapat melihat aduan"
  ON complaints FOR SELECT 
  TO authenticated
  USING (true);

-- Buat bucket storage jika belum ada
-- Harap dilakukan manual melalui Dashboard Supabase Storage dengan nama "complaints-images"
-- Lalu atur policy di storage agar Public dapat Upload.
