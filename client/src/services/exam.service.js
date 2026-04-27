import api from './api';

const getExams = async () => {
  const response = await api.get('/exams');
  return response.data;
};

const getExamById = async (id) => {
  const response = await api.get(`/exams/${id}`);
  return response.data;
};

const createExam = async (formData) => {
  const response = await api.post('/exams', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

const submitExam = async (id, answers) => {
  const response = await api.post(`/exams/${id}/submit`, { answers });
  return response.data;
};

const getExamResults = async (id) => {
  const response = await api.get(`/exams/${id}/results`);
  return response.data;
};

const examService = {
  getExams,
  getExamById,
  createExam,
  submitExam,
  getExamResults,
};

export default examService;
