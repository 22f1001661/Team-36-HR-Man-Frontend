<template>
  <div class="dashboard-page">
    <app-navbar
      brand-label="XYZ Hiring"
      :links="navLinks"
      :user-name="userName"
      profile-route="/candidate/profile"
      @logout="handleLogout"
    >
      <template #actions>
        <router-link to="/notifications" class="btn btn-sm btn-outline-secondary">Notifications</router-link>
      </template>
    </app-navbar>

    <div class="container-fluid px-4 py-4">
      <div class="row">
        <div class="col-lg-8 mb-4">
          <div class="card welcome-card mb-4">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-start">
                <div>
                  <p class="text-muted mb-1">{{ currentDate }}</p>
                  <h3 class="mb-0">Good Morning, {{ userName }}.</h3>
                </div>
                <div class="profile-placeholder">
                  <i class="bi bi-person-circle" style="font-size: 48px; color: #ccc;"></i>
                </div>
              </div>
            </div>
          </div>

          <div class="card mb-4">
            <div class="card-body">
              <h6 class="card-title mb-3">Profile Completeness</h6>
              <div class="progress mb-2" style="height: 8px;">
                <div class="progress-bar bg-dark" role="progressbar" :style="{width: profileCompleteness + '%'}"></div>
              </div>
              <p class="text-muted small mb-2">{{ profileCompleteness }}%</p>
              <p class="small text-muted mb-2">Enhance your visibility to recruiters by completing your profile.</p>
              <a href="#" class="small text-primary">Add your portfolio</a>
            </div>
          </div>

          <div class="card">
            <div class="card-header bg-white">
              <ul class="nav nav-tabs card-header-tabs">
                <li class="nav-item" v-for="tab in tabs" :key="tab.id">
                  <a class="nav-link" :class="{active: activeTab === tab.id}" href="#" @click.prevent="activeTab = tab.id">
                    {{ tab.label }}
                  </a>
                </li>
              </ul>
            </div>

            <div class="card-body">
              <div v-if="activeTab === 'recommended'">
                <div v-if="apiError" class="alert alert-warning">{{ apiError }}</div>
                <div v-if="recommendedJobs.length === 0" class="text-center py-5 text-muted">No jobs to show yet.</div>
                <div v-else v-for="job in recommendedJobs" :key="job.id" class="job-card mb-3">
                  <div class="d-flex justify-content-between align-items-start mb-2">
                    <div class="flex-grow-1">
                      <h6 class="mb-1">{{ job.title }}</h6>
                      <div class="text-muted small mb-2">
                        <i class="bi bi-building"></i> {{ job.company }}<br>
                        <i class="bi bi-geo-alt"></i> {{ job.location }}<br>
                        <i class="bi bi-briefcase"></i> {{ job.type }}
                      </div>
                      <p class="small mb-2">{{ job.description }}</p>
                      <div class="mb-2">
                        <span v-for="skill in job.skills" :key="skill" class="badge bg-secondary me-1 mb-1">{{ skill }}</span>
                      </div>
                      <p class="fw-bold mb-0">{{ job.salary }}</p>
                    </div>
                    <button class="btn btn-sm btn-outline-secondary" @click="toggleSave(job)">
                      <i :class="job.saved ? 'bi bi-heart-fill text-danger' : 'bi bi-heart'"></i>
                    </button>
                  </div>
                  <button class="btn btn-dark btn-sm" @click="applyJob(job)">Apply</button>
                </div>
              </div>

              <div v-if="activeTab === 'applications'">
                <div v-if="applications.length === 0" class="text-center py-5">
                  <i class="bi bi-inbox" style="font-size: 48px; color: #ccc;"></i>
                  <p class="text-muted mt-3">No applications yet</p>
                </div>
                <div v-else v-for="app in applications" :key="app.id" class="job-card mb-3">
                  <h6 class="mb-1">{{ app.title }}</h6>
                  <p class="text-muted small mb-2">{{ app.company }} • {{ app.location }}</p>
                  <p class="small mb-2">Applied on: {{ app.appliedDate }}</p>
                  <span class="badge" :class="getStatusClass(app.status)">{{ app.status }}</span>
                </div>
              </div>

              <div v-if="activeTab === 'saved'">
                <div v-if="savedJobs.length === 0" class="text-center py-5">
                  <i class="bi bi-bookmark" style="font-size: 48px; color: #ccc;"></i>
                  <p class="text-muted mt-3">No saved jobs yet</p>
                </div>
                <div v-else v-for="job in savedJobs" :key="job.id" class="job-card mb-3">
                  <h6 class="mb-1">{{ job.title }}</h6>
                  <p class="text-muted small mb-2">{{ job.company }} • {{ job.location }}</p>
                  <p class="small mb-2">{{ job.salary }}</p>
                  <div class="d-flex gap-2">
                    <button class="btn btn-dark btn-sm" @click="applyJob(job)">Apply</button>
                    <button class="btn btn-outline-danger btn-sm" @click="unsaveJob(job)">Remove</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="col-lg-4">
          <div class="row g-3">
            <div class="col-6" v-for="stat in sideStats" :key="stat.label">
              <div class="card text-center stat-card">
                <div class="card-body">
                  <i :class="stat.icon" :style="stat.iconStyle" style="font-size: 24px;"></i>
                  <p class="small text-muted mb-1 mt-2">{{ stat.label }}</p>
                  <h4 class="mb-0">{{ stat.value }}</h4>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import AppNavbar from '@/components/layout/AppNavbar.vue'
import { createJobApplication, fetchJobApplications, fetchJobs } from '@/services/api'

export default {
  name: 'CandidateDashboard',
  components: { AppNavbar },
  data() {
    return {
      userName: 'Candidate',
      currentDate: new Date().toLocaleDateString(),
      profileCompleteness: 80,
      activeTab: 'recommended',
      tabs: [
        { id: 'recommended', label: 'Recommended Jobs' },
        { id: 'applications', label: 'My Applications' },
        { id: 'saved', label: 'Saved Jobs' }
      ],
      recommendedJobs: [],
      applications: [],
      savedJobs: [],
      stats: {
        activeApplications: 0,
        interviewsScheduled: 0,
        offersReceived: 0,
        savedJobs: 0
      },
      apiError: '',
      navLinks: [
        { label: 'Recommended Jobs', to: '/dashboard', active: true },
        { label: 'My Applications', to: '/dashboard' },
        { label: 'Saved Jobs', to: '/dashboard' }
      ]
    }
  },
  computed: {
    sideStats() {
      return [
        { label: 'Active Applications', value: this.stats.activeApplications, icon: 'bi bi-briefcase-fill text-primary' },
        { label: 'Interviews Scheduled', value: this.stats.interviewsScheduled, icon: 'bi bi-calendar-check text-success' },
        { label: 'Job Offers', value: this.stats.offersReceived, icon: 'bi bi-award text-warning' },
        { label: 'Saved Jobs', value: this.stats.savedJobs, icon: 'bi bi-bookmark text-secondary' }
      ]
    }
  },
  created() {
    this.loadDashboard()
  },
  methods: {
    async loadDashboard() {
      this.apiError = ''
      try {
        const [jobsResponse, applicationsResponse] = await Promise.all([
          fetchJobs({ page_size: 25 }),
          fetchJobApplications({ page_size: 50 })
        ])

        const jobs = jobsResponse?.results || []
        this.recommendedJobs = jobs.map((job) => ({
          id: job.id,
          title: job.title,
          company: job.company_name || 'Hiring company',
          location: job.location || 'Remote',
          type: job.extras?.employment_type || 'Full-time',
          description: job.description?.slice(0, 160) || 'No description provided',
          skills: job.required_skills || job.extras?.skills || [],
          salary: job.extras?.salary_range || 'Competitive',
          saved: false
        }))

        const applications = applicationsResponse?.results || []
        this.applications = applications.map((app) => ({
          id: app.id,
          title: jobs.find((job) => job.id === app.job)?.title || 'Applied role',
          company: jobs.find((job) => job.id === app.job)?.company_name || 'Company',
          location: jobs.find((job) => job.id === app.job)?.location || 'Location',
          appliedDate: app.created_at ? new Date(app.created_at).toLocaleDateString() : 'Recently',
          status: app.status || 'Pending'
        }))

        this.stats.activeApplications = this.applications.length
        this.stats.interviewsScheduled = applications.filter((app) => (app.status || '').toLowerCase().includes('interview')).length
        this.stats.offersReceived = applications.filter((app) => (app.status || '').toLowerCase().includes('offer')).length
        this.stats.savedJobs = this.savedJobs.length
      } catch (error) {
        console.error('Candidate dashboard load failed', error)
        this.apiError = 'Unable to load live job data right now.'
      }
    },
    handleLogout() {
      localStorage.removeItem('authToken')
      this.$router.push('/')
    },
    toggleSave(job) {
      job.saved = !job.saved
      if (job.saved && !this.savedJobs.find((j) => j.id === job.id)) {
        this.savedJobs.push(job)
      }
      if (!job.saved) {
        this.savedJobs = this.savedJobs.filter((j) => j.id !== job.id)
      }
      this.stats.savedJobs = this.savedJobs.length
    },
    unsaveJob(job) {
      this.savedJobs = this.savedJobs.filter((j) => j.id !== job.id)
      this.stats.savedJobs = this.savedJobs.length
    },
    async applyJob(job) {
      try {
        await createJobApplication({ job: job.id, cover_letter: 'Excited to apply via the portal.' })
        alert('Application submitted successfully!')
        this.loadDashboard()
      } catch (error) {
        console.error('Application failed', error)
        alert('Unable to submit application. Please try again once authenticated.')
      }
    },
    getStatusClass(status) {
      const normalized = (status || '').toLowerCase()
      if (normalized.includes('offer')) return 'bg-success'
      if (normalized.includes('interview')) return 'bg-info'
      if (normalized.includes('reject')) return 'bg-danger'
      return 'bg-secondary'
    }
  }
}
</script>

<style scoped>
.dashboard-page {
  min-height: 100vh;
  background-color: #f8f9fa;
}

.welcome-card {
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
}

.profile-placeholder {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background-color: #f1f3f5;
  display: flex;
  align-items: center;
  justify-content: center;
}

.card {
  border: none;
  border-radius: 12px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
}

.job-card {
  background-color: #fdfdfd;
  border-radius: 10px;
  border: 1px solid #e9ecef;
  padding: 16px;
}

.stat-card {
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.badge {
  border-radius: 14px;
}

.btn-dark {
  background-color: #343a40;
  border: none;
}

.btn-dark:hover {
  background-color: #1f252b;
}
</style>
