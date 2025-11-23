import { useState, useEffect, useCallback } from 'react';
import { getAvailability, saveAvailability } from '../db';

export type AvailabilityStatus = 'unknown' | 'checking' | 'reachable' | 'error';

export const useAvailability = (url: string) => {
  const [status, setStatus] = useState<AvailabilityStatus>('unknown');
  const [lastCheck, setLastCheck] = useState<number | null>(null);

  // Load initial state from DB
  useEffect(() => {
    if (!url) return;
    
    getAvailability(url).then(record => {
      if (record) {
        setStatus(record.status);
        setLastCheck(record.lastCheck);
      }
    });
  }, [url]);

  const check = useCallback(async (force = false) => {
    if (!url) return;
    if (url.startsWith('chrome://') || url.startsWith('javascript:')) return;

    // Don't recheck if checked recently (unless forced)
    // "Recently" = 24 hours
    const oneDay = 24 * 60 * 60 * 1000;
    if (!force && lastCheck && (Date.now() - lastCheck < oneDay)) {
      return;
    }

    setStatus('checking');
    
    try {
      // mode: 'no-cors' allows us to send request to any domain.
      // The response is opaque (status 0), but resolution means DNS/connection success.
      // Rejection usually means network error (DNS failed, refused, etc).
      await fetch(url, { mode: 'no-cors', method: 'HEAD' });
      
      const now = Date.now();
      await saveAvailability({
        url,
        status: 'reachable',
        lastCheck: now
      });
      
      setStatus('reachable');
      setLastCheck(now);
    } catch (e) {
      const now = Date.now();
      await saveAvailability({
        url,
        status: 'error',
        lastCheck: now,
        error: String(e)
      });
      
      setStatus('error');
      setLastCheck(now);
    }
  }, [url, lastCheck]);

  return { status, lastCheck, check };
};
