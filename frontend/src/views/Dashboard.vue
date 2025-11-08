<template>
  <div class="p-4">
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div v-for="stat in statistics" :key="stat.label" class="p-card">
        <div class="p-4">
          <h3 class="text-lg font-semibold text-gray-600">{{ stat.label }}</h3>
          <div class="text-3xl font-bold mt-2">{{ stat.value }}</div>
          <div class="text-sm text-gray-500 mt-1">{{ stat.subtext }}</div>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div class="p-card">
        <div class="p-4">
          <h3 class="text-xl font-semibold mb-4">Progress by Subject</h3>
          <Chart type="bar" :data="subjectProgressData" :options="barChartOptions" />
        </div>
      </div>

      <div class="p-card">
        <div class="p-4">
          <h3 class="text-xl font-semibold mb-4">Completion Status</h3>
          <Chart type="doughnut" :data="statusData" :options="doughnutChartOptions" />
        </div>
      </div>
    </div>

    <div class="mt-6 p-card">
      <div class="p-4">
        <h3 class="text-xl font-semibold mb-4">Recent Activity</h3>
        <DataTable 
          :value="recentLessons" 
          :rows="5" 
          :paginator="true"
          class="p-datatable-sm"
        >
          <Column field="title" header="Lesson" />
          <Column field="subject" header="Subject" />
          <Column field="date" header="Date">
            <template #body="{ data }">
              {{ new Date(data.date).toLocaleDateString() }}
            </template>
          </Column>
          <Column field="status" header="Status">
            <template #body="{ data }">
              <Tag :value="data.status" :severity="getStatusSeverity(data.status)" />
            </template>
          </Column>
        </DataTable>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useLessonStore } from '../stores/lessonStore';
import Chart from 'primevue/chart';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Tag from 'primevue/tag';

const lessonStore = useLessonStore();

// Statistics
const statistics = computed(() => [
  {
    label: 'Total Lessons',
    value: lessonStore.lessons.length,
    subtext: 'All time'
  },
  {
    label: 'Completion Rate',
    value: `${Math.round(lessonStore.completionRate)}%`,
    subtext: 'Overall progress'
  },
  {
    label: 'Active Lessons',
    value: lessonStore.inProgressLessons.length,
    subtext: 'Currently in progress'
  }
]);

// Chart data
const subjectProgressData = computed(() => {
  const subjects = {};
  lessonStore.lessons.forEach(lesson => {
    if (!subjects[lesson.subject]) {
      subjects[lesson.subject] = {
        completed: 0,
        total: 0
      };
    }
    subjects[lesson.subject].total++;
    if (lesson.status === 'completed') {
      subjects[lesson.subject].completed++;
    }
  });

  return {
    labels: Object.keys(subjects),
    datasets: [
      {
        label: 'Completed',
        data: Object.values(subjects).map(s => s.completed),
        backgroundColor: '#4CAF50'
      },
      {
        label: 'Total',
        data: Object.values(subjects).map(s => s.total),
        backgroundColor: '#90CAF9'
      }
    ]
  };
});

const statusData = computed(() => ({
  labels: ['Completed', 'In Progress', 'Pending'],
  datasets: [{
    data: [
      lessonStore.completedLessons.length,
      lessonStore.inProgressLessons.length,
      lessonStore.pendingLessons.length
    ],
    backgroundColor: ['#4CAF50', '#2196F3', '#FFC107']
  }]
}));

// Chart options
const barChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    y: {
      beginAtZero: true,
      ticks: {
        stepSize: 1
      }
    }
  },
  plugins: {
    legend: {
      position: 'top'
    }
  }
};

const doughnutChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom'
    }
  }
};

// Recent lessons
const recentLessons = computed(() => {
  return [...lessonStore.lessons]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);
});

const getStatusSeverity = (status) => {
  const severities = {
    'pending': 'warning',
    'in-progress': 'info',
    'completed': 'success'
  };
  return severities[status] || 'info';
};

onMounted(async () => {
  if (lessonStore.lessons.length === 0) {
    await lessonStore.fetchLessons();
  }
});
</script>