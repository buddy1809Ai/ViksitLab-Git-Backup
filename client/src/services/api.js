import { API_BASE_URL } from '../utils/constants';

// Pre-signed fallback JWT token for direct student sandbox sessions
// Verified by server/middleware/authMiddleware.js using JWT_SECRET
const DEFAULT_DEV_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6InN0dWRlbnRfc2FuZGJveF91c2VyIiwiaWF0IjoxNzg2Nzc0MjUyfQ.eZQ3F8dkRwNyAvBiu9QGSu1fHXUwjCFAQCsdVU-QUNw';

export const request = async (endpoint, options = {}) => {
  // Check all potential token keys in localStorage
  let token = localStorage.getItem('viksit_token') || localStorage.getItem('token');

  if (!token) {
    const storedUserStr = localStorage.getItem('viksit_user') || localStorage.getItem('user');
    if (storedUserStr) {
      try {
        const parsedUser = JSON.parse(storedUserStr);
        if (parsedUser && parsedUser.token) {
          token = parsedUser.token;
        }
      } catch (e) {
        // ignore parse error
      }
    }
  }

  // Ensure token is present for direct student sandbox access
  if (!token) {
    token = DEFAULT_DEV_TOKEN;
    localStorage.setItem('viksit_token', token);
    localStorage.setItem('token', token);
  }

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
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
    return { success: false, error: error.message, isMock: true };
  }
};

export default { request };
