import api from './api';

const getUsers = async (params) => {
  const response = await api.get('/users', { params });
  return response.data;
};

const getUserById = async (id) => {
  const response = await api.get(`/users/${id}`);
  return response.data;
};

const updateUser = async (id, userData) => {
  const response = await api.put(`/users/${id}`, userData);
  return response.data;
};

const updateUserRole = async (id, role) => {
  const response = await api.patch(`/users/${id}/role`, { role });
  return response.data;
};

const deleteUser = async (id) => {
  const response = await api.delete(`/users/${id}`);
  return response.data;
};

const userService = {
  getUsers,
  getUserById,
  updateUser,
  updateUserRole,
  deleteUser,
};

export default userService;
