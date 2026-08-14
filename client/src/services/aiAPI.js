import { request } from './api';

export const askAIAssistant = async (message, context = {}) => {
  return request('/ai/chat', {
    method: 'POST',
    body: JSON.stringify({ message, context })
  });
};

export default { askAIAssistant };
