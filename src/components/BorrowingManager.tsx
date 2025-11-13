import { useState } from 'react';
import { BookOpen, RotateCcw, Calendar } from 'lucide-react';
import type { Reader, Book } from '../types';

interface BorrowingManagerProps {
  readers: Reader[];
  books: Book[];
  onBorrow: (readerId: string, bookId: string, days: number) => Promise<void>;
  onReturn: (borrowingId: string) => Promise<void>;
  activeBorrowings: any[];
  onRefresh: () => void;
}

export const BorrowingManager = ({
  readers,
  books,
  onBorrow,
  onReturn,
  activeBorrowings,
  onRefresh,
}: BorrowingManagerProps) => {
  const [selectedReader, setSelectedReader] = useState('');
  const [selectedBook, setSelectedBook] = useState('');
  const [days, setDays] = useState('14');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleBorrow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReader || !selectedBook) return;

    setError('');
    setLoading(true);

    try {
      await onBorrow(selectedReader, selectedBook, parseInt(days));
      setSelectedReader('');
      setSelectedBook('');
      setDays('14');
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Произошла ошибка');
    } finally {
      setLoading(false);
    }
  };

  const handleReturn = async (borrowingId: string) => {
    setLoading(true);
    try {
      await onReturn(borrowingId);
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Произошла ошибка');
    } finally {
      setLoading(false);
    }
  };

  const availableBooks = books.filter((book) => book.available_copies > 0);

  return (
    <div className="space-y-6">
      <form onSubmit={handleBorrow} className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className="w-6 h-6 text-orange-600" />
          <h2 className="text-xl font-bold text-gray-800">Выдача книги</h2>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Читатель *
            </label>
            <select
              value={selectedReader}
              onChange={(e) => setSelectedReader(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="">Выберите читателя</option>
              {readers.map((reader) => (
                <option key={reader.id} value={reader.id}>
                  {reader.full_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Книга *
            </label>
            <select
              value={selectedBook}
              onChange={(e) => setSelectedBook(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="">Выберите книгу</option>
              {availableBooks.map((book) => (
                <option key={book.id} value={book.id}>
                  {book.title} - {book.author} ({book.available_copies} доступно)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Срок (дней) *
            </label>
            <input
              type="number"
              value={days}
              onChange={(e) => setDays(e.target.value)}
              required
              min="1"
              max="90"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-4 w-full bg-orange-600 text-white px-4 py-2 rounded-md hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Выдача...' : 'Выдать книгу'}
        </button>
      </form>

      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-bold text-gray-800">Активные выдачи</h2>
          </div>
          <button
            onClick={onRefresh}
            className="text-blue-600 hover:text-blue-700 transition-colors"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>

        {activeBorrowings.length === 0 ? (
          <p className="text-gray-500 text-center py-8">Нет активных выдач</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Читатель</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Книга</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Дата выдачи</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Вернуть до</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Действия</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {activeBorrowings.map((borrowing) => {
                  const dueDate = new Date(borrowing.due_date);
                  const isOverdue = dueDate < new Date();

                  return (
                    <tr key={borrowing.id} className={isOverdue ? 'bg-red-50' : ''}>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {borrowing.readers?.full_name || 'N/A'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {borrowing.books?.title || 'N/A'} - {borrowing.books?.author || 'N/A'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {new Date(borrowing.borrowed_date).toLocaleDateString('ru-RU')}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <span className={isOverdue ? 'text-red-600 font-medium' : 'text-gray-600'}>
                          {dueDate.toLocaleDateString('ru-RU')}
                          {isOverdue && ' (просрочено)'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleReturn(borrowing.id)}
                          disabled={loading}
                          className="text-sm bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 disabled:opacity-50 transition-colors"
                        >
                          Вернуть
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
