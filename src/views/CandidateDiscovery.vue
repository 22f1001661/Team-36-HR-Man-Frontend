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
        <router-link :to="jobKey ? { path: `/candidate/${candidate.id || candidate.name}`, query: { jobKey, jobTitle: this.jobTitle } } : `/candidate/${candidate.id || candidate.name}`" class="text-decoration-none text-dark">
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
import { fetchCandidateProfiles, fetchJobs, fetchJobApplications } from '@/services/api'
import AppNavbar from '@/components/layout/AppNavbar.vue'

export default {
  name: "SmartDiscovery",
  components: { AppNavbar },
  props: ["jobTitle"],
  data() {
    return {
      navLinks: [
        { label: 'Discovery', to: `/candidates/${this.jobTitle || ''}`, active: true },
        { label: 'Dashboard', to: '/ta_dashboard' }
      ],
      apiError: '',
      jobKey: null,
      jobObj: null,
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
        // If a jobTitle prop is present, try to resolve the matching job to fetch hr ranking scores
        this.jobKey = null
        if (this.jobTitle) {
          try {
            const jobsResp = await fetchJobs({ title: this.jobTitle })
            const jresults = jobsResp?.results || []
            const j = jresults[0]
            if (j) {
              // Keep an internal numeric job id for application queries and jobKey for hr ranking mapping
              this.jobKey = String(j.external_ref || j.id)
              this.jobId = j.id
              this.jobObj = j
            }
          } catch (jobErr) {
            console.warn('Failed to fetch job by title', jobErr)
          }
        }

        const filters = {}
        if (this.jobTitle) {
          filters.search = this.jobTitle
        }
        // If jobKey has skills available, use that skill as a search filter for better relevance
        if (this.jobKey && this.jobObj?.extras?.skills?.length) {
          filters.skill = this.jobObj.extras.skills.slice(0, 3).join(',')
        }
        let response
        // Ensure `results` is declared before use to avoid TDZ errors
        let results = []
        // If jobId is present, fetch applications for that job and display the applied candidates
        if (this.jobId) {
          try {
            // Use a page_size <= 100 so we don't hit pagination limits; large values can cause 4xx errors
            const appsResp = await fetchJobApplications({ job: this.jobId, page_size: 100 })
            const apps = appsResp?.results || []
            // Convert applications into candidate profile objects so the downstream mapping
            // path (which expects profile.extras/user fields) works consistently.
            const profilesFromApps = apps.map((app) => {
              const candidate = { ...(app.candidate || {}) }
              // Start with a shallow copy of candidate.extras and merge application extras
              candidate.extras = { ...(candidate.extras || {}), ...(app.extras || {}) }
              // If there is an AI summary with hr_ranking score, set a per-job scalar mapping
              const aiHrRanking = app.ai_summary?.hr_ranking
              if (aiHrRanking && typeof aiHrRanking.score === "number" && this.jobKey) {
                candidate.extras = candidate.extras || {}
                candidate.extras.hr_ranking = candidate.extras.hr_ranking || {}
                candidate.extras.hr_ranking[String(this.jobKey)] = aiHrRanking.score
                // also set top-level percent score fields if missing so the profile page shows the numeric values
                if (candidate.extras.score_overall === undefined || candidate.extras.score_overall === null) {
                  candidate.extras.score_overall = Math.round(aiHrRanking.score * 100)
                }
                if ((aiHrRanking.score_skills || aiHrRanking.score_general || aiHrRanking.score_culture) && (candidate.extras.score_skills === undefined || candidate.extras.score_skills === null)) {
                  // prefer aiHrRanking score_skills if provided; note aiHrRanking may supply decimals in pct style or fraction depending on microservice schema
                  if (typeof aiHrRanking.score_skills === 'number') {
                    candidate.extras.score_skills = aiHrRanking.score_skills
                  } else if (typeof aiHrRanking.score_general === 'number') {
                    candidate.extras.score_skills = Math.round(aiHrRanking.score_general * 100)
                  }
                }
              }
              // prefer explicit candidate.years_experience if present otherwise fallback
              candidate.years_experience = candidate.years_experience ?? candidate.extras?.years_experience
              return candidate
            })
            response = { count: profilesFromApps.length, results: profilesFromApps }
          } catch (appError) {
            console.error('Failed to fetch applications', { jobId: this.jobId, appError })
            // If unauthorized, suggest login; otherwise, fallback to showing an informative message
            if (appError && appError.status === 401) {
              this.apiError = 'Please sign in to view candidates who applied for this job.'
              return
            }
            // For other errors, prefer to surface helpful messages from the backend when available
            if (appError && (appError.status === 400 || appError.status === 422)) {
              // backend validation / payload issues: show the message body when possible
              this.apiError = (appError.body && (typeof appError.body === 'string' ? appError.body : JSON.stringify(appError.body))) || appError.message || 'Invalid request parameters. Try again later.'
              return
            }
            if (appError && appError.status === 403) {
              this.apiError = 'You do not have permission to view applications for this job.'
              return
            }
            // Try a graceful fallback: if we can't list applications for the job, show matching profiles instead
            try {
              const fallbackResp = await fetchCandidateProfiles(filters)
              const fallbackResults = fallbackResp?.results || []
              if (fallbackResults.length > 0) {
                this.apiError = 'Could not load job applications; showing matching candidate profiles instead.'
                response = { count: fallbackResp.count, results: fallbackResults }
                // proceed to mapping/apply
              } else {
                this.apiError = appError?.message || 'Unable to load candidates for this job at the moment. Please try again later.'
                return
              }
            } catch (fallbackErr) {
              console.error('Failed to fetch candidate profiles fallback', { fallbackErr })
              this.apiError = appError?.message || 'Unable to load candidates for this job at the moment. Please try again later.'
              return
            }
          }
        } else {
          response = await fetchCandidateProfiles(filters)
        }
        // If filter returned no results, fallback to unfiltered list
        results = response?.results || []
        if (results.length === 0 && Object.keys(filters).length > 0) {
          response = await fetchCandidateProfiles()
          results = response?.results || []
        }

        this.dashboard.total = response?.count ?? results.length
        this.dashboard.visible = results.length
        this.dashboard.withExperience = results.filter((profile) => profile.years_experience !== undefined && profile.years_experience !== null && profile.years_experience !== '').length

        this.candidates = results.map((profile) => {
          const years = profile.years_experience
          // derive hr ranking score for the candidate for the current job (if present)
          const hrScore = this.jobKey ? (profile.extras?.hr_ranking?.[String(this.jobKey)] ?? null) : null

          // fallback match_score or hrScore*100
          const matchPercent = hrScore != null ? Math.round(hrScore * 100) : (profile.extras?.match_score ?? 100)

          return {
            id: profile.id,
            name: profile.user?.username || `Candidate #${profile.id}`,
            role: profile.headline || 'Candidate profile',
            match: matchPercent,
            tags: [profile.location || 'Location not set', profile.extras?.primary_skill].filter(Boolean),
            experience: years ? `${years} years` : 'Experience not provided',
            notice: profile.notice_period_days ? `${profile.notice_period_days} days notice` : 'Notice period unknown',
            culture: profile.extras?.culture_fit ?? 'Fit not provided'
          }
        })

        // Sort candidates by HR ranking if available, falling back to match score
        this.candidates.sort((a, b) => (b.match || 0) - (a.match || 0))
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
