import { Bookmark, Parser, ParsingResult } from '../../domain/types.ts';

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

export class CsvParser implements Parser {
  name = 'CSV Parser';

  canParse(content: string): boolean {
    // Simple check: looks like the specific CSV format
    return content.startsWith('id;parent_id;original_id;name;url;type;group_key;add_date');
  }

  async parse(content: string): Promise<ParsingResult> {
    const lines = content.split('\n');
    const result: Bookmark[] = [];

    // Pass 1: Build Map of all items (Folders and URLs)
    const itemsMap = new Map<string, { id: string, parentId: string, name: string, type: string, dateStr: string }>();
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
    return { bookmarks: result, count: result.length };
  }
}

export { createBookmarkObj };
