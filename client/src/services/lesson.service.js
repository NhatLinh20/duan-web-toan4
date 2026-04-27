import api from './api';

const getLessonById = async (id) => {
  const response = await api.get(`/lessons/${id}`);
  return response.data;
};

const getLessonsByCourse = async (courseId) => {
  const response = await api.get(`/lessons/course/${courseId}`);
  return response.data;
};

const lessonService = {
  getLessonById,
  getLessonsByCourse,
};

export default lessonService;
