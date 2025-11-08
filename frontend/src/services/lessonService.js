import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true
});

// Request interceptor for adding auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const lessonService = {
  // Get all lessons for a student
  async getStudentLessons() {
    const response = await api.get('/lessons');
    return response.data;
  },

  // Get a specific lesson
  async getLesson(id) {
    const response = await api.get(`/lessons/${id}`);
    return response.data;
  },

  // Create a new lesson
  async createLesson(lessonData) {
    const response = await api.post('/lessons', lessonData);
    return response.data;
  },

  // Update a lesson
  async updateLesson(id, lessonData) {
    const response = await api.put(`/lessons/${id}`, lessonData);
    return response.data;
  },

  // Delete a lesson
  async deleteLesson(id) {
    const response = await api.delete(`/lessons/${id}`);
    return response.data;
  },

  // Update lesson status
  async updateLessonStatus(id, status) {
    const response = await api.put(`/lessons/${id}`, { status });
    return response.data;
  }
};