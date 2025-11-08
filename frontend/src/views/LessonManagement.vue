<template>
  <div class="p-4">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-2xl font-bold">Lesson Management</h2>
      <Button 
        label="New Lesson" 
        icon="pi pi-plus" 
        @click="openNewLessonDialog" 
        severity="primary"
      />
    </div>

    <DataTable 
      :value="lessonStore.lessons" 
      :paginator="true" 
      :rows="10"
      :filters="filters"
      :loading="lessonStore.loading"
      filterDisplay="menu"
      responsiveLayout="scroll"
      class="p-datatable-sm"
    >
      <Column 
        field="title" 
        header="Title" 
        sortable 
        :showFilterMenu="false"
        style="min-width: 200px"
      />
      <Column 
        field="subject" 
        header="Subject" 
        sortable
        :filter="true"
        filterMatchMode="contains"
      />
      <Column 
        field="date" 
        header="Date & Time" 
        sortable
        :showFilterMenu="false"
      >
        <template #body="{ data }">
          {{ new Date(data.date).toLocaleString() }}
        </template>
      </Column>
      <Column 
        field="duration" 
        header="Duration (min)" 
        sortable
      />
      <Column 
        field="status" 
        header="Status" 
        sortable
        :filter="true"
        filterMatchMode="equals"
      >
        <template #body="{ data }">
          <Tag 
            :value="data.status" 
            :severity="getStatusSeverity(data.status)"
          />
        </template>
        <template #filter="{ filterCallback }">
          <Dropdown
            v-model="filters.status"
            :options="statusOptions"
            @change="filterCallback()"
            placeholder="Select Status"
            class="p-column-filter"
          />
        </template>
      </Column>
      <Column header="Actions">
        <template #body="{ data }">
          <div class="flex gap-2">
            <Button 
              icon="pi pi-pencil" 
              @click="editLesson(data)"
              severity="secondary"
              text
              rounded
            />
            <Button 
              icon="pi pi-trash" 
              @click="confirmDelete(data)"
              severity="danger"
              text
              rounded
            />
          </div>
        </template>
      </Column>
    </DataTable>

    <Dialog 
      v-model:visible="lessonDialog.visible" 
      :header="lessonDialog.isNew ? 'New Lesson' : 'Edit Lesson'"
      modal
      class="p-fluid"
    >
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="field">
          <label for="student">Student</label>
          <Dropdown
            id="student"
            v-model="lessonForm.student"
            :options="authStore.user.children"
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
            v-model="lessonForm.title" 
            required 
            autofocus
          />
        </div>
        <div class="field">
          <label for="subject">Subject</label>
          <InputText 
            id="subject" 
            v-model="lessonForm.subject" 
            required
          />
        </div>
        <div class="field">
          <label for="date">Date & Time</label>
          <Calendar 
            id="date" 
            v-model="lessonForm.date" 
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
            v-model="lessonForm.duration" 
            required
            :min="1"
            :max="480"
          />
        </div>
        <div class="field col-span-2">
          <label for="description">Description</label>
          <Textarea 
            id="description" 
            v-model="lessonForm.description" 
            rows="3" 
            required
          />
        </div>
      </div>
      <template #footer>
        <Button 
          label="Cancel" 
          icon="pi pi-times" 
          @click="closeLessonDialog" 
          text
        />
        <Button 
          label="Save" 
          icon="pi pi-check" 
          @click="saveLesson" 
          severity="primary"
        />
      </template>
    </Dialog>

    <ConfirmDialog />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useLessonStore } from '../stores/lessonStore';
import { useConfirm } from 'primevue/useconfirm';
import { useToast } from 'primevue/usetoast';
import { useAuthStore } from '../stores/authStore';

// PrimeVue components
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import InputText from 'primevue/inputtext';
import InputNumber from 'primevue/inputnumber';
import Textarea from 'primevue/textarea';
import Calendar from 'primevue/calendar';
import Tag from 'primevue/tag';
import Dropdown from 'primevue/dropdown';
import ConfirmDialog from 'primevue/confirmdialog';

const lessonStore = useLessonStore();
const confirm = useConfirm();
const toast = useToast();
const authStore = useAuthStore();

const filters = reactive({
  status: { value: null, matchMode: 'equals' },
  subject: { value: null, matchMode: 'contains' },
  title: { value: null, matchMode: 'contains' }
});

const statusOptions = [
  { label: 'Pending', value: 'pending' },
  { label: 'In Progress', value: 'in-progress' },
  { label: 'Completed', value: 'completed' }
];

const lessonDialog = reactive({
  visible: false,
  isNew: true
});

const lessonForm = reactive({
  title: '',
  subject: '',
  description: '',
  date: null,
  duration: null,
  student: null
});

const getStatusSeverity = (status) => {
  const severities = {
    'pending': 'warning',
    'in-progress': 'info',
    'completed': 'success'
  };
  return severities[status] || 'info';
};

const openNewLessonDialog = () => {
  Object.assign(lessonForm, {
    title: '',
    subject: '',
    description: '',
    date: new Date(),
    duration: 30,
    student: null
  });
  lessonDialog.isNew = true;
  lessonDialog.visible = true;
};

const editLesson = (lesson) => {
  Object.assign(lessonForm, {
    ...lesson,
    date: new Date(lesson.date)
  });
  lessonDialog.isNew = false;
  lessonDialog.visible = true;
};

const closeLessonDialog = () => {
  lessonDialog.visible = false;
};

const saveLesson = async () => {
  try {
    if (lessonDialog.isNew) {
      await lessonStore.createLesson(lessonForm);
      toast.add({ severity: 'success', summary: 'Success', detail: 'Lesson created' });
    } else {
      await lessonStore.updateLesson(lessonForm._id, lessonForm);
      toast.add({ severity: 'success', summary: 'Success', detail: 'Lesson updated' });
    }
    closeLessonDialog();
    await lessonStore.fetchLessons();
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.message });
  }
};

const confirmDelete = (lesson) => {
  confirm.require({
    message: 'Are you sure you want to delete this lesson?',
    header: 'Confirm Deletion',
    icon: 'pi pi-exclamation-triangle',
    accept: async () => {
      try {
        await lessonStore.deleteLesson(lesson._id);
        toast.add({ severity: 'success', summary: 'Success', detail: 'Lesson deleted' });
        await lessonStore.fetchLessons();
      } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: error.message });
      }
    }
  });
};

onMounted(async () => {
  await lessonStore.fetchLessons();
});
</script>

<style scoped>
.p-dialog {
  max-width: 90vw;
  width: 700px;
}

@media (max-width: 640px) {
  .p-dialog {
    width: 95vw;
  }
}
</style>