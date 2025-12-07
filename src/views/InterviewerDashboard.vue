<template>
  <div class="interviewer-dashboard">
    <!-- Header/Navbar -->
    <nav class="navbar navbar-expand-lg navbar-light bg-white border-bottom">
      <div class="container-fluid px-4">
        <span class="navbar-brand fw-bold">XYZ Hiring - Interview Panel</span>
        
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span class="navbar-toggler-icon"></span>
        </button>
        
        <div class="collapse navbar-collapse" id="navbarNav">
          <ul class="navbar-nav ms-auto">
            <li class="nav-item">
              <router-link to="/interviewer_dashboard" class="nav-link active">My Interviews</router-link>
            </li>
            <li class="nav-item">
              <router-link to="/submitted_feedback" class="nav-link">Submitted Feedback</router-link>
            </li>
            <li class="nav-item dropdown">
              <a class="nav-link dropdown-toggle" href="#" id="panelDropdown" role="button"
                 data-bs-toggle="dropdown" aria-expanded="false">
                {{ currentUserName }}
              </a>
              <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="panelDropdown">
                <li><router-link to="/" class="dropdown-item">Logout</router-link></li>
              </ul>
            </li>
          </ul>
        </div>
      </div>
    </nav>

    <!-- Main Content -->
    <div class="container mt-4 mb-5">
      <!-- Header -->
      <div class="mb-4">
        <h3 class="fw-bold">My Interview Schedule</h3>
        <p class="text-muted">
          Below are all the interviews you are scheduled to participate in. Select an interview to provide your feedback.
        </p>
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

      <!-- Interviews List -->
      <div v-else class="row">
        <!-- No Interviews -->
        <div v-if="assignedInterviews.length === 0" class="col-12">
          <div class="alert alert-info">
            <h5>No interviews scheduled</h5>
            <p class="mb-0">You don't have any interviews scheduled at the moment.</p>
          </div>
        </div>

        <!-- Interview Cards -->
        <div v-for="interview in assignedInterviews" :key="interview.id" class="col-md-6 mb-4">
          <div class="card h-100 shadow-sm interview-card" :class="{ 'border-success': interview.status === 'DONE', 'border-warning': interview.status === 'SCHEDULED' }">
            <div class="card-header" :class="{ 'bg-success': interview.status === 'DONE', 'bg-warning': interview.status === 'SCHEDULED' }">
              <div class="d-flex justify-content-between align-items-center">
                <h5 class="mb-0">
                  <i class="bi bi-calendar-event me-2"></i>
                  {{ interview.application?.candidate?.user?.username }}
                </h5>
                <span class="badge" :class="{ 'bg-success': interview.status === 'DONE', 'bg-warning text-dark': interview.status === 'SCHEDULED', 'bg-danger': interview.status === 'CANCELLED' }">
                  {{ interview.status }}
                </span>
              </div>
            </div>
            <div class="card-body">
              <p class="mb-2">
                <strong>Position:</strong> {{ interview.application?.job?.title }}
              </p>
              <p class="mb-2">
                <strong>Interview Round:</strong> Round {{ interview.round_number }}
              </p>
              <p class="mb-2">
                <i class="bi bi-clock me-2"></i>
                <strong>Scheduled:</strong>
                <br>
                <small class="text-muted">{{ formatDateTime(interview.scheduled_start) }}</small>
              </p>
              <p class="mb-3">
                <i class="bi bi-clock-history me-2"></i>
                <strong>Ends:</strong>
                <br>
                <small class="text-muted">{{ formatDateTime(interview.scheduled_end) }}</small>
              </p>
              
              <hr>
              
              <p class="mb-3">
                <strong>Panel Members ({{ interview.panel?.length || 0 }}):</strong>
              </p>
              <div v-if="interview.panel && interview.panel.length > 0" class="list-group list-group-sm">
                <a v-for="member in interview.panel" :key="member.id" class="list-group-item list-group-item-action small">
                  <i class="bi bi-person-circle me-2"></i>{{ member.username }}
                </a>
              </div>
              <div v-else class="text-muted small">
                No panel members assigned
              </div>
            </div>
            <div class="card-footer bg-light">
              <router-link 
                :to="{ name: 'InterviewFeedback', params: { interviewId: interview.id }, query: { from: '/interviewer_dashboard' } }"
                class="btn btn-primary w-100"
                :disabled="interview.status === 'CANCELLED'"
              >
                <i class="bi bi-pencil-square me-2"></i>
                {{ interview.status === 'DONE' ? 'View Feedback' : 'Submit Feedback' }}
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { fetchInterviews, fetchMyProfile, fetchInterviewFeedback } from '@/services/api'

export default {
  name: 'InterviewerDashboard',
  data() {
    return {
      interviews: [],
      currentUser: null,
      loading: true,
      apiError: '',
      submittedFeedbackIds: [],
    };
  },
  computed: {
    currentUserName() {
      return this.currentUser?.user?.username || 'User';
    },
    assignedInterviews() {
      if (!this.currentUser) return [];
      
      const userId = this.currentUser.user?.id;
      // Filter interviews where current user is in panel AND no feedback has been submitted
      return this.interviews.filter(interview => {
        const panelIds = interview.panel?.map(p => p.id) || [];
        const isInPanel = panelIds.includes(userId);
        const hasFeedback = this.submittedFeedbackIds.includes(interview.id);
        return isInPanel && !hasFeedback;
      });
    }
  },
  created() {
    this.loadData();
  },
  methods: {
    async loadData() {
      try {
        this.loading = true;
        this.apiError = '';
        
        // Load current user profile
        const profile = await fetchMyProfile();
        this.currentUser = profile;
        
        // Load all interviews
        const response = await fetchInterviews();
        this.interviews = response.results || response;
        
        // Load all feedback and collect interview IDs where current user has submitted feedback
        try {
          const feedbackResponse = await fetchInterviewFeedback({});
          const allFeedback = feedbackResponse.results || feedbackResponse;
          const userId = this.currentUser?.user?.id;
          
          this.submittedFeedbackIds = allFeedback
            .filter(fb => fb.reviewer?.id === userId || fb.reviewer?.user?.id === userId)
            .map(fb => fb.interview?.id);
        } catch (feedbackError) {
          console.warn('Could not load feedback data:', feedbackError);
          this.submittedFeedbackIds = [];
        }
        
        console.log('Current user:', this.currentUser);
        console.log('All interviews:', this.interviews);
        console.log('Submitted feedback IDs:', this.submittedFeedbackIds);
        console.log('Assigned interviews:', this.assignedInterviews);
      } catch (error) {
        console.error('Failed to load data:', error);
        this.apiError = `Failed to load interviews: ${error.message}`;
      } finally {
        this.loading = false;
      }
    },
    formatDateTime(dateString) {
      if (!dateString) return 'N/A';
      const date = new Date(dateString);
      return date.toLocaleString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    }
  }
};
</script>

<style scoped>
.interview-card {
  transition: all 0.3s ease;
}

.interview-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15) !important;
}

.card-header {
  color: white;
}

.badge {
  font-size: 0.85rem;
}

.list-group-item {
  border: none;
  padding: 0.5rem 0;
  background-color: transparent;
}

.list-group-item:hover {
  background-color: #f8f9fa;
}
</style>
