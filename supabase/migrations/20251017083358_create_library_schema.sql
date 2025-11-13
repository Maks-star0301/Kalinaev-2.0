/*
  # Library Management System Schema

  1. New Tables
    - `readers`
      - `id` (uuid, primary key)
      - `full_name` (text, required)
      - `email` (text, unique)
      - `phone` (text)
      - `registration_date` (timestamptz, auto-generated)
      - `created_at` (timestamptz, auto-generated)
    
    - `books`
      - `id` (uuid, primary key)
      - `title` (text, required)
      - `author` (text, required)
      - `isbn` (text, unique)
      - `genre` (text)
      - `publication_year` (integer)
      - `total_copies` (integer, default 1)
      - `available_copies` (integer, default 1)
      - `description` (text)
      - `created_at` (timestamptz, auto-generated)
    
    - `borrowings`
      - `id` (uuid, primary key)
      - `reader_id` (uuid, foreign key to readers)
      - `book_id` (uuid, foreign key to books)
      - `borrowed_date` (timestamptz, auto-generated)
      - `due_date` (timestamptz)
      - `returned_date` (timestamptz, nullable)
      - `status` (text, 'borrowed' or 'returned')
      - `created_at` (timestamptz, auto-generated)
    
    - `recommendations`
      - `id` (uuid, primary key)
      - `reader_id` (uuid, foreign key to readers)
      - `book_id` (uuid, foreign key to books)
      - `score` (numeric, calculated recommendation score)
      - `reason` (text, explanation of recommendation)
      - `created_at` (timestamptz, auto-generated)

  2. Security
    - Enable RLS on all tables
    - Add policies for public read access (library kiosk mode)
    - Add policies for data modification

  3. Important Notes
    - All tables use UUID primary keys
    - Timestamps are automatically managed
    - Foreign key constraints ensure data integrity
    - Default values prevent null errors
*/

-- Create readers table
CREATE TABLE IF NOT EXISTS readers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text UNIQUE,
  phone text,
  registration_date timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Create books table
CREATE TABLE IF NOT EXISTS books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  author text NOT NULL,
  isbn text UNIQUE,
  genre text DEFAULT '',
  publication_year integer,
  total_copies integer DEFAULT 1,
  available_copies integer DEFAULT 1,
  description text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create borrowings table
CREATE TABLE IF NOT EXISTS borrowings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reader_id uuid NOT NULL REFERENCES readers(id) ON DELETE CASCADE,
  book_id uuid NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  borrowed_date timestamptz DEFAULT now(),
  due_date timestamptz NOT NULL,
  returned_date timestamptz,
  status text DEFAULT 'borrowed' CHECK (status IN ('borrowed', 'returned')),
  created_at timestamptz DEFAULT now()
);

-- Create recommendations table
CREATE TABLE IF NOT EXISTS recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reader_id uuid NOT NULL REFERENCES readers(id) ON DELETE CASCADE,
  book_id uuid NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  score numeric NOT NULL DEFAULT 0,
  reason text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  UNIQUE(reader_id, book_id)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_borrowings_reader_id ON borrowings(reader_id);
CREATE INDEX IF NOT EXISTS idx_borrowings_book_id ON borrowings(book_id);
CREATE INDEX IF NOT EXISTS idx_borrowings_status ON borrowings(status);
CREATE INDEX IF NOT EXISTS idx_recommendations_reader_id ON recommendations(reader_id);
CREATE INDEX IF NOT EXISTS idx_recommendations_score ON recommendations(score DESC);

-- Enable Row Level Security
ALTER TABLE readers ENABLE ROW LEVEL SECURITY;
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE borrowings ENABLE ROW LEVEL SECURITY;
ALTER TABLE recommendations ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (library kiosk mode)
CREATE POLICY "Anyone can view readers"
  ON readers FOR SELECT
  USING (true);

CREATE POLICY "Anyone can create readers"
  ON readers FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update readers"
  ON readers FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can view books"
  ON books FOR SELECT
  USING (true);

CREATE POLICY "Anyone can create books"
  ON books FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update books"
  ON books FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can view borrowings"
  ON borrowings FOR SELECT
  USING (true);

CREATE POLICY "Anyone can create borrowings"
  ON borrowings FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update borrowings"
  ON borrowings FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can view recommendations"
  ON recommendations FOR SELECT
  USING (true);

CREATE POLICY "Anyone can create recommendations"
  ON recommendations FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update recommendations"
  ON recommendations FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete recommendations"
  ON recommendations FOR DELETE
  USING (true);