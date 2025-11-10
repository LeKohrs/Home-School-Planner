<template>
  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
    <div class="field">
      <label for="student">Student</label>
      <Dropdown
        id="student"
        v-model="formData.student"
        :options="students"
        optionLabel="name"
        optionValue="_id"
        placeholder="Select a Student"
        class="w-full"
        required
      />
    </div>
    <div class="field">
      <label for="title">Title</label>
      <InputText 
        id="title" 
        v-model="formData.title" 
        required 
        autofocus
      />
    </div>
    <div class="field">
      <label for="subject">Subject</label>
      <InputText 
        id="subject" 
        v-model="formData.subject" 
        required
      />
    </div>
    <div class="field">
      <label for="lessonDateTime">Date & Time</label>
      <Calendar
        id="lessonDateTime"
        v-model="formData.dateTime"
        showTime
        showIcon
        hourFormat="12"
        :minDate="new Date()"
        required
      />
    </div>
    <div class="field">
      <label for="duration">Duration (minutes)</label>
      <InputNumber 
        id="duration" 
        v-model="formData.duration" 
        required
        :min="1"
        :max="480"
      />
    </div>
    <div class="field col-span-2">
      <label for="description">Description</label>
      <Textarea 
        id="description" 
        v-model="formData.description" 
        rows="3" 
        required
      />
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, watch } from 'vue';
import { useAuthStore } from '../stores/authStore';

// Components are globally registered in main.js

const props = defineProps({
  modelValue: {
    type: Object,
    required: true
  }
});

const emit = defineEmits(['update:modelValue']);

const authStore = useAuthStore();
const students = computed(() => authStore.user?.children || []);

const formData = reactive({...props.modelValue});

// Watch for changes and emit them
watch(formData, (newValue) => {
  emit('update:modelValue', newValue);
}, { deep: true });

// Watch for prop changes to update local data
watch(() => props.modelValue, (newValue) => {
  Object.assign(formData, newValue);
}, { deep: true });
</script>