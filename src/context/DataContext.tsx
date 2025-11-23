import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Bookmark, AnalyticsStats } from '../domain/types.ts';
import { useWorker } from './WorkerContext.tsx';

interface DataContextType {
  bookmarks: Bookmark[];
  analytics: AnalyticsStats | null;
  loading: boolean;
  filterText: string;
  setFilterText: (text: string) => void;
  selectedTld: string | null;
  setSelectedTld: (tld: string | null) => void;
  selectedHost: string | null;
  setSelectedHost: (host: string | null) => void;
  loadData: (content: string) => Promise<void>;
  totalCount: number;
}

const DataContext = createContext<DataContextType>({} as DataContextType);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { worker } = useWorker();
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [totalCount, setTotalCount] = useState(0);

  const [filterText, setFilterText] = useState('');
  const [selectedTld, setSelectedTld] = useState<string | null>(null);
  const [selectedHost, setSelectedHost] = useState<string | null>(null);

  const loadData = useCallback(async (content: string) => {
    if (!worker) return;
    console.log('DataContext: loadData called with content length:', content.length);
    console.log('DataContext: worker object:', worker);
    console.log('DataContext: worker.parseContent type:', typeof worker.parseContent);

    setLoading(true);
    try {
      const result = await worker.parseContent(content);
      console.log('DataContext: parseContent result:', result);
      if (result.success) {
        setTotalCount(result.count);
        // Trigger initial fetch
        const fetchedBookmarks = await worker.getBookmarks('', null, null);
        const fetchedAnalytics = await worker.getAnalytics('', null, null);
        setBookmarks(fetchedBookmarks);
        setAnalytics(fetchedAnalytics);
      } else {
        console.error('Parsing failed:', result.error);
      }
    } catch (e) {
      console.error('DataContext: loadData error:', e);
    } finally {
      setLoading(false);
    }
  }, [worker]);

  useEffect(() => {
    const update = async () => {
      if (!worker || totalCount === 0) return;
      // Debounce could be added here
      const fetchedBookmarks = await worker.getBookmarks(filterText, selectedTld, selectedHost);
      const fetchedAnalytics = await worker.getAnalytics(filterText, selectedTld, selectedHost);

      setBookmarks(fetchedBookmarks);
      setAnalytics(fetchedAnalytics);
    };

    update();
  }, [worker, filterText, selectedTld, selectedHost, totalCount]);

  // Initial Mock Data Load
  useEffect(() => {
    if (worker && totalCount === 0) {
      console.log('DataContext: Initial mock data load triggered');
      const MOCK_CSV = `id;parent_id;original_id;name;url;type;group_key;add_date
1;;3;JetBrains Academy;https://hyperskill.org;url;2021-12;1639985752
2;;4;Bookmarks;chrome://bookmarks/;url;2018-02;1519675385
`;
      loadData(MOCK_CSV);
    }
  }, [worker, loadData, totalCount]);

  return (
    <DataContext.Provider value={{
      bookmarks,
      analytics,
      loading,
      filterText,
      setFilterText,
      selectedTld,
      setSelectedTld,
      selectedHost,
      setSelectedHost,
      loadData,
      totalCount
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => useContext(DataContext);
