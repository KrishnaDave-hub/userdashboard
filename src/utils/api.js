import axios from 'axios';

const BASE_URL = 'https://dummyjson.com';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// get paginated users (not used directly anymore, getAllUsers handles it)
export const getUsers = async (limit = 10, skip = 0) => {
  const response = await api.get(`/users?limit=${limit}&skip=${skip}`);
  return response.data;
};

export const getAllUsers = async () => {
  const response = await api.get('/users?limit=100');
  return response.data;
};

export const searchUsers = async (query) => {
  const response = await api.get(`/users/search?q=${query}&limit=100`);
  return response.data;
};

export const getUserById = async (id) => {
  const response = await api.get(`/users/${id}`);
  return response.data;
};

export const addUser = async (userData) => {
  const response = await api.post('/users/add', userData);
  return response.data;
};

export const updateUser = async (id, userData) => {
  const response = await api.put(`/users/${id}`, userData);
  return response.data;
};

export const deleteUser = async (id) => {
  const response = await api.delete(`/users/${id}`);
  return response.data;
};