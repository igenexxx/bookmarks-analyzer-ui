import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { 
  Calendar, 
  Search, 
  Upload, 
  Clock, 
  Hash, 
  TrendingUp,
  BookOpen,
  LayoutList,
  Grid,
  PieChart,
  Activity,
  SortAsc,
  SortDesc,
  MousePointer2,
  Code,
  Sun,
  Globe,
  X,
  BarChartHorizontal,
  List,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Loader2,
  Folder
} from 'lucide-react';
import { useAvailability } from './hooks/useAvailability';

// --- ChartJS Registration ---
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler
);

// --- Types ---

interface Bookmark {
  id: string;
  name: string;
  url: string;
  date: Date;
  year: number;
  monthName: string;
  timestamp: number;
  host: string;
  tld: string;
  hour: number; // 0-23
  dayOfWeek: number; // 0-6 (Sun-Sat)
  path: string[];
}

type Tab = 'timeline' | 'hosts' | 'infographics';
type SortOrder = 'date-desc' | 'date-asc' | 'count-desc' | 'name-asc';

// --- Helpers ---

const getFavicon = (url: string) => {
  try {
    if (url.trim().toLowerCase().startsWith('javascript:')) return '';
    const domain = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
  } catch (e) {
    return '';
  }
};

const getDomainInfo = (url: string) => {
  try {
    if (url.trim().toLowerCase().startsWith('javascript:')) return { domain: 'Script', tld: 'js' };
    const hostname = new URL(url).hostname;
    const parts = hostname.split('.');
    const tld = parts.length > 1 ? parts[parts.length - 1] : 'local';
    return { 
      domain: hostname.replace(/^www\./, ''),
      tld: `.${tld}`
    };
  } catch (e) {
    return { domain: 'local', tld: 'local' };
  }
};

const createBookmarkObj = (name: string, url: string, timestamp: number, path: string[] = []): Bookmark | null => {
  if (!url || isNaN(timestamp)) return null;
  
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return null;

  const { domain, tld } = getDomainInfo(url);

  return {
    id: Math.random().toString(36).substr(2, 9),
    name: name || 'Без названия',
    url: url,
    date: date,
    year: date.getFullYear(),
    monthName: date.toLocaleString('ru-RU', { month: 'long' }),
    timestamp: timestamp,
    host: domain,
    tld: tld,
    hour: date.getHours(),
    dayOfWeek: date.getDay(),
    path: path
  };
};

// --- Components ---

const StatCard = ({ icon: Icon, label, value, subValue, color }: any) => (
  <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4 hover:shadow-md transition-shadow">
    <div className={`p-3 rounded-full ${color} bg-opacity-10`}>
      <Icon className={`w-6 h-6 ${color.replace('bg-', 'text-')}`} />
    </div>
    <div>
      <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">{label}</p>
      <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
      {subValue && <p className="text-xs text-slate-400 mt-1">{subValue}</p>}
    </div>
  </div>
);

const BookmarkItem = ({ item, minimal = false }: { item: Bookmark, minimal?: boolean }) => {
  const isBookmarklet = item.url.trim().toLowerCase().startsWith('javascript:');
  const { status, lastCheck, check } = useAvailability(item.url);
  const itemRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          check();
        }
      },
      { threshold: 0.1 }
    );

    if (itemRef.current) {
      observer.observe(itemRef.current);
    }

    return () => observer.disconnect();
  }, [check]);

  const handleClick = (e: React.MouseEvent) => {
    if (isBookmarklet) {
      e.preventDefault();
      navigator.clipboard.writeText(item.url);
      alert('Скрипт скопирован в буфер обмена');
    }
  };

  const getStatusIcon = () => {
    if (isBookmarklet) return null;
    switch (status) {
      case 'reachable': return <CheckCircle2 className="w-3 h-3 text-emerald-500" />;
      case 'error': return <AlertCircle className="w-3 h-3 text-red-500" />;
      case 'checking': return <Loader2 className="w-3 h-3 text-slate-400 animate-spin" />;
      default: return <HelpCircle className="w-3 h-3 text-slate-300" />;
    }
  };

  const getLastCheckLabel = () => {
    if (!lastCheck) return 'Не проверялось';
    return `Проверено: ${new Date(lastCheck).toLocaleString('ru-RU')}`;
  };

  return (
    <a 
      ref={itemRef}
      href={isBookmarklet ? '#' : item.url} 
      onClick={isBookmarklet ? handleClick : undefined}
      target={isBookmarklet ? undefined : "_blank"}
      rel={isBookmarklet ? undefined : "noopener noreferrer"}
      className={`group block bg-white rounded-lg border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all duration-200 relative overflow-hidden ${minimal ? 'p-2' : 'p-3'}`}
    >
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${isBookmarklet ? 'bg-amber-400' : 'bg-indigo-500'} opacity-0 group-hover:opacity-100 transition-opacity`} />
      <div className="flex items-start space-x-3">
        {!minimal && (
          <div className="flex-shrink-0 mt-1">
             {isBookmarklet ? (
               <Code className="w-5 h-5 text-amber-500 opacity-80" />
             ) : (
                <img 
                  src={getFavicon(item.url)} 
                  alt="" 
                  className="w-5 h-5 rounded-sm opacity-70 group-hover:opacity-100 transition-opacity"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />
             )}
          </div>
        )}
        <div className="flex-1 min-w-0">
          {item.path.length > 0 && !minimal && (
            <div className="flex items-center gap-1 text-[10px] text-slate-400 mb-1 flex-wrap">
              <Folder className="w-3 h-3" />
              {item.path.map((folder, i) => (
                <span key={i} className="flex items-center">
                  <span className="hover:text-slate-600 transition-colors">{folder}</span>
                  {i < item.path.length - 1 && <span className="mx-1">/</span>}
                </span>
              ))}
            </div>
          )}
          <div className="flex items-center justify-between gap-2">
            <h4 className={`font-medium text-slate-800 truncate group-hover:text-indigo-600 transition-colors ${minimal ? 'text-xs' : 'text-sm'}`}>
              {item.name || (isBookmarklet ? 'Скрипт' : item.url)}
            </h4>
            {!isBookmarklet && (
              <div className="flex items-center gap-1 flex-shrink-0" title={getLastCheckLabel()}>
                 {getStatusIcon()}
                 <button 
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      check(true);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-slate-100 rounded-full transition-all"
                    title="Проверить снова"
                 >
                   <RefreshCw className={`w-3 h-3 text-slate-400 ${status === 'checking' ? 'animate-spin' : ''}`} />
                 </button>
              </div>
            )}
          </div>
          {!minimal && (
            <div className="flex items-center mt-1 space-x-2">
              <span className="text-xs text-slate-400 flex items-center truncate max-w-[120px]">
                 {item.host}
              </span>
              <span className="text-[10px] text-slate-300">•</span>
              <span className="text-[10px] text-slate-400">
                {item.date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
            </div>
          )}
          {minimal && (
             <div className="text-[10px] text-slate-400 mt-0.5">
               {item.date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })}
             </div>
          )}
        </div>
      </div>
    </a>
  );
};

// --- Modal Component ---

const HostsModal = ({ 
  isOpen, 
  onClose, 
  hosts, 
  onSelectHost, 
  selectedHost 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  hosts: [string, number][]; 
  onSelectHost: (host: string) => void;
  selectedHost: string | null;
}) => {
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

// --- Main Application ---

export default function TimelineApp() {
  const [rawBookmarks, setRawBookmarks] = useState<Bookmark[]>([]);
  
  // -- Filters State --
  const [filterText, setFilterText] = useState('');
  const [selectedTld, setSelectedTld] = useState<string | null>(null);
  const [selectedHost, setSelectedHost] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<Tab>('infographics'); 
  const [sortOrder, setSortOrder] = useState<SortOrder>('date-desc');
  const [loading, setLoading] = useState(false);
  const [showHostsModal, setShowHostsModal] = useState(false);

  // --- Parsers ---
  const parseCSV = (csvText: string): Bookmark[] => {
    const lines = csvText.split('\n');
    const result: Bookmark[] = [];
    
    // Pass 1: Build Map of all items (Folders and URLs)
    const itemsMap = new Map<string, { id: string, parentId: string, name: string, type: string }>();
    const rawItems: any[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      const cols = line.split(';');
      // id;parent_id;original_id;name;url;type;group_key;add_date
      const id = cols[0];
      const parentId = cols[1];
      const name = cols[3];
      const url = cols[4];
      const type = cols[5];
      const dateStr = cols[7];

      const item = { id, parentId, name, url, type, dateStr };
      itemsMap.set(id, item);
      rawItems.push(item);
    }

    // Pass 2: Process URLs and resolve paths
    for (const item of rawItems) {
      if (item.url && item.dateStr) { // It's a bookmark
        const path: string[] = [];
        let currentParentId = item.parentId;
        
        // Walk up the tree
        // Limit depth to avoid infinite loops if cycle exists
        let depth = 0;
        while (currentParentId && itemsMap.has(currentParentId) && depth < 20) {
          const parent = itemsMap.get(currentParentId);
          if (parent) {
             path.unshift(parent.name);
             currentParentId = parent.parentId;
          }
          depth++;
        }

        const timestamp = parseInt(item.dateStr, 10) * 1000;
        const b = createBookmarkObj(item.name, item.url, timestamp, path);
        if (b) result.push(b);
      }
    }
    return result;
  };

  const parseHTML = (htmlText: string): Bookmark[] => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlText, 'text/html');
    const result: Bookmark[] = [];

    const traverse = (element: Element, currentPath: string[]) => {
      const children = Array.from(element.children);
      
      for (const child of children) {
        if (child.tagName === 'DT') {
          const h3 = child.querySelector('h3');
          const dl = child.querySelector('dl');
          const a = child.querySelector('a');

          if (h3) {
            const folderName = h3.textContent || 'Untitled';
            // Recursively process the DL sibling or child
            // Common pattern: DT contains H3, then DL is sibling of H3 (inside DT) or sibling of DT
            if (dl) {
              traverse(dl, [...currentPath, folderName]);
            } else {
               // Sometimes DL is the next sibling of DT? 
               // Standard Netscape: <DT><H3>...</H3><DL>...</DL>
               // But DOMParser might parse it as DT contains H3, and DL is sibling?
               // Let's check next sibling of child (DT)
               const nextSibling = child.nextElementSibling;
               if (nextSibling && nextSibling.tagName === 'DL') {
                  traverse(nextSibling, [...currentPath, folderName]);
               }
            }
          } else if (a) {
             const url = a.getAttribute('href');
             const addDate = a.getAttribute('add_date');
             const name = a.textContent || 'Untitled';
             
             if (url && addDate) {
               const timestamp = parseInt(addDate, 10) * 1000;
               const b = createBookmarkObj(name, url, timestamp, currentPath);
               if (b) result.push(b);
             }
          }
        } else if (child.tagName === 'DL') {
           // Direct DL child (e.g. root DL)
           traverse(child, currentPath);
        }
      }
    };

    const mainDL = doc.querySelector('dl');
    if (mainDL) {
      traverse(mainDL, []);
    } else {
      // Fallback: traverse body
      traverse(doc.body, []);
    }
    
    return result;
  };

  useEffect(() => { 
    const MOCK_CSV = `id;parent_id;original_id;name;url;type;group_key;add_date
1;;3;JetBrains Academy;https://hyperskill.org;url;2021-12;1639985752
2;;4;Bookmarks;chrome://bookmarks/;url;2018-02;1519675385
`;
    const initialData = parseCSV(MOCK_CSV);
    setRawBookmarks(initialData); 
  }, []);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setLoading(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      let parsedData: Bookmark[] = [];
      if (file.name.endsWith('.html') || text.includes('<!DOCTYPE NETSCAPE')) {
        parsedData = parseHTML(text);
      } else {
        parsedData = parseCSV(text);
      }
      setRawBookmarks(parsedData);
      setLoading(false);
    };
    reader.readAsText(file);
  };

  // --- Data Processing Pipeline (Enhanced with Filters) ---

  const filteredBookmarks = useMemo(() => {
    let data = rawBookmarks;

    // 1. Text Filter
    if (filterText) {
      const lowerFilter = filterText.toLowerCase();
      data = data.filter(b => 
        (b.name && b.name.toLowerCase().includes(lowerFilter)) || 
        (b.url && b.url.toLowerCase().includes(lowerFilter)) ||
        (b.host && b.host.toLowerCase().includes(lowerFilter))
      );
    }

    // 2. TLD Filter
    if (selectedTld) {
      data = data.filter(b => b.tld === selectedTld);
    }

    // 3. Host Filter
    if (selectedHost) {
      data = data.filter(b => b.host === selectedHost);
    }

    return data;
  }, [rawBookmarks, filterText, selectedTld, selectedHost]);

  // Analytics Aggregation
  const analytics = useMemo(() => {
    const yearsMap: Record<number, number> = {};
    const hoursMap = new Array(24).fill(0);
    const weekDaysMap = new Array(7).fill(0);
    const hostsMap: Record<string, number> = {};
    const tldMap: Record<string, number> = {};
    const foldersMap: Record<string, number> = {};

    filteredBookmarks.forEach(b => {
      yearsMap[b.year] = (yearsMap[b.year] || 0) + 1;
      hoursMap[b.hour]++;
      weekDaysMap[b.dayOfWeek]++;
      hostsMap[b.host] = (hostsMap[b.host] || 0) + 1;
      tldMap[b.tld] = (tldMap[b.tld] || 0) + 1;
      
      const folderKey = b.path.length ? b.path[b.path.length - 1] : 'Корневая папка';
      foldersMap[folderKey] = (foldersMap[folderKey] || 0) + 1;
    });

    const yearsLabels = Object.keys(yearsMap).sort();
    
    // Calculate FULL list of sorted hosts
    const allSortedHosts = Object.entries(hostsMap).sort((a, b) => b[1] - a[1]);
    const topHosts = allSortedHosts.slice(0, 15); // Top 15 hosts for chart
    
    const sortedTLDs = Object.entries(tldMap).sort((a, b) => b[1] - a[1]).slice(0, 10);
    const topFolders = Object.entries(foldersMap).sort((a, b) => b[1] - a[1]).slice(0, 15);
    
    // Weekdays: Shift to Mon-Sun
    const weekDaysLabels = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    const weekDaysValues = [
      weekDaysMap[1], weekDaysMap[2], weekDaysMap[3], weekDaysMap[4], weekDaysMap[5], weekDaysMap[6], weekDaysMap[0]
    ];

    return {
      years: { labels: yearsLabels, data: yearsLabels.map(y => yearsMap[Number(y)]) },
      hours: { labels: Array.from({length: 24}, (_, i) => `${i}:00`), data: hoursMap },
      weekDays: { labels: weekDaysLabels, data: weekDaysValues },
      hosts: { labels: topHosts.map(h => h[0]), data: topHosts.map(h => h[1]) },
      allHosts: allSortedHosts, 
      tlds: { labels: sortedTLDs.map(t => t[0]), data: sortedTLDs.map(t => t[1]) },
      folders: { labels: topFolders.map(f => f[0]), data: topFolders.map(f => f[1]) },
      total: filteredBookmarks.length,
      firstDate: filteredBookmarks.length ? new Date(Math.min(...filteredBookmarks.map(b => b.timestamp))) : null,
      lastDate: filteredBookmarks.length ? new Date(Math.max(...filteredBookmarks.map(b => b.timestamp))) : null
    };
  }, [filteredBookmarks]);

  const viewData = useMemo(() => {
    if (activeTab === 'timeline') {
      const sorted = [...filteredBookmarks].sort((a, b) => 
        sortOrder === 'date-asc' ? a.timestamp - b.timestamp : b.timestamp - a.timestamp
      );
      const grouped: Record<number, Record<string, Bookmark[]>> = {};
      sorted.forEach(b => {
        if (!grouped[b.year]) grouped[b.year] = {};
        if (!grouped[b.year][b.monthName]) grouped[b.year][b.monthName] = [];
        grouped[b.year][b.monthName].push(b);
      });
      return grouped;
    }
    if (activeTab === 'hosts') {
       const hostsMap: Record<string, Bookmark[]> = {};
       filteredBookmarks.forEach(b => {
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
    }
    return null;
  }, [filteredBookmarks, activeTab, sortOrder]);

  // --- Filter Reset ---
  const resetFilters = () => {
    setFilterText('');
    setSelectedTld(null);
    setSelectedHost(null);
  };

  const hasActiveFilters = filterText || selectedTld || selectedHost;

  // --- Chart Interaction Handlers ---

  const handleTldClick = (event: any, elements: any[]) => {
    if (!elements.length) return;
    const index = elements[0].index;
    const tld = analytics.tlds.labels[index];
    setSelectedTld(prev => prev === tld ? null : tld); 
  };

  const handleHostClick = (event: any, elements: any[]) => {
    if (!elements.length) return;
    const index = elements[0].index;
    const host = analytics.hosts.labels[index];
    setSelectedHost(prev => prev === host ? null : host);
  };

  // --- Chart Options ---
  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { backgroundColor: '#1e293b', padding: 12, cornerRadius: 8, displayColors: false }
    },
    scales: {
      y: { grid: { display: true, color: '#f1f5f9' }, border: { display: false } },
      x: { grid: { display: false }, border: { display: false } }
    }
  };

  const horizontalOptions = {
    indexAxis: 'y' as const,
    responsive: true,
    maintainAspectRatio: false,
    onClick: handleHostClick,
    plugins: {
      legend: { display: false },
      tooltip: { backgroundColor: '#1e293b' }
    },
    scales: {
      x: { grid: { display: true, color: '#f1f5f9' }, border: { display: false } },
      y: { grid: { display: false }, border: { display: false } }
    }
  };

  const foldersChartOptions = {
    indexAxis: 'y' as const,
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { backgroundColor: '#1e293b' }
    },
    scales: {
      x: { grid: { display: true, color: '#f1f5f9' }, border: { display: false } },
      y: { grid: { display: false }, border: { display: false } }
    }
  };

  const doughnutOptions = {
    onClick: handleTldClick,
    responsive: true,
    maintainAspectRatio: false,
    plugins: { 
      legend: { position: 'right' as const, labels: { boxWidth: 12, usePointStyle: true } } 
    },
    cutout: '60%'
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 pb-20">
      
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-indigo-600">
            <BookOpen className="w-7 h-7" />
            <span className="font-bold text-xl tracking-tight hidden sm:inline">LifeLine</span>
          </div>
          
          <div className="flex space-x-1 bg-slate-100 p-1 rounded-lg overflow-x-auto max-w-[200px] sm:max-w-none no-scrollbar">
            {[
              { id: 'timeline', label: 'Таймлайн', icon: LayoutList },
              { id: 'hosts', label: 'Ресурсы', icon: Grid },
              { id: 'infographics', label: 'Статистика', icon: PieChart }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as Tab)}
                className={`flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-md text-sm font-medium transition-all whitespace-nowrap ${
                  activeTab === tab.id 
                    ? 'bg-white text-indigo-600 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.label.slice(0, 4)}..</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
             <label className={`cursor-pointer text-sm font-medium text-indigo-600 hover:bg-indigo-50 px-3 py-2 rounded-md transition-all flex items-center gap-2 border border-indigo-100 hover:border-indigo-300 ${loading ? 'opacity-50 pointer-events-none' : ''}`}>
              <Upload className="w-4 h-4" />
              <span className="hidden sm:inline">{loading ? 'Загрузка...' : 'Импорт'}</span>
              <input type="file" accept=".csv,.html" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        
        {/* Active Filters Display */}
        {hasActiveFilters && (
          <div className="mb-6 flex flex-wrap items-center gap-2 animate-fadeIn">
            <span className="text-sm text-slate-500 font-medium">Фильтры:</span>
            {filterText && (
              <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                Поиск: "{filterText}" <button onClick={() => setFilterText('')}><X className="w-3 h-3 hover:text-indigo-900"/></button>
              </span>
            )}
            {selectedTld && (
              <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                Зона: {selectedTld} <button onClick={() => setSelectedTld(null)}><X className="w-3 h-3 hover:text-purple-900"/></button>
              </span>
            )}
            {selectedHost && (
              <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                Хост: {selectedHost} <button onClick={() => setSelectedHost(null)}><X className="w-3 h-3 hover:text-emerald-900"/></button>
              </span>
            )}
            <button 
              onClick={resetFilters}
              className="ml-auto text-xs text-slate-400 hover:text-slate-600 underline"
            >
              Сбросить всё
            </button>
          </div>
        )}

        {/* Global Controls */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-grow z-10">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder={`Поиск среди ${filteredBookmarks.length} (всего ${rawBookmarks.length}) закладок...`}
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-sm transition-all"
            />
          </div>
          
          {activeTab !== 'infographics' && (
            <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
              {activeTab === 'timeline' ? (
                <>
                  <button onClick={() => setSortOrder('date-desc')} className={`sort-btn ${sortOrder === 'date-desc' ? 'active' : ''}`}>
                    <SortDesc className="w-4 h-4" /> Новые
                  </button>
                  <button onClick={() => setSortOrder('date-asc')} className={`sort-btn ${sortOrder === 'date-asc' ? 'active' : ''}`}>
                    <SortAsc className="w-4 h-4" /> Старые
                  </button>
                </>
              ) : (
                <>
                  <button onClick={() => setSortOrder('count-desc')} className={`sort-btn ${sortOrder === 'count-desc' ? 'active' : ''}`}>
                    <TrendingUp className="w-4 h-4" /> Популярные
                  </button>
                  <button onClick={() => setSortOrder('name-asc')} className={`sort-btn ${sortOrder === 'name-asc' ? 'active' : ''}`}>
                    <SortAsc className="w-4 h-4" /> По имени
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* === INFOGRAPHICS TAB === */}
        {activeTab === 'infographics' && (
          <div className="space-y-6 animate-fadeIn">
            
            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard icon={Hash} label="Выбрано" value={analytics.total} subValue={`из ${rawBookmarks.length}`} color="bg-blue-500" />
              <StatCard icon={Clock} label="Активный Период" value={analytics.years.labels.length ? analytics.years.labels.length + ' лет' : '-'} subValue={analytics.firstDate ? `${analytics.firstDate.getFullYear()} - ${analytics.lastDate?.getFullYear()}` : '-'} color="bg-emerald-500" />
              <StatCard icon={Grid} label="Доменов" value={analytics.allHosts.length} color="bg-indigo-500" />
              <StatCard icon={Globe} label="Топ Зона" value={analytics.tlds.labels[0] || '-'} color="bg-purple-500" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Chart: Top Folders (New) */}
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm lg:col-span-1">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <Folder className="w-5 h-5 text-blue-500" /> Топ Папок
                </h3>
                <div className="h-[400px]">
                  <Bar 
                    data={{
                      labels: analytics.folders.labels,
                      datasets: [{
                        label: 'Закладок',
                        data: analytics.folders.data,
                        backgroundColor: '#3b82f6',
                        borderRadius: 4,
                        barThickness: 16
                      }]
                    }}
                    options={foldersChartOptions}
                  />
                </div>
              </div>

              {/* Chart: Top Hosts (Horizontal Bar) */}
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm lg:col-span-1">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <BarChartHorizontal className="w-5 h-5 text-emerald-600" /> Топ Источников
                  </h3>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setShowHostsModal(true)}
                      className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 px-3 py-1.5 rounded-full border border-slate-200 transition-colors flex items-center gap-1 font-medium"
                    >
                      <List className="w-3 h-3" />
                      Показать все ({analytics.allHosts.length})
                    </button>
                  </div>
                </div>
                <div className="h-[400px]">
                  <Bar 
                    data={{
                      labels: analytics.hosts.labels,
                      datasets: [{
                        label: 'Закладок',
                        data: analytics.hosts.data,
                        backgroundColor: analytics.hosts.labels.map(h => h === selectedHost ? '#059669' : '#34d399'),
                        borderRadius: 4,
                        barThickness: 16
                      }]
                    }}
                    options={horizontalOptions}
                  />
                </div>
              </div>

              {/* Chart: TLD Distribution (Doughnut) */}
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm lg:col-span-1 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <Globe className="w-5 h-5 text-purple-500" /> Зоны Интернета
                  </h3>
                  <span className="text-[10px] bg-purple-50 text-purple-600 px-2 py-1 rounded-full border border-purple-100">
                    Кликни для фильтра
                  </span>
                </div>
                <div className="flex-grow flex items-center justify-center relative">
                  <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
                     <span className="text-3xl font-bold text-slate-700">{analytics.tlds.labels.length}</span>
                     <span className="text-xs text-slate-400">Зон</span>
                  </div>
                  <Doughnut 
                    data={{
                      labels: analytics.tlds.labels,
                      datasets: [{
                        data: analytics.tlds.data,
                        backgroundColor: [
                          '#8b5cf6', '#a78bfa', '#c4b5fd', '#ddd6fe', // Purples
                          '#f472b6', '#fb7185', '#fda4af', // Pinks
                          '#94a3b8', '#cbd5e1' // Greys
                        ],
                        borderWidth: 2,
                        borderColor: '#ffffff',
                        hoverOffset: 4
                      }]
                    }}
                    options={doughnutOptions}
                  />
                </div>
              </div>

              {/* Chart: Activity by Year */}
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm lg:col-span-2">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-indigo-500" /> Динамика Сохранений
                </h3>
                <div className="h-64">
                  <Line 
                    data={{
                      labels: analytics.years.labels,
                      datasets: [{
                        label: 'Закладок',
                        data: analytics.years.data,
                        borderColor: '#6366f1',
                        backgroundColor: (context) => {
                          const ctx = context.chart.ctx;
                          const gradient = ctx.createLinearGradient(0, 0, 0, 200);
                          gradient.addColorStop(0, 'rgba(99, 102, 241, 0.3)');
                          gradient.addColorStop(1, 'rgba(99, 102, 241, 0.0)');
                          return gradient;
                        },
                        fill: true,
                        tension: 0.4,
                        pointRadius: 4,
                        pointBackgroundColor: '#fff',
                        pointBorderColor: '#6366f1',
                        pointBorderWidth: 2
                      }]
                    }}
                    options={commonOptions}
                  />
                </div>
              </div>

              {/* Chart: Hourly Rhythm */}
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm lg:col-span-1">
                 <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <Sun className="w-5 h-5 text-orange-500" /> Ритм Суток
                  </h3>
                <div className="h-48">
                  <Bar 
                    data={{
                      labels: analytics.hours.labels,
                      datasets: [{
                        label: 'Активность',
                        data: analytics.hours.data,
                        backgroundColor: analytics.hours.labels.map((h, i) => 
                          (i >= 9 && i <= 18) ? '#fb923c' : '#818cf8'
                        ),
                        borderRadius: 3
                      }]
                    }}
                    options={commonOptions}
                  />
                </div>
              </div>

              {/* Chart: Days of Week */}
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm lg:col-span-1">
                 <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-emerald-500" /> Дни Недели
                  </h3>
                <div className="h-48">
                  <Bar 
                    data={{
                      labels: analytics.weekDays.labels,
                      datasets: [{
                        label: 'Активность',
                        data: analytics.weekDays.data,
                        backgroundColor: analytics.weekDays.labels.map((d, i) => 
                          (i >= 5) ? '#10b981' : '#94a3b8'
                        ),
                        borderRadius: 3
                      }]
                    }}
                    options={commonOptions}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* === TIMELINE TAB === */}
        {activeTab === 'timeline' && viewData && (
          <div className="space-y-10 relative pb-20 animate-fadeIn">
            {/* Timeline Line */}
            <div className="absolute left-4 md:left-8 top-4 bottom-0 w-0.5 bg-slate-200 -z-10" />
            
            {Object.keys(viewData as Record<number, any>)
              .sort((a, b) => sortOrder === 'date-asc' ? Number(a) - Number(b) : Number(b) - Number(a))
              .map((yearKey) => {
                const year = Number(yearKey);
                const months = (viewData as any)[year];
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
            {Object.keys(viewData).length === 0 && <EmptyState />}
          </div>
        )}

        {/* === HOSTS TAB === */}
        {activeTab === 'hosts' && viewData && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 animate-fadeIn pb-20">
            {(viewData as any[]).map((hostGroup: any) => (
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
            {(viewData as any[]).length === 0 && <EmptyState />}
          </div>
        )}

        {/* Hosts Modal */}
        <HostsModal 
          isOpen={showHostsModal} 
          onClose={() => setShowHostsModal(false)}
          hosts={analytics.allHosts}
          onSelectHost={setSelectedHost}
          selectedHost={selectedHost}
        />

      </main>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn { animation: fadeIn 0.4s ease-out forwards; }
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
        .sort-btn {
          display: flex; align-items: center; gap: 0.5rem; padding: 0.6rem 1rem;
          border-radius: 0.75rem; font-size: 0.875rem; font-weight: 600;
          border: 1px solid #e2e8f0; transition: all 0.2s; white-space: nowrap;
          background: white; color: #64748b; cursor: pointer;
        }
        .sort-btn:hover { border-color: #cbd5e1; color: #334155; }
        .sort-btn.active { background: #eff6ff; border-color: #bfdbfe; color: #2563eb; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}

const EmptyState = () => (
  <div className="text-center py-20 col-span-full">
    <div className="inline-block p-6 rounded-full bg-slate-100 mb-4">
      <MousePointer2 className="w-10 h-10 text-slate-400" />
    </div>
    <h3 className="text-xl font-medium text-slate-700">Ничего не найдено</h3>
    <p className="text-slate-400 mt-2">Попробуйте изменить фильтры или сбросить выбор</p>
  </div>
);
