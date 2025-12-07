<template>
  <div class="container py-4">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h2 class="fw-bold">My Interviews</h2>
      <router-link to="/ta_dashboard" class="btn btn-outline-secondary btn-sm">
        ← Back to Dashboard
      </router-link>
    </div>

    <!-- Error Alert -->
    <div v-if="apiError" class="alert alert-warning alert-dismissible fade show" role="alert">
      {{ apiError }}
      <button type="button" class="btn-close" @click="apiError = ''" aria-label="Close"></button>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>

    <!-- Interviews Table -->
    <div v-else class="card shadow-sm border-0">
      <div class="card-header bg-light p-3">
        <div class="row">
          <div class="col-md-6">
            <h5 class="mb-0">{{ interviews.length }} Interview(s)</h5>
          </div>
          <div class="col-md-6 text-end">
            <select v-model="statusFilter" class="form-select form-select-sm w-auto d-inline-block">
              <option value="">All Statuses</option>
              <option value="SCHEDULED">Scheduled</option>
              <option value="DONE">Done</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      <div class="table-responsive">
        <table class="table table-hover mb-0">
          <thead class="table-light">
            <tr>
              <th>Application</th>
              <th>Candidate</th>
              <th>Job</th>
              <th>Round</th>
              <th>Scheduled Start</th>
              <th>Scheduled End</th>
              <th>Panel Members</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="filteredInterviews.length === 0">
              <td colspan="9" class="text-center py-4 text-muted">
                No interviews found
              </td>
            </tr>
            <tr v-for="interview in filteredInterviews" :key="interview.id">
              <td>
                <span class="badge bg-info text-dark">App #{{ interview.application?.id }}</span>
              </td>
              <td>
                <strong>{{ interview.application?.candidate?.user?.username }}</strong>
              </td>
              <td>
                {{ interview.application?.job?.title }}
              </td>
              <td class="text-center">
                <span class="badge bg-secondary">Round {{ interview.round_number }}</span>
              </td>
              <td>
                <small class="text-muted">{{ formatDateTime(interview.scheduled_start) }}</small>
              </td>
              <td>
                <small class="text-muted">{{ formatDateTime(interview.scheduled_end) }}</small>
              </td>
              <td>
                <div v-if="interview.panel && interview.panel.length > 0" class="d-flex flex-wrap gap-1">
                  <span v-for="member in interview.panel" :key="member.id" class="badge bg-primary">
                    {{ member.username }}
                  </span>
                </div>
                <span v-else class="text-muted small">No panel assigned</span>
              </td>
              <td>
                <span 
                  class="badge"
                  :class="{
                    'bg-warning text-dark': interview.status === 'SCHEDULED',
                    'bg-success': interview.status === 'DONE',
                    'bg-danger': interview.status === 'CANCELLED'
                  }"
                >
                  {{ interview.status }}
                </span>
              </td>
              <td>
                <div class="btn-group btn-group-sm" role="group">
                  <button 
                    class="btn btn-outline-primary" 
                    @click="viewDetails(interview)"
                    title="View Details"
                  >
                    <i class="bi bi-eye"></i>
                  </button>
                  <button 
                    v-if="interview.status === 'SCHEDULED'"
                    class="btn btn-outline-success" 
                    @click="markAsDone(interview.id)"
                    title="Mark as Done"
                  >
                    <i class="bi bi-check-circle"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Details Modal -->
    <div v-if="selectedInterview && showDetailsModal" class="modal fade show d-block" style="background-color: rgba(0,0,0,0.5);">
      <div class="modal-dialog modal-lg modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title fw-bold">Interview Details</h5>
            <button type="button" class="btn-close" @click="showDetailsModal = false"></button>
          </div>
          <div class="modal-body">
            <div class="row mb-3">
              <div class="col-md-6">
                <p><strong>Candidate:</strong> {{ selectedInterview.application?.candidate?.user?.username }}</p>
                <p><strong>Job:</strong> {{ selectedInterview.application?.job?.title }}</p>
                <p><strong>Round:</strong> {{ selectedInterview.round_number }}</p>
              </div>
              <div class="col-md-6">
                <p><strong>Status:</strong> 
                  <span 
                    class="badge"
                    :class="{
                      'bg-warning text-dark': selectedInterview.status === 'SCHEDULED',
                      'bg-success': selectedInterview.status === 'DONE',
                      'bg-danger': selectedInterview.status === 'CANCELLED'
                    }"
                  >
                    {{ selectedInterview.status }}
                  </span>
                </p>
                <p><strong>Start:</strong> {{ formatDateTime(selectedInterview.scheduled_start) }}</p>
                <p><strong>End:</strong> {{ formatDateTime(selectedInterview.scheduled_end) }}</p>
              </div>
            </div>

            <hr>

            <h6 class="fw-bold mb-3">Panel Members</h6>
            <div v-if="selectedInterview.panel && selectedInterview.panel.length > 0" class="list-group mb-3">
              <div v-for="member in selectedInterview.panel" :key="member.id" class="list-group-item">
                <div class="d-flex align-items-center">
                  <i class="bi bi-person-circle me-2"></i>
                  <div>
                    <strong>{{ member.username }}</strong>
                    <small class="d-block text-muted">{{ member.email }}</small>
                  </div>
                </div>
              </div>
            </div>
            <div v-else class="alert alert-info mb-0">
              No panel members assigned
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="showDetailsModal = false">Close</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { fetchInterviews, updateInterview } from '@/services/api'

export default {
  name: 'MyInterviews',
  data() {
    return {
      interviews: [],
      selectedInterview: null,
      showDetailsModal: false,
      statusFilter: '',
      loading: true,
      apiError: '',
    };
  },
  computed: {
    filteredInterviews() {
      if (!this.statusFilter) {
        return this.interviews;
      }
      return this.interviews.filter(i => i.status === this.statusFilter);
    }
  },
  created() {
    this.loadInterviews();
  },
  methods: {
    async loadInterviews() {
      try {
        this.loading = true;
        this.apiError = '';
        const response = await fetchInterviews();
        this.interviews = response.results || response;
        console.log('Loaded interviews:', this.interviews);
      } catch (error) {
        console.error('Failed to load interviews:', error);
        this.apiError = `Failed to load interviews: ${error.message}`;
      } finally {
        this.loading = false;
      }
    },
    formatDateTime(dateString) {
      if (!dateString) return 'N/A';
      const date = new Date(dateString);
      return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    },
    viewDetails(interview) {
      this.selectedInterview = interview;
      this.showDetailsModal = true;
    },
    async markAsDone(interviewId) {
      try {
        const interview = this.interviews.find(i => i.id === interviewId);
        if (!interview) return;

        const updated = await updateInterview(interviewId, {
          status: 'DONE'
        });
        
        // Update the local interview
        const index = this.interviews.findIndex(i => i.id === interviewId);
        if (index !== -1) {
          this.interviews[index] = updated;
        }
        
        alert('Interview marked as done!');
      } catch (error) {
        console.error('Failed to update interview:', error);
        alert(`Failed to update interview: ${error.message}`);
      }
    }
  }
};
</script>

<style scoped>
.table-hover tbody tr:hover {
  background-color: #f8f9fa;
}

.badge {
  font-size: 0.8rem;
  padding: 0.35rem 0.65rem;
}

.btn-group-sm .btn {
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
}

.modal.d-block {
  display: block !important;
}
</style>
