import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/authStore';

// Views
import Auth from '../views/Auth.vue';
import Dashboard from '../views/Dashboard.vue';
import StudentProgress from '../views/StudentProgress.vue';
import LessonManagement from '../views/LessonManagement.vue';
import ChildManagement from '../views/ChildManagement.vue';
import Calendar from '../views/Calendar.vue';

const routes = [
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/auth',
    name: 'Auth',
    component: Auth,
    meta: { requiresGuest: true }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: Dashboard,
    meta: { requiresAuth: true }
  },
  {
    path: '/progress',
    name: 'StudentProgress',
    component: StudentProgress,
    meta: { requiresAuth: true }
  },
  {
    path: '/lessons',
    name: 'LessonManagement',
    component: LessonManagement,
    meta: { requiresAuth: true, requiresParent: true }
  },
  {
    path: '/children',
    name: 'ChildManagement',
    component: ChildManagement,
    meta: { requiresAuth: true, requiresParent: true }
  },
  {
    path: '/calendar',
    name: 'Calendar',
    component: Calendar,
    meta: { requiresAuth: true }
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// Navigation guard
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/auth');
  } else if (to.meta.requiresGuest && authStore.isAuthenticated) {
    next('/dashboard');
  } else if (to.meta.requiresParent && !authStore.isParent) {
    next('/dashboard');
  } else {
    next();
  }
});

export default router;