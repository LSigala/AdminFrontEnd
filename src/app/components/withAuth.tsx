'use client'
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export function withAuth<P extends object>(WrappedComponent: React.ComponentType<P>) {
  return function AuthenticatedComponent(props: P) {
    const router = useRouter();

    useEffect(() => {
      const checkAuth = () => {
        try {
          const token = localStorage.getItem('x-access-token');
          
          if (!token || token.trim() === '') {
            router.push('/');
            return;
          }
        } catch (error) {
          console.error('Error checking authentication:', error);
          router.push('/');
        }
      };

      checkAuth();
    }, [router]);

    return <WrappedComponent {...props} />;
  };
}




