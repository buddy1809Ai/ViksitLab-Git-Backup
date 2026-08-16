import { request } from './api';

export const askAIAssistant = async (message, context = {}, history = [], language = 'en', options = {}) => {
  return request('/ai/chat', {
    method: 'POST',
    body: JSON.stringify({ message, context, history, language }),
    ...options
  });
};

export const getHint = async (message = '', context = {}, history = [], level = 1, language = 'en', options = {}) => {
  return request('/ai/hint', {
    method: 'POST',
    body: JSON.stringify({ message, context, history, level, language }),
    ...options
  });
};

export const generateQuiz = async (experiment = {}, simulation = {}, config = {}, language = 'en') => {
  return request('/ai/quiz', {
    method: 'POST',
    body: JSON.stringify({ experiment, simulation, ...config, language })
  });
};

export const evaluateAnswer = async (question = {}, studentAnswer = '', experiment = {}, language = 'en') => {
  return request('/ai/evaluate', {
    method: 'POST',
    body: JSON.stringify({ question, studentAnswer, experiment, language })
  });
};

export const analyzePerformance = async (performanceData = {}, student = {}, availableExperiments = [], language = 'en') => {
  return request('/ai/performance', {
    method: 'POST',
    body: JSON.stringify({ performanceData, student, availableExperiments, language })
  });
};

export const generateLabReport = async (experiment = {}, simulation = {}, student = {}, language = 'en') => {
  return request('/ai/report', {
    method: 'POST',
    body: JSON.stringify({ experiment, simulation, student, language })
  });
};

export default {
  askAIAssistant,
  getHint,
  generateQuiz,
  evaluateAnswer,
  analyzePerformance,
  generateLabReport
};
