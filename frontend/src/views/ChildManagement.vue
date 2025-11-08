<template>
  <div class="p-4">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-2xl font-bold">Manage Children</h2>
      <Button 
        label="Add Child" 
        icon="pi pi-plus" 
        @click="openChildDialog" 
        severity="primary"
      />
    </div>

    <DataTable 
      :value="authStore.user?.children || []" 
      :loading="loading"
      class="p-datatable-sm"
    >
      <Column field="name" header="Name" sortable />
      <Column field="email" header="Email" sortable />
      <Column field="grade" header="Grade" sortable />
      <Column header="Actions">
        <template #body="{ data }">
          <div class="flex gap-2">
            <Button 
              icon="pi pi-pencil" 
              @click="editChild(data)"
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
      v-model:visible="childDialog.visible" 
      :header="childDialog.isNew ? 'Add Child' : 'Edit Child'"
      modal
      class="p-fluid"
    >
      <div class="grid grid-cols-1 gap-4">
        <div class="field">
          <label for="name">Name</label>
          <InputText 
            id="name" 
            v-model="childForm.name" 
            required 
            autofocus
          />
        </div>
        <div class="field">
          <label for="email">Email</label>
          <InputText 
            id="email" 
            v-model="childForm.email" 
            type="email"
            required
          />
        </div>
        <div class="field">
          <label for="grade">Grade</label>
          <InputNumber 
            id="grade" 
            v-model="childForm.grade" 
            required
            :min="1"
            :max="12"
          />
        </div>
        <div class="field">
          <label for="password">Password</label>
          <Password 
            id="password" 
            v-model="childForm.password" 
            :feedback="false"
            required
            toggleMask
          />
        </div>
      </div>
      <template #footer>
        <Button 
          label="Cancel" 
          icon="pi pi-times" 
          @click="closeChildDialog" 
          text
        />
        <Button 
          label="Save" 
          icon="pi pi-check" 
          @click="saveChild" 
          severity="primary"
        />
      </template>
    </Dialog>

    <ConfirmDialog />
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useAuthStore } from '../stores/authStore';
import { useConfirm } from 'primevue/useconfirm';
import { useToast } from 'primevue/usetoast';

// PrimeVue components
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import InputText from 'primevue/inputtext';
import InputNumber from 'primevue/inputnumber';
import Password from 'primevue/password';
import ConfirmDialog from 'primevue/confirmdialog';

const authStore = useAuthStore();
const confirm = useConfirm();
const toast = useToast();
const loading = ref(false);

const childDialog = reactive({
  visible: false,
  isNew: true
});

const childForm = reactive({
  name: '',
  email: '',
  grade: null,
  password: ''
});

const openChildDialog = () => {
  Object.assign(childForm, {
    name: '',
    email: '',
    grade: null,
    password: ''
  });
  childDialog.isNew = true;
  childDialog.visible = true;
};

const editChild = (child) => {
  Object.assign(childForm, {
    ...child,
    password: '' // Don't populate password when editing
  });
  childDialog.isNew = false;
  childDialog.visible = true;
};

const closeChildDialog = () => {
  childDialog.visible = false;
};

const saveChild = async () => {
  try {
    loading.value = true;
    if (childDialog.isNew) {
      await authStore.addChild(childForm);
      toast.add({ severity: 'success', summary: 'Success', detail: 'Child account created' });
    } else {
      await authStore.updateChild(childForm);
      toast.add({ severity: 'success', summary: 'Success', detail: 'Child account updated' });
    }
    closeChildDialog();
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.message });
  } finally {
    loading.value = false;
  }
};

const confirmDelete = (child) => {
  confirm.require({
    message: 'Are you sure you want to delete this child account?',
    header: 'Confirm Deletion',
    icon: 'pi pi-exclamation-triangle',
    accept: async () => {
      try {
        loading.value = true;
        await authStore.deleteChild(child._id);
        toast.add({ severity: 'success', summary: 'Success', detail: 'Child account deleted' });
      } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: error.message });
      } finally {
        loading.value = false;
      }
    }
  });
};
</script>

<style scoped>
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