<template>
  <div class="dashboard-page">
    <!-- Header/Navbar -->
    <nav class="navbar navbar-expand-lg navbar-light bg-white border-bottom">
      <div class="container-fluid px-4">
        <router-link to="/" class="navbar-brand fw-bold">XYZ Hiring</router-link>
        
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span class="navbar-toggler-icon"></span>
        </button>
        
        <div class="collapse navbar-collapse" id="navbarNav">
          <ul class="navbar-nav ms-auto">
            <li class="nav-item">
              <a class="nav-link active" href="#" @click.prevent="activeTab = 'recommended'">
                Recommended Jobs
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" href="#" @click.prevent="activeTab = 'applications'">
                My Applications
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" href="#" @click.prevent="activeTab = 'saved'">
                Saved Jobs
              </a>
            </li>
            <li class="nav-item">
              <router-link to="/notifications" class="nav-link">
                Notifications
              </router-link>
            </li>
            <li class="nav-item dropdown">
              <a class="nav-link dropdown-toggle" href="#" id="profileDropdown" role="button" 
                 data-bs-toggle="dropdown" aria-expanded="false">
                {{ userName }}
              </a>
              <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="profileDropdown">
                <li><a class="dropdown-item" href="#">My Profile</a></li>
                <li><a class="dropdown-item" href="#">Settings</a></li>
                <li><hr class="dropdown-divider"></li>
                <li><a class="dropdown-item" href="#" @click="handleLogout">Logout</a></li>
              </ul>
            </li>
          </ul>
        </div>
      </div>
    </nav>

    <!-- Main Content -->
    <div class="container-fluid px-4 py-4">
      <div class="row">
        <!-- Left Column - Welcome & Stats -->
        <div class="col-lg-8 mb-4">
          <!-- Welcome Section -->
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

          <!-- Profile Completeness -->
          <div class="card mb-4">
            <div class="card-body">
              <h6 class="card-title mb-3">Profile Completeness</h6>
              <div class="progress mb-2" style="height: 8px;">
                <div class="progress-bar bg-dark" role="progressbar" 
                     :style="{width: profileCompleteness + '%'}" 
                     :aria-valuenow="profileCompleteness" aria-valuemin="0" aria-valuemax="100">
                </div>
              </div>
              <p class="text-muted small mb-2">{{ profileCompleteness }}%</p>
              <p class="small text-muted mb-2">Enhance your visibility to recruiters by completing your profile.</p>
              <a href="#" class="small text-primary">Add your portfolio</a>
            </div>
          </div>

          <!-- Tab Navigation -->
          <div class="card">
            <div class="card-header bg-white">
              <ul class="nav nav-tabs card-header-tabs">
                <li class="nav-item">
                  <a class="nav-link" :class="{active: activeTab === 'recommended'}" 
                     href="#" @click.prevent="activeTab = 'recommended'">
                    Recommended Jobs
                  </a>
                </li>
                <li class="nav-item">
                  <a class="nav-link" :class="{active: activeTab === 'applications'}" 
                     href="#" @click.prevent="activeTab = 'applications'">
                    My Applications
                  </a>
                </li>
                <li class="nav-item">
                  <a class="nav-link" :class="{active: activeTab === 'saved'}" 
                     href="#" @click.prevent="activeTab = 'saved'">
                    Saved Jobs
                  </a>
                </li>
              </ul>
            </div>

            <div class="card-body">
              <!-- Recommended Jobs Tab -->
              <div v-if="activeTab === 'recommended'">
                <div v-for="job in recommendedJobs" :key="job.id" class="job-card mb-3">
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
                        <span v-for="skill in job.skills" :key="skill" 
                              class="badge bg-secondary me-1 mb-1">{{ skill }}</span>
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

              <!-- My Applications Tab -->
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

              <!-- Saved Jobs Tab -->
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

        <!-- Right Column - Stats Cards -->
        <div class="col-lg-4">
          <div class="row g-3">
            <!-- Active Applications -->
            <div class="col-6">
              <div class="card text-center stat-card">
                <div class="card-body">
                  <i class="bi bi-briefcase-fill text-primary" style="font-size: 24px;"></i>
                  <p class="small text-muted mb-1 mt-2">Active Applications</p>
                  <h4 class="mb-0">{{ stats.activeApplications }}</h4>
                </div>
              </div>
            </div>

            <!-- Interviews Scheduled -->
            <div class="col-6">
              <div class="card text-center stat-card">
                <div class="card-body">
                  <i class="bi bi-calendar-check text-success" style="font-size: 24px;"></i>
                  <p class="small text-muted mb-1 mt-2">Interviews Scheduled</p>
                  <h4 class="mb-0">{{ stats.interviewsScheduled }}</h4>
                </div>
              </div>
            </div>

            <!-- Job Offers -->
            <div class="col-6">
              <div class="card text-center stat-card">
                <div class="card-body">
                  <i class="bi bi-trophy-fill text-warning" style="font-size: 24px;"></i>
                  <p class="small text-muted mb-1 mt-2">Job Offers</p>
                  <h4 class="mb-0">{{ stats.jobOffers }}</h4>
                </div>
              </div>
            </div>

            <!-- Saved Jobs -->
            <div class="col-6">
              <div class="card text-center stat-card">
                <div class="card-body">
                  <i class="bi bi-heart-fill text-danger" style="font-size: 24px;"></i>
                  <p class="small text-muted mb-1 mt-2">Saved Jobs</p>
                  <h4 class="mb-0">{{ stats.savedJobs }}</h4>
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
import { fetchMyProfile } from '@/services/api'

export default {
  name: 'CandidateDashboard',
  data() {
    return {
      userName: 'Loading profile...',
      currentDate: 'Wednesday, October 15',
      profileCompleteness: 80,
      activeTab: 'recommended',
      stats: {
        activeApplications: 7,
        interviewsScheduled: 2,
        jobOffers: 1,
        savedJobs: 12
      },
      recommendedJobs: [
        {
          id: 1,
          title: 'Senior Frontend Developer (React)',
          company: 'Tech Solutions Inc.',
          location: 'Remote',
          type: 'Full-time',
          description: 'Seeking an experienced Senior Frontend Developer with a strong background in React, TypeScript, and modern web development practices...',
          skills: ['React', 'TypeScript', 'JavaScript', 'Redux', 'GraphQL'],
          salary: '$120k - $150k/year',
          saved: false
        },
        {
          id: 2,
          title: 'Data Scientist - AI/ML Focus',
          company: 'Innovate AI Labs',
          location: 'New York, NY',
          type: 'Hybrid',
          description: 'Join our cutting-edge AI research team. We are looking for a Data Scientist with expertise in machine learning, statistical modeling...',
          skills: ['Python', 'Machine Learning', 'Data Analysis', 'SQL', 'Deep Learning'],
          salary: '$130k - $160k/year',
          saved: false
        },
        {
          id: 3,
          title: 'Product Manager (SaaS)',
          company: 'GrowthTrack Software',
          location: 'San Francisco, CA',
          type: 'Full-time',
          description: 'Lead the product lifecycle from conception to launch for our flagship SaaS solution. Develop roadmap, strategy, and features...',
          skills: ['Product Management', 'SaaS', 'Agile', 'Roadmap', 'UX/UI'],
          salary: '$110k - $140k/year',
          saved: false
        },
        {
          id: 4,
          title: 'UX/UI Designer',
          company: 'CreativeFlow Agency',
          location: 'Remote',
          type: 'Full-time',
          description: 'Design intuitive and engaging user experiences for various client projects. Must have demonstrable experience in wireframing...',
          skills: ['UX Design', 'UI Design', 'Figma', 'User Research', 'Prototyping'],
          salary: '$80 - $90/hour',
          saved: false
        }
      ],
      applications: [],
      savedJobs: []
    }
  },
  mounted() {
    // Set current date
    const options = { weekday: 'long', month: 'long', day: 'numeric' }
    this.currentDate = new Date().toLocaleDateString('en-US', options)

    this.loadUserProfile()
  },
  methods: {
    async loadUserProfile() {
      try {
        const profile = await fetchMyProfile()
        const user = profile.user || {}
        const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ').trim()

        if (fullName) {
          this.userName = fullName
          return
        }

        if (user.username) {
          this.userName = user.username
          return
        }

        if (user.email) {
          this.userName = user.email.split('@')[0]
          return
        }
      } catch (error) {
        console.error('Unable to load user profile', error)
      }

      // Fallback to any locally stored identifier
      const fallbackEmail = localStorage.getItem('userEmail')
      this.userName = fallbackEmail
        ? fallbackEmail.split('@')[0].replace('.', ' ').split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
        : 'Candidate'
    },

    toggleSave(job) {
      job.saved = !job.saved
      if (job.saved) {
        this.savedJobs.push({...job})
        this.stats.savedJobs++
      } else {
        this.savedJobs = this.savedJobs.filter(j => j.id !== job.id)
        this.stats.savedJobs--
      }
    },
    
    applyJob(job) {
      if (this.applications.find(app => app.id === job.id)) {
        alert('❌ You have already applied to this job!')
        return
      }
      
      const application = {
        id: job.id,
        title: job.title,
        company: job.company,
        location: job.location,
        appliedDate: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        status: 'Under Review'
      }
      
      this.applications.push(application)
      this.stats.activeApplications++
      
      alert(`✅ Application submitted successfully!\n\nYou have applied for ${job.title} at ${job.company}.\n\nWe'll notify you once the recruiter reviews your application.`)
    },
    
    unsaveJob(job) {
      this.savedJobs = this.savedJobs.filter(j => j.id !== job.id)
      this.stats.savedJobs--
      
      // Also update in recommended jobs
      const recommendedJob = this.recommendedJobs.find(j => j.id === job.id)
      if (recommendedJob) {
        recommendedJob.saved = false
      }
    },
    
    getStatusClass(status) {
      const statusClasses = {
        'Under Review': 'bg-warning',
        'Interview Scheduled': 'bg-info',
        'Accepted': 'bg-success',
        'Rejected': 'bg-danger'
      }
      return statusClasses[status] || 'bg-secondary'
    },
    
    handleLogout() {
      if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('userEmail')
        this.$router.push('/')
      }
    }
  }
}
</script>

<style scoped>
.dashboard-page {
  min-height: 100vh;
  background-color: #f8f9fa;
}

.navbar {
  box-shadow: 0 2px 4px rgba(0,0,0,0.08);
}

.welcome-card {
  border: none;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}

.profile-placeholder {
  width: 80px;
  height: 80px;
  background-color: #f0f0f0;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-card {
  border: none;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  transition: transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.12);
}

.job-card {
  padding: 20px;
  background: #fff;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  transition: box-shadow 0.2s;
}

.job-card:hover {
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.progress {
  background-color: #e9ecef;
}

.badge {
  font-weight: 500;
  padding: 4px 10px;
}

.nav-tabs .nav-link {
  border: none;
  color: #6c757d;
  font-weight: 500;
}

.nav-tabs .nav-link.active {
  color: #000;
  border-bottom: 2px solid #000;
}

.card {
  border: none;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}

@media (max-width: 768px) {
  .container-fluid {
    padding: 10px;
  }
}
</style>
