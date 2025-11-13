import { supabase } from '../lib/supabase';
import type { Book } from '../types';

interface ReaderMetrics {
  total_borrowings: number;
  borrowing_frequency: number;
  days_since_last_borrowing: number | null;
  days_since_registration: number;
  favorite_genres: string[];
  favorite_authors: string[];
}

export const calculateReaderMetrics = async (readerId: string): Promise<ReaderMetrics> => {
  const { data: reader } = await supabase
    .from('readers')
    .select('registration_date')
    .eq('id', readerId)
    .maybeSingle();

  const { data: borrowings } = await supabase
    .from('borrowings')
    .select(`
      *,
      books (genre, author)
    `)
    .eq('reader_id', readerId)
    .order('borrowed_date', { ascending: false });

  if (!reader || !borrowings) {
    return {
      total_borrowings: 0,
      borrowing_frequency: 0,
      days_since_last_borrowing: null,
      days_since_registration: 0,
      favorite_genres: [],
      favorite_authors: [],
    };
  }

  const now = new Date();
  const registrationDate = new Date(reader.registration_date);
  const days_since_registration = Math.floor((now.getTime() - registrationDate.getTime()) / (1000 * 60 * 60 * 24));

  let days_since_last_borrowing: number | null = null;
  if (borrowings.length > 0) {
    const lastBorrowingDate = new Date(borrowings[0].borrowed_date);
    days_since_last_borrowing = Math.floor((now.getTime() - lastBorrowingDate.getTime()) / (1000 * 60 * 60 * 24));
  }

  const borrowing_frequency = days_since_registration > 0
    ? borrowings.length / (days_since_registration / 30)
    : 0;

  const genreCounts: Record<string, number> = {};
  const authorCounts: Record<string, number> = {};

  borrowings.forEach((borrowing: any) => {
    if (borrowing.books) {
      const genre = borrowing.books.genre || '';
      const author = borrowing.books.author || '';

      if (genre) genreCounts[genre] = (genreCounts[genre] || 0) + 1;
      if (author) authorCounts[author] = (authorCounts[author] || 0) + 1;
    }
  });

  const favorite_genres = Object.entries(genreCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([genre]) => genre);

  const favorite_authors = Object.entries(authorCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([author]) => author);

  return {
    total_borrowings: borrowings.length,
    borrowing_frequency,
    days_since_last_borrowing,
    days_since_registration,
    favorite_genres,
    favorite_authors,
  };
};

export const calculateRecommendationScore = (
  book: Book,
  metrics: ReaderMetrics,
  alreadyBorrowed: boolean
): { score: number; reason: string } => {
  let score = 50;
  const reasons: string[] = [];

  if (alreadyBorrowed) {
    return { score: 0, reason: 'Уже прочитана' };
  }

  if (book.available_copies === 0) {
    return { score: 0, reason: 'Нет доступных экземпляров' };
  }

  if (metrics.favorite_genres.includes(book.genre)) {
    const genreBonus = 30;
    score += genreBonus;
    reasons.push(`Любимый жанр: ${book.genre}`);
  }

  if (metrics.favorite_authors.includes(book.author)) {
    const authorBonus = 25;
    score += authorBonus;
    reasons.push(`Любимый автор: ${book.author}`);
  }

  if (metrics.borrowing_frequency > 2) {
    score += 15;
    reasons.push('Активный читатель');
  } else if (metrics.borrowing_frequency > 1) {
    score += 10;
    reasons.push('Регулярный читатель');
  }

  if (metrics.days_since_last_borrowing !== null) {
    if (metrics.days_since_last_borrowing > 30) {
      score += 10;
      reasons.push('Давно не брали книги');
    } else if (metrics.days_since_last_borrowing < 7) {
      score += 5;
      reasons.push('Недавняя активность');
    }
  }

  if (book.available_copies > 3) {
    score += 5;
    reasons.push('Много доступных экземпляров');
  }

  if (reasons.length === 0) {
    reasons.push('Общая рекомендация');
  }

  return {
    score: Math.min(100, Math.max(0, score)),
    reason: reasons.join('; '),
  };
};

export const generateRecommendations = async (readerId: string, limit: number = 10): Promise<void> => {
  const metrics = await calculateReaderMetrics(readerId);

  const { data: borrowedBooks } = await supabase
    .from('borrowings')
    .select('book_id')
    .eq('reader_id', readerId);

  const borrowedBookIds = new Set(borrowedBooks?.map((b) => b.book_id) || []);

  const { data: allBooks } = await supabase
    .from('books')
    .select('*');

  if (!allBooks) return;

  const recommendations: Array<{
    reader_id: string;
    book_id: string;
    score: number;
    reason: string;
  }> = [];

  allBooks.forEach((book) => {
    const alreadyBorrowed = borrowedBookIds.has(book.id);
    const { score, reason } = calculateRecommendationScore(book, metrics, alreadyBorrowed);

    if (score > 0) {
      recommendations.push({
        reader_id: readerId,
        book_id: book.id,
        score,
        reason,
      });
    }
  });

  recommendations.sort((a, b) => b.score - a.score);
  const topRecommendations = recommendations.slice(0, limit);

  await supabase
    .from('recommendations')
    .delete()
    .eq('reader_id', readerId);

  if (topRecommendations.length > 0) {
    await supabase
      .from('recommendations')
      .insert(topRecommendations);
  }
};

export const getRecommendationsForReader = async (readerId: string) => {
  const { data, error } = await supabase
    .from('recommendations')
    .select(`
      *,
      books (*)
    `)
    .eq('reader_id', readerId)
    .order('score', { ascending: false });

  if (error) throw error;
  return data;
};
