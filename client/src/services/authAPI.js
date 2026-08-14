import { request } from './api';

export const loginUser = async (email, password) => {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
};

export const registerUser = async (name, email, password, role) => {
  return request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password, role })
  });
};

export default { loginUser, registerUser };
