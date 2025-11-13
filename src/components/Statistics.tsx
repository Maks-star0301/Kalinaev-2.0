import { Users, BookOpen, TrendingUp, Clock } from 'lucide-react';

interface StatisticsProps {
  totalReaders: number;
  totalBooks: number;
  activeBorrowings: number;
  availableBooks: number;
}

export const Statistics = ({
  totalReaders,
  totalBooks,
  activeBorrowings,
  availableBooks,
}: StatisticsProps) => {
  const stats = [
    {
      label: 'Всего читателей',
      value: totalReaders,
      icon: Users,
      color: 'bg-blue-500',
    },
    {
      label: 'Всего книг',
      value: totalBooks,
      icon: BookOpen,
      color: 'bg-green-500',
    },
    {
      label: 'Активные выдачи',
      value: activeBorrowings,
      icon: Clock,
      color: 'bg-orange-500',
    },
    {
      label: 'Доступно книг',
      value: availableBooks,
      icon: TrendingUp,
      color: 'bg-teal-500',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div
            key={index}
            className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
