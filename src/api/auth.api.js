import axios from "axios";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

export const login = async (email, password) => {
  const res = await axios.post(`${API_URL}/auth/login`, { email, password });
  return res.data;
};

export const register = async (name, email, password, role) => {
  const res = await axios.post(`${API_URL}/auth/register`, {
    name,
    email,
    password,
    role,
  });
  return res.data;
};
