<template>
  <div class="admin-page">
    <app-navbar
      brand-label="XYZ Hiring - Admin Portal"
      :links="navLinks"
      :user-name="userName"
      profile-route="/admin_dashboard"
      settings-route="/admin_dashboard/system_access"
      @logout="handleLogout"
    />

    <div class="container mt-4 mb-5">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 class="fw-bold">IT Administrator Dashboard</h3>
          <p class="text-muted mb-0">Manage new hire provisioning and system access</p>
        </div>
        <small class="text-muted">⏱ Last updated: {{ lastUpdated }}</small>
      </div>

      <div v-if="apiError" class="alert alert-warning" role="alert">{{ apiError }}</div>

      <!-- Dashboard Overview Cards -->
      <div class="row text-center mb-5">
        <div class="col-md-3 mb-3">
          <div class="card shadow-sm p-3">
            <h5 class="fw-bold">Pending Provisions</h5>
            <h2 class="text-warning">{{ pendingProvisions }}</h2>
            <p class="text-muted mb-0">awaiting setup</p>
            <small class="text-warning">Action required</small>
          </div>
        </div>

        <div class="col-md-3 mb-3">
          <div class="card shadow-sm p-3">
            <h5 class="fw-bold">Active Employees</h5>
            <h2>{{ activeEmployees }}</h2>
            <p class="text-muted mb-0">with system access</p>
            <small class="text-success">+{{ newHiresThisMonth }} this month</small>
          </div>
        </div>

        <div class="col-md-3 mb-3">
          <div class="card shadow-sm p-3">
            <h5 class="fw-bold">Hardware Assigned</h5>
            <h2>{{ hardwareAssigned }}</h2>
            <p class="text-muted mb-0">devices deployed</p>
            <small class="text-muted">{{ hardwareAvailable }} available</small>
          </div>
        </div>

        <div class="col-md-3 mb-3">
          <div class="card shadow-sm p-3">
            <h5 class="fw-bold">Access Requests</h5>
            <h2 class="text-info">{{ accessRequests }}</h2>
            <p class="text-muted mb-0">pending approval</p>
            <small class="text-info">Review needed</small>
          </div>
        </div>
      </div>

      <!-- New Hire Notifications Section -->
      <div class="card mb-4">
        <div class="card-header bg-white d-flex justify-content-between align-items-center">
          <h5 class="mb-0 fw-bold">New Hire Notifications</h5>
          <span class="badge bg-warning text-dark">{{ newHireNotifications.length }} Pending</span>
        </div>
        <div class="card-body">
          <p class="text-muted mb-3">
            You will be notified when a new candidate is hired. Provision their accounts and grant system access.
          </p>

          <div v-if="newHireNotifications.length === 0" class="text-center py-4">
            <p class="text-muted mb-0">No pending new hire notifications</p>
          </div>

          <div v-else class="table-responsive">
            <table class="table table-hover align-middle">
              <thead class="table-light">
                <tr>
                  <th>Employee Name</th>
                  <th>Position</th>
                  <th>Department</th>
                  <th>Start Date</th>
                  <th>Notification Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(hire, index) in newHireNotifications" :key="index">
                  <td class="fw-semibold">{{ hire.name }}</td>
                  <td>{{ hire.position }}</td>
                  <td>{{ hire.department }}</td>
                  <td>{{ hire.startDate }}</td>
                  <td>{{ hire.notificationDate }}</td>
                  <td>
                    <span
                      class="badge px-3 py-2"
                      :class="{
                        'bg-warning text-dark': hire.status === 'Pending',
                        'bg-success': hire.status === 'Provisioned',
                        'bg-info': hire.status === 'In Progress'
                      }"
                    >
                      {{ hire.status }}
                    </span>
                  </td>
                  <td>
                    <button
                      v-if="hire.status === 'Pending'"
                      class="btn btn-sm btn-dark me-2"
                      @click="provisionAccount(hire)"
                    >
                      Provision
                    </button>
                    <button
                      class="btn btn-sm btn-outline-secondary"
                      @click="viewDetails(hire)"
                    >
                      Details
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Account Provisioning Section -->
      <div class="card mb-4">
        <div class="card-header bg-white">
          <h5 class="mb-0 fw-bold">Account Provisioning Tasks</h5>
        </div>
        <div class="card-body">
          <div class="row">
            <div class="col-md-6 mb-3" v-for="task in provisioningTasks" :key="task.title">
              <div class="provision-task-card p-3 border rounded">
                <div class="d-flex justify-content-between align-items-start mb-2">
                  <h6 class="fw-semibold">{{ task.title }}</h6>
                  <span class="badge bg-secondary">{{ task.count }}</span>
                </div>
                <p class="text-muted small mb-2">{{ task.description }}</p>
                <button class="btn btn-sm btn-outline-dark" @click="task.action">
                  {{ task.cta }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Activity Log -->
      <div class="card">
        <div class="card-header bg-white">
          <h5 class="mb-0 fw-bold">Recent Activity</h5>
        </div>
        <div class="card-body">
          <div class="activity-log">
            <div v-for="(activity, index) in recentActivity" :key="index" class="activity-item mb-3 pb-3 border-bottom">
              <div class="d-flex justify-content-between">
                <div>
                  <p class="mb-1">
                    <span class="fw-semibold">{{ activity.action }}</span>
                  </p>
                  <p class="text-muted small mb-0">{{ activity.description }}</p>
                </div>
                <small class="text-muted">{{ activity.timestamp }}</small>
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
import { fetchCandidateProfiles, fetchJobApplications, fetchJobs, updateJobApplication } from '@/services/api'

export default {
  name: 'AdminDashboard',
  components: { AppNavbar },
  data() {
    return {
      apiError: '',
      userName: 'Admin',
      lastUpdated: 'Just now',
      navLinks: [
        { label: 'Dashboard', to: '/admin_dashboard', active: true },
        { label: 'System Access', to: '/admin_dashboard/system_access' },
        { label: 'Hardware', to: '/admin_dashboard' }
      ],
      pendingProvisions: 0,
      activeEmployees: 0,
      newHiresThisMonth: 0,
      hardwareAssigned: 0,
      hardwareAvailable: 0,
      accessRequests: 0,
      pendingAccounts: 0,
      pendingAccessGrants: 0,
      pendingHardware: 0,
      pendingSecurity: 0,
      newHireNotifications: [],
      recentActivity: []
    }
  },
  computed: {
    provisioningTasks() {
      return [
        {
          title: 'Create User Accounts',
          count: this.pendingAccounts,
          description: 'Set up email, credentials, and basic access for new hires',
          action: this.manageAccounts,
          cta: 'Manage Accounts'
        },
        {
          title: 'Grant System Access',
          count: this.pendingAccessGrants,
          description: 'Assign role-based permissions and application access',
          action: this.manageAccess,
          cta: 'Manage Access'
        },
        {
          title: 'Hardware Assignment',
          count: this.pendingHardware,
          description: 'Allocate laptops, monitors, and other equipment',
          action: this.manageHardware,
          cta: 'Manage Hardware'
        },
        {
          title: 'Security Setup',
          count: this.pendingSecurity,
          description: 'Configure VPN, 2FA, and security protocols',
          action: this.manageSecurity,
          cta: 'Manage Security'
        }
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
        const [profiles, jobs, applications] = await Promise.all([
          fetchCandidateProfiles({ page_size: 50 }),
          fetchJobs({ page_size: 50 }),
          fetchJobApplications({ page_size: 100 })
        ])

        const candidateResults = profiles?.results || []
        const jobResults = jobs?.results || []
        const applicationResults = applications?.results || []

        const hiredApplications = applicationResults.filter((app) =>
          (app.status || '').toLowerCase().includes('hire')
        )

        const pendingApplications = applicationResults.filter((app) =>
          ['pending', 'in_review', 'review'].includes((app.status || '').toLowerCase())
        )

        this.pendingProvisions = hiredApplications.length
        this.activeEmployees = profiles?.count || candidateResults.length
        this.accessRequests = pendingApplications.length
        this.newHiresThisMonth = hiredApplications.length

        const issuedDevices = candidateResults.reduce((total, profile) => {
          return total + (profile.extras?.devices_issued || 0)
        }, 0)

        this.hardwareAssigned = issuedDevices || candidateResults.length
        this.hardwareAvailable = Math.max(0, (profiles?.count || candidateResults.length) * 2 - this.hardwareAssigned)

        this.pendingAccounts = hiredApplications.length
        this.pendingAccessGrants = pendingApplications.length
        this.pendingHardware = Math.max(0, hiredApplications.length - issuedDevices)
        this.pendingSecurity = pendingApplications.length

        this.newHireNotifications = hiredApplications.map((hire) => {
          const job = jobResults.find((jobItem) => jobItem.id === hire.job) || {}
          return {
            id: hire.id,
            name: hire.candidate_profile?.user?.username || hire.extras?.candidate_name || 'New hire',
            position: job.title || 'Position assigned',
            department: job.department || hire.extras?.department || 'General',
            startDate: hire.extras?.start_date || 'TBD',
            notificationDate: hire.extras?.created_at || new Date().toLocaleDateString(),
            status: hire.status || 'Pending'
          }
        })

        this.recentActivity = applicationResults.slice(0, 5).map((app) => ({
          action: app.status || 'Application update',
          description: `${app.candidate_profile?.user?.username || 'Candidate'} for ${jobResults.find((j) => j.id === app.job)?.title || 'a role'}`,
          timestamp: app.extras?.updated_at || 'Just now'
        }))

        this.lastUpdated = new Date().toLocaleString()
      } catch (error) {
        console.error('Admin dashboard load failed', error)
        this.apiError = 'Unable to refresh admin data. Please ensure the backend is reachable.'
      }
    },
    handleLogout() {
      localStorage.removeItem('authToken')
      this.$router.push('/')
    },
    provisionAccount(hire) {
      updateJobApplication(hire.id, { status: 'Provisioned', extras: { provisioned_by: this.userName } })
        .then(() => this.loadDashboard())
        .catch((error) => {
          console.error('Provisioning failed', error)
          alert('Unable to update provisioning status. Please retry when the API is available.')
        })
    },
    viewDetails(hire) {
      alert(`Employee Details:\n\nName: ${hire.name}\nPosition: ${hire.position}\nDepartment: ${hire.department}\nStart Date: ${hire.startDate}\nStatus: ${hire.status}`)
    },
    manageAccounts() {
      this.$router.push('/admin_dashboard/system_access')
    },
    manageAccess() {
      this.$router.push('/admin_dashboard/system_access')
    },
    manageHardware() {
      alert('Opening hardware inventory...')
    },
    manageSecurity() {
      alert('Opening security configuration...')
    }
  }
}
</script>

<style scoped>
.admin-page {
  min-height: 100vh;
  background-color: #f8f9fa;
}

.card {
  border: none;
  border-radius: 12px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.08);
}

.card-header {
  border-bottom: 1px solid #e9ecef;
  padding: 1rem 1.25rem;
}

.badge {
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 500;
}

.table th {
  font-weight: 600;
  font-size: 0.9rem;
}

.table td {
  vertical-align: middle;
  font-size: 0.95rem;
}

h2 {
  font-weight: 700;
  font-size: 2.5rem;
}

h5 {
  font-size: 1.1rem;
}

h6 {
  font-size: 1rem;
}

.provision-task-card {
  background-color: #f8f9fa;
  transition: all 0.3s ease;
}

.provision-task-card:hover {
  background-color: #e9ecef;
  transform: translateY(-2px);
}

.activity-item:last-child {
  border-bottom: none !important;
}

.btn {
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.btn-dark {
  background-color: #495057;
  border: none;
}

.btn-dark:hover {
  background-color: #343a40;
}

.btn-outline-dark:hover {
  background-color: #495057;
  color: white;
}

.btn-outline-secondary:hover {
  background-color: #6c757d;
  color: white;
}

small {
  font-size: 0.85rem;
}

@media (max-width: 768px) {
  .card-body {
    padding: 1rem;
  }

  h2 {
    font-size: 2rem;
  }
}
</style>
