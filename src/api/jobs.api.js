import axios from "axios";
import qs from "qs";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

export const fetchJobs = async (
  page = 1,
  limit = 5,
  filters = {} // { title, location, skills, sortBy, order }
) => {
  const params = {
    page,
    limit,
    ...filters,
  };
  const query = qs.stringify(params, { arrayFormat: "comma", skipNulls: true });
  const res = await axios.get(`${API_URL}/jobs?${query}`);
  return res.data;
};

export const fetchLocations = async () => {
  const res = await axios.get(`${API_URL}/jobs/filters/locations`);
  return res.data.data || [];
};

export const fetchSkills = async () => {
  const res = await axios.get(`${API_URL}/jobs/filters/skills`);
  return res.data.data || [];
};

// Saved jobs (requires auth)
export const saveJob = async (jobId, token) => {
  const res = await axios.post(`${API_URL}/jobs/${jobId}/save`, {}, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data;
};

export const unsaveJob = async (jobId, token) => {
  const res = await axios.delete(`${API_URL}/jobs/${jobId}/save`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data;
};

export const fetchSavedJobs = async (token) => {
  const res = await axios.get(`${API_URL}/jobs/saved`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data.data || [];
};

export const migrateSavedJobs = async (jobIds, token) => {
  const res = await axios.post(`${API_URL}/jobs/saved/migrate`, { jobIds }, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data;
};

// Recruiter: create and manage jobs
export const createJob = async (jobData) => {
  const res = await axios.post(`${API_URL}/jobs`, jobData, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  });
  return res.data;
};

export const fetchRecruiterJobs = async (page = 1, limit = 10) => {
  const res = await axios.get(`${API_URL}/jobs/mine?page=${page}&limit=${limit}`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  });
  return res.data;
};

export const deleteJob = async (jobId) => {
  const res = await axios.delete(`${API_URL}/jobs/${jobId}`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  });
  return res.data;
};
