// Utility functions for authentication

export const isAuthenticated = (): boolean => {
  if (typeof window === 'undefined') return false;
  
  try {
    const token = localStorage.getItem('x-access-token');
    return !!(token && token.trim() !== '');
  } catch (error) {
    console.error('Error checking authentication:', error);
    return false;
  }
};

export const getToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  
  try {
    return localStorage.getItem('x-access-token');
  } catch (error) {
    console.error('Error getting token:', error);
    return null;
  }
};

export const clearAuth = (): void => {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.removeItem('x-access-token');
  } catch (error) {
    console.error('Error clearing auth:', error);
  }
};

