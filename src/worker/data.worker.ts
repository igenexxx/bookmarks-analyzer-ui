import * as Comlink from 'comlink';
import { Bookmark, AnalyticsStats } from '../domain/types.ts';
import { registry } from '../services/PluginRegistry.ts';
import { AnalyticsProcessor } from './AnalyticsProcessor.ts';

console.log('Worker: Initializing...');

let bookmarks: Bookmark[] = [];

const api = {
  async parseContent(content: string): Promise<{ success: boolean, count: number, error?: string }> {
    try {
      let parsedBookmarks: Bookmark[] = [];
      const parsers = registry.getParsers();
      let matchedParser = parsers.find(p => p.canParse(content));

      if (matchedParser) {
        const result = await matchedParser.parse(content);
        parsedBookmarks = result.bookmarks;
      } else {
        // Fallback logic could also use the registry if we define a specific order or default parser
        try {
           // Try the first registered parser (typically CSV)
           parsedBookmarks = (await parsers[0].parse(content)).bookmarks;
           if (parsedBookmarks.length === 0) throw new Error();
        } catch {
           // Try the second registered parser (typically HTML)
           if (parsers.length > 1) {
             parsedBookmarks = (await parsers[1].parse(content)).bookmarks;
           }
        }
      }

      bookmarks = parsedBookmarks;
      return { success: true, count: parsedBookmarks.length };
    } catch (e) {
      console.error('Worker: parseContent error', e);
      return { success: false, count: 0, error: String(e) };
    }
  },

  async getBookmarks(filterText: string = '', selectedTld: string | null = null, selectedHost: string | null = null): Promise<Bookmark[]> {
    let data = bookmarks;

    if (filterText) {
      const lowerFilter = filterText.toLowerCase();
      data = data.filter(b =>
        (b.name && b.name.toLowerCase().includes(lowerFilter)) ||
        (b.url && b.url.toLowerCase().includes(lowerFilter)) ||
        (b.host && b.host.toLowerCase().includes(lowerFilter))
      );
    }

    if (selectedTld) {
      data = data.filter(b => b.tld === selectedTld);
    }

    if (selectedHost) {
      data = data.filter(b => b.host === selectedHost);
    }

    return data;
  },

  async getAnalytics(filterText: string = '', selectedTld: string | null = null, selectedHost: string | null = null): Promise<AnalyticsStats> {
    const filtered = await api.getBookmarks(filterText, selectedTld, selectedHost);
    return AnalyticsProcessor.process(filtered);
  }
};

export type WorkerApi = typeof api;

Comlink.expose(api);
