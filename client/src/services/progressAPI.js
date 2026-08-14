import { request } from './api';

export const getStudentProgress = async () => {
  return request('/progress');
};

export const getStudentStats = async () => {
  return request('/progress/stats');
};

export default { getStudentProgress, getStudentStats };
