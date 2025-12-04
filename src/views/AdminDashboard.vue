<template>
  <div class="admin-page">
    <!-- Header/Navbar -->
    <nav class="navbar navbar-expand-lg navbar-light bg-white border-bottom">
      <div class="container-fluid px-4">
        <span class="navbar-brand fw-bold">XYZ Hiring - Admin Portal</span>
        
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span class="navbar-toggler-icon"></span>
        </button>
        
        <div class="collapse navbar-collapse" id="navbarNav">
          <ul class="navbar-nav ms-auto">
            <li class="nav-item">
              <a class="nav-link active" href="#">Dashboard</a>
            </li>
            <li class="nav-item">
              <router-link class="nav-link" to="/admin_dashboard/system_access">System Access</router-link>
            </li>
            <li class="nav-item">
              <a class="nav-link" href="#">Hardware Management</a>
            </li>
            <li class="nav-item dropdown">
              <a class="nav-link dropdown-toggle" href="#" id="adminDropdown" role="button" 
                 data-bs-toggle="dropdown" aria-expanded="false">
                Admin
              </a>
              <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="adminDropdown">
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
    <div class="container mt-4 mb-5">
      <!-- Header -->
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 class="fw-bold">IT Administrator Dashboard</h3>
          <p class="text-muted mb-0">Manage new hire provisioning and system access</p>
        </div>
        <small class="text-muted">⏱ Last updated: Just now</small>
      </div>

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
            <p class="text-muted">No pending new hire notifications</p>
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
            <div class="col-md-6 mb-3">
              <div class="provision-task-card p-3 border rounded">
                <div class="d-flex justify-content-between align-items-start mb-2">
                  <h6 class="fw-semibold">Create User Accounts</h6>
                  <span class="badge bg-secondary">{{ pendingAccounts }}</span>
                </div>
                <p class="text-muted small mb-2">Set up email, credentials, and basic access for new hires</p>
                <button class="btn btn-sm btn-outline-dark" @click="manageAccounts">
                  Manage Accounts
                </button>
              </div>
            </div>

            <div class="col-md-6 mb-3">
              <div class="provision-task-card p-3 border rounded">
                <div class="d-flex justify-content-between align-items-start mb-2">
                  <h6 class="fw-semibold">Grant System Access</h6>
                  <span class="badge bg-secondary">{{ pendingAccessGrants }}</span>
                </div>
                <p class="text-muted small mb-2">Assign role-based permissions and application access</p>
                <button class="btn btn-sm btn-outline-dark" @click="manageAccess">
                  Manage Access
                </button>
              </div>
            </div>

            <div class="col-md-6 mb-3">
              <div class="provision-task-card p-3 border rounded">
                <div class="d-flex justify-content-between align-items-start mb-2">
                  <h6 class="fw-semibold">Hardware Assignment</h6>
                  <span class="badge bg-secondary">{{ pendingHardware }}</span>
                </div>
                <p class="text-muted small mb-2">Allocate laptops, monitors, and other equipment</p>
                <button class="btn btn-sm btn-outline-dark" @click="manageHardware">
                  Manage Hardware
                </button>
              </div>
            </div>

            <div class="col-md-6 mb-3">
              <div class="provision-task-card p-3 border rounded">
                <div class="d-flex justify-content-between align-items-start mb-2">
                  <h6 class="fw-semibold">Security Setup</h6>
                  <span class="badge bg-secondary">{{ pendingSecurity }}</span>
                </div>
                <p class="text-muted small mb-2">Configure VPN, 2FA, and security protocols</p>
                <button class="btn btn-sm btn-outline-dark" @click="manageSecurity">
                  Manage Security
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
export default {
  name: "AdminDashboard",
  data() {
    return {
      // Dashboard stats
      pendingProvisions: 5,
      activeEmployees: 247,
      newHiresThisMonth: 8,
      hardwareAssigned: 235,
      hardwareAvailable: 12,
      accessRequests: 3,
      
      // Task counts
      pendingAccounts: 5,
      pendingAccessGrants: 4,
      pendingHardware: 3,
      pendingSecurity: 5,

      // New hire notifications (placeholder data)
      newHireNotifications: [
        {
          name: "Sarah Johnson",
          position: "Senior Software Engineer",
          department: "Engineering",
          startDate: "2024-11-15",
          notificationDate: "2024-11-04",
          status: "Pending"
        },
        {
          name: "Michael Chen",
          position: "Product Manager",
          department: "Product",
          startDate: "2024-11-18",
          notificationDate: "2024-11-03",
          status: "Pending"
        },
        {
          name: "Emily Rodriguez",
          position: "UX Designer",
          department: "Design",
          startDate: "2024-11-12",
          notificationDate: "2024-11-02",
          status: "In Progress"
        },
        {
          name: "David Kim",
          position: "Data Scientist",
          department: "Analytics",
          startDate: "2024-11-20",
          notificationDate: "2024-11-01",
          status: "Pending"
        },
        {
          name: "Jessica Martinez",
          position: "Marketing Specialist",
          department: "Marketing",
          startDate: "2024-11-10",
          notificationDate: "2024-10-30",
          status: "Provisioned"
        }
      ],

      // Recent activity log
      recentActivity: [
        {
          action: "Account Provisioned",
          description: "Created user account for Jessica Martinez (Marketing)",
          timestamp: "2 hours ago"
        },
        {
          action: "Hardware Assigned",
          description: "MacBook Pro assigned to John Smith (Engineering)",
          timestamp: "5 hours ago"
        },
        {
          action: "Access Granted",
          description: "System access granted to Lisa Wang (Sales)",
          timestamp: "1 day ago"
        },
        {
          action: "Security Setup Complete",
          description: "VPN and 2FA configured for Tom Anderson (Finance)",
          timestamp: "1 day ago"
        },
        {
          action: "New Hire Notification",
          description: "Received notification for Sarah Johnson (Engineering)",
          timestamp: "2 days ago"
        }
      ]
    };
  },
  methods: {
    provisionAccount(hire) {
      console.log("Provisioning account for:", hire.name);
      alert(`Starting provisioning process for ${hire.name}\n\nThis will:\n- Create user account\n- Grant system access\n- Assign hardware\n- Configure security settings`);
      
      // Update status (placeholder)
      hire.status = "In Progress";
    },
    
    viewDetails(hire) {
      console.log("Viewing details for:", hire);
      alert(`Employee Details:\n\nName: ${hire.name}\nPosition: ${hire.position}\nDepartment: ${hire.department}\nStart Date: ${hire.startDate}\nStatus: ${hire.status}`);
    },
    
    manageAccounts() {
      alert("Opening Account Management Interface...\n\n[Placeholder: This would open the account creation workflow]");
    },
    
    manageAccess() {
      alert("Opening Access Management Interface...\n\n[Placeholder: This would open the role-based access control panel]");
    },
    
    manageHardware() {
      alert("Opening Hardware Management Interface...\n\n[Placeholder: This would open the hardware inventory and assignment system]");
    },
    
    manageSecurity() {
      alert("Opening Security Setup Interface...\n\n[Placeholder: This would open the security configuration panel]");
    },
    
    handleLogout() {
      console.log("Admin logout");
      alert("Logging out...");
      this.$router.push("/");
    }
  }
};
</script>

<style scoped>
.admin-page {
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
