import { supabase } from '../lib/supabase';
import type { Reader, Book } from '../types';
import { validateReaderData, validateBookData } from '../utils/validation';

export const createReader = async (readerData: Omit<Reader, 'id' | 'registration_date' | 'created_at'>) => {
  const errors = validateReaderData({
    full_name: readerData.full_name,
    email: readerData.email || undefined,
    phone: readerData.phone || undefined,
  });
  if (errors.length > 0) {
    throw new Error(errors.map(e => e.message).join(', '));
  }

  const { data, error } = await supabase
    .from('readers')
    .insert([readerData])
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const getReaders = async () => {
  const { data, error } = await supabase
    .from('readers')
    .select('*')
    .order('registration_date', { ascending: false });

  if (error) throw error;
  return data;
};

export const getReaderById = async (id: string) => {
  const { data, error } = await supabase
    .from('readers')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const createBook = async (bookData: Omit<Book, 'id' | 'created_at'>) => {
  const errors = validateBookData({
    title: bookData.title,
    author: bookData.author,
    isbn: bookData.isbn || undefined,
    publication_year: bookData.publication_year || undefined,
    total_copies: bookData.total_copies,
  });

  if (errors.length > 0) {
    throw new Error(errors.map(e => e.message).join(', '));
  }

  const { data, error } = await supabase
    .from('books')
    .insert([{ ...bookData, available_copies: bookData.total_copies }])
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const getBooks = async () => {
  const { data, error } = await supabase
    .from('books')
    .select('*')
    .order('title', { ascending: true });

  if (error) throw error;
  return data;
};

export const getBookById = async (id: string) => {
  const { data, error } = await supabase
    .from('books')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const borrowBook = async (readerId: string, bookId: string, daysToReturn: number = 14) => {
  const book = await getBookById(bookId);

  if (!book) {
    throw new Error('Книга не найдена');
  }

  if (book.available_copies <= 0) {
    throw new Error('Нет доступных экземпляров');
  }

  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + daysToReturn);

  const { data: borrowing, error: borrowError } = await supabase
    .from('borrowings')
    .insert([{
      reader_id: readerId,
      book_id: bookId,
      due_date: dueDate.toISOString(),
      status: 'borrowed',
    }])
    .select()
    .single();

  if (borrowError) throw borrowError;

  const { error: updateError } = await supabase
    .from('books')
    .update({ available_copies: book.available_copies - 1 })
    .eq('id', bookId);

  if (updateError) throw updateError;

  return borrowing;
};

export const returnBook = async (borrowingId: string) => {
  const { data: borrowing, error: fetchError } = await supabase
    .from('borrowings')
    .select('*, books(*)')
    .eq('id', borrowingId)
    .maybeSingle();

  if (fetchError) throw fetchError;
  if (!borrowing) throw new Error('Запись о выдаче не найдена');

  const { error: updateBorrowingError } = await supabase
    .from('borrowings')
    .update({
      returned_date: new Date().toISOString(),
      status: 'returned',
    })
    .eq('id', borrowingId);

  if (updateBorrowingError) throw updateBorrowingError;

  const book = borrowing.books as Book;
  const { error: updateBookError } = await supabase
    .from('books')
    .update({ available_copies: book.available_copies + 1 })
    .eq('id', book.id);

  if (updateBookError) throw updateBookError;

  return borrowing;
};

export const getActiveBorrowings = async (readerId?: string) => {
  let query = supabase
    .from('borrowings')
    .select(`
      *,
      readers(*),
      books(*)
    `)
    .eq('status', 'borrowed')
    .order('borrowed_date', { ascending: false });

  if (readerId) {
    query = query.eq('reader_id', readerId);
  }

  const { data, error } = await query;

  if (error) throw error;
  return data;
};

export const getBorrowingHistory = async (readerId?: string) => {
  let query = supabase
    .from('borrowings')
    .select(`
      *,
      readers(*),
      books(*)
    `)
    .order('borrowed_date', { ascending: false });

  if (readerId) {
    query = query.eq('reader_id', readerId);
  }

  const { data, error } = await query;

  if (error) throw error;
  return data;
};

export const deleteBook = async (bookId: string) => {
  const { data: activeBorrowings } = await supabase
    .from('borrowings')
    .select('id')
    .eq('book_id', bookId)
    .eq('status', 'borrowed');

  if (activeBorrowings && activeBorrowings.length > 0) {
    throw new Error('Невозможно удалить книгу: есть активные выдачи');
  }

  const { error } = await supabase
    .from('books')
    .delete()
    .eq('id', bookId);

  if (error) throw error;
};
