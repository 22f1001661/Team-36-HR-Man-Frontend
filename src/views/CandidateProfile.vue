<template>
  <div class="container py-4">
      <div class="d-flex justify-content-between align-items-center mb-3">
          <router-link :to="backToJobPath" class="btn btn-outline-secondary btn-sm">
          ← Back to Candidates
        </router-link>
        <div>
        <button class="btn btn-outline-secondary btn-sm me-2" @click="openSchedulePopup">Schedule Interview</button>
        <button 
          class="btn btn-outline-danger btn-sm me-2" 
          @click="rejectCandidate"
          :disabled="isRejected"
        >
          {{ isRejected ? 'Already Rejected' : 'Reject Candidate' }}
        </button>
        <button class="btn btn-outline-dark btn-sm">Add to Compare</button>
      </div>
    </div>

    <!-- Candidate Header -->
    <div class="card p-4 mb-4 shadow-sm border-0" :class="{ 'border-danger': isRejected }">
      <div class="d-flex align-items-center">
        <img
          :src="candidate.image"
          alt="profile"
          class="rounded-circle me-4"
          width="90"
          height="90"
          :style="isRejected ? 'opacity: 0.6; filter: grayscale(100%)' : ''"
        />
        <div>
          <h5 class="fw-bold mb-1">
            {{ candidate.name }}
            <span v-if="isRejected" class="badge bg-danger ms-2">REJECTED</span>
          </h5>
          <p class="mb-1 text-muted">{{ candidate.role }} – {{ candidate.location }}</p>
          <div class="text-muted small">
            <i class="bi bi-envelope me-2"></i>{{ candidate.email }} |
            <i class="bi bi-telephone ms-2 me-2"></i>{{ candidate.phone }} |
            <i class="bi bi-linkedin ms-2"></i> LinkedIn Profile
          </div>
        </div>
      </div>
      <div v-if="apiError" class="alert alert-warning mt-3 mb-0" role="alert">
        {{ apiError }}
      </div>
      <div v-if="successMessage" class="alert alert-success mt-3 mb-0" role="alert">
        {{ successMessage }}
      </div>
    </div>

    <!-- Tabs and Key Scores -->
    <div class="row g-4">
      <!-- Tabs -->
      <div class="col-md-8">
        <ul class="nav nav-tabs mb-3" id="profileTabs">
          <li class="nav-item">
            <button class="nav-link active" data-bs-toggle="tab" data-bs-target="#experience">Experience</button>
          </li>
          <li class="nav-item">
            <button class="nav-link" data-bs-toggle="tab" data-bs-target="#skills">Skills & Education</button>
          </li>
          <li class="nav-item">
            <button class="nav-link" data-bs-toggle="tab" data-bs-target="#notes">Notes & Activity</button>
          </li>
        </ul>

        <div class="tab-content">
          <!-- Experience -->
          <div class="tab-pane fade show active" id="experience">
            <p v-if="candidate.experience.length === 0" class="text-muted">No experience details provided.</p>
            <div v-for="(exp, index) in candidate.experience" :key="index" class="mb-4">
              <h6 class="fw-bold">{{ exp.title }} at {{ exp.company }}</h6>
              <small class="text-muted d-block mb-1">{{ exp.duration }}</small>
              <ul>
                <li v-for="(item, i) in exp.details" :key="i">{{ item }}</li>
              </ul>
            </div>
          </div>

          <!-- Skills -->
          <div class="tab-pane fade" id="skills">
            <p><strong>Education:</strong> {{ candidate.education }}</p>
            <p><strong>Skills:</strong> {{ candidate.skills.length ? candidate.skills.join(', ') : 'Not provided' }}</p>
            <p><strong>Certifications:</strong> {{ candidate.certifications.length ? candidate.certifications.join(', ') : 'Not provided' }}</p>
          </div>

          <!-- Notes -->
          <div class="tab-pane fade" id="notes">
            <p class="text-muted">No notes added yet.</p>
          </div>
        </div>
      </div>

      <!-- Key Scores -->
      <div class="col-md-4">
        <div class="card border-0 shadow-sm p-3">
          <h6 class="fw-bold mb-3">Key Scores</h6>
          <p v-if="candidate.scores.length === 0" class="text-muted mb-0">No score data provided.</p>
          <div v-for="(score, index) in candidate.scores" :key="index" class="mb-3">
            <div class="d-flex justify-content-between">
              <span>{{ score.label }}</span>
              <span class="fw-bold">{{ score.value }}%</span>
            </div>
            <div class="progress" style="height: 6px;">
              <div
                class="progress-bar bg-primary"
                role="progressbar"
                :style="{ width: score.value + '%' }"
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <ScheduleInterview 
      :show="showSchedulePopup" 
      :candidateName="candidate.name"
      :applicationId="applicationId"
      @close="showSchedulePopup = false" 
    />
  </div>
</template>

<script>
import { fetchCandidateProfile, updateJobApplication } from "@/services/api";
import ScheduleInterview from "./ScheduleInterview.vue";

export default {
  components: {
    ScheduleInterview
  },
  data() {
    return {
      candidate: {
        name: "Loading...",
        role: "",
        location: "",
        email: "",
        phone: "",
        image: "https://cdn-icons-png.flaticon.com/512/219/219983.png",
        education: "",
        skills: [],
        certifications: [],
        experience: [],
        scores: []
      },
      apiError: "",
      successMessage: "",
      showSchedulePopup: false,
      applicationId: null,
      applicationStatus: null,
    };
  },
  computed: {
    isRejected() {
      return this.applicationStatus === 'REJECTED';
    },
    backToJobPath() {
      const jobTitle = this.$route.query.jobTitle || "Data Scientist";
      return `/candidates/${jobTitle}`;
    }
  },
  created() {
    this.loadCandidate();
  },
  methods: {
    async loadCandidate() {
      this.apiError = "";
      const id = this.$route.params.id;
      try {
        const profile = await fetchCandidateProfile(id);
        // Determine jobKey from query param (optional - for job-specific breakdown)
        const jobKey = this.$route.query.jobKey;
        
        // Get application status if appId is provided
        if (this.$route.query.appId) {
          this.applicationId = parseInt(this.$route.query.appId);
          // Get status from profile's applications if available
          const application = profile.applications?.find(app => app.id === this.applicationId);
          if (application) {
            this.applicationStatus = application.status;
          }
        }

        this.candidate = {
          name: profile.user?.username || `Candidate #${profile.id}`,
          role: profile.headline || "Candidate profile",
          location: profile.location || "Location not provided",
          email: profile.user?.email || "Not provided",
          phone: profile.extras?.phone || "Not provided",
          image: this.candidate.image,
          education: profile.extras?.education || "Education not provided",
          skills: profile.extras?.skills || [],
          certifications: profile.extras?.certifications || [],
          experience: profile.extras?.experience || [],
          scores: (() => {
            const extras = profile.extras || {};
            const breakdown = jobKey && extras.hr_ranking_breakdown && extras.hr_ranking_breakdown[jobKey];
            if (breakdown) {
              return [
                { label: "Overall Match", value: breakdown.score_overall },
                { label: "Skill Match", value: breakdown.score_skills },
                { label: "Experience Match", value: breakdown.score_experience },
                { label: "Culture Fit", value: breakdown.score_culture },
              ].filter((s) => s.value !== undefined && s.value !== null);
            }
            return [
              { label: "Overall Match", value: extras.score_overall },
              { label: "Skill Match", value: extras.score_skills },
              { label: "Experience Match", value: extras.score_experience },
              { label: "Culture Fit", value: extras.score_culture }
            ].filter((score) => score.value !== undefined && score.value !== null);
          })()
        };
      } catch (error) {
        console.error("Unable to load candidate profile", error);
        this.apiError = "Unable to load candidate profile. Please check the backend connection.";
      }
    },
    async rejectCandidate() {
      if (!this.applicationId) {
        this.apiError = "Cannot reject: Application ID not found. Please navigate from the candidates list.";
        return;
      }
      
      if (this.isRejected) {
        return; // Already rejected
      }
      
      if (!confirm(`Are you sure you want to reject ${this.candidate.name}?`)) {
        return;
      }
      
      try {
        this.apiError = "";
        this.successMessage = "";
        
        await updateJobApplication(this.applicationId, {
          status: "REJECTED"
        });
        
        this.applicationStatus = "REJECTED";
        this.successMessage = `${this.candidate.name} has been rejected successfully.`;
        
        // Clear success message after 3 seconds
        setTimeout(() => {
          this.successMessage = "";
        }, 3000);
        
      } catch (error) {
        console.error("Failed to reject candidate", error);
        this.apiError = "Failed to reject candidate. Please try again.";
      }
    },
    openSchedulePopup() {
      // Get the application ID from route query params if available
      if (this.$route.query.appId) {
        this.applicationId = parseInt(this.$route.query.appId);
      }
      this.showSchedulePopup = true;
    }
  },
};
</script>

<style scoped>
.nav-link.active {
  background-color: #f8f9fa;
  border-bottom: 2px solid #0d6efd;
  color: #0d6efd;
}
.progress-bar {
  transition: width 0.5s ease;
}
.card:hover {
  transition: 0.3s ease;
  transform: translateY(-2px);
}
.border-danger {
  border: 2px solid #dc3545 !important;
}
</style>
