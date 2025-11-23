import { useState } from 'react';
import { Globe, Search, X, Code } from 'lucide-react';

interface HostsModalProps {
  isOpen: boolean;
  onClose: () => void;
  hosts: [string, number][];
  onSelectHost: (host: string) => void;
  selectedHost: string | null;
}

export const HostsModal = ({
  isOpen,
  onClose,
  hosts,
  onSelectHost,
  selectedHost
}: HostsModalProps) => {
  const [search, setSearch] = useState('');

  if (!isOpen) return null;

  const filteredHosts = hosts.filter(([host]) =>
    host.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Globe className="w-5 h-5 text-indigo-500" />
            Все домены ({hosts.length})
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 border-b border-slate-100">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Поиск по домену..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
              autoFocus
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {filteredHosts.map(([host, count]) => (
              <button
                key={host}
                onClick={() => {
                  onSelectHost(host);
                  onClose();
                }}
                className={`flex items-center justify-between p-3 rounded-lg border transition-all ${
                  selectedHost === host
                    ? 'bg-indigo-50 border-indigo-200 ring-1 ring-indigo-200'
                    : 'bg-white border-slate-100 hover:border-indigo-200 hover:shadow-sm'
                }`}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  {host === 'Script' ? (
                     <Code className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  ) : (
                    <img
                      src={`https://www.google.com/s2/favicons?domain=${host}&sz=32`}
                      alt=""
                      className="w-4 h-4 opacity-70 flex-shrink-0"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                  )}
                  <span className={`text-sm truncate ${selectedHost === host ? 'font-semibold text-indigo-700' : 'text-slate-700'}`}>
                    {host}
                  </span>
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${selectedHost === host ? 'bg-indigo-200 text-indigo-800' : 'bg-slate-100 text-slate-500'}`}>
                  {count}
                </span>
              </button>
            ))}
            {filteredHosts.length === 0 && (
              <div className="col-span-full text-center py-8 text-slate-400">
                Ничего не найдено
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
