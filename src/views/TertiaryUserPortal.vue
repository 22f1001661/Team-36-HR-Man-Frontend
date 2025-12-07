<template>
  <div class="portal-page">
    <!-- Header -->
    <nav class="navbar bg-white border-bottom px-4 py-3">
      <div class="container-fluid">
        <span class="navbar-brand mb-0 h4">XYZ Hiring - Tertiary User Portal</span>
        <router-link to="/" class="btn btn-sm btn-outline-secondary">Back to Login</router-link>
      </div>
    </nav>

    <!-- Main Content -->
    <div class="content-wrapper">
      <div class="container">
        <!-- Welcome Header -->
        <div class="text-center mb-5">
          <h1 class="display-5 fw-bold mb-2">Tertiary User Access Portal</h1>
          <p class="text-muted">Select your role to access the appropriate dashboard</p>
        </div>

        <!-- User Role Cards -->
        <div class="row justify-content-center g-4">
          <!-- IT/Security Administrator -->
          <div class="col-md-5">
            <div class="role-card">
              <div class="role-icon mb-3">
                <i class="bi bi-shield-lock" style="font-size: 3rem; color: #495057;"></i>
              </div>
              <h4 class="fw-bold mb-2">IT/Security Administrator</h4>
              <p class="text-muted mb-4">
                Manage new hire provisioning, system access, and hardware allocation
              </p>
              <ul class="feature-list text-start mb-4">
                <li>View new hire notifications</li>
                <li>Provision employee accounts</li>
                <li>Grant system access</li>
                <li>Manage hardware assignments</li>
                <li>Configure security settings</li>
              </ul>
              <router-link to="/admin_dashboard" class="btn btn-dark w-100">
                Access Admin Dashboard
              </router-link>
            </div>
          </div>

          <!-- Interview Panel Member -->
          <div class="col-md-5">
            <div class="role-card">
              <div class="role-icon mb-3">
                <i class="bi bi-clipboard-check" style="font-size: 3rem; color: #495057;"></i>
              </div>
              <h4 class="fw-bold mb-2">Interview Panel Member</h4>
              <p class="text-muted mb-4">
                Submit structured feedback and evaluations for interviewed candidates
              </p>
              <ul class="feature-list text-start mb-4">
                <li>Access interview assignments</li>
                <li>Submit structured feedback</li>
                <li>Rate candidate performance</li>
                <li>Provide hiring recommendations</li>
                <li>Track submitted evaluations</li>
              </ul>
              <router-link to="/interviewer_dashboard" class="btn btn-dark w-100">
                View My Interview Schedule
              </router-link>
            </div>
          </div>
        </div>

        <!-- Info Section -->
        <div class="row justify-content-center mt-5">
          <div class="col-md-10">
            <div class="alert alert-info" role="alert">
              <h5 class="alert-heading">About Tertiary Users</h5>
              <p class="mb-0">
                Tertiary users are individuals outside the direct operational loop who play crucial supporting roles 
                in the hiring process. They receive notifications and provide essential services to ensure smooth 
                onboarding and comprehensive candidate evaluation.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "TertiaryUserPortal"
};
</script>

<style scoped>
.portal-page {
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

.role-card {
  background: white;
  border-radius: 12px;
  padding: 40px 30px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  border: 1px solid #e0e0e0;
  text-align: center;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  height: 100%;
}

.role-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0,0,0,0.15);
}

.role-icon {
  display: flex;
  justify-content: center;
  align-items: center;
}

.feature-list {
  list-style: none;
  padding-left: 0;
}

.feature-list li {
  padding: 8px 0;
  color: #6c757d;
  position: relative;
  padding-left: 25px;
}

.feature-list li::before {
  content: "✓";
  position: absolute;
  left: 0;
  color: #495057;
  font-weight: bold;
}

.btn-dark {
  background-color: #495057;
  border: none;
  padding: 12px;
  font-weight: 500;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.btn-dark:hover {
  background-color: #343a40;
}

.btn-outline-secondary {
  border-radius: 6px;
}

.alert-info {
  border-radius: 8px;
  border-left: 4px solid #0dcaf0;
}

h1 {
  color: #333;
}

h4 {
  color: #333;
  font-weight: 600;
}

@media (max-width: 768px) {
  .role-card {
    padding: 30px 20px;
  }
  
  .content-wrapper {
    padding: 20px 10px;
  }
}
</style>
