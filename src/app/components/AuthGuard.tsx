'use client'
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '../contexts/SessionContext';
import { setupApiInterceptor, clearApiInterceptor } from '../utils/apiInterceptor';
import SessionExpiredModal from './SessionExpiredModal';
import { logOut } from '../api/Api';

interface AuthGuardProps {
  children: React.ReactNode;
}

export default function AuthGuard({ children }: AuthGuardProps) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const { showSessionExpired, triggerSessionExpired, hideSessionExpired } = useSession();

  useEffect(() => {
    // Setup API interceptor to detect session expiration
    setupApiInterceptor(() => {
      triggerSessionExpired();
    });

    return () => {
      clearApiInterceptor();
    };
  }, [triggerSessionExpired]);

  useEffect(() => {
    const checkAuth = () => {
      try {
        const token = localStorage.getItem('x-access-token');
        
        if (!token || token.trim() === '') {
          setIsAuthenticated(false);
          router.push('/');
        } else {
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error('Error checking authentication:', error);
        setIsAuthenticated(false);
        router.push('/');
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  const handleLogout = () => {
    logOut();
    hideSessionExpired();
    setIsAuthenticated(false);
    window.location.href = '/';
  };

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '18px',
        color: '#666'
      }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '16px'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '4px solid #f3f3f3',
            borderTop: '4px solid #667eea',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }}></div>
          <p>Checking authentication...</p>
        </div>
        <style jsx>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // If not authenticated, don't render children (user will be redirected)
  if (!isAuthenticated) {
    return null;
  }

  // If authenticated, render the protected content
  return (
    <>
      <SessionExpiredModal 
        isVisible={showSessionExpired} 
        onLogout={handleLogout}
      />
      {children}
    </>
  );
}




