<template>
  <div class="profile-edit-page">
    <app-navbar
      brand-label="XYZ Hiring"
      :links="navLinks"
      :user-name="userName"
      profile-route="/candidate/edit-profile"
      @logout="handleLogout"
    >
      <template #actions>
        <router-link to="/notifications" class="btn btn-sm btn-outline-secondary">Notifications</router-link>
      </template>
    </app-navbar>

    <div class="container py-4" style="max-width: 800px;">
      <div class="mb-4">
        <router-link to="/dashboard" class="btn btn-outline-secondary btn-sm mb-3">
          ← Back to Dashboard
        </router-link>
        <h2 class="fw-bold">Edit Your Profile</h2>
        <p class="text-muted">Update your profile information to improve your visibility to recruiters.</p>
      </div>

      <div v-if="apiError" class="alert alert-danger alert-dismissible fade show" role="alert">
        {{ apiError }}
        <button type="button" class="btn-close" @click="apiError = ''" aria-label="Close"></button>
      </div>

      <div v-if="successMessage" class="alert alert-success alert-dismissible fade show" role="alert">
        {{ successMessage }}
        <button type="button" class="btn-close" @click="successMessage = ''" aria-label="Close"></button>
      </div>

      <form @submit.prevent="submitForm">
        <!-- Personal Information Section -->
        <div class="card mb-4">
          <div class="card-header bg-light">
            <h5 class="mb-0 fw-bold">Personal Information</h5>
          </div>
          <div class="card-body">
            <div class="row">
              <div class="col-md-6 mb-3">
                <label class="form-label">First Name</label>
                <input 
                  v-model="formData.firstName" 
                  type="text" 
                  class="form-control"
                  placeholder="Enter your first name"
                />
              </div>
              <div class="col-md-6 mb-3">
                <label class="form-label">Last Name</label>
                <input 
                  v-model="formData.lastName" 
                  type="text" 
                  class="form-control"
                  placeholder="Enter your last name"
                />
              </div>
            </div>

            <div class="row">
              <div class="col-md-6 mb-3">
                <label class="form-label">Email Address</label>
                <input 
                  v-model="formData.email" 
                  type="email" 
                  class="form-control" 
                  disabled
                  placeholder="Your email (read-only)"
                />
                <small class="text-muted">Email cannot be changed</small>
              </div>
              <div class="col-md-6 mb-3">
                <label class="form-label">Phone Number</label>
                <input 
                  v-model="formData.phone" 
                  type="tel" 
                  class="form-control"
                  placeholder="Enter your phone number"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Professional Information Section -->
        <div class="card mb-4">
          <div class="card-header bg-light">
            <h5 class="mb-0 fw-bold">Professional Information</h5>
          </div>
          <div class="card-body">
            <div class="mb-3">
              <label class="form-label">Professional Headline</label>
              <input 
                v-model="formData.headline" 
                type="text" 
                class="form-control"
                placeholder="e.g., Full Stack Developer | React & Django"
              />
              <small class="text-muted">A brief title that describes your expertise</small>
            </div>

            <div class="mb-3">
              <label class="form-label">Current Location</label>
              <input 
                v-model="formData.location" 
                type="text" 
                class="form-control"
                placeholder="e.g., Bangalore, India"
              />
            </div>

            <div class="row">
              <div class="col-md-6 mb-3">
                <label class="form-label">Years of Experience</label>
                <input 
                  v-model.number="formData.yearsExperience" 
                  type="number" 
                  class="form-control"
                  min="0"
                  step="0.5"
                  placeholder="e.g., 5"
                />
              </div>
              <div class="col-md-6 mb-3">
                <label class="form-label">Notice Period (days)</label>
                <input 
                  v-model.number="formData.noticePeriodDays" 
                  type="number" 
                  class="form-control"
                  min="0"
                  placeholder="e.g., 30"
                />
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label">Availability Date</label>
              <input 
                v-model="formData.availabilityDate" 
                type="date" 
                class="form-control"
              />
            </div>
          </div>
        </div>

        <!-- Skills Section -->
        <div class="card mb-4">
          <div class="card-header bg-light">
            <h5 class="mb-0 fw-bold">Skills</h5>
          </div>
          <div class="card-body">
            <label class="form-label">Add Your Skills (comma-separated)</label>
            <textarea 
              v-model="formData.skillsText" 
              class="form-control"
              rows="3"
              placeholder="e.g., Python, Django, React, PostgreSQL, JavaScript"
            ></textarea>
            <small class="text-muted">Separate multiple skills with commas</small>
            
            <div v-if="formData.skills.length > 0" class="mt-3">
              <p class="small text-muted mb-2">Current skills:</p>
              <div class="d-flex flex-wrap gap-2">
                <span 
                  v-for="skill in formData.skills" 
                  :key="skill" 
                  class="badge bg-secondary"
                >
                  {{ skill }}
                  <button 
                    type="button" 
                    @click="removeSkill(skill)"
                    class="btn-close btn-close-white ms-1"
                    style="font-size: 0.7rem;"
                  ></button>
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Education Section -->
        <div class="card mb-4">
          <div class="card-header bg-light">
            <h5 class="mb-0 fw-bold">Education</h5>
          </div>
          <div class="card-body">
            <label class="form-label">Education Details</label>
            <textarea 
              v-model="formData.education" 
              class="form-control"
              rows="3"
              placeholder="e.g., Bachelor of Technology in Computer Science, IIT Madras, 2020"
            ></textarea>
          </div>
        </div>

        <!-- Certifications Section -->
        <div class="card mb-4">
          <div class="card-header bg-light">
            <h5 class="mb-0 fw-bold">Certifications</h5>
          </div>
          <div class="card-body">
            <label class="form-label">Add Your Certifications (comma-separated)</label>
            <textarea 
              v-model="formData.certificationsText" 
              class="form-control"
              rows="3"
              placeholder="e.g., AWS Certified Solutions Architect, Google Cloud Associate"
            ></textarea>
            <small class="text-muted">Separate multiple certifications with commas</small>
            
            <div v-if="formData.certifications.length > 0" class="mt-3">
              <p class="small text-muted mb-2">Current certifications:</p>
              <div class="d-flex flex-wrap gap-2">
                <span 
                  v-for="cert in formData.certifications" 
                  :key="cert" 
                  class="badge bg-info"
                >
                  {{ cert }}
                  <button 
                    type="button" 
                    @click="removeCertification(cert)"
                    class="btn-close btn-close-white ms-1"
                    style="font-size: 0.7rem;"
                  ></button>
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Form Actions -->
        <div class="d-flex gap-2 mb-4">
          <button type="submit" class="btn btn-dark" :disabled="isLoading">
            <span v-if="isLoading">Saving...</span>
            <span v-else>Save Changes</span>
          </button>
          <router-link to="/dashboard" class="btn btn-outline-secondary">Cancel</router-link>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import AppNavbar from '@/components/layout/AppNavbar.vue'
import { fetchMyProfile, patchCandidateProfile } from '@/services/api'

export default {
  name: 'CandidateEditProfile',
  components: { AppNavbar },
  data() {
    return {
      userName: 'Candidate',
      isLoading: false,
      apiError: '',
      successMessage: '',
      candidateProfileId: null,
      formData: {
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        headline: '',
        location: '',
        yearsExperience: 0,
        noticePeriodDays: 0,
        availabilityDate: '',
        skillsText: '',
        skills: [],
        education: '',
        certificationsText: '',
        certifications: []
      },
      navLinks: []
    }
  },
  created() {
    this.loadProfile()
  },
  methods: {
    async loadProfile() {
      this.apiError = ''
      try {
        const profile = await fetchMyProfile()
        const user = profile.user || {}
        
        // Store the candidate profile ID for updates
        this.candidateProfileId = profile.id
        
        this.userName = user.first_name || user.username || 'Candidate'
        
        // Populate form with existing data
        this.formData.firstName = user.first_name || ''
        this.formData.lastName = user.last_name || ''
        this.formData.email = user.email || ''
        this.formData.phone = profile.extras?.phone || ''
        this.formData.headline = profile.headline || ''
        this.formData.location = profile.location || ''
        this.formData.yearsExperience = profile.years_experience || 0
        this.formData.noticePeriodDays = profile.notice_period_days || 0
        this.formData.availabilityDate = profile.availability_date || ''
        this.formData.skills = profile.extras?.skills || []
        this.formData.skillsText = this.formData.skills.join(', ')
        this.formData.education = profile.extras?.education || ''
        this.formData.certifications = profile.extras?.certifications || []
        this.formData.certificationsText = this.formData.certifications.join(', ')
      } catch (error) {
        console.error('Failed to load profile:', error)
        this.apiError = 'Unable to load your profile. Please try again.'
      }
    },
    removeSkill(skill) {
      this.formData.skills = this.formData.skills.filter(s => s !== skill)
      this.formData.skillsText = this.formData.skills.join(', ')
    },
    removeCertification(cert) {
      this.formData.certifications = this.formData.certifications.filter(c => c !== cert)
      this.formData.certificationsText = this.formData.certifications.join(', ')
    },
    parseCommaSeparatedList(text) {
      return text
        .split(',')
        .map(item => item.trim())
        .filter(item => item.length > 0)
    },
    async submitForm() {
      this.apiError = ''
      this.successMessage = ''
      
      if (!this.candidateProfileId) {
        this.apiError = 'Unable to save profile: Profile ID not loaded'
        return
      }
      
      // Parse skills and certifications from text
      this.formData.skills = this.parseCommaSeparatedList(this.formData.skillsText)
      this.formData.certifications = this.parseCommaSeparatedList(this.formData.certificationsText)
      
      this.isLoading = true
      try {
        const payload = {
          headline: this.formData.headline,
          location: this.formData.location,
          years_experience: this.formData.yearsExperience,
          notice_period_days: this.formData.noticePeriodDays,
          availability_date: this.formData.availabilityDate || null,
          first_name: this.formData.firstName,
          last_name: this.formData.lastName,
          extras: {
            phone: this.formData.phone,
            skills: this.formData.skills,
            education: this.formData.education,
            certifications: this.formData.certifications
          }
        }
        
        await patchCandidateProfile(this.candidateProfileId, payload)
        this.successMessage = 'Profile updated successfully!'

        // Navigate back to dashboard and force a full reload so the latest profile is fetched
        // This ensures the greeting and other cached data reflect the saved changes.
        try {
          this.$router.push('/dashboard').catch(() => {})
        } finally {
          // Small timeout to allow router navigation, then reload
          setTimeout(() => window.location.reload(), 300)
        }
      } catch (error) {
        // Log full error for debugging
        console.error('Failed to update profile:', error)

        // The request helper attaches the response body to error.body (if available)
        // Surface the most helpful message to the user:
        const serverMessage = error.body?.detail || error.body || error.message || null
        const status = error.status ? ` (status ${error.status})` : ''
        this.apiError = serverMessage ? `${serverMessage}${status}` : 'Failed to update profile. Please try again.'
      } finally {
        this.isLoading = false
      }
    },
    handleLogout() {
      localStorage.removeItem('authToken')
      this.$router.push('/')
    }
  }
}
</script>

<style scoped>
.profile-edit-page {
  min-height: 100vh;
  background-color: #f8f9fa;
}

.card {
  border: none;
  border-radius: 12px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
}

.card-header {
  border-bottom: 1px solid #e9ecef;
  border-radius: 12px 12px 0 0;
}

.btn-dark {
  background-color: #343a40;
  border: none;
}

.btn-dark:hover {
  background-color: #1f252b;
}

.badge {
  border-radius: 14px;
  padding: 0.5rem 0.75rem;
  font-size: 0.875rem;
}
</style>
