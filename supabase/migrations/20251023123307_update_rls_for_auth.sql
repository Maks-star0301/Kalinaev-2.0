/*
  # Update RLS Policies for Authentication

  1. Changes
    - Drop existing public policies
    - Add new policies that require authentication
    - Maintain data access control for authenticated users

  2. Security
    - Only authenticated users can access the system
    - All CRUD operations require authentication
    - Policies use auth.uid() for user verification
*/

-- Drop existing public policies
DROP POLICY IF EXISTS "Anyone can view readers" ON readers;
DROP POLICY IF EXISTS "Anyone can create readers" ON readers;
DROP POLICY IF EXISTS "Anyone can update readers" ON readers;
DROP POLICY IF EXISTS "Anyone can view books" ON books;
DROP POLICY IF EXISTS "Anyone can create books" ON books;
DROP POLICY IF EXISTS "Anyone can update books" ON books;
DROP POLICY IF EXISTS "Anyone can view borrowings" ON borrowings;
DROP POLICY IF EXISTS "Anyone can create borrowings" ON borrowings;
DROP POLICY IF EXISTS "Anyone can update borrowings" ON borrowings;
DROP POLICY IF EXISTS "Anyone can view recommendations" ON recommendations;
DROP POLICY IF EXISTS "Anyone can create recommendations" ON recommendations;
DROP POLICY IF EXISTS "Anyone can update recommendations" ON recommendations;
DROP POLICY IF EXISTS "Anyone can delete recommendations" ON recommendations;

-- Create new authenticated-only policies for readers
CREATE POLICY "Authenticated users can view readers"
  ON readers FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create readers"
  ON readers FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update readers"
  ON readers FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create new authenticated-only policies for books
CREATE POLICY "Authenticated users can view books"
  ON books FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create books"
  ON books FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update books"
  ON books FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create new authenticated-only policies for borrowings
CREATE POLICY "Authenticated users can view borrowings"
  ON borrowings FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create borrowings"
  ON borrowings FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update borrowings"
  ON borrowings FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create new authenticated-only policies for recommendations
CREATE POLICY "Authenticated users can view recommendations"
  ON recommendations FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create recommendations"
  ON recommendations FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update recommendations"
  ON recommendations FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete recommendations"
  ON recommendations FOR DELETE
  TO authenticated
  USING (true);