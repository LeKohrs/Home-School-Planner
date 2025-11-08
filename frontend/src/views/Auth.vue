<template>
  <div class="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
    <div class="w-full max-w-md space-y-8">
      <div class="text-center">
        <h2 class="mt-6 text-3xl font-bold tracking-tight text-gray-900">
          {{ isLogin ? 'Sign in to your account' : 'Create a new account' }}
        </h2>
      </div>

      <div class="p-card">
        <form class="space-y-6 p-4" @submit.prevent="handleSubmit">
          <div v-if="!isLogin" class="space-y-4">
            <div>
              <label for="name" class="block text-sm font-medium text-gray-700">Name</label>
              <InputText 
                id="name" 
                v-model="form.name" 
                class="w-full" 
                :class="{ 'p-invalid': v$.name.$error }"
              />
              <small class="p-error" v-if="v$.name.$error">
                {{ v$.name.$errors[0].$message }}
              </small>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700">Role</label>
              <Dropdown
                v-model="form.role"
                :options="roleOptions"
                optionLabel="label"
                optionValue="value"
                class="w-full"
                :class="{ 'p-invalid': v$.role.$error }"
              />
              <small class="p-error" v-if="v$.role.$error">
                {{ v$.role.$errors[0].$message }}
              </small>
            </div>

            <div v-if="form.role === 'student'">
              <label for="grade" class="block text-sm font-medium text-gray-700">Grade</label>
              <InputText 
                id="grade" 
                v-model="form.grade" 
                class="w-full"
                :class="{ 'p-invalid': v$.grade.$error }"
              />
              <small class="p-error" v-if="v$.grade.$error">
                {{ v$.grade.$errors[0].$message }}
              </small>
            </div>
          </div>

          <div>
            <label for="email" class="block text-sm font-medium text-gray-700">Email</label>
            <InputText 
              id="email" 
              v-model="form.email" 
              type="email" 
              class="w-full"
              :class="{ 'p-invalid': v$.email.$error }"
            />
            <small class="p-error" v-if="v$.email.$error">
              {{ v$.email.$errors[0].$message }}
            </small>
          </div>

          <div>
            <label for="password" class="block text-sm font-medium text-gray-700">Password</label>
            <Password 
              v-model="form.password" 
              :feedback="!isLogin"
              :toggleMask="true"
              class="w-full"
              :class="{ 'p-invalid': v$.password.$error }"
            />
            <small class="p-error" v-if="v$.password.$error">
              {{ v$.password.$errors[0].$message }}
            </small>
          </div>

          <div>
            <Button 
              type="submit" 
              :label="isLogin ? 'Sign In' : 'Register'"
              severity="primary"
              class="w-full"
              :loading="loading"
            />
          </div>
        </form>

        <div class="text-center p-4 border-t border-gray-200">
          <p class="text-sm text-gray-600">
            {{ isLogin ? "Don't have an account?" : "Already have an account?" }}
            <a 
              href="#" 
              class="font-medium text-primary-600 hover:text-primary-500"
              @click.prevent="toggleAuthMode"
            >
              {{ isLogin ? 'Register' : 'Sign In' }}
            </a>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useToast } from 'primevue/usetoast';
import { useVuelidate } from '@vuelidate/core';
import { required, email, minLength } from '@vuelidate/validators';
import { useAuthStore } from '../stores/authStore';

// PrimeVue components
import InputText from 'primevue/inputtext';
import Password from 'primevue/password';
import Button from 'primevue/button';
import Dropdown from 'primevue/dropdown';

const router = useRouter();
const toast = useToast();
const authStore = useAuthStore();

const isLogin = ref(true);
const loading = ref(false);

const form = reactive({
  email: '',
  password: '',
  name: '',
  role: 'parent',
  grade: ''
});

const roleOptions = [
  { label: 'Parent', value: 'parent' },
  { label: 'Student', value: 'student' }
];

const rules = computed(() => ({
  email: { required, email },
  password: { required, minLength: minLength(6) },
  ...(!isLogin.value ? {
    name: { required },
    role: { required },
    grade: { 
      required: form.role === 'student'
    }
  } : {})
}));

const v$ = useVuelidate(rules, form);

const handleSubmit = async () => {
  const isValid = await v$.value.$validate();
  if (!isValid) return;

  try {
    loading.value = true;
    if (isLogin.value) {
      await authStore.login(form);
      toast.add({
        severity: 'success',
        summary: 'Success',
        detail: 'Successfully logged in'
      });
    } else {
      await authStore.register(form);
      toast.add({
        severity: 'success',
        summary: 'Success',
        detail: 'Successfully registered'
      });
    }
    router.push('/dashboard');
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: error.message
    });
  } finally {
    loading.value = false;
  }
};

const toggleAuthMode = () => {
  isLogin.value = !isLogin.value;
  v$.value.$reset();
  Object.keys(form).forEach(key => form[key] = '');
};
</script>

<style scoped>
:deep(.p-password-input) {
  width: 100%;
}
</style>