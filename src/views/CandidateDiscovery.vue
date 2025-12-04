<template>
  <div>
    <app-navbar
      brand-label="XYZ Hiring"
      :links="navLinks"
      :user-name="'Recruiter'"
      profile-route="/dashboard"
      @logout="handleLogout"
    />

    <div class="container mt-5 mb-5">
    <!-- Header -->
    <div class="text-center mb-4">
      <h3 class="fw-bold">Smart Candidate Discovery</h3>
      <input
        type="text"
        class="form-control search-box mx-auto mt-3"
        placeholder="Filter a job description or some keywords..."
      />
      <div class="filter-tags mt-3">
        <button class="btn tag-btn">Can join immediately</button>
        <button class="btn tag-btn">≤ 15 days notice</button>
        <button class="btn tag-btn">> 30 days notice</button>
        <button class="btn tag-btn">Remote Friendly</button>
      </div>
    </div>

    <!-- Dashboard Overview -->
    <div class="row text-center mb-5">
      <div class="col-md-4 mb-3">
        <h5 class="fw-semibold">Total Candidates</h5>
        <h2>{{ dashboard.total }}</h2>
        <small class="text-muted">Across all profiles</small>
      </div>
      <div class="col-md-4 mb-3">
        <h5 class="fw-semibold">Listed on this page</h5>
        <h2>{{ dashboard.visible }}</h2>
        <small class="text-muted">Current page results</small>
      </div>
      <div class="col-md-4 mb-3">
        <h5 class="fw-semibold">With experience data</h5>
        <h2>{{ dashboard.withExperience }}</h2>
        <small class="text-muted">Profiles providing years of experience</small>
      </div>
    </div>

    <!-- Candidate Results -->
    <h5 class="fw-bold mb-4">Candidate Results - {{ jobTitle }}</h5>
    <div v-if="apiError" class="alert alert-warning" role="alert">
      {{ apiError }}
    </div>
    <div class="row g-4">
      <div class="col-md-4" v-for="(candidate, index) in candidates" :key="candidate.id || index">
        <router-link :to="`/candidate/${candidate.id || candidate.name}`" class="text-decoration-none text-dark">
          <div class="card shadow-sm p-3 candidate-card">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <h6 class="fw-bold mb-0">{{ candidate.name }}</h6>
              <span class="badge bg-secondary">{{ candidate.match }}% Match</span>
            </div>
            <p class="text-muted mb-2">{{ candidate.role }}</p>

            <div class="mb-2">
              <span v-for="(tag, tIndex) in candidate.tags" :key="tIndex" class="badge rounded-pill bg-light text-dark me-1">
                {{ tag }}
              </span>
            </div>

            <ul class="list-unstyled small text-muted mb-3">
              <li>Experience: {{ candidate.experience }}</li>
              <li>Notice: {{ candidate.notice }}</li>
              <li>Culture Fit: {{ candidate.culture }}</li>
            </ul>

            <button class="btn shortlist-btn w-100">Shortlist</button>
          </div>
        </router-link>
      </div>
    </div>

      <!-- Load More -->
      <div class="text-center mt-4">
        <button class="btn load-more-btn" @click="loadCandidates">Reload Candidates</button>
      </div>
    </div>
  </div>
</template>

<script>
import { fetchCandidateProfiles } from '@/services/api'
import AppNavbar from '@/components/layout/AppNavbar.vue'

export default {
  name: "SmartDiscovery",
  components: { AppNavbar },
  props: ["jobTitle"],
  data() {
    return {
      navLinks: [
        { label: 'Discovery', to: `/candidates/${this.jobTitle || ''}`, active: true },
        { label: 'Dashboard', to: '/dashboard' }
      ],
      apiError: '',
      dashboard: {
        total: 0,
        visible: 0,
        withExperience: 0,
      },
      candidates: []
    };
  },
  created() {
    this.loadCandidates()
  },
  methods: {
    handleLogout() {
      localStorage.removeItem('authToken')
      this.$router.push('/')
    },
    async loadCandidates() {
      this.apiError = ''
      this.candidates = []
      try {
        const response = await fetchCandidateProfiles()
        const results = response?.results || []

        this.dashboard.total = response?.count ?? results.length
        this.dashboard.visible = results.length
        this.dashboard.withExperience = results.filter((profile) => profile.years_experience !== undefined && profile.years_experience !== null && profile.years_experience !== '').length

        this.candidates = results.map((profile) => {
          const years = profile.years_experience
          return {
            id: profile.id,
            name: profile.user?.username || `Candidate #${profile.id}`,
            role: profile.headline || 'Candidate profile',
            match: profile.extras?.match_score ?? 100,
            tags: [profile.location || 'Location not set', profile.extras?.primary_skill].filter(Boolean),
            experience: years ? `${years} years` : 'Experience not provided',
            notice: profile.notice_period_days ? `${profile.notice_period_days} days notice` : 'Notice period unknown',
            culture: profile.extras?.culture_fit ?? 'Fit not provided'
          }
        })
      } catch (error) {
        console.error('Failed to load candidates', error)
        this.apiError = 'Unable to load candidates right now. Please verify the backend is reachable.'
      }
    }
  }
};
</script>

<style scoped>
.search-box {
  width: 400px;
  max-width: 90%;
  border-radius: 30px;
  padding: 10px 20px;
  border: 1px solid #ced4da;
  font-size: 0.95rem;
}

.filter-tags .tag-btn {
  background-color: #f8f9fa;
  color: #6c757d;
  border: none;
  border-radius: 30px;
  margin: 5px;
  padding: 6px 14px;
  font-size: 0.85rem;
}

.candidate-card {
  border-radius: 12px;
  transition: 0.3s;
}

.candidate-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08);
}

.shortlist-btn {
  background-color: #6c757d;
  color: white;
  border-radius: 8px;
  transition: 0.3s;
}

.shortlist-btn:hover {
  background-color: #5a5a5a;
}

.load-more-btn {
  background-color: #5a5a5a;
  color: white;
  border-radius: 8px;
  padding: 10px 25px;
}

.load-more-btn:hover {
  background-color: #444;
}
</style>
