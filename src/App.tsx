import { useState, useEffect } from 'react';
import { Library, Plus, LogOut } from 'lucide-react';
import { useAuth } from './contexts/AuthContext';
import { AuthForm } from './components/AuthForm';
import { Statistics } from './components/Statistics';
import { ReaderForm } from './components/ReaderForm';
import { BookForm } from './components/BookForm';
import { BorrowingManager } from './components/BorrowingManager';
import { RecommendationPanel } from './components/RecommendationPanel';
import { DataLists } from './components/DataLists';
import { BookDetails } from './components/BookDetails';
import {
  createReader,
  getReaders,
  createBook,
  getBooks,
  borrowBook,
  returnBook,
  getActiveBorrowings,
  deleteBook,
} from './services/library';
import {
  generateRecommendations,
  getRecommendationsForReader,
} from './services/recommendationEngine';
import type { Reader, Book } from './types';

type ViewMode = 'dashboard' | 'add-reader' | 'add-book';

function App() {
  const { user, loading: authLoading, signIn, signUp, signOut } = useAuth();
  const [viewMode, setViewMode] = useState<ViewMode>('dashboard');
  const [readers, setReaders] = useState<Reader[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [activeBorrowings, setActiveBorrowings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  const loadData = async () => {
    try {
      const [readersData, booksData, borrowingsData] = await Promise.all([
        getReaders(),
        getBooks(),
        getActiveBorrowings(),
      ]);
      setReaders(readersData || []);
      setBooks(booksData || []);
      setActiveBorrowings(borrowingsData || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateReader = async (readerData: any) => {
    await createReader(readerData);
    await loadData();
    setViewMode('dashboard');
  };

  const handleCreateBook = async (bookData: any) => {
    await createBook(bookData);
    await loadData();
    setViewMode('dashboard');
  };

  const handleBorrow = async (readerId: string, bookId: string, days: number) => {
    await borrowBook(readerId, bookId, days);
    await loadData();
  };

  const handleReturn = async (borrowingId: string) => {
    await returnBook(borrowingId);
    await loadData();
  };

  const handleGenerateRecommendations = async (readerId: string) => {
    await generateRecommendations(readerId, 10);
  };

  const handleGetRecommendations = async (readerId: string) => {
    return await getRecommendationsForReader(readerId);
  };

  const handleDeleteBook = async (bookId: string) => {
    if (!confirm('Вы уверены, что хотите удалить эту книгу?')) {
      return;
    }
    try {
      await deleteBook(bookId);
      await loadData();
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Ошибка при удалении книги');
    }
  };

  const handleViewBook = (book: Book) => {
    setSelectedBook(book);
  };

  const totalAvailableBooks = books.reduce((sum, book) => sum + book.available_copies, 0);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Загрузка...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthForm onSignIn={signIn} onSignUp={signUp} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Library className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Система управления библиотекой</h1>
                <p className="text-sm text-gray-600">Автоматизация процессов с персональными рекомендациями</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600 mr-2">{user.email}</span>
              <button
                onClick={() => setViewMode('add-reader')}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Читатель
              </button>
              <button
                onClick={() => setViewMode('add-book')}
                className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Книга
              </button>
              <button
                onClick={signOut}
                className="flex items-center gap-2 bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Выход
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {viewMode === 'dashboard' && (
          <div className="space-y-6">
            <Statistics
              totalReaders={readers.length}
              totalBooks={books.length}
              activeBorrowings={activeBorrowings.length}
              availableBooks={totalAvailableBooks}
            />

            <BorrowingManager
              readers={readers}
              books={books}
              onBorrow={handleBorrow}
              onReturn={handleReturn}
              activeBorrowings={activeBorrowings}
              onRefresh={loadData}
            />

            <RecommendationPanel
              readers={readers}
              onGenerateRecommendations={handleGenerateRecommendations}
              onGetRecommendations={handleGetRecommendations}
            />

            <DataLists
              readers={readers}
              books={books}
              onViewBook={handleViewBook}
              onDeleteBook={handleDeleteBook}
            />
          </div>
        )}

        {viewMode === 'add-reader' && (
          <div className="max-w-2xl mx-auto">
            <ReaderForm onSubmit={handleCreateReader} onCancel={() => setViewMode('dashboard')} />
          </div>
        )}

        {viewMode === 'add-book' && (
          <div className="max-w-3xl mx-auto">
            <BookForm onSubmit={handleCreateBook} onCancel={() => setViewMode('dashboard')} />
          </div>
        )}
      </main>

      {selectedBook && (
        <BookDetails book={selectedBook} onClose={() => setSelectedBook(null)} />
      )}
    </div>
  );
}

export default App;
