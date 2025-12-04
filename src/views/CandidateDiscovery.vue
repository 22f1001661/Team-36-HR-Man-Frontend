<template>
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
        <small class="text-muted">+15% this month</small>
      </div>
      <div class="col-md-4 mb-3">
        <h5 class="fw-semibold">Shortlisted</h5>
        <h2>{{ dashboard.shortlisted }}</h2>
        <small class="text-muted">+5% this week</small>
      </div>
      <div class="col-md-4 mb-3">
        <h5 class="fw-semibold">New Candidates</h5>
        <h2>{{ dashboard.new }}</h2>
        <small class="text-muted">last 7 days</small>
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
      <button class="btn load-more-btn">Load More Candidates</button>
    </div>
  </div>
</template>

<script>
import { fetchCandidateProfiles } from '@/services/api'

export default {
  name: "SmartDiscovery",
  props: ["jobTitle"],
  data() {
    return {
      apiError: '',
      dashboard: {
        total: 1245,
        shortlisted: 320,
        new: 87,
      },
      candidates: []
    };
  },
  created() {
    this.loadCandidates()
  },
  methods: {
    async loadCandidates() {
      this.apiError = ''
      try {
        const response = await fetchCandidateProfiles()
        const results = response?.results || []
        this.dashboard.total = response?.count ?? this.dashboard.total
        this.candidates = results.map((profile) => ({
          id: profile.id,
          name: profile.user?.username || `Candidate #${profile.id}`,
          role: profile.headline || 'Candidate profile',
          match: 90,
          tags: [profile.location || 'Location not set'],
          experience: profile.years_experience ? `${profile.years_experience} years` : 'Experience not provided',
          notice: profile.notice_period_days ? `${profile.notice_period_days} days notice` : 'Notice period unknown',
          culture: 'Fit: —'
        }))
      } catch (error) {
        console.error('Failed to load candidates', error)
        this.apiError = 'Unable to load candidates right now.'
        if (this.candidates.length === 0) {
          this.candidates = [
            {
              name: "Aisha Sha",
              role: "Senior Software Engineer",
              match: 92,
              tags: ["React", "Node.js", "Microservices"],
              experience: "7 years",
              notice: "Immediate",
              culture: "Fit: Excellent",
            },
            {
              name: "John Smith",
              role: "Full Stack Developer",
              match: 89,
              tags: ["Angular", "Express", "MongoDB"],
              experience: "5 years",
              notice: "15 days",
              culture: "Fit: Good",
            },
            {
              name: "Maria Garcia",
              role: "Data Scientist",
              match: 93,
              tags: ["Python", "TensorFlow", "NLP"],
              experience: "4 years",
              notice: "30 days",
              culture: "Fit: Very High",
            }
          ]
        }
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
