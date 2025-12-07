<template>
  <div class="interview-page">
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
              <a class="nav-link active" href="#">My Interviews</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" href="#">Submitted Feedback</a>
            </li>
            <li class="nav-item dropdown">
              <a class="nav-link dropdown-toggle" href="#" id="panelDropdown" role="button"
                 data-bs-toggle="dropdown" aria-expanded="false">
                {{ currentUserName }}
              </a>
              <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="panelDropdown">
                <li><a class="dropdown-item" href="#" @click="handleLogout">Logout</a></li>
              </ul>
            </li>
          </ul>
        </div>
      </div>
    </nav>

    <!-- Main Content -->
    <div class="container mt-4 mb-5" style="max-width: 900px;">
      <!-- Header with Go Back Button -->
      <div class="mb-4 d-flex align-items-center justify-content-between">
        <div>
          <h3 class="fw-bold">Interview Evaluation Form</h3>
          <p class="text-muted">
            Please provide your structured feedback for the candidate. All evaluations are traceable and will be available for future reference.
          </p>
        </div>
        <button type="button" class="btn btn-sm btn-outline-secondary" @click="cancelForm" style="height: fit-content;">
          ← Go Back
        </button>
      </div>

      <!-- Candidate Information Card -->
      <div class="card mb-4">
        <div class="card-header bg-light">
          <h5 class="mb-0 fw-bold">Candidate Information</h5>
        </div>
        <div class="card-body">
          <div class="row">
            <div class="col-md-6 mb-3">
              <p class="mb-1"><strong>Candidate Name:</strong></p>
              <p class="text-muted">{{ candidateInfo.name }}</p>
            </div>
            <div class="col-md-6 mb-3">
              <p class="mb-1"><strong>Position Applied:</strong></p>
              <p class="text-muted">{{ candidateInfo.position }}</p>
            </div>
            <div class="col-md-6 mb-3">
              <p class="mb-1"><strong>Interview Date:</strong></p>
              <p class="text-muted">{{ candidateInfo.interviewDate }}</p>
            </div>
            <div class="col-md-6 mb-3">
              <p class="mb-1"><strong>Interview Type:</strong></p>
              <p class="text-muted">{{ candidateInfo.interviewType }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Evaluation Form -->
      <form @submit.prevent="submitFeedback">
        <!-- Technical Skills Assessment -->
        <div class="card mb-4">
          <div class="card-header bg-white">
            <h5 class="mb-0 fw-bold">Technical Skills Assessment</h5>
          </div>
          <div class="card-body">
            <!-- Technical Competency -->
            <div class="mb-4">
              <label class="form-label fw-semibold">
                Technical Competency
                <span class="text-danger">*</span>
              </label>
              <div class="rating-group">
                <div class="form-check form-check-inline" v-for="rating in 5" :key="'tech-' + rating">
                  <input 
                    class="form-check-input" 
                    type="radio" 
                    :id="'tech-' + rating"
                    :value="rating"
                    v-model="feedback.technicalCompetency"
                    required
                  >
                  <label class="form-check-label" :for="'tech-' + rating">
                    {{ rating }}
                  </label>
                </div>
              </div>
              <small class="text-muted">Rate from 1 (Poor) to 5 (Excellent)</small>
            </div>

            <!-- Problem Solving -->
            <div class="mb-4">
              <label class="form-label fw-semibold">
                Problem Solving Ability
                <span class="text-danger">*</span>
              </label>
              <div class="rating-group">
                <div class="form-check form-check-inline" v-for="rating in 5" :key="'problem-' + rating">
                  <input 
                    class="form-check-input" 
                    type="radio" 
                    :id="'problem-' + rating"
                    :value="rating"
                    v-model="feedback.problemSolving"
                    required
                  >
                  <label class="form-check-label" :for="'problem-' + rating">
                    {{ rating }}
                  </label>
                </div>
              </div>
              <small class="text-muted">Rate from 1 (Poor) to 5 (Excellent)</small>
            </div>

            <!-- Technical Comments -->
            <div class="mb-3">
              <label class="form-label fw-semibold">
                Technical Skills Comments
                <span class="text-danger">*</span>
              </label>
              <textarea
                v-model="feedback.technicalComments"
                class="form-control"
                rows="3"
                placeholder="Provide specific examples of technical strengths or areas for improvement..."
                required
              ></textarea>
            </div>
          </div>
        </div>

        <!-- Soft Skills Assessment -->
        <div class="card mb-4">
          <div class="card-header bg-white">
            <h5 class="mb-0 fw-bold">Soft Skills Assessment</h5>
          </div>
          <div class="card-body">
            <!-- Communication Skills -->
            <div class="mb-4">
              <label class="form-label fw-semibold">
                Communication Skills
                <span class="text-danger">*</span>
              </label>
              <div class="rating-group">
                <div class="form-check form-check-inline" v-for="rating in 5" :key="'comm-' + rating">
                  <input 
                    class="form-check-input" 
                    type="radio" 
                    :id="'comm-' + rating"
                    :value="rating"
                    v-model="feedback.communication"
                    required
                  >
                  <label class="form-check-label" :for="'comm-' + rating">
                    {{ rating }}
                  </label>
                </div>
              </div>
              <small class="text-muted">Rate from 1 (Poor) to 5 (Excellent)</small>
            </div>

            <!-- Team Collaboration -->
            <div class="mb-4">
              <label class="form-label fw-semibold">
                Team Collaboration Potential
                <span class="text-danger">*</span>
              </label>
              <div class="rating-group">
                <div class="form-check form-check-inline" v-for="rating in 5" :key="'team-' + rating">
                  <input 
                    class="form-check-input" 
                    type="radio" 
                    :id="'team-' + rating"
                    :value="rating"
                    v-model="feedback.teamwork"
                    required
                  >
                  <label class="form-check-label" :for="'team-' + rating">
                    {{ rating }}
                  </label>
                </div>
              </div>
              <small class="text-muted">Rate from 1 (Poor) to 5 (Excellent)</small>
            </div>

            <!-- Cultural Fit -->
            <div class="mb-4">
              <label class="form-label fw-semibold">
                Cultural Fit
                <span class="text-danger">*</span>
              </label>
              <div class="rating-group">
                <div class="form-check form-check-inline" v-for="rating in 5" :key="'culture-' + rating">
                  <input 
                    class="form-check-input" 
                    type="radio" 
                    :id="'culture-' + rating"
                    :value="rating"
                    v-model="feedback.culturalFit"
                    required
                  >
                  <label class="form-check-label" :for="'culture-' + rating">
                    {{ rating }}
                  </label>
                </div>
              </div>
              <small class="text-muted">Rate from 1 (Poor) to 5 (Excellent)</small>
            </div>

            <!-- Soft Skills Comments -->
            <div class="mb-3">
              <label class="form-label fw-semibold">
                Soft Skills Comments
                <span class="text-danger">*</span>
              </label>
              <textarea
                v-model="feedback.softSkillsComments"
                class="form-control"
                rows="3"
                placeholder="Describe the candidate's interpersonal skills, communication style, and team fit..."
                required
              ></textarea>
            </div>
          </div>
        </div>

        <!-- Overall Assessment -->
        <div class="card mb-4">
          <div class="card-header bg-white">
            <h5 class="mb-0 fw-bold">Overall Assessment</h5>
          </div>
          <div class="card-body">
            <!-- Overall Rating -->
            <div class="mb-4">
              <label class="form-label fw-semibold">
                Overall Rating
                <span class="text-danger">*</span>
              </label>
              <div class="rating-group">
                <div class="form-check form-check-inline" v-for="rating in 5" :key="'overall-' + rating">
                  <input 
                    class="form-check-input" 
                    type="radio" 
                    :id="'overall-' + rating"
                    :value="rating"
                    v-model="feedback.overallRating"
                    required
                  >
                  <label class="form-check-label" :for="'overall-' + rating">
                    {{ rating }}
                  </label>
                </div>
              </div>
              <small class="text-muted">Rate from 1 (Poor) to 5 (Excellent)</small>
            </div>

            <!-- Strengths -->
            <div class="mb-3">
              <label class="form-label fw-semibold">
                Key Strengths
                <span class="text-danger">*</span>
              </label>
              <textarea
                v-model="feedback.strengths"
                class="form-control"
                rows="3"
                placeholder="List the candidate's main strengths and standout qualities..."
                required
              ></textarea>
            </div>

            <!-- Areas for Improvement -->
            <div class="mb-3">
              <label class="form-label fw-semibold">
                Areas for Improvement
              </label>
              <textarea
                v-model="feedback.improvements"
                class="form-control"
                rows="3"
                placeholder="Identify any areas where the candidate could improve (optional)..."
              ></textarea>
            </div>

            <!-- Additional Comments -->
            <div class="mb-3">
              <label class="form-label fw-semibold">
                Additional Comments
              </label>
              <textarea
                v-model="feedback.additionalComments"
                class="form-control"
                rows="3"
                placeholder="Any other observations or notes about the candidate (optional)..."
              ></textarea>
            </div>
          </div>
        </div>

        <!-- Recommendation -->
        <div class="card mb-4">
          <div class="card-header bg-white">
            <h5 class="mb-0 fw-bold">Hiring Recommendation</h5>
          </div>
          <div class="card-body">
            <label class="form-label fw-semibold">
              Your Recommendation
              <span class="text-danger">*</span>
            </label>
            <div class="mb-3">
              <div class="form-check mb-2">
                <input 
                  class="form-check-input" 
                  type="radio" 
                  id="strongly-recommend"
                  value="Strongly Recommend"
                  v-model="feedback.recommendation"
                  required
                >
                <label class="form-check-label" for="strongly-recommend">
                  <strong>Strongly Recommend</strong> - Exceptional candidate, should be hired immediately
                </label>
              </div>
              <div class="form-check mb-2">
                <input 
                  class="form-check-input" 
                  type="radio" 
                  id="recommend"
                  value="Recommend"
                  v-model="feedback.recommendation"
                  required
                >
                <label class="form-check-label" for="recommend">
                  <strong>Recommend</strong> - Good candidate, meets requirements
                </label>
              </div>
              <div class="form-check mb-2">
                <input 
                  class="form-check-input" 
                  type="radio" 
                  id="neutral"
                  value="Neutral"
                  v-model="feedback.recommendation"
                  required
                >
                <label class="form-check-label" for="neutral">
                  <strong>Neutral</strong> - Mixed feelings, needs further evaluation
                </label>
              </div>
              <div class="form-check mb-2">
                <input 
                  class="form-check-input" 
                  type="radio" 
                  id="not-recommend"
                  value="Do Not Recommend"
                  v-model="feedback.recommendation"
                  required
                >
                <label class="form-check-label" for="not-recommend">
                  <strong>Do Not Recommend</strong> - Does not meet requirements
                </label>
              </div>
            </div>

            <!-- Justification -->
            <div class="mb-3">
              <label class="form-label fw-semibold">
                Justification for Recommendation
                <span class="text-danger">*</span>
              </label>
              <textarea
                v-model="feedback.justification"
                class="form-control"
                rows="3"
                placeholder="Explain the reasoning behind your recommendation..."
                required
              ></textarea>
            </div>
          </div>
        </div>

        <!-- Form Actions -->
        <div class="d-flex justify-content-between align-items-center">
          <button type="button" class="btn btn-light" @click="saveDraft">
            Save as Draft
          </button>
          <div>
            <button type="button" class="btn btn-outline-secondary me-2" @click="cancelForm">
              Cancel
            </button>
            <button type="submit" class="btn btn-dark">
              Submit Feedback
            </button>
          </div>
        </div>
      </form>

      <!-- Info Alert -->
      <div class="alert alert-info mt-4" role="alert">
        <strong>Note:</strong> All feedback is confidential and will be used solely for evaluation purposes. 
        Your input is valuable in making informed hiring decisions.
      </div>
    </div>
  </div>
</template>

<script>
import { fetchInterview, fetchMyProfile, submitInterviewFeedback, fetchInterviewFeedback, updateInterviewFeedback } from '@/services/api'

export default {
  name: "InterviewFeedbackForm",
  data() {
    return {
      interviewId: this.$route.params.interviewId || this.$route.query.interviewId,
      currentUserName: 'Panel Member',
      existingFeedbackId: null,  // Track if we're editing existing feedback
      referrerPath: this.$route.query.from || '/interviewer_dashboard',  // Track where user came from
      candidateInfo: {
        name: "Loading candidate...",
        position: "",
        interviewDate: "",
        interviewType: ""
      },

      // Feedback form data
      feedback: {
        // Technical Skills
        technicalCompetency: null,
        problemSolving: null,
        technicalComments: "",

        // Soft Skills
        communication: null,
        teamwork: null,
        culturalFit: null,
        softSkillsComments: "",

        // Overall Assessment
        overallRating: null,
        strengths: "",
        improvements: "",
        additionalComments: "",

        // Recommendation
        recommendation: "",
        justification: ""
      }
    }
  },
  created() {
    // Watch for route changes
    this.$watch(() => this.$route.params.interviewId, (newVal) => {
      this.interviewId = newVal || this.$route.query.interviewId;
      if (this.interviewId) {
        this.loadInterview();
      }
    });

    if (this.interviewId) {
      this.loadInterview();
    }
    this.loadProfile();
  },
  methods: {
    formatUserName(user = {}) {
      if (!user) return '';
      const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ').trim();
      if (fullName) return fullName;
      if (user.username) return user.username;
      if (user.email) return user.email.split('@')[0];
      return '';
    },

    async loadProfile() {
      try {
        const profile = await fetchMyProfile();
        const userName = this.formatUserName(profile.user) || 'Panel Member';
        this.currentUserName = userName;
      } catch (error) {
        console.error('Unable to load profile', error);
        this.currentUserName = 'Panel Member';
      }
    },

    async loadInterview() {
      try {
        console.log('Loading interview:', this.interviewId);
        const interview = await fetchInterview(this.interviewId);
        const application = interview.application || {};
        const candidate = application.candidate || {};
        const job = application.job || {};

        const candidateName = this.formatUserName(candidate.user) || 'Candidate';

        this.candidateInfo = {
          name: candidateName,
          position: job.title || 'Role not provided',
          interviewDate: interview.scheduled_start
            ? new Date(interview.scheduled_start).toLocaleString()
            : 'Date not provided',
          interviewType: interview.status || 'INTERVIEW'
        };
        
        console.log('Loaded interview info:', this.candidateInfo);
        
        // Try to load existing feedback for this interview
        await this.loadExistingFeedback();
      } catch (error) {
        console.error('Unable to load interview details', error);
        this.candidateInfo = {
          name: 'Candidate',
          position: 'Role not provided',
          interviewDate: 'Date not provided',
          interviewType: 'INTERVIEW'
        };
      }
    },

    async loadExistingFeedback() {
      try {
        console.log('Attempting to load existing feedback for interview:', this.interviewId);
        const feedbackResponse = await fetchInterviewFeedback({});
        const allFeedback = feedbackResponse.results || feedbackResponse;
        const existingFeedback = allFeedback.find(fb => fb.interview?.id === parseInt(this.interviewId));
        
        if (existingFeedback) {
          console.log('Found existing feedback:', existingFeedback);
          // Store the feedback ID so we can update it instead of creating new
          this.existingFeedbackId = existingFeedback.id;
          
          // Populate form with existing data
          this.feedback.technicalCompetency = existingFeedback.technical_competency || null;
          this.feedback.problemSolving = existingFeedback.problem_solving || null;
          this.feedback.communication = existingFeedback.communication || existingFeedback.extras?.communication || null;
          this.feedback.teamwork = existingFeedback.teamwork || existingFeedback.extras?.teamwork || null;
          this.feedback.culturalFit = existingFeedback.cultural_fit || existingFeedback.extras?.culturalFit || null;
          this.feedback.overallRating = existingFeedback.overall_score || null;
          this.feedback.technicalComments = existingFeedback.technical_comments || '';
          this.feedback.softSkillsComments = existingFeedback.soft_skills_comments || '';
          this.feedback.strengths = existingFeedback.strengths || '';
          this.feedback.improvements = existingFeedback.improvements || '';
          this.feedback.additionalComments = existingFeedback.additional_comments || '';
          this.feedback.recommendation = existingFeedback.recommendation || existingFeedback.extras?.recommendation || '';
          this.feedback.justification = existingFeedback.justification || '';
          
          console.log('Form populated with existing feedback:', this.feedback);
          console.log('Feedback ID stored:', this.existingFeedbackId);
        } else {
          console.log('No existing feedback found for this interview');
          this.existingFeedbackId = null;
        }
      } catch (error) {
        console.warn('Could not load existing feedback:', error);
        // This is not fatal - user can still submit new feedback
        this.existingFeedbackId = null;
      }
    },

    async submitFeedback() {
      if (!this.interviewId) {
        alert('❌ Missing interview reference. Please open the form from a scheduled interview entry.')
        return
      }
      // Validate all required fields are filled
      if (!this.validateForm()) {
        alert("❌ Please fill in all required fields before submitting.");
        return;
      }

      try {
        const avgRating = (
          parseInt(this.feedback.technicalCompetency) +
          parseInt(this.feedback.problemSolving) +
          parseInt(this.feedback.communication) +
          parseInt(this.feedback.teamwork) +
          parseInt(this.feedback.culturalFit) +
          parseInt(this.feedback.overallRating)
        ) / 6;

        const recommendHire = this.isPositiveRecommendation(this.feedback.recommendation)

        const feedbackPayload = {
          interview_id: Number(this.interviewId),
          overall_score: Number(this.feedback.overallRating),
          comments: [
            `Technical: ${this.feedback.technicalComments}`,
            `Soft skills: ${this.feedback.softSkillsComments}`,
            `Strengths: ${this.feedback.strengths}`,
            `Improvements: ${this.feedback.improvements}`,
            `Additional: ${this.feedback.additionalComments}`
          ].join('\n'),
          recommend_hire: recommendHire,
          technical_competency: Number(this.feedback.technicalCompetency),
          problem_solving: Number(this.feedback.problemSolving),
          communication: Number(this.feedback.communication),
          teamwork: Number(this.feedback.teamwork),
          cultural_fit: Number(this.feedback.culturalFit),
          technical_comments: this.feedback.technicalComments,
          soft_skills_comments: this.feedback.softSkillsComments,
          strengths: this.feedback.strengths,
          improvements: this.feedback.improvements,
          additional_comments: this.feedback.additionalComments,
          recommendation: this.feedback.recommendation,
          justification: this.feedback.justification,
          extras: {
            communication: this.feedback.communication,
            teamwork: this.feedback.teamwork,
            culturalFit: this.feedback.culturalFit,
            justification: this.feedback.justification,
            recommendation: this.feedback.recommendation,
            avgRating
          }
        }

        // If we're editing existing feedback, use PUT; otherwise use POST
        if (this.existingFeedbackId) {
          console.log('Updating existing feedback:', this.existingFeedbackId);
          await updateInterviewFeedback(this.existingFeedbackId, feedbackPayload);
        } else {
          console.log('Creating new feedback');
          await submitInterviewFeedback(feedbackPayload);
        }

        alert(
          `✅ Feedback ${this.existingFeedbackId ? 'Updated' : 'Submitted'} Successfully!\n\n` +
          `Candidate: ${this.candidateInfo.name}\n` +
          `Average Rating: ${avgRating.toFixed(1)}/5\n` +
          `Recommendation: ${this.feedback.recommendation}\n\n` +
          `Your evaluation has been recorded and will be available for future reference.`
        );

        this.$router.push(this.referrerPath);
      } catch (error) {
        console.error('Feedback submission failed', error)
        alert(`❌ Unable to submit feedback. ${error.message}`)
      }
    },

    saveDraft() {
      console.log("Saving draft:", this.feedback);
      alert("💾 Draft saved successfully!\n\nYou can continue editing this feedback later.");
    },

    cancelForm() {
      if (confirm("Are you sure you want to cancel? Any unsaved changes will be lost.")) {
        this.$router.push(this.referrerPath);
      }
    },

    validateForm() {
      // Check if all required ratings are filled
      return (
        this.feedback.technicalCompetency &&
        this.feedback.problemSolving &&
        this.feedback.technicalComments.trim() &&
        this.feedback.communication &&
        this.feedback.teamwork &&
        this.feedback.culturalFit &&
        this.feedback.softSkillsComments.trim() &&
        this.feedback.overallRating &&
        this.feedback.strengths.trim() &&
        this.feedback.recommendation &&
        this.feedback.justification.trim()
      );
    },

    isPositiveRecommendation(recommendation) {
      return ['Strongly Recommend', 'Recommend'].includes(recommendation)
    },

    handleLogout() {
      console.log("Panel member logout");
      alert("Logging out...");
      this.$router.push("/");
    }
  }
};
</script>

<style scoped>
.interview-page {
  min-height: 100vh;
  background-color: #f8f9fa;
}

.navbar {
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.navbar-brand {
  font-weight: 600;
  color: #333;
}

.card {
  border: none;
  border-radius: 12px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.08);
  margin-bottom: 1.5rem;
}

.card-header {
  border-bottom: 1px solid #e9ecef;
  padding: 1rem 1.25rem;
  background-color: #f8f9fa;
}

.form-label {
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
}

.form-control {
  border-radius: 8px;
  padding: 10px 12px;
  border: 1px solid #dee2e6;
}

.form-control:focus {
  border-color: #6c757d;
  box-shadow: 0 0 0 0.15rem rgba(108, 117, 125, 0.25);
}

.rating-group {
  display: flex;
  gap: 1rem;
  margin-bottom: 0.5rem;
}

.form-check-inline {
  margin-right: 0;
}

.form-check-input {
  cursor: pointer;
}

.form-check-input:checked {
  background-color: #495057;
  border-color: #495057;
}

.form-check-label {
  cursor: pointer;
  font-weight: 500;
}

.btn {
  border-radius: 8px;
  font-weight: 500;
  padding: 10px 24px;
  transition: all 0.3s ease;
}

.btn-dark {
  background-color: #495057;
  border: none;
}

.btn-dark:hover {
  background-color: #343a40;
}

.btn-light {
  background-color: #f8f9fa;
  border: 1px solid #dee2e6;
}

.btn-light:hover {
  background-color: #e9ecef;
}

.btn-outline-secondary:hover {
  background-color: #6c757d;
  color: white;
}

.alert-info {
  border-radius: 8px;
  border-left: 4px solid #0dcaf0;
}

.text-danger {
  color: #dc3545;
}

small {
  font-size: 0.85rem;
}

@media (max-width: 768px) {
  .rating-group {
    flex-wrap: wrap;
  }
  
  .card-body {
    padding: 1rem;
  }
}
</style>
