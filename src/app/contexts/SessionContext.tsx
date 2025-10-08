'use client'
import { createContext, useContext, useState, ReactNode, useCallback } from 'react';

interface SessionContextType {
  showSessionExpired: boolean;
  triggerSessionExpired: () => void;
  hideSessionExpired: () => void;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [showSessionExpired, setShowSessionExpired] = useState(false);

  const triggerSessionExpired = useCallback(() => {
    setShowSessionExpired(true);
  }, []);

  const hideSessionExpired = useCallback(() => {
    setShowSessionExpired(false);
  }, []);

  return (
    <SessionContext.Provider value={{ showSessionExpired, triggerSessionExpired, hideSessionExpired }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (context === undefined) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
}

