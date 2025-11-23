import { useMemo, useState } from 'react';
import { BookmarkItem } from '../components/BookmarkItem.tsx';
import { useData } from '../context/DataContext.tsx';
import { SortOrder, Bookmark } from '../domain/types.ts';
import { MousePointer2, Code, TrendingUp, SortAsc } from 'lucide-react';

const EmptyState = () => (
  <div className="text-center py-20 col-span-full">
    <div className="inline-block p-6 rounded-full bg-slate-100 mb-4">
      <MousePointer2 className="w-10 h-10 text-slate-400" />
    </div>
    <h3 className="text-xl font-medium text-slate-700">Ничего не найдено</h3>
    <p className="text-slate-400 mt-2">Попробуйте изменить фильтры или сбросить выбор</p>
  </div>
);

export const HostsView = () => {
  const { bookmarks } = useData();
  const [sortOrder, setSortOrder] = useState<SortOrder>('count-desc');

  const viewData = useMemo(() => {
     const hostsMap: Record<string, Bookmark[]> = {};
     bookmarks.forEach(b => {
       if (!hostsMap[b.host]) hostsMap[b.host] = [];
       hostsMap[b.host].push(b);
     });
     let hostsArray = Object.entries(hostsMap).map(([host, items]) => ({
       host, items, count: items.length, lastActivity: Math.max(...items.map(i => i.timestamp))
     }));
     if (sortOrder === 'count-desc') hostsArray.sort((a, b) => b.count - a.count);
     else if (sortOrder === 'name-asc') hostsArray.sort((a, b) => a.host.localeCompare(b.host));
     else hostsArray.sort((a, b) => b.count - a.count);
     return hostsArray;
  }, [bookmarks, sortOrder]);

  if (!viewData.length) return <EmptyState />;

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex justify-end gap-2 mb-4">
        <button onClick={() => setSortOrder('count-desc')} className={`sort-btn ${sortOrder === 'count-desc' ? 'active' : ''}`}>
          <TrendingUp className="w-4 h-4" /> Популярные
        </button>
        <button onClick={() => setSortOrder('name-asc')} className={`sort-btn ${sortOrder === 'name-asc' ? 'active' : ''}`}>
          <SortAsc className="w-4 h-4" /> По имени
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 pb-20">
        {viewData.map((hostGroup: any) => (
          <div key={hostGroup.host} className="bg-white rounded-xl border border-slate-200 hover:shadow-md transition-all overflow-hidden flex flex-col max-h-[400px]">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <div className="flex items-center gap-3 overflow-hidden">
                 {hostGroup.host === 'Script' ? (
                   <Code className="w-5 h-5 text-slate-400" />
                 ) : (
                   <img
                    src={`https://www.google.com/s2/favicons?domain=${hostGroup.host}&sz=32`}
                    alt=""
                    className="w-5 h-5 opacity-80"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                 )}
                <h3 className="font-bold text-slate-700 truncate text-sm" title={hostGroup.host}>{hostGroup.host}</h3>
              </div>
              <span className="bg-white border border-slate-200 text-slate-600 text-xs font-bold px-2 py-1 rounded-full">
                {hostGroup.count}
              </span>
            </div>

            <div className="p-2 overflow-y-auto custom-scrollbar flex-1 bg-white">
              <div className="space-y-1">
                 {hostGroup.items.map((b: Bookmark) => (
                   <BookmarkItem key={b.id} item={b} minimal={true} />
                 ))}
              </div>
            </div>
          </div>
        ))}
      </div>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
        .sort-btn {
          display: flex; align-items: center; gap: 0.5rem; padding: 0.6rem 1rem;
          border-radius: 0.75rem; font-size: 0.875rem; font-weight: 600;
          border: 1px solid #e2e8f0; transition: all 0.2s; white-space: nowrap;
          background: white; color: #64748b; cursor: pointer;
        }
        .sort-btn.active { background: #eff6ff; border-color: #bfdbfe; color: #2563eb; }
      `}</style>
    </div>
  );
};
