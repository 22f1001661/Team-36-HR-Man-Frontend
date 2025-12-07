<template>
  <div class="submitted-feedback-page">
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
              <router-link to="/interviewer_dashboard" class="nav-link">My Interviews</router-link>
            </li>
            <li class="nav-item">
              <router-link to="/submitted_feedback" class="nav-link active">Submitted Feedback</router-link>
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
        <h3 class="fw-bold">Submitted Feedback</h3>
        <p class="text-muted">
          View and manage your submitted interview feedback.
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

      <!-- Feedback List -->
      <div v-else class="row">
        <!-- No Feedback -->
        <div v-if="submittedFeedback.length === 0" class="col-12">
          <div class="alert alert-info">
            <h5>No submitted feedback</h5>
            <p class="mb-0">You haven't submitted any interview feedback yet.</p>
          </div>
        </div>

        <!-- Feedback Cards -->
        <div v-for="feedback in submittedFeedback" :key="feedback.id" class="col-md-6 mb-4">
          <div class="card h-100 shadow-sm feedback-card">
            <div class="card-header bg-light">
              <div class="d-flex justify-content-between align-items-center">
                <h5 class="mb-0">
                  <i class="bi bi-person-circle me-2"></i>
                  {{ feedback.interview?.application?.candidate?.user?.username }}
                </h5>
                <span class="badge bg-success">
                  {{ formatDateTime(feedback.submitted_at) }}
                </span>
              </div>
            </div>
            <div class="card-body">
              <!-- Basic Info -->
              <p class="mb-2">
                <strong>Position:</strong> {{ feedback.interview?.application?.job?.title }}
              </p>
              <p class="mb-3">
                <strong>Interview Round:</strong> Round {{ feedback.interview?.round_number }}
              </p>

              <hr>

              <!-- Ratings -->
              <div class="mb-3">
                <h6 class="fw-bold mb-2">Ratings</h6>
                <div class="row small">
                  <div class="col-6 mb-2">
                    <span class="text-muted">Technical:</span>
                    <br>
                    <strong>{{ feedback.technical_competency }}/5</strong>
                  </div>
                  <div class="col-6 mb-2">
                    <span class="text-muted">Problem Solving:</span>
                    <br>
                    <strong>{{ feedback.problem_solving }}/5</strong>
                  </div>
                  <div class="col-6 mb-2">
                    <span class="text-muted">Communication:</span>
                    <br>
                    <strong>{{ getFieldValue(feedback, 'communication', 3) }}/5</strong>
                  </div>
                  <div class="col-6 mb-2">
                    <span class="text-muted">Teamwork:</span>
                    <br>
                    <strong>{{ getFieldValue(feedback, 'teamwork', 3) }}/5</strong>
                  </div>
                  <div class="col-6">
                    <span class="text-muted">Cultural Fit:</span>
                    <br>
                    <strong>{{ getFieldValue(feedback, 'culturalFit', 3) }}/5</strong>
                  </div>
                  <div class="col-6">
                    <span class="text-muted">Overall:</span>
                    <br>
                    <strong>{{ feedback.overall_score }}/5</strong>
                  </div>
                </div>
              </div>

              <hr>

              <!-- Recommendation -->
              <div class="mb-3">
                <p class="mb-1">
                  <strong>Recommendation:</strong>
                </p>
                <p class="mb-0">
                  <span class="badge" :class="{
                    'bg-success': getFieldValue(feedback, 'recommendation') === 'Strongly Recommend',
                    'bg-info': getFieldValue(feedback, 'recommendation') === 'Recommend',
                    'bg-warning text-dark': getFieldValue(feedback, 'recommendation') === 'Neutral',
                    'bg-danger': getFieldValue(feedback, 'recommendation') === 'Do Not Recommend'
                  }">
                    {{ getFieldValue(feedback, 'recommendation', 'No Recommendation') }}
                  </span>
                </p>
              </div>

              <!-- Comments Preview -->
              <div v-if="feedback.comments" class="mb-3">
                <p class="mb-1">
                  <strong>Comments:</strong>
                </p>
                <p class="text-muted small mb-0">
                  {{ feedback.comments.substring(0, 100) }}{{ feedback.comments.length > 100 ? '...' : '' }}
                </p>
              </div>

              <!-- Strengths Preview -->
              <div v-if="feedback.strengths" class="mb-3">
                <p class="mb-1">
                  <strong>Strengths:</strong>
                </p>
                <p class="text-muted small mb-0">
                  {{ feedback.strengths.substring(0, 100) }}{{ feedback.strengths.length > 100 ? '...' : '' }}
                </p>
              </div>
            </div>
            <div class="card-footer bg-light d-flex gap-2">
              <button 
                @click="viewFeedback(feedback)"
                class="btn btn-sm btn-outline-primary flex-grow-1"
              >
                <i class="bi bi-eye me-1"></i>View Details
              </button>
              <button 
                @click="editFeedback(feedback)"
                class="btn btn-sm btn-outline-secondary flex-grow-1"
              >
                <i class="bi bi-pencil me-1"></i>Edit
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- View Details Modal -->
    <div v-if="selectedFeedback && showViewModal" class="modal d-block" style="background-color: rgba(0,0,0,0.5);">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Feedback Details</h5>
            <button type="button" class="btn-close" @click="showViewModal = false"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <h6 class="fw-bold">Candidate Information</h6>
              <p><strong>Name:</strong> {{ selectedFeedback.interview?.application?.candidate?.user?.username }}</p>
              <p><strong>Position:</strong> {{ selectedFeedback.interview?.application?.job?.title }}</p>
              <p><strong>Round:</strong> Round {{ selectedFeedback.interview?.round_number }}</p>
              <p><strong>Submitted:</strong> {{ formatDateTime(selectedFeedback.submitted_at) }}</p>
            </div>

            <hr>

            <div class="mb-3">
              <h6 class="fw-bold">Ratings</h6>
              <div class="row">
                <div class="col-md-6 mb-2">
                  <p><strong>Technical Competency:</strong> {{ selectedFeedback.technical_competency }}/5</p>
                </div>
                <div class="col-md-6 mb-2">
                  <p><strong>Problem Solving:</strong> {{ selectedFeedback.problem_solving }}/5</p>
                </div>
                <div class="col-md-6 mb-2">
                  <p><strong>Communication:</strong> {{ getFieldValue(selectedFeedback, 'communication', 3) }}/5</p>
                </div>
                <div class="col-md-6 mb-2">
                  <p><strong>Teamwork:</strong> {{ getFieldValue(selectedFeedback, 'teamwork', 3) }}/5</p>
                </div>
                <div class="col-md-6 mb-2">
                  <p><strong>Cultural Fit:</strong> {{ getFieldValue(selectedFeedback, 'culturalFit', 3) }}/5</p>
                </div>
                <div class="col-md-6 mb-2">
                  <p><strong>Overall Score:</strong> {{ selectedFeedback.overall_score }}/5</p>
                </div>
              </div>
            </div>

            <hr>

            <div class="mb-3">
              <h6 class="fw-bold">Comments & Feedback</h6>
              <div v-if="selectedFeedback.technical_comments">
                <p><strong>Technical Comments:</strong></p>
                <p class="text-muted">{{ selectedFeedback.technical_comments }}</p>
              </div>
              <div v-if="selectedFeedback.soft_skills_comments">
                <p><strong>Soft Skills Comments:</strong></p>
                <p class="text-muted">{{ selectedFeedback.soft_skills_comments }}</p>
                <hr>
              </div>
              <div v-if="selectedFeedback.strengths">
                <p><strong>Strengths:</strong></p>
                <p class="text-muted">{{ selectedFeedback.strengths }}</p>
                <hr>
              </div>
              <div v-if="selectedFeedback.improvements">
                <p><strong>Areas for Improvement:</strong></p>
                <p class="text-muted">{{ selectedFeedback.improvements }}</p>
                <hr>
              </div>
              <div v-if="selectedFeedback.additional_comments">
                <p><strong>Additional Comments:</strong></p>
                <p class="text-muted">{{ selectedFeedback.additional_comments }}</p>
                <hr>
              </div>
              <div v-if="selectedFeedback.justification">
                <p><strong>Justification:</strong></p>
                <p class="text-muted">{{ selectedFeedback.justification }}</p>
              </div>
            </div>

            <hr>

            <div class="mb-3">
              <p><strong>Recommendation:</strong> <span class="badge" :class="{
                'bg-success': getFieldValue(selectedFeedback, 'recommendation') === 'Strongly Recommend',
                'bg-info': getFieldValue(selectedFeedback, 'recommendation') === 'Recommend',
                'bg-warning text-dark': getFieldValue(selectedFeedback, 'recommendation') === 'Neutral',
                'bg-danger': getFieldValue(selectedFeedback, 'recommendation') === 'Do Not Recommend'
              }">{{ getFieldValue(selectedFeedback, 'recommendation', 'No Recommendation') }}</span></p>
              <p><strong>Hire Recommendation:</strong> <span class="badge" :class="{ 'bg-success': selectedFeedback.recommend_hire, 'bg-danger': !selectedFeedback.recommend_hire }">{{ selectedFeedback.recommend_hire ? 'Yes' : 'No' }}</span></p>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="showViewModal = false">Close</button>
            <button type="button" class="btn btn-primary" @click="editFeedback(selectedFeedback)">Edit Feedback</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { fetchInterviewFeedback, fetchMyProfile } from '@/services/api'

export default {
  name: 'SubmittedFeedback',
  data() {
    return {
      submittedFeedback: [],
      currentUser: null,
      loading: true,
      apiError: '',
      selectedFeedback: null,
      showViewModal: false,
    };
  },
  computed: {
    currentUserName() {
      return this.currentUser?.user?.username || 'User';
    },
  },
  created() {
    this.loadData();
  },
  methods: {
    getFieldValue(feedback, field, fallback = '') {
      // Try direct field first, then extras
      return feedback[field] || feedback.extras?.[field] || fallback;
    },
    async loadData() {
      try {
        this.loading = true;
        this.apiError = '';
        
        // Load current user profile
        const profile = await fetchMyProfile();
        this.currentUser = profile;
        console.log('Current user loaded:', this.currentUser);
        console.log('Current user ID:', this.currentUser?.user?.id);
        
        // Load all feedback
        const response = await fetchInterviewFeedback({});
        const allFeedback = response.results || response;
        console.log('All feedback from API:', allFeedback);
        
        // Filter to only current user's feedback
        // reviewer is a UserSummarySerializer, so it has id, username, email, etc.
        const currentUserId = this.currentUser?.user?.id;
        this.submittedFeedback = allFeedback.filter(fb => {
          const reviewerId = fb.reviewer?.id;
          console.log(`Checking feedback ${fb.id}: reviewer ID ${reviewerId} vs current user ID ${currentUserId}`);
          return reviewerId === currentUserId;
        });
        
        console.log('Filtered submitted feedback:', this.submittedFeedback);
        if (this.submittedFeedback.length === 0) {
          console.warn('No feedback found for current user. All feedback:', allFeedback);
        }
      } catch (error) {
        console.error('Failed to load feedback:', error);
        this.apiError = `Failed to load feedback: ${error.message}`;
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
    },
    viewFeedback(feedback) {
      this.selectedFeedback = feedback;
      this.showViewModal = true;
    },
    editFeedback(feedback) {
      this.$router.push({
        name: 'InterviewFeedback',
        params: { interviewId: feedback.interview?.id },
        query: { from: '/submitted_feedback' }
      });
    }
  }
};
</script>

<style scoped>
.feedback-card {
  transition: all 0.3s ease;
}

.feedback-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15) !important;
}

.modal {
  display: block;
}
</style>
