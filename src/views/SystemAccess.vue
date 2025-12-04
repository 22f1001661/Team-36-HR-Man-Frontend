<template>
    <div>
        <nav class="navbar navbar-expand-lg navbar-light bg-white border-bottom">
      <div class="container-fluid px-4">
        <span class="navbar-brand fw-bold">XYZ Hiring - Admin Portal</span>
        
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span class="navbar-toggler-icon"></span>
        </button>
        
        <div class="collapse navbar-collapse" id="navbarNav">
          <ul class="navbar-nav ms-auto">
            <li class="nav-item">
              <router-link class="nav-link" to="/admin_dashboard">Dashboard</router-link>
            </li>
            <li class="nav-item">
              <router-link class="nav-link" to="/admin_dashboard/system_access">System Access</router-link>
            </li>
            <li class="nav-item">
              <a class="nav-link" href="#">Hardware Management</a>
            </li>
            <li class="nav-item dropdown">
              <a class="nav-link dropdown-toggle" href="#" id="adminDropdown" role="button" 
                 data-bs-toggle="dropdown" aria-expanded="false">
                Admin
              </a>
              <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="adminDropdown">
                <li><a class="dropdown-item" href="#">Settings</a></li>
                <li><hr class="dropdown-divider"></li>
                <li><a class="dropdown-item" href="#" @click="handleLogout">Logout</a></li>
              </ul>
            </li>
          </ul>
        </div>
      </div>
    </nav>
    </div>
  <div class="system-access-page container py-5">
    
    <h2 class="mb-4 fw-bold">Grant System Access</h2>

    <form @submit.prevent="submitForm" class="needs-validation" novalidate>
      <!-- 1. User Credentials -->
      <div class="card mb-4">
        <div class="card-header bg-white">
          <h5 class="mb-0">1. User Credentials</h5>
        </div>
        <div class="card-body">
          <div class="row g-3">
            <div class="col-md-6">
              <label class="form-label">First Name <span class="text-danger">*</span></label>
              <input v-model="form.firstName" type="text" class="form-control"
                     :class="{ 'is-invalid': errors.firstName }" required />
              <div class="invalid-feedback">{{ errors.firstName }}</div>
            </div>

            <div class="col-md-6">
              <label class="form-label">Last Name <span class="text-danger">*</span></label>
              <input v-model="form.lastName" type="text" class="form-control"
                     :class="{ 'is-invalid': errors.lastName }" required />
              <div class="invalid-feedback">{{ errors.lastName }}</div>
            </div>

            <div class="col-md-6">
              <label class="form-label">Email ID <span class="text-danger">*</span></label>
              <input v-model="form.email" type="email" class="form-control"
                     :class="{ 'is-invalid': errors.email }" required />
              <div class="invalid-feedback">{{ errors.email }}</div>
            </div>

            <div class="col-md-6">
              <label class="form-label">Phone Number</label>
              <input v-model="form.phone" type="tel" class="form-control"
                     :class="{ 'is-invalid': errors.phone }" />
              <div class="invalid-feedback">{{ errors.phone }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 2. Account Credentials -->
      <div class="card mb-4">
        <div class="card-header bg-white">
          <h5 class="mb-0">2. Account Credentials</h5>
        </div>
        <div class="card-body">
          <div class="row g-3">
            <div class="col-md-6">
              <label class="form-label">New Password <span class="text-danger">*</span></label>
              <input v-model="form.password" type="password" class="form-control"
                     :class="{ 'is-invalid': errors.password }" required />
              <div class="invalid-feedback">{{ errors.password }}</div>
            </div>

            <div class="col-md-6">
              <label class="form-label">Re-enter Password <span class="text-danger">*</span></label>
              <input v-model="form.passwordConfirm" type="password" class="form-control"
                     :class="{ 'is-invalid': errors.passwordConfirm }" required />
              <div class="invalid-feedback">{{ errors.passwordConfirm }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 3. Role & Status -->
      <div class="card mb-4">
        <div class="card-header bg-white">
          <h5 class="mb-0">3. User Role & Status</h5>
        </div>
        <div class="card-body">
          <div class="row g-3">
            <div class="col-md-6">
              <label class="form-label">Role <span class="text-danger">*</span></label>
              <select v-model="form.role" class="form-select"
                      :class="{ 'is-invalid': errors.role }" required>
                <option value="" disabled>Select a role</option>
                <option v-for="r in roles" :key="r" :value="r">{{ r }}</option>
              </select>
              <div class="invalid-feedback">{{ errors.role }}</div>
            </div>

            <div class="col-md-6">
              <label class="form-label">Status <span class="text-danger">*</span></label>
              <select v-model="form.status" class="form-select"
                      :class="{ 'is-invalid': errors.status }" required>
                <option value="" disabled>Select a status</option>
                <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
              </select>
              <div class="invalid-feedback">{{ errors.status }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 4. Submit -->
      <div class="d-grid d-md-flex justify-content-md-end">
        <button type="submit" class="btn btn-dark px-5" :disabled="isSubmitting">
          <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
          {{ isSubmitting ? 'Creating...' : 'Create User' }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { createCandidateProfile } from '@/services/api';

// ----- Reactive Form -----
const form = reactive({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  password: '',
  passwordConfirm: '',
  role: '',
  status: ''
});

const errors = reactive({});
const isSubmitting = ref(false);
const router = useRouter();

// ----- Dropdown Options -----
const roles = [
  'System Administrator',
  'Network Engineer',
  'DevOps Engineer',
  'Security Analyst',
  'Helpdesk Technician',
  'Database Administrator',
  'Cloud Architect'
];

const statuses = ['level1', 'level2', 'level3'];

// ----- Validation -----
function resetErrors() {
  Object.keys(errors).forEach((key) => delete errors[key]);
}

function validate() {
  resetErrors();

  if (!form.firstName.trim()) errors.firstName = 'First name is required';
  if (!form.lastName.trim()) errors.lastName = 'Last name is required';

  if (!form.email.trim()) {
    errors.email = 'Email is required';
  } else if (!/^\S+@\S+\.\S+$/.test(form.email)) {
    errors.email = 'Invalid email format';
  }

  if (form.phone && !/^\+?\d{10,15}$/.test(form.phone.replace(/\s/g, ''))) {
    errors.phone = 'Invalid phone number';
  }

  if (!form.password) {
    errors.password = 'Password is required';
  } else if (form.password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  }

  if (form.password !== form.passwordConfirm) {
    errors.passwordConfirm = 'Passwords do not match';
  } else if (!form.passwordConfirm) {
    errors.passwordConfirm = 'Please re-enter the password';
  }

  if (!form.role) errors.role = 'Please select a role';
  if (!form.status) errors.status = 'Please select a status';

  return Object.keys(errors).length === 0;
}

// ----- Submit -----
async function submitForm() {
  if (!validate()) return;

  isSubmitting.value = true;

  try {
    const payload = {
      headline: `${form.role} account`
        .replace(/\s+/g, ' ')
        .trim(),
      location: 'Company HQ',
      years_experience: null,
      extras: {
        first_name: form.firstName,
        last_name: form.lastName,
        email: form.email,
        phone: form.phone,
        requested_role: form.role,
        status: form.status,
        account_type: 'system_access',
      }
    };

    await createCandidateProfile(payload);

    alert(`User "${form.firstName} ${form.lastName}" provisioned successfully! Access request recorded.`);
    router.push({ name: 'AdminDashboard' });
  } catch (e) {
    console.error('Provisioning failed', e);
    alert('Failed to create user. Please try again.');
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<style scoped>
.system-access-page {
  max-width: 900px;
  margin: 0 auto;
}

.card {
  border: none;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,.08);
}

.card-header {
  border-bottom: 1px solid #e9ecef;
  padding: 1rem 1.25rem;
  background-color: #fff;
}

.form-label {
  font-weight: 600;
}

.spinner-border-sm {
  width: 1rem;
  height: 1rem;
}
</style>