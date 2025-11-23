import React, { useEffect, useRef } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Loader2,
  Folder,
  Code,
  RefreshCw
} from 'lucide-react';
import { Bookmark } from '../domain/types';
import { useAvailability } from '../hooks/useAvailability';

const getFavicon = (url: string) => {
  try {
    if (url.trim().toLowerCase().startsWith('javascript:')) return '';
    const domain = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
  } catch (e) {
    return '';
  }
};

export const BookmarkItem = ({ item, minimal = false }: { item: Bookmark, minimal?: boolean }) => {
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
