import { X, BookOpen, Calendar, Hash, User } from 'lucide-react';
import type { Book } from '../types';

interface BookDetailsProps {
  book: Book;
  onClose: () => void;
}

export const BookDetails = ({ book, onClose }: BookDetailsProps) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Информация о книге</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <BookOpen className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Название</p>
                <p className="text-lg font-semibold text-gray-900">{book.title}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <User className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Автор</p>
                <p className="text-lg text-gray-900">{book.author}</p>
              </div>
            </div>

            {book.isbn && (
              <div className="flex items-start gap-3">
                <Hash className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-500">ISBN</p>
                  <p className="text-lg text-gray-900 font-mono">{book.isbn}</p>
                </div>
              </div>
            )}

            {book.publication_year && (
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-500">Год издания</p>
                  <p className="text-lg text-gray-900">{book.publication_year}</p>
                </div>
              </div>
            )}

            {book.genre && (
              <div className="flex items-start gap-3">
                <BookOpen className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-500">Жанр</p>
                  <p className="text-lg text-gray-900">{book.genre}</p>
                </div>
              </div>
            )}
          </div>

          <div className="border-t pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-lg p-4">
                <p className="text-sm font-medium text-blue-900">Всего экземпляров</p>
                <p className="text-2xl font-bold text-blue-600 mt-1">{book.total_copies}</p>
              </div>
              <div className="bg-green-50 rounded-lg p-4">
                <p className="text-sm font-medium text-green-900">Доступно</p>
                <p className="text-2xl font-bold text-green-600 mt-1">{book.available_copies}</p>
              </div>
            </div>
          </div>

          {book.description && (
            <div className="border-t pt-4">
              <p className="text-sm font-medium text-gray-500 mb-2">Описание</p>
              <p className="text-gray-700 leading-relaxed">{book.description}</p>
            </div>
          )}

          <div className="border-t pt-4">
            <button
              onClick={onClose}
              className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
            >
              Закрыть
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
