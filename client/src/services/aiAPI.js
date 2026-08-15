import { request } from './api';

export const askAIAssistant = async (message, context = {}, history = [], language = 'en') => {
  return request('/ai/chat', {
    method: 'POST',
    body: JSON.stringify({ message, context, history, language })
  });
};

export const getHint = async (message = '', context = {}, history = [], level = 1, language = 'en') => {
  return request('/ai/hint', {
    method: 'POST',
    body: JSON.stringify({ message, context, history, level, language })
  });
};

export default { askAIAssistant, getHint };
