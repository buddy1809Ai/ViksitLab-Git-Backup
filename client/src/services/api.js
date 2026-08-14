import { API_BASE_URL } from '../utils/constants';

export const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem('viksit_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
    
    if (!response.ok) {
      const errorMsg = await response.text();
      throw new Error(errorMsg || 'Network response error');
    }

    return await response.json();
  } catch (error) {
    console.error(`API Client Failure on [${endpoint}]:`, error);
    // Return mock data fallback for frontend local dev sandbox
    return { success: false, error: error.message, isMock: true };
  }
};

export default { request };
