import { useMemo, useState } from 'react';
import { BookmarkItem } from '../components/BookmarkItem.tsx';
import { useData } from '../context/DataContext.tsx';
import { SortOrder, Bookmark } from '../domain/types.ts';
import { MousePointer2, SortDesc, SortAsc } from 'lucide-react';

const EmptyState = () => (
  <div className="text-center py-20 col-span-full">
    <div className="inline-block p-6 rounded-full bg-slate-100 mb-4">
      <MousePointer2 className="w-10 h-10 text-slate-400" />
    </div>
    <h3 className="text-xl font-medium text-slate-700">Ничего не найдено</h3>
    <p className="text-slate-400 mt-2">Попробуйте изменить фильтры или сбросить выбор</p>
  </div>
);

export const TimelineView = () => {
  const { bookmarks } = useData();
  const [sortOrder, setSortOrder] = useState<SortOrder>('date-desc');

  const viewData = useMemo(() => {
    const sorted = [...bookmarks].sort((a, b) =>
      sortOrder === 'date-asc' ? a.timestamp - b.timestamp : b.timestamp - a.timestamp
    );
    const grouped: Record<number, Record<string, Bookmark[]>> = {};
    sorted.forEach(b => {
      if (!grouped[b.year]) grouped[b.year] = {};
      if (!grouped[b.year][b.monthName]) grouped[b.year][b.monthName] = [];
      grouped[b.year][b.monthName].push(b);
    });
    return grouped;
  }, [bookmarks, sortOrder]);

  if (!Object.keys(viewData).length) return <EmptyState />;

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex justify-end gap-2 mb-4">
        <button onClick={() => setSortOrder('date-desc')} className={`sort-btn ${sortOrder === 'date-desc' ? 'active' : ''}`}>
          <SortDesc className="w-4 h-4" /> Новые
        </button>
        <button onClick={() => setSortOrder('date-asc')} className={`sort-btn ${sortOrder === 'date-asc' ? 'active' : ''}`}>
          <SortAsc className="w-4 h-4" /> Старые
        </button>
      </div>

      <div className="relative pb-20">
        <div className="absolute left-4 md:left-8 top-4 bottom-0 w-0.5 bg-slate-200 -z-10" />
        {Object.keys(viewData)
          .sort((a, b) => sortOrder === 'date-asc' ? Number(a) - Number(b) : Number(b) - Number(a))
          .map((yearKey) => {
            const year = Number(yearKey);
            const months = viewData[year];
            return (
              <div key={year} className="relative">
                <div className="flex items-center mb-8 sticky top-20 z-20">
                  <div className="flex items-center justify-center w-16 h-16 md:w-20 md:h-20 bg-white rounded-2xl border-2 border-indigo-100 text-indigo-600 font-bold text-xl md:text-2xl shadow-sm">
                    {year}
                  </div>
                  <div className="h-0.5 flex-grow bg-indigo-50 ml-4 rounded-full" />
                </div>
                <div className="space-y-8 pl-10 md:pl-24">
                  {Object.entries(months).map(([month, list]: [string, any]) => (
                    <div key={month} className="relative">
                       <div className="flex items-center mb-4">
                         <div className="absolute -left-[29px] md:-left-[58px] w-3 h-3 rounded-full bg-indigo-400 ring-4 ring-white z-10" />
                         <h3 className="text-lg font-bold text-slate-700 capitalize bg-slate-100/80 px-3 py-1 rounded-lg backdrop-blur-sm">
                           {month}
                         </h3>
                         <span className="ml-3 text-xs font-medium text-slate-500 bg-white px-2 py-1 rounded-full border border-slate-200">
                           {list.length}
                         </span>
                       </div>
                       <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                         {list.map((b: Bookmark) => <BookmarkItem key={b.id} item={b} />)}
                       </div>
                    </div>
                  ))}
                </div>
              </div>
            )
        })}
      </div>

      <style>{`
        .sort-btn {
          display: flex; align-items: center; gap: 0.5rem; padding: 0.6rem 1rem;
          border-radius: 0.75rem; font-size: 0.875rem; font-weight: 600;
          border: 1px solid #e2e8f0; transition: all 0.2s; white-space: nowrap;
          background: white; color: #64748b; cursor: pointer;
        }
        .sort-btn:hover { border-color: #cbd5e1; color: #334155; }
        .sort-btn.active { background: #eff6ff; border-color: #bfdbfe; color: #2563eb; }
      `}</style>
    </div>
  );
};
