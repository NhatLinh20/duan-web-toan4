import api from './api';

const getExercisesByLesson = async (lessonId) => {
  const response = await api.get(`/exercises/lesson/${lessonId}`);
  return response.data;
};

const submitExercises = async (answers) => {
  const response = await api.post('/exercises/submit', { answers });
  return response.data;
};

const exerciseService = {
  getExercisesByLesson,
  submitExercises,
};

export default exerciseService;
