import axios from 'axios';

let sessionExpiredCallback: (() => void) | null = null;

export const setupApiInterceptor = (callback: () => void) => {
  sessionExpiredCallback = callback;

  // Add response interceptor to detect session expiration
  axios.interceptors.response.use(
    (response) => {
      // Check if response data contains session expiration message
      if (response.data && 
          (response.data === "You are not logged in" || 
           response.data.message === "You are not logged in" ||
           response.data.error === "You are not logged in")) {
        if (sessionExpiredCallback) {
          sessionExpiredCallback();
        }
      }
      return response;
    },
    (error) => {
      // Check if error response contains session expiration message
      if (error.response?.data && 
          (error.response.data === "You are not logged in" ||
           error.response.data.message === "You are not logged in" ||
           error.response.data.error === "You are not logged in")) {
        if (sessionExpiredCallback) {
          sessionExpiredCallback();
        }
      }
      return Promise.reject(error);
    }
  );
};

export const clearApiInterceptor = () => {
  sessionExpiredCallback = null;
};

