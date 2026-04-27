import api from './api';

const getCourses = async () => {
  const response = await api.get('/courses');
  return response.data;
};

const getCourseById = async (id) => {
  const response = await api.get(`/courses/${id}`);
  return response.data;
};

const courseService = {
  getCourses,
  getCourseById,
};

export default courseService;
