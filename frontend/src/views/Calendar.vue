<template>
  <div class="p-4">
    <ConfirmDialog />
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-2xl font-bold">Calendar</h2>
      <div class="flex gap-2 items-center">
        <span v-for="status in statusColors" :key="status.label" class="flex items-center gap-1">
          <span 
            class="inline-block w-3 h-3 rounded-full" 
            :style="{ backgroundColor: status.color }"
          ></span>
          <span class="text-sm">{{ status.label }}</span>
        </span>
      </div>
    </div>

    <div class="card">
      <FullCalendar 
        :options="calendarOptions"
        class="custom-calendar"
      />
    </div>

    <Dialog 
      v-model:visible="lessonDialog.visible" 
      :header="lessonDialog.lesson?.title || 'Lesson Details'"
      modal
      class="p-fluid"
    >
      <div v-if="lessonDialog.lesson" class="grid grid-cols-1 gap-4">
        <div class="field">
          <label class="font-bold">Subject</label>
          <div>{{ lessonDialog.lesson.subject }}</div>
        </div>
        <div class="field">
          <label class="font-bold">Student</label>
          <div>{{ lessonDialog.lesson.student?.name }}</div>
        </div>
        <div class="field">
          <label class="font-bold">Date</label>
          <div>{{ new Date(lessonDialog.lesson.date).toLocaleDateString() }}</div>
        </div>
        <div class="field">
          <label class="font-bold">Duration</label>
          <div>{{ lessonDialog.lesson.duration }} minutes</div>
        </div>
        <div class="field">
          <label class="font-bold">Description</label>
          <div>{{ lessonDialog.lesson.description }}</div>
        </div>
        <div class="field">
          <label class="font-bold">Status</label>
          <div>
            <Tag 
              :value="lessonDialog.lesson.status" 
              :severity="getStatusSeverity(lessonDialog.lesson.status)"
            />
          </div>
        </div>
      </div>
      <template #footer v-if="lessonDialog.lesson">
        <div class="flex justify-between w-full">
          <div>
            <Button 
              v-if="lessonDialog.lesson.status === 'pending'"
              label="Start Lesson" 
              icon="pi pi-play"
              @click="updateLessonStatus(lessonDialog.lesson._id, 'in-progress')"
              severity="info"
              class="mr-2"
            />
            <Button 
              v-if="lessonDialog.lesson.status === 'in-progress'"
              label="Complete Lesson" 
              icon="pi pi-check"
              @click="updateLessonStatus(lessonDialog.lesson._id, 'completed')"
              severity="success"
              class="mr-2"
            />
          </div>
          <div>
            <Button 
              v-if="authStore.isParent"
              icon="pi pi-pencil" 
              @click="editLesson(lessonDialog.lesson)"
              severity="secondary"
              text
              rounded
              class="mr-2"
              tooltip="Edit Lesson"
            />
            <Button 
              v-if="authStore.isParent"
              icon="pi pi-trash" 
              @click="confirmDelete(lessonDialog.lesson)"
              severity="danger"
              text
              rounded
              class="mr-2"
              tooltip="Delete Lesson"
            />
            <Button 
              label="Close" 
              icon="pi pi-times" 
              @click="closeLessonDialog" 
              text
            />
          </div>
        </div>
      </template>
    </Dialog>

    <!-- New Lesson Dialog -->
    <Dialog 
      v-model:visible="newLessonDialog.visible" 
      header="Add New Lesson"
      modal
      class="p-fluid"
    >
      <LessonForm v-model="lessonForm" />
      <template #footer>
        <Button 
          label="Cancel" 
          icon="pi pi-times" 
          @click="newLessonDialog.visible = false" 
          text
        />
        <Button 
          label="Save" 
          icon="pi pi-check" 
          @click="saveNewLesson" 
          severity="primary"
        />
      </template>
    </Dialog>

    <!-- Edit Lesson Dialog -->
    <Dialog 
      v-model:visible="editDialog.visible" 
      header="Edit Lesson"
      modal
      class="p-fluid"
    >
      <LessonForm v-model="editForm" />
      <template #footer>
        <Button 
          label="Cancel" 
          icon="pi pi-times" 
          @click="editDialog.visible = false" 
          text
        />
        <Button 
          label="Save" 
          icon="pi pi-check" 
          @click="saveEdit" 
          severity="primary"
        />
      </template>
    </Dialog>

    <ConfirmDialog />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { useAuthStore } from '../stores/authStore';
import { useLessonStore } from '../stores/lessonStore';
import { useToast } from 'primevue/usetoast';
import { useConfirm } from 'primevue/useconfirm';
import FullCalendar from '@fullcalendar/vue3';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import timeGridPlugin from '@fullcalendar/timegrid';
import LessonForm from '../components/LessonForm.vue';

// PrimeVue components
import Dialog from 'primevue/dialog';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import InputText from 'primevue/inputtext';
import InputNumber from 'primevue/inputnumber';
import Textarea from 'primevue/textarea';
import Dropdown from 'primevue/dropdown';
import Calendar from 'primevue/calendar';
import ConfirmDialog from 'primevue/confirmdialog';

// Utils
import { 
  STATUS_LABELS as statusColors,
  getStatusColor,
  getStatusSeverity 
} from '../utils/statusUtils';
import { showToast } from '../utils/toastUtils';

const authStore = useAuthStore();
const lessonStore = useLessonStore();
const toast = useToast();
const confirmDialog = useConfirm();

const lessonDialog = reactive({
  visible: false,
  lesson: null
});

const editDialog = reactive({
  visible: false,
  lesson: null
});

const editForm = reactive({
  _id: '',
  title: '',
  subject: '',
  description: '',
  dateTime: null,
  duration: 30,
  student: null
});

const newLessonDialog = reactive({
  visible: false,
  date: null
});

const lessonForm = reactive({
  title: '',
  subject: '',
  description: '',
  student: null,
  date: null,
  duration: 30
});

const getDefaultFormState = (date = null) => ({
  title: '',
  subject: '',
  description: '',
  student: null,
  dateTime: date,
  duration: 30
});

const resetLessonForm = () => {
  Object.assign(lessonForm, getDefaultFormState(newLessonDialog.date));
};

const events = computed(() => 
  lessonStore.lessons.map(lesson => ({
    id: lesson._id,
    title: lesson.title,
    start: lesson.date,
    end: new Date(new Date(lesson.date).getTime() + lesson.duration * 60000),
    backgroundColor: getStatusColor(lesson.status),
    borderColor: getStatusColor(lesson.status),
    extendedProps: { lesson }
  }))
);

const calendarOptions = computed(() => ({
  plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
  initialView: 'dayGridMonth',
  headerToolbar: {
    left: 'prev,next today',
    center: 'title',
    right: 'dayGridMonth,timeGridWeek,timeGridDay'
  },
  events: events.value,
  selectable: authStore.isParent, // Only parents can select dates
  select: (info) => {
    if (authStore.isParent) {
      newLessonDialog.date = info.start;
      resetLessonForm();
      newLessonDialog.visible = true;
    }
  },
  eventClick: (info) => {
    lessonDialog.lesson = info.event.extendedProps.lesson;
    lessonDialog.visible = true;
  },
  editable: false
}));

const closeLessonDialog = () => {
  lessonDialog.visible = false;
  lessonDialog.lesson = null;
};

const updateLessonStatus = async (lessonId, status) => {
  try {
    await lessonStore.updateLessonStatus(lessonId, status);
    showToast(toast, {
      severity: 'success',
      summary: 'Success',
      detail: `Lesson marked as ${status}`
    });
    closeLessonDialog();
  } catch (error) {
    showToast(toast, {
      severity: 'error',
      summary: 'Error',
      detail: error.message
    });
  }
};

const validateLessonForm = (form) => {
  if (!form.student || !form.title || !form.subject || !form.description || !form.duration) {
    throw new Error('Please fill in all required fields');
  }
};

const prepareFormData = (form, isNew = false) => {
  const data = {
    student: form.student,
    title: form.title,
    subject: form.subject,
    description: form.description,
    duration: form.duration,
    date: form.dateTime.toISOString()
  };

  if (isNew) {
    data.status = 'pending';
    data.createdBy = authStore.user._id;
  }

  return data;
};

const saveLesson = async (form, isNew = false) => {
  try {
    validateLessonForm(form);
    const lessonData = prepareFormData(form, isNew);

    if (isNew) {
      await lessonStore.createLesson(lessonData);
    } else {
      await lessonStore.updateLesson(form._id, lessonData);
    }

    await lessonStore.fetchLessons();
    showToast(toast, {
      severity: 'success',
      summary: 'Success',
      detail: `Lesson ${isNew ? 'created' : 'updated'} successfully`
    });

    return true;
  } catch (error) {
    showToast(toast, {
      severity: 'error',
      summary: 'Error',
      detail: error.message
    });
    return false;
  }
};

const saveNewLesson = async () => {
  if (await saveLesson(lessonForm, true)) {
    newLessonDialog.visible = false;
  }
};

const editLesson = (lesson) => {
  Object.assign(editForm, {
    _id: lesson._id,
    title: lesson.title,
    subject: lesson.subject,
    description: lesson.description,
    dateTime: new Date(lesson.date),
    duration: lesson.duration,
    student: lesson.student._id
  });
  editDialog.visible = true;
  lessonDialog.visible = false;
};

const saveEdit = async () => {
  if (await saveLesson(editForm, false)) {
    editDialog.visible = false;
  }
};

const confirmDelete = (lesson) => {
  confirmDialog.require({
    message: 'Are you sure you want to delete this lesson?',
    header: 'Confirm Deletion',
    icon: 'pi pi-exclamation-triangle',
    acceptClassName: 'p-button-danger',
    accept: async () => {
      try {
        await lessonStore.deleteLesson(lesson._id);
        await lessonStore.fetchLessons();
        showToast(toast, {
          severity: 'success',
          summary: 'Success',
          detail: 'Lesson deleted successfully'
        });
        lessonDialog.visible = false;
      } catch (error) {
        showToast(toast, {
          severity: 'error',
          summary: 'Error',
          detail: error.message || 'Failed to delete lesson'
        });
      }
    },
    reject: () => {
      // Do nothing when cancelled
    }
  });
};

onMounted(async () => {
  await lessonStore.fetchLessons();
});
</script>

<style scoped>
.custom-calendar :deep(.fc) {
  font-family: var(--font-family);
}

.custom-calendar :deep(.fc-toolbar-title) {
  font-size: 1.25rem !important;
}

.custom-calendar :deep(.fc-header-toolbar) {
  margin-bottom: 1rem !important;
  flex-wrap: wrap;
  gap: 1rem;
}

.custom-calendar :deep(.fc-button) {
  background: var(--primary-color) !important;
  border-color: var(--primary-color) !important;
  padding: 0.5rem !important;
  font-size: 0.875rem !important;
}

.custom-calendar :deep(.fc-button-active) {
  background: var(--primary-800) !important;
  border-color: var(--primary-800) !important;
}

.custom-calendar :deep(.fc-event) {
  cursor: pointer;
}

@media (max-width: 640px) {
  .custom-calendar :deep(.fc-header-toolbar) {
    flex-direction: column;
    align-items: stretch;
  }
  
  .custom-calendar :deep(.fc-toolbar-chunk) {
    display: flex;
    justify-content: center;
  }
}

.p-dialog {
  max-width: 90vw;
  width: 500px;
}

@media (max-width: 640px) {
  .p-dialog {
    width: 95vw;
  }
}
</style>