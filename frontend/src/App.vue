<template>
  <div class="min-h-screen bg-gray-50">
    <template v-if="authStore.isAuthenticated">
      <Menubar :model="menuItems" class="border-noround">
        <template #start>
          <span class="text-xl font-bold ml-2">HomeSchool Tracker</span>
        </template>
        <template #end>
          <Button 
            icon="pi pi-power-off" 
            @click="handleLogout" 
            text 
            rounded
            severity="secondary"
          />
        </template>
      </Menubar>

      <div class="container mx-auto py-4">
        <router-view></router-view>
      </div>
    </template>

    <template v-else>
      <router-view></router-view>
    </template>

    <Toast position="bottom-right" />
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from './stores/authStore';
import Menubar from 'primevue/menubar';
import Button from 'primevue/button';
import Toast from 'primevue/toast';

const router = useRouter();
const authStore = useAuthStore();

// Fetch user profile on mount if authenticated
onMounted(async () => {
  if (authStore.isAuthenticated && !authStore.user) {
    try {
      await authStore.fetchProfile();
    } catch (error) {
      console.error('Failed to fetch profile:', error);
      await authStore.logout();
      router.push('/auth');
    }
  }
});

const menuItems = computed(() => {
  const items = [
    {
      label: 'Dashboard',
      icon: 'pi pi-home',
      command: () => router.push('/dashboard')
    },
    {
      label: 'Calendar',
      icon: 'pi pi-calendar',
      command: () => router.push('/calendar')
    },
    {
      label: 'Progress',
      icon: 'pi pi-chart-line',
      command: () => router.push('/progress')
    }
  ];

  if (authStore.isParent) {
    items.push(
      {
        label: 'Manage Lessons',
        icon: 'pi pi-book',
        command: () => router.push('/lessons')
      },
      {
        label: 'Manage Children',
        icon: 'pi pi-users',
        command: () => router.push('/children')
      }
    );
  }

  return items;
});

const handleLogout = async () => {
  await authStore.logout();
  router.push('/auth');
};
</script>

<style>
@import 'primevue/resources/themes/lara-light-blue/theme.css';
@import 'primevue/resources/primevue.min.css';
@import 'primeicons/primeicons.css';

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}

.p-menubar {
  border-radius: 0;
  background: #ffffff;
  border: none;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}
</style>
