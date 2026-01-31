import axios from 'axios';
import qs from 'qs';

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

export const getApplications = async (params = {}) => {
  const query = qs.stringify(params, { arrayFormat: 'comma', skipNulls: true });
  const res = await axios.get(`${API_URL}/applications?${query}`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  });
  return res.data;
};

export const exportApplications = async (params = {}) => {
  // pass export=1 to return all rows
  const query = qs.stringify({ ...params, export: 1 }, { arrayFormat: 'comma', skipNulls: true });
  const res = await axios.get(`${API_URL}/applications?${query}`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  });
  return res.data;
};

export const getMyApplications = async () => {
  const res = await axios.get(`${API_URL}/applications/me`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  });
  return res.data;
};

export const updateApplicationStatus = async (applicationId, status) => {
  const res = await axios.patch(`${API_URL}/applications/${applicationId}/status`, { status }, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  });
  return res.data;
};

export const fetchResumeBlob = async (applicationId) => {
  const res = await axios.get(`${API_URL}/applications/${applicationId}/resume`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    responseType: 'blob'
  });
  return res.data;
};
