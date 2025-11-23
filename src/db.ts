import { openDB, DBSchema } from 'idb';

interface AvailabilityRecord {
  url: string;
  status: 'reachable' | 'error';
  lastCheck: number;
  error?: string;
}

interface BookmarksDB extends DBSchema {
  availability: {
    key: string;
    value: AvailabilityRecord;
  };
}

const DB_NAME = 'bookmarks-analyzer';
const STORE_NAME = 'availability';

export const initDB = async () => {
  return openDB<BookmarksDB>(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'url' });
      }
    },
  });
};

export const getAvailability = async (url: string): Promise<AvailabilityRecord | undefined> => {
  const db = await initDB();
  return db.get(STORE_NAME, url);
};

export const saveAvailability = async (record: AvailabilityRecord) => {
  const db = await initDB();
  return db.put(STORE_NAME, record);
};
