export interface Reader {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  registration_date: string;
  created_at: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string | null;
  genre: string;
  publication_year: number | null;
  total_copies: number;
  available_copies: number;
  description: string;
  created_at: string;
}

export interface Borrowing {
  id: string;
  reader_id: string;
  book_id: string;
  borrowed_date: string;
  due_date: string;
  returned_date: string | null;
  status: 'borrowed' | 'returned';
  created_at: string;
}

export interface Recommendation {
  id: string;
  reader_id: string;
  book_id: string;
  score: number;
  reason: string;
  created_at: string;
}

export interface ReaderWithStats extends Reader {
  total_borrowings: number;
  active_borrowings: number;
  days_since_last_borrowing: number | null;
  days_since_registration: number;
  borrowing_frequency: number;
}

export interface BookWithDetails extends Book {
  borrowing_count: number;
  current_borrowers: number;
}

export interface RecommendationWithBook extends Recommendation {
  book: Book;
}
