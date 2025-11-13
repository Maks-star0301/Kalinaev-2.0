import { Users, BookOpen, Eye, Trash2 } from 'lucide-react';
import type { Reader, Book } from '../types';

interface DataListsProps {
  readers: Reader[];
  books: Book[];
  onViewBook: (book: Book) => void;
  onDeleteBook: (bookId: string) => void;
}

export const DataLists = ({ readers, books, onViewBook, onDeleteBook }: DataListsProps) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-6 h-6 text-blue-600" />
          <h2 className="text-xl font-bold text-gray-800">Читатели</h2>
        </div>

        {readers.length === 0 ? (
          <p className="text-gray-500 text-center py-8">Нет зарегистрированных читателей</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Имя</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Email</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Телефон</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Регистрация</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {readers.map((reader) => (
                  <tr key={reader.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900">{reader.full_name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{reader.email || '-'}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{reader.phone || '-'}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {new Date(reader.registration_date).toLocaleDateString('ru-RU')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className="w-6 h-6 text-green-600" />
          <h2 className="text-xl font-bold text-gray-800">Книги</h2>
        </div>

        {books.length === 0 ? (
          <p className="text-gray-500 text-center py-8">Нет книг в библиотеке</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Название</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Автор</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Жанр</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Доступно</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Действия</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {books.map((book) => (
                  <tr key={book.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900">{book.title}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{book.author}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{book.genre || '-'}</td>
                    <td className="px-4 py-3 text-sm">
                      <span
                        className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                          book.available_copies > 0
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {book.available_copies} / {book.total_copies}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onViewBook(book)}
                          className="text-blue-600 hover:text-blue-700 transition-colors"
                          title="Просмотр"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDeleteBook(book.id)}
                          className="text-red-600 hover:text-red-700 transition-colors"
                          title="Удалить"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
