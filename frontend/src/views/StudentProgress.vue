<template>
  <div class="p-4">
    <div class="mb-4">
      <h2 class="text-2xl font-bold">My Progress</h2>
      <div class="mt-2">
        <ProgressBar 
          :value="completionRate" 
          :showValue="true"
          class="w-full h-2"
        />
        <div class="text-sm text-gray-600 mt-1">
          Overall Completion: {{ Math.round(completionRate) }}%
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div v-for="status in statusSummary" :key="status.label" 
           :class="['p-4 rounded-lg', status.bgClass]">
        <h3 class="font-semibold">{{ status.label }}</h3>
        <div class="text-2xl font-bold">{{ status.count }}</div>
      </div>
    </div>

    <TabView>
      <TabPanel v-for="(lessons, subject) in lessonsBySubject" 
                :key="subject" 
                :header="subject">
        <DataTable :value="lessons" 
                   :paginator="true" 
                   :rows="5"
                   :rowsPerPageOptions="[5, 10, 20]"
                   responsiveLayout="scroll">
          <Column field="title" header="Lesson" />
          <Column field="date" header="Date">
            <template #body="{ data }">
              {{ new Date(data.date).toLocaleDateString() }}
            </template>
          </Column>
          <Column field="status" header="Status">
            <template #body="{ data }">
              <Tag :value="data.status" 
                   :severity="getStatusSeverity(data.status)" />
            </template>
          </Column>
          <Column header="Actions">
            <template #body="{ data }">
              <Button v-if="data.status !== 'completed'"
                      label="Mark Complete"
                      @click="markComplete(data._id)"
                      size="small"
                      severity="success" />
            </template>
          </Column>
        </DataTable>
      </TabPanel>
    </TabView>
  </div>
</template>

<script setup>
import { onMounted, computed } from 'vue';
import { useLessonStore } from '../stores/lessonStore';
import ProgressBar from 'primevue/progressbar';
import TabView from 'primevue/tabview';
import TabPanel from 'primevue/tabview';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Tag from 'primevue/tag';
import Button from 'primevue/button';

const lessonStore = useLessonStore();

const completionRate = computed(() => lessonStore.completionRate);
const lessonsBySubject = computed(() => lessonStore.lessonsBySubject);

const statusSummary = computed(() => [
  {
    label: 'Pending',
    count: lessonStore.pendingLessons.length,
    bgClass: 'bg-yellow-100'
  },
  {
    label: 'In Progress',
    count: lessonStore.inProgressLessons.length,
    bgClass: 'bg-blue-100'
  },
  {
    label: 'Completed',
    count: lessonStore.completedLessons.length,
    bgClass: 'bg-green-100'
  }
]);

const getStatusSeverity = (status) => {
  const severities = {
    'pending': 'warning',
    'in-progress': 'info',
    'completed': 'success'
  };
  return severities[status] || 'info';
};

const markComplete = async (lessonId) => {
  await lessonStore.updateLessonStatus(lessonId, 'completed');
};

onMounted(async () => {
  await lessonStore.fetchLessons();
});
</script>

<style scoped>
.p-progressbar {
  height: 0.5rem;
}

.p-tabview-panels {
  padding: 1.5rem 0;
}
</style>