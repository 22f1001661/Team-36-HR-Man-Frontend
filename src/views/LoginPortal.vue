<template>
  <div class="login-page">
    <!-- Header -->
    <nav class="navbar bg-white border-bottom px-4 py-3">
      <div class="container-fluid">
        <span class="navbar-brand mb-0 h4">
          XYZ Hiring
        </span>
        <span class="text-muted">Making Hiring Smarter.</span>
      </div>
    </nav>

    <!-- Main Content -->
    <div class="content-wrapper">
      <div class="container">
        <!-- Welcome Header -->
        <div class="text-center mb-5">
          <h1 class="display-5 fw-bold mb-2">Welcome to the XYZ Hiring Portal.</h1>
        </div>

        <!-- Sign In Section -->
        <div class="row justify-content-center">
          <div class="col-md-5 col-lg-4">
            <div class="signin-card">
              <h3 class="text-center mb-2">Sign In</h3>
              <p class="text-center text-muted mb-4">Access your account to continue your journey.</p>

              <form @submit.prevent="handleLogin">
                <!-- Email Field -->
                <div class="mb-3">
                  <label for="email" class="form-label">Email address</label>
                  <input 
                    type="email" 
                    class="form-control" 
                    id="email"
                    v-model="email"
                    placeholder="Enter your email address"
                    required
                  >
                </div>

                <!-- Password Field -->
                <div class="mb-3">
                  <label for="password" class="form-label">Password</label>
                  <input
                    type="password"
                    class="form-control"
                    id="password"
                    v-model="password"
                    placeholder="Enter your password"
                    required
                  >
                </div>

                <!-- Select the experience to launch -->
                <div class="mb-3">
                  <label for="userRole" class="form-label">Continue to</label>
                  <select
                    id="userRole"
                    class="form-select"
                    v-model="selectedRole"
                  >
                    <option value="candidate">Candidate Dashboard</option>
                    <option value="ta">Talent Acquisition Dashboard</option>
                    <option value="admin">IT/Security Admin Dashboard</option>
                    <option value="interviewer">Interview Panel Portal</option>
                  </select>
                  <small class="text-muted d-block mt-1">
                    We will open the matching workspace after you sign in.
                  </small>
                </div>

                <!-- Forgot Password Link -->
                <div class="mb-3">
                  <a href="#" @click.prevent="handleForgotPassword" class="text-decoration-none small text-primary">
                    Forgot Password?
                  </a>
                </div>

                <!-- Sign In Button -->
                <button type="submit" class="btn btn-dark w-100 mb-3" :disabled="loading">
                  <span v-if="loading">Signing in...</span>
                  <span v-else>Sign In</span>
                </button>

                <!-- Divider -->
                <div class="divider my-4">
                  <span class="divider-text">OR</span>
                </div>

                <!-- New to Portal Section -->
                <div class="text-center">
                  <h5 class="mb-3">New to the Portal?</h5>
                  <router-link to="/register" class="btn btn-outline-primary w-100">
                    Register as Candidate
                  </router-link>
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
import { obtainToken, fetchMyProfile } from '@/services/api'

export default {
  name: 'LoginPortal',
  data() {
    return {
      email: '',
      password: '',
      loading: false,
      selectedRole: 'candidate',
      roleRoutes: {
        candidate: '/dashboard',
        ta: '/ta_dashboard',
        admin: '/admin_dashboard',
        interviewer: '/tertiary_portal'
      }
    }
  },
  methods: {
    async handleLogin() {
      // Frontend validation
      if (!this.email || !this.password) {
        alert('❌ Please fill in all fields')
        return
      }

      // Email format validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(this.email)) {
        alert('❌ Please enter a valid email address')
        return
      }

      // Password length check
      if (this.password.length < 6) {
        alert('❌ Password must be at least 6 characters')
        return
      }

      this.loading = true

      try {
        const tokenResponse = await obtainToken({
          username: this.email,
          password: this.password
        })

        localStorage.setItem('authToken', tokenResponse.token)

        let profileMessage = ''
        try {
          const profile = await fetchMyProfile()
          profileMessage = ` Logged in as ${profile.user?.username || this.email}.`
        } catch (profileError) {
          console.warn('Profile fetch failed', profileError)
        }

        const nextRoute = this.roleRoutes[this.selectedRole] || '/dashboard'
        alert(`✅ Welcome back!${profileMessage}\nNavigating to the ${this.getRoleLabel(this.selectedRole)} experience.`)
        this.$router.push(nextRoute)
      } catch (error) {
        alert(`❌ Login failed. ${error.message}`)
      } finally {
        this.loading = false
      }
    },
    handleForgotPassword() {
      const email = prompt('Enter your email address to reset password:')

      // User clicked Cancel
      if (email === null) {
        return
      }

      // Empty email
      if (!email || email.trim() === '') {
        alert('❌ Please enter an email address')
        return
      }

      // Email format validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(email)) {
        alert('❌ Please enter a valid email address')
        return
      }

      // Success (mock for Milestone 3)
      alert(`✅ Password reset link sent to ${email}\n\n`)
    },
    getRoleLabel(role) {
      const labels = {
        candidate: 'Candidate',
        ta: 'Talent Acquisition',
        admin: 'IT/Security Admin',
        interviewer: 'Interview Panel'
      }
      return labels[role] || 'Candidate'
    }


  }
}
</script>

<style scoped>
/* Same styles as before */
.login-page {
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
  display: flex;
  align-items: center;
  padding: 40px 20px;
}

.signin-card {
  background: white;
  border-radius: 8px;
  padding: 40px 30px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.08);
  border: 1px solid #e0e0e0;
}

.form-label {
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
}

.form-control {
  padding: 12px 16px;
  border: 1px solid #d0d0d0;
  border-radius: 4px;
  font-size: 14px;
}

.form-control:focus {
  border-color: #6c757d;
  box-shadow: 0 0 0 0.2rem rgba(108, 117, 125, 0.25);
}

.btn-dark {
  background-color: #495057;
  border: none;
  padding: 12px;
  font-weight: 500;
}

.btn-dark:hover {
  background-color: #343a40;
}

.btn-dark:disabled {
  background-color: #6c757d;
  cursor: not-allowed;
}

.btn-outline-primary {
  border: 2px solid #0d6efd;
  color: #0d6efd;
  font-weight: 500;
  padding: 10px;
}

.btn-outline-primary:hover {
  background-color: #0d6efd;
  color: white;
}

.alert-light {
  background-color: #f8f9fa;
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

h1 {
  color: #333;
}

h3 {
  color: #333;
  font-weight: 600;
}

h5 {
  color: #333;
  font-weight: 600;
  font-size: 1.1rem;
}

@media (max-width: 768px) {
  .signin-card {
    padding: 30px 20px;
  }
}
</style>
