
export interface Bookmark {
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

export interface ParsingResult {
  bookmarks: Bookmark[];
  count: number;
}

export interface Parser {
  name: string;
  canParse(content: string): boolean;
  parse(content: string): Promise<ParsingResult>;
}

export interface Plugin {
  id: string;
  register(): void;
}

export interface AnalyticsStats {
  years: { labels: string[]; data: number[] };
  hours: { labels: string[]; data: number[] };
  weekDays: { labels: string[]; data: number[] };
  hosts: { labels: string[]; data: number[] };
  allHosts: [string, number][];
  tlds: { labels: string[]; data: number[] };
  folders: { labels: string[]; data: number[] };
  total: number;
  firstDate: Date | null;
  lastDate: Date | null;
}

export type Tab = 'timeline' | 'hosts' | 'infographics';
export type SortOrder = 'date-desc' | 'date-asc' | 'count-desc' | 'name-asc';
