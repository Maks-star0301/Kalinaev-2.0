/*
  # Add Delete Policies

  1. Changes
    - Add DELETE policies for books table
    - Add DELETE policies for readers table (for completeness)

  2. Security
    - Only authenticated users can delete records
    - Maintains consistency with other CRUD operations
*/

CREATE POLICY "Authenticated users can delete books"
  ON books FOR DELETE
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can delete readers"
  ON readers FOR DELETE
  TO authenticated
  USING (true);