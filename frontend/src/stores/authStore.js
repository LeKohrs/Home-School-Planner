import { defineStore } from 'pinia';
import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: localStorage.getItem('token') || null,
    loading: false,
    error: null
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    isParent: (state) => state.user?.role === 'parent',
    isStudent: (state) => state.user?.role === 'student'
  },

  actions: {
    async register(credentials) {
      try {
        this.loading = true;
        const response = await axios.post(`${API_URL}/auth/register`, credentials);
        this.setAuthData(response.data);
        return response.data;
      } catch (error) {
        this.error = error.response?.data?.message || 'Registration failed';
        throw new Error(this.error);
      } finally {
        this.loading = false;
      }
    },

    async login(credentials) {
      try {
        this.loading = true;
        const response = await axios.post(`${API_URL}/auth/login`, credentials);
        this.setAuthData(response.data);
        return response.data;
      } catch (error) {
        this.error = error.response?.data?.message || 'Login failed';
        throw new Error(this.error);
      } finally {
        this.loading = false;
      }
    },

    async logout() {
      this.user = null;
      this.token = null;
      localStorage.removeItem('token');
    },

    async fetchProfile() {
      try {
        this.loading = true;
        const response = await axios.get(`${API_URL}/auth/profile`, {
          headers: { Authorization: `Bearer ${this.token}` }
        });
        this.user = response.data;
        return response.data;
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to fetch profile';
        throw new Error(this.error);
      } finally {
        this.loading = false;
      }
    },

    setAuthData(data) {
      this.user = data.user;
      this.token = data.token;
      localStorage.setItem('token', data.token);
    },

    async addChild(childData) {
      try {
        this.loading = true;
        const response = await axios.post(`${API_URL}/auth/children`, childData, {
          headers: { Authorization: `Bearer ${this.token}` }
        });
        this.user = response.data;
        return response.data;
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to add child';
        throw new Error(this.error);
      } finally {
        this.loading = false;
      }
    },

    async updateChild(childData) {
      try {
        this.loading = true;
        const response = await axios.put(
          `${API_URL}/auth/children/${childData._id}`, 
          childData,
          { headers: { Authorization: `Bearer ${this.token}` }}
        );
        this.user = response.data;
        return response.data;
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to update child';
        throw new Error(this.error);
      } finally {
        this.loading = false;
      }
    },

    async deleteChild(childId) {
      try {
        this.loading = true;
        const response = await axios.delete(
          `${API_URL}/auth/children/${childId}`,
          { headers: { Authorization: `Bearer ${this.token}` }}
        );
        this.user = response.data;
        return response.data;
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to delete child';
        throw new Error(this.error);
      } finally {
        this.loading = false;
      }
    }
  }
});