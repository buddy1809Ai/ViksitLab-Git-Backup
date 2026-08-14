import { request } from './api';

export const getExperiments = async (subject = 'all') => {
  return request(`/experiments?subject=${subject}`);
};

export const getExperimentById = async (id) => {
  return request(`/experiments/${id}`);
};

export const saveExperimentState = async (id, state) => {
  return request(`/experiments/${id}/state`, {
    method: 'POST',
    body: JSON.stringify({ state })
  });
};

export default { getExperiments, getExperimentById, saveExperimentState };
