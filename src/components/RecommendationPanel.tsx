import { useState } from 'react';
import { Sparkles, TrendingUp, RefreshCw } from 'lucide-react';
import type { Reader } from '../types';

interface RecommendationPanelProps {
  readers: Reader[];
  onGenerateRecommendations: (readerId: string) => Promise<void>;
  onGetRecommendations: (readerId: string) => Promise<any[]>;
}

export const RecommendationPanel = ({
  readers,
  onGenerateRecommendations,
  onGetRecommendations,
}: RecommendationPanelProps) => {
  const [selectedReader, setSelectedReader] = useState('');
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!selectedReader) return;

    setError('');
    setLoading(true);

    try {
      await onGenerateRecommendations(selectedReader);
      const recs = await onGetRecommendations(selectedReader);
      setRecommendations(recs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Произошла ошибка');
    } finally {
      setLoading(false);
    }
  };

  const handleReaderChange = async (readerId: string) => {
    setSelectedReader(readerId);
    if (readerId) {
      setLoading(true);
      try {
        const recs = await onGetRecommendations(readerId);
        setRecommendations(recs);
      } catch (err) {
        setRecommendations([]);
      } finally {
        setLoading(false);
      }
    } else {
      setRecommendations([]);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-50';
    if (score >= 60) return 'text-blue-600 bg-blue-50';
    if (score >= 40) return 'text-yellow-600 bg-yellow-50';
    return 'text-gray-600 bg-gray-50';
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-6 h-6 text-yellow-500" />
        <h2 className="text-xl font-bold text-gray-800">Персональные рекомендации</h2>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <div className="space-y-4">
        <div className="flex gap-3">
          <select
            value={selectedReader}
            onChange={(e) => handleReaderChange(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
          >
            <option value="">Выберите читателя</option>
            {readers.map((reader) => (
              <option key={reader.id} value={reader.id}>
                {reader.full_name}
              </option>
            ))}
          </select>

          <button
            onClick={handleGenerate}
            disabled={!selectedReader || loading}
            className="flex items-center gap-2 bg-yellow-500 text-white px-4 py-2 rounded-md hover:bg-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Генерация...' : 'Обновить'}
          </button>
        </div>

        {!selectedReader && (
          <div className="text-center py-12 text-gray-500">
            <TrendingUp className="w-16 h-16 mx-auto mb-3 opacity-30" />
            <p>Выберите читателя для просмотра рекомендаций</p>
          </div>
        )}

        {selectedReader && recommendations.length === 0 && !loading && (
          <div className="text-center py-12 text-gray-500">
            <p>Нет рекомендаций</p>
            <p className="text-sm mt-2">Нажмите "Обновить" для генерации</p>
          </div>
        )}

        {recommendations.length > 0 && (
          <div className="space-y-3 mt-4">
            {recommendations.map((rec) => (
              <div
                key={rec.id}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{rec.books?.title}</h3>
                    <p className="text-sm text-gray-600">{rec.books?.author}</p>
                    {rec.books?.genre && (
                      <span className="inline-block mt-1 text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                        {rec.books.genre}
                      </span>
                    )}
                  </div>
                  <div className={`text-center px-3 py-2 rounded-lg ${getScoreColor(rec.score)}`}>
                    <div className="text-2xl font-bold">{Math.round(rec.score)}</div>
                    <div className="text-xs">балл</div>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Причина:</span> {rec.reason}
                  </p>
                </div>
                {rec.books?.description && (
                  <p className="text-sm text-gray-500 mt-2">{rec.books.description}</p>
                )}
                <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
                  <span>
                    Доступно: {rec.books?.available_copies} из {rec.books?.total_copies}
                  </span>
                  {rec.books?.publication_year && (
                    <span>Год: {rec.books.publication_year}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
