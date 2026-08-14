import { request } from './api';

export const getQuizByLabId = async (labId) => {
  return request(`/quizzes?labId=${labId}`);
};

export const submitQuizResults = async (labId, score, answers) => {
  return request(`/quizzes/submit`, {
    method: 'POST',
    body: JSON.stringify({ labId, score, answers })
  });
};

export default { getQuizByLabId, submitQuizResults };
