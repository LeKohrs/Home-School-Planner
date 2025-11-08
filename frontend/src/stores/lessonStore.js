import { defineStore } from 'pinia';
import { lessonService } from '../services/lessonService';

export const useLessonStore = defineStore('lessons', {
  state: () => ({
    lessons: [],
    currentLesson: null,
    loading: false,
    error: null
  }),

  getters: {
    pendingLessons: (state) => 
      state.lessons.filter(lesson => lesson.status === 'pending'),
    completedLessons: (state) =>
      state.lessons.filter(lesson => lesson.status === 'completed'),
    inProgressLessons: (state) =>
      state.lessons.filter(lesson => lesson.status === 'in-progress'),
    
    lessonsBySubject: (state) => {
      const grouped = {};
      state.lessons.forEach(lesson => {
        if (!grouped[lesson.subject]) {
          grouped[lesson.subject] = [];
        }
        grouped[lesson.subject].push(lesson);
      });
      return grouped;
    },

    completionRate: (state) => {
      if (state.lessons.length === 0) return 0;
      const completed = state.lessons.filter(l => l.status === 'completed').length;
      return (completed / state.lessons.length) * 100;
    }
  },

  actions: {
    async fetchLessons() {
      try {
        this.loading = true;
        this.lessons = await lessonService.getStudentLessons();
        this.error = null;
      } catch (error) {
        this.error = error.message;
      } finally {
        this.loading = false;
      }
    },

    async fetchLesson(id) {
      try {
        this.loading = true;
        this.currentLesson = await lessonService.getLesson(id);
        this.error = null;
      } catch (error) {
        this.error = error.message;
      } finally {
        this.loading = false;
      }
    },

    async updateLessonStatus(id, status) {
      try {
        this.loading = true;
        const updatedLesson = await lessonService.updateLessonStatus(id, status);
        const index = this.lessons.findIndex(l => l._id === id);
        if (index !== -1) {
          this.lessons[index] = updatedLesson;
        }
        this.error = null;
      } catch (error) {
        this.error = error.message;
      } finally {
        this.loading = false;
      }
    },

    async createLesson(lessonData) {
      try {
        this.loading = true;
        const lesson = await lessonService.createLesson({
          ...lessonData,
          status: 'pending' // Default status for new lessons
        });
        this.lessons.push(lesson);
        this.error = null;
        return lesson;
      } catch (error) {
        this.error = error.message;
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async updateLesson(id, lessonData) {
      try {
        this.loading = true;
        const updatedLesson = await lessonService.updateLesson(id, lessonData);
        const index = this.lessons.findIndex(l => l._id === id);
        if (index !== -1) {
          this.lessons[index] = updatedLesson;
        }
        this.error = null;
        return updatedLesson;
      } catch (error) {
        this.error = error.message;
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async deleteLesson(id) {
      try {
        this.loading = true;
        await lessonService.deleteLesson(id);
        this.lessons = this.lessons.filter(lesson => lesson._id !== id);
        this.error = null;
      } catch (error) {
        this.error = error.message;
        throw error;
      } finally {
        this.loading = false;
      }
    }
  }
});