<template>
  <div class="registration-page">
    <!-- Header -->
    <nav class="navbar bg-white border-bottom px-4 py-3">
      <div class="container-fluid">
        <router-link to="/" class="navbar-brand mb-0 h4 text-decoration-none">
          XYZ Hiring
        </router-link>
        <span class="text-muted">Making Hiring Smarter.</span>
      </div>
    </nav>

    <!-- Main Content -->
    <div class="content-wrapper">
      <div class="container">
        <div class="row justify-content-center">
          <div class="col-md-8 col-lg-6">
            <div class="registration-card">
              <!-- Title -->
              <h2 class="text-center mb-2">xyz hiring - Candidate Registration</h2>
              <p class="text-center text-muted mb-4">
                Start your job search journey today. Fill in the details below.
              </p>

              <form @submit.prevent="handleRegistration">
                <!-- Google Sign Up (Optional) -->
                <button type="button" class="btn btn-outline-secondary w-100 mb-3" @click="handleGoogleSignup">
                  <i class="bi bi-google"></i> Sign up with Google
                </button>

                <!-- Divider -->
                <div class="divider my-3">
                  <span class="divider-text">OR</span>
                </div>

                <!-- Full Name -->
                <div class="mb-3">
                  <label for="fullName" class="form-label">Full Name</label>
                  <input 
                    type="text" 
                    class="form-control" 
                    id="fullName"
                    v-model="formData.fullName"
                    placeholder="John Doe"
                    required
                  >
                </div>

                <!-- Email -->
                <div class="mb-3">
                  <label for="email" class="form-label">Email</label>
                  <input 
                    type="email" 
                    class="form-control" 
                    id="email"
                    v-model="formData.email"
                    placeholder="john.doe@example.com"
                    required
                  >
                </div>

                <!-- Password -->
                <div class="mb-3">
                  <label for="password" class="form-label">Password</label>
                  <div class="password-input">
                    <input 
                      :type="showPassword ? 'text' : 'password'" 
                      class="form-control" 
                      id="password"
                      v-model="formData.password"
                      placeholder="Enter your password"
                      required
                    >
                    <button 
                      type="button" 
                      class="password-toggle"
                      @click="showPassword = !showPassword"
                    >
                      👁️
                    </button>
                  </div>
                </div>

                <!-- Confirm Password -->
                <div class="mb-3">
                  <label for="confirmPassword" class="form-label">Confirm Password</label>
                  <input 
                    :type="showConfirmPassword ? 'text' : 'password'" 
                    class="form-control" 
                    id="confirmPassword"
                    v-model="formData.confirmPassword"
                    placeholder="Re-enter your password"
                    required
                  >
                </div>

                <!-- Phone Number and Role (Two columns) -->
                <div class="row mb-3">
                  <div class="col-md-6">
                    <label for="phone" class="form-label">Phone Number</label>
                    <input 
                      type="tel" 
                      class="form-control" 
                      id="phone"
                      v-model="formData.phone"
                      placeholder="+1 (555) 123-4567"
                      required
                    >
                  </div>
                  <div class="col-md-6">
                    <label for="role" class="form-label">Current Role/Title</label>
                    <input 
                      type="text" 
                      class="form-control" 
                      id="role"
                      v-model="formData.currentRole"
                      placeholder="Software Engineer"
                      required
                    >
                  </div>
                </div>

                <!-- Years of Experience and LinkedIn (Two columns) -->
                <div class="row mb-3">
                  <div class="col-md-6">
                    <label for="experience" class="form-label">Years of Experience</label>
                    <select 
                      class="form-select" 
                      id="experience"
                      v-model="formData.experience"
                      required
                    >
                      <option value="" disabled>Select years</option>
                      <option value="0-1">0-1 years</option>
                      <option value="1-3">1-3 years</option>
                      <option value="3-5">3-5 years</option>
                      <option value="5-10">5-10 years</option>
                      <option value="10+">10+ years</option>
                    </select>
                  </div>
                  <div class="col-md-6">
                    <label for="linkedin" class="form-label">LinkedIn Profile (Optional)</label>
                    <input 
                      type="url" 
                      class="form-control" 
                      id="linkedin"
                      v-model="formData.linkedin"
                      placeholder="https://linkedin.com/in/johndoe"
                    >
                  </div>
                </div>

                <!-- Resume Upload -->
                <div class="mb-3">
                  <label for="resume" class="form-label">Resume Upload</label>
                  <div class="file-upload-wrapper">
                    <input 
                      type="file" 
                      class="form-control" 
                      id="resume"
                      @change="handleFileUpload"
                      accept=".pdf,.docx,.doc"
                    >
                    <small class="form-text text-muted">
                      Upload your latest resume (PDF, DOCX)
                    </small>
                    <p v-if="fileName" class="mt-2 text-success">
                      📄 {{ fileName }}
                    </p>
                  </div>
                </div>

                <!-- Terms and Conditions -->
                <div class="mb-3 form-check">
                  <input 
                    type="checkbox" 
                    class="form-check-input" 
                    id="terms"
                    v-model="formData.termsAccepted"
                    required
                  >
                  <label class="form-check-label" for="terms">
                    I agree to the <a href="#" class="text-primary">Terms and Conditions</a> 
                    and <a href="#" class="text-primary">Privacy Policy</a>.
                  </label>
                </div>

                <!-- Buttons -->
                <div class="row mb-3">
                  <div class="col-md-6 mb-2 mb-md-0">
                    <button 
                      type="button" 
                      class="btn btn-outline-secondary w-100"
                      @click="handleCancel"
                    >
                      Cancel
                    </button>
                  </div>
                  <div class="col-md-6">
                    <button 
                      type="submit" 
                      class="btn btn-dark w-100"
                      :disabled="loading"
                    >
                      <span v-if="loading">Submitting...</span>
                      <span v-else>Submit Registration</span>
                    </button>
                  </div>
                </div>

                <!-- Already have account -->
                <div class="text-center mt-3">
                  <p class="mb-0 text-muted">
                    Already have an account? 
                    <router-link to="/" class="text-primary">Sign In</router-link>
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { createCandidateProfile } from '@/services/api'

export default {
  name: 'CandidateRegistration',
  data() {
    return {
      formData: {
        fullName: '',
        email: '',
        password: '',
        confirmPassword: '',
        phone: '',
        currentRole: '',
        experience: '',
        linkedin: '',
        resume: null,
        termsAccepted: false
      },
      fileName: '',
      showPassword: false,
      showConfirmPassword: false,
      loading: false
    }
  },
  methods: {
    async handleRegistration() {
      // Validation
      if (!this.validateForm()) {
        return
      }

      this.loading = true

      try {
        const payload = {
          headline: this.formData.currentRole,
          location: this.formData.linkedin || 'Remote',
          years_experience: this.formData.experience,
          notice_period_days: null,
          extras: {
            full_name: this.formData.fullName,
            email: this.formData.email,
            phone: this.formData.phone,
            linkedin: this.formData.linkedin,
            resume_name: this.fileName || undefined,
            password_hint: `${this.formData.password.length} chars`,
            consent: this.formData.termsAccepted
          }
        }

        await createCandidateProfile(payload)

        alert(`✅ Registration successful!\n\nWelcome, ${this.formData.fullName}!\nYour profile has been created. Please sign in to continue.`)

        // Redirect to login
        this.$router.push('/')
      } catch (error) {
        console.error('Registration failed', error)
        alert(`❌ Unable to complete registration. ${error.message || 'Please try again later.'}`)
      } finally {
        this.loading = false
      }
    },

    validateForm() {
      // Check if passwords match
      if (this.formData.password !== this.formData.confirmPassword) {
        alert('❌ Passwords do not match!')
        return false
      }

      // Password length check
      if (this.formData.password.length < 8) {
        alert('❌ Password must be at least 8 characters long!')
        return false
      }

      // Email format validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(this.formData.email)) {
        alert('❌ Please enter a valid email address!')
        return false
      }

      // Phone validation (basic)
      if (this.formData.phone.length < 10) {
        alert('❌ Please enter a valid phone number!')
        return false
      }

      // Terms acceptance
      if (!this.formData.termsAccepted) {
        alert('❌ Please accept the Terms and Conditions!')
        return false
      }

      return true
    },

    handleFileUpload(event) {
      const file = event.target.files[0]
      if (file) {
        // Check file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
          alert('❌ File size must be less than 5MB!')
          event.target.value = ''
          return
        }

        // Check file type
        const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/msword']
        if (!allowedTypes.includes(file.type)) {
          alert('❌ Only PDF and DOCX files are allowed!')
          event.target.value = ''
          return
        }

        this.formData.resume = file
        this.fileName = file.name
      }
    },

    handleGoogleSignup() {
      alert('🔐 Google Sign-Up\n\n(This will be integrated with Google OAuth in Milestone 4)')
    },

    handleCancel() {
      if (confirm('Are you sure you want to cancel? All entered data will be lost.')) {
        this.$router.push('/')
      }
    }
  }
}
</script>

<style scoped>
.registration-page {
  min-height: 100vh;
  background-color: #f8f9fa;
  display: flex;
  flex-direction: column;
}

.navbar {
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.navbar-brand {
  font-weight: 600;
  color: #333;
}

.content-wrapper {
  flex: 1;
  padding: 40px 20px;
}

.registration-card {
  background: white;
  border-radius: 8px;
  padding: 40px 30px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.08);
  border: 1px solid #e0e0e0;
}

h2 {
  color: #333;
  font-weight: 600;
  font-size: 1.5rem;
}

.form-label {
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
  font-size: 14px;
}

.form-control, .form-select {
  padding: 10px 14px;
  border: 1px solid #d0d0d0;
  border-radius: 4px;
  font-size: 14px;
}

.form-control:focus, .form-select:focus {
  border-color: #6c757d;
  box-shadow: 0 0 0 0.2rem rgba(108, 117, 125, 0.25);
}

.password-input {
  position: relative;
}

.password-toggle {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  font-size: 16px;
  opacity: 0.6;
}

.password-toggle:hover {
  opacity: 1;
}

.file-upload-wrapper {
  border: 2px dashed #d0d0d0;
  border-radius: 4px;
  padding: 15px;
  text-align: center;
  background-color: #fafafa;
}

.file-upload-wrapper input[type="file"] {
  border: none;
  background: transparent;
}

.btn-dark {
  background-color: #495057;
  border: none;
  padding: 10px;
  font-weight: 500;
}

.btn-dark:hover {
  background-color: #343a40;
}

.btn-dark:disabled {
  background-color: #6c757d;
  cursor: not-allowed;
}

.btn-outline-secondary {
  border: 1px solid #6c757d;
  color: #6c757d;
  font-weight: 500;
  padding: 10px;
}

.btn-outline-secondary:hover {
  background-color: #6c757d;
  color: white;
}

.divider {
  position: relative;
  text-align: center;
}

.divider::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 1px;
  background-color: #ddd;
}

.divider-text {
  position: relative;
  background-color: white;
  padding: 0 15px;
  color: #999;
  font-size: 14px;
}

.form-check-input:checked {
  background-color: #495057;
  border-color: #495057;
}

.text-success {
  font-size: 14px;
  font-weight: 500;
}

@media (max-width: 768px) {
  .registration-card {
    padding: 30px 20px;
  }

  h2 {
    font-size: 1.3rem;
  }
}
</style>
