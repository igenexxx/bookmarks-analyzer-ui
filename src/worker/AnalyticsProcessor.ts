import { Bookmark, AnalyticsStats } from '../domain/types.ts';

export class AnalyticsProcessor {
  static process(bookmarks: Bookmark[]): AnalyticsStats {
    const yearsMap: Record<number, number> = {};
    const hoursMap = new Array(24).fill(0);
    const weekDaysMap = new Array(7).fill(0);
    const hostsMap: Record<string, number> = {};
    const tldMap: Record<string, number> = {};
    const foldersMap: Record<string, number> = {};

    let minTimestamp = Infinity;
    let maxTimestamp = -Infinity;

    bookmarks.forEach(b => {
      yearsMap[b.year] = (yearsMap[b.year] || 0) + 1;
      hoursMap[b.hour]++;
      weekDaysMap[b.dayOfWeek]++;
      hostsMap[b.host] = (hostsMap[b.host] || 0) + 1;
      tldMap[b.tld] = (tldMap[b.tld] || 0) + 1;

      const folderKey = b.path.length ? b.path[b.path.length - 1] : 'Корневая папка';
      foldersMap[folderKey] = (foldersMap[folderKey] || 0) + 1;

      if (b.timestamp < minTimestamp) minTimestamp = b.timestamp;
      if (b.timestamp > maxTimestamp) maxTimestamp = b.timestamp;
    });

    const yearsLabels = Object.keys(yearsMap).sort();

    const allSortedHosts = Object.entries(hostsMap).sort((a, b) => b[1] - a[1]);
    const topHosts = allSortedHosts.slice(0, 15);

    const sortedTLDs = Object.entries(tldMap).sort((a, b) => b[1] - a[1]).slice(0, 10);
    const topFolders = Object.entries(foldersMap).sort((a, b) => b[1] - a[1]).slice(0, 15);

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
      total: bookmarks.length,
      firstDate: bookmarks.length ? new Date(minTimestamp) : null,
      lastDate: bookmarks.length ? new Date(maxTimestamp) : null
    };
  }
}
