import React, { createContext, useContext, useEffect, useState } from 'react';
import { wrap, Remote } from 'comlink';
import type { WorkerApi } from '../worker/data.worker.ts';

interface WorkerContextType {
  worker: Remote<WorkerApi> | null;
  isReady: boolean;
}

const WorkerContext = createContext<WorkerContextType>({ worker: null, isReady: false });

export const WorkerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [worker, setWorker] = useState<Remote<WorkerApi> | null>(null);

  useEffect(() => {
    const w = new Worker(new URL('../worker/data.worker.ts', import.meta.url), {
      type: 'module',
    });

    const remoteWorker = wrap<WorkerApi>(w);

    // Correctly set the function/proxy in state by using an updater that returns the value
    setWorker(() => remoteWorker);

    return () => {
      w.terminate();
    };
  }, []);

  return (
    <WorkerContext.Provider value={{ worker, isReady: !!worker }}>
      {children}
    </WorkerContext.Provider>
  );
};

export const useWorker = () => useContext(WorkerContext);
