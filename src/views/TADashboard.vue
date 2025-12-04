<template>
  <div class="container mt-4 dashboard-root">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4 sticky-header">
      <h3 class="fw-bold">Dashboard Overview</h3>
      <small class="text-muted">⏱ Last updated: {{ lastUpdatedText }}</small>
    </div>

    <div v-if="apiError" class="alert alert-warning" role="alert">{{ apiError }}</div>

    <!-- Dashboard Overview Cards -->
    <div class="row text-center mb-4 gx-3">
      <div class="col-md-3 mb-3">
        <div class="card overview-card shadow-sm p-3 h-100">
          <div class="d-flex justify-content-between align-items-start">
            <div>
              <h5 class="fw-bold mb-1">Total Job Openings</h5>
              <h2 class="stat-number">{{ totalJobOpenings }}</h2>
              <p class="text-muted mb-1">active positions</p>
              <small class="text-success">Updated live</small>
              <!-- mini bar chart for Total Job Openings -->
              <div class="mini-chart-wrap">
                <canvas ref="jobOpeningsChart" class="mini-canvas" aria-label="Job openings trend"></canvas>
              </div>
            </div>
            <div class="icon-circle" title="Positions">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M12 12c2.21 0 4-1.79 4-4S14.21 4 12 4s-4 1.79-4 4 1.79 4 4 4zM6 20c0-2.21 3.582-4 6-4s6 1.79 6 4v1H6v-1z" fill="#2d6a4f"/></svg>
            </div>
          </div>
        </div>
        

      </div>

      <div class="col-md-3 mb-3">
        <div class="card overview-card shadow-sm p-3 h-100">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <div>
              <h5 class="fw-bold mb-1">Active Candidates</h5>
              <h2 class="stat-number">{{ activeCandidates }}</h2>
              <p class="text-muted mb-1">in pipeline</p>
              <small class="text-success">Synced with profiles</small>
            </div>
            <div class="icon-circle" title="Candidates">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M12 12c2.21 0 4-1.79 4-4S14.21 4 12 4 8 5.79 8 8s1.79 4 4 4zM6 20v-1c0-2.21 3.582-4 6-4s6 1.79 6 4v1H6z" fill="#1b4965"/></svg>
            </div>
          </div>

          <!-- mini line chart for Active Candidates -->
          <div class="mini-chart-wrap">
            <canvas ref="activeCandidatesChart" class="mini-canvas" aria-label="Active candidates trend"></canvas>
          </div>
        </div>
      </div>

      <div class="col-md-3 mb-3">
        <div class="card overview-card shadow-sm p-3 h-100">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <div>
              <h5 class="fw-bold mb-1">Applications Received</h5>
              <h2 class="stat-number">{{ applicationsReceived }}</h2>
              <p class="text-muted mb-1">total fetched</p>
              <small :class="applicationsChangeClass">{{ applicationsChangeText }}</small>
            </div>
            <div class="icon-circle" title="Applications">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M3 13h4v8H3zM10 3h4v18h-4zM17 8h4v13h-4z" fill="#6f2da8"/></svg>
            </div>
          </div>

          <!-- mini bar chart for Applications -->
          <div class="mini-chart-wrap">
            <canvas ref="applicationsChart" class="mini-canvas" aria-label="Applications trend"></canvas>
          </div>
        </div>
      </div>

      <div class="col-md-3 mb-3">
        <div class="card overview-card shadow-sm p-3 h-100">
          <div class="d-flex justify-content-between align-items-start">
            <div>
              <h5 class="fw-bold mb-1">Interviews Scheduled</h5>
              <h2 class="stat-number">{{ interviewsScheduled }}</h2>
              <p class="text-muted mb-1">next 7 days</p>
              <small class="text-success">+3 new</small>
              <!-- mini line chart for Interviews Scheduled -->
              <div class="mini-chart-wrap">
                <canvas ref="interviewsChart" class="mini-canvas" aria-label="Interviews trend"></canvas>
              </div>
            </div>
            <div class="icon-circle" title="Interviews">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M12 2a7 7 0 0 1 7 7v6l3 3v1H2v-1l3-3V9a7 7 0 0 1 7-7z" fill="#028090"/></svg>
            </div>
          </div>
        </div>
        
      </div>
    </div>

    <!-- Analytics summary derived from jobs (keeps layout intact) -->
    <div class=" d-flex justify-content-between align-items-center mb-3 p-3 rounded ">
      <div class="d-flex gap-4 align-items-center">
        
      </div>
      <div>
        <button class="btn btn-outline-primary btn-sm me-2" @click="refreshCharts">Refresh Analytics</button>
        <button class="btn btn-outline-secondary btn-sm" @click="downloadSummary">Download Summary</button>
      </div>
    </div>

    <!-- Job Openings Section -->
    <div class="d-flex justify-content-between align-items-center mb-2">
      <h4 class="fw-bold">Current Job Openings</h4>
      <router-link to="/post_job" class="btn post-btn">+ Post New Job</router-link>
    </div>

    <!-- Filter and Sort Buttons -->
    <div class="d-flex justify-content-end mb-3">
      <button class="btn btn-outline-secondary btn-sm me-2" @click="showFilterModal = true">Filter</button>
      <button class="btn btn-outline-secondary btn-sm" @click="showSortModal = true">Sort</button>
    </div>
    <!-- Filter Modal -->
    <div v-if="showFilterModal" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,0.5);">
      <div class="modal-dialog modal-sm modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h6 class="modal-title">Filter Jobs</h6>
            <button type="button" class="btn-close" @click="showFilterModal = false"></button>
          </div>
          <div class="modal-body">
            <label class="form-label small">Department</label>
            <select v-model="selectedDepartment" class="form-select mb-2">
              <option>All</option>
              <option>Engineering</option>
              <option>Data Analytics</option>
              <option>Sales</option>
              <option>Human Resources</option>
              <option>Business Intelligence</option>
              <option>Marketing</option>
            </select>

            <label class="form-label small">Status</label>
            <select v-model="selectedStatus" class="form-select">
              <option>All</option>
              <option>Open</option>
              <option>Hiring</option>
            </select>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline-secondary btn-sm" @click="showFilterModal = false">Cancel</button>
            <button class="btn btn-primary btn-sm" @click="applyFilter">Apply</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Sort Modal -->
    <div v-if="showSortModal" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,0.5);">
      <div class="modal-dialog modal-sm modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h6 class="modal-title">Sort Jobs</h6>
            <button type="button" class="btn-close" @click="showSortModal = false"></button>
          </div>
          <div class="modal-body">
            <select v-model="sortOption" class="form-select">
              <option>Applicants (High → Low)</option>
              <option>Applicants (Low → High)</option>
              <option>Date (Newest First)</option>
              <option>Date (Oldest First)</option>
            </select>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline-secondary btn-sm" @click="showSortModal = false">Cancel</button>
            <button class="btn btn-primary btn-sm" @click="applySort">Apply</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Job Openings Table -->
    <div class="table-responsive">
      <table class="table table-hover align-middle job-table mb-5">
        <thead class="table-light">
          <tr>
            <th>Job Title</th>
            <th>Location</th>
            <th>Department</th>
            <th>Status</th>
            <th>Applicants</th>
            <th>Date Posted</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(job, index) in displayedJobs"
            :key="index"
            :class="{ 'table-row-hover': true }"
          >
            <td class="fw-semibold">
              <router-link
                v-if="job.status === 'Hiring'"
                :to="`/candidates/${encodeURIComponent(job.title)}`"
                class="text-decoration-none text-dark fw-semibold"
              >
                {{ job.title }}
              </router-link>
              <span v-else>{{ job.title }}</span>
            </td>
            <td>{{ job.location }}</td>
            <td>{{ job.department }}</td>
            <td>
              <span
                class="badge px-3 py-2"
                :class="{
                  'bg-success': job.status === 'Hiring',
                  'bg-secondary': job.status === 'Open'
                }"
              >
                {{ job.status }}
              </span>
            </td>
            <td>👤 {{ job.applicants }}</td>
            <td>{{ job.date }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>


<script>
import { Chart, registerables } from "chart.js";
import { fetchCandidateProfiles, fetchInterviews, fetchJobApplications, fetchJobs } from '@/services/api'

Chart.register(...registerables);

export default {
  name: "TADashboard",
  data() {
    return {
      jobs: [],
      jobApplications: [],
      interviews: [],
      candidateProfiles: [],
      lastUpdatedText: "Loading...",
      showFilterModal: false,
      showSortModal: false,
      selectedDepartment: "All",
      selectedStatus: "All",
      sortOption: "Applicants (High → Low)",
      applicationsChartInstance: null,
      activeCandidatesChartInstance: null,
      jobOpeningsChartInstance: null,
      interviewsChartInstance: null,
      applicationsTrend: { labels: [], data: [] },
      openingsTrend: { labels: [], data: [] },
      activeCandidatesTrend: { labels: [], data: [] },
      interviewsTrend: { labels: [], data: [] },
      apiError: ''
    };
  },
  computed: {
    totalJobOpenings() {
      return this.jobs.length;
    },
    activeCandidates() {
      const ids = new Set(
        this.jobApplications
          .map((app) => app.candidate_profile || app.candidate_profile_id || app.candidate)
          .filter(Boolean)
      );
      return this.candidateProfiles.length || ids.size;
    },
    applicationsReceived() {
      return this.jobApplications.length;
    },
    interviewsScheduled() {
      return this.interviews.length;
    },
    applicationsChangeText() {
      if (this.applicationsTrend.data.length < 2) return 'Live data';
      const latest = this.applicationsTrend.data[this.applicationsTrend.data.length - 1];
      const prev = this.applicationsTrend.data[this.applicationsTrend.data.length - 2] || 1;
      const pct = ((latest - prev) / Math.max(1, prev)) * 100;
      const rounded = Math.round(pct);
      return `${rounded >= 0 ? '+' : ''}${rounded}% vs last period`;
    },
    applicationsChangeClass() {
      return this.applicationsChangeText.startsWith('-') ? 'text-danger' : 'text-success';
    },
    jobsWithApplicants() {
      return this.jobs.map((job) => {
        const department = job.department || job.extras?.department || 'General';
        const applicants = this.jobApplications.filter((app) => {
          const jobId = app.job?.id || app.job;
          return jobId === job.id;
        }).length;

        return {
          id: job.id,
          title: job.title || 'Open role',
          location: job.location || job.extras?.location || 'Remote',
          department,
          status: job.status || (job.is_published ? 'Hiring' : 'Open'),
          applicants,
          date: job.created_at || job.posted_at || new Date().toISOString(),
        };
      });
    },
    filteredJobs() {
      let jobs = [...this.jobsWithApplicants];

      if (this.selectedDepartment !== "All") {
        jobs = jobs.filter(j => j.department === this.selectedDepartment);
      }
      if (this.selectedStatus !== "All") {
        jobs = jobs.filter(j => j.status === this.selectedStatus);
      }

      switch (this.sortOption) {
        case "Applicants (Low → High)":
          jobs.sort((a, b) => a.applicants - b.applicants);
          break;
        case "Applicants (High → Low)":
          jobs.sort((a, b) => b.applicants - a.applicants);
          break;
        case "Date (Newest First)":
          jobs.sort((a, b) => new Date(b.date) - new Date(a.date));
          break;
        case "Date (Oldest First)":
          jobs.sort((a, b) => new Date(a.date) - new Date(b.date));
          break;
      }

      return jobs;
    },
    totalApplicants() {
      return this.jobsWithApplicants.reduce((sum, job) => sum + job.applicants, 0);
    },
    averageApplicants() {
      return Math.round(this.totalApplicants / Math.max(1, this.jobsWithApplicants.length));
    },
    displayedJobs() {
      const filterActive =
        this.selectedDepartment !== "All" || this.selectedStatus !== "All" || this.sortOption !== "Applicants (High → Low)";
      return filterActive ? this.filteredJobs : this.jobsWithApplicants;
    },
  },
  methods: {
    applyFilter() {
      this.showFilterModal = false;
    },
    applySort() {
      this.showSortModal = false;
    },
    buildMonthlySeries(items, dateKey) {
      const buckets = new Map();
      items.forEach((item) => {
        const rawDate = item[dateKey] || item.extras?.[dateKey];
        if (!rawDate) return;
        const date = new Date(rawDate);
        if (Number.isNaN(date.getTime())) return;
        const key = `${date.getFullYear()}-${date.getMonth() + 1}`;
        buckets.set(key, (buckets.get(key) || 0) + 1);
      });

      const labels = Array.from(buckets.keys()).sort();
      const data = labels.map((key) => buckets.get(key));
      return { labels, data };
    },
    buildApplicationsChart() {
      const ctx = this.$refs.applicationsChart.getContext("2d");
      const { labels, data } = this.applicationsTrend;
      if (this.applicationsChartInstance) this.applicationsChartInstance.destroy();
      this.applicationsChartInstance = new Chart(ctx, {
        type: "bar",
        data: {
          labels,
          datasets: [
            {
              label: "Applications",
              data,
              borderWidth: 0,
              borderRadius: 6,
              barPercentage: 0.6,
              categoryPercentage: 0.7,
              backgroundColor: "rgba(43, 120, 255, 0.85)",
            },
          ],
        },
        options: {
          maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: { enabled: true } },
          scales: {
            x: { grid: { display: false }, ticks: { maxRotation: 0 } },
            y: { display: false },
          },
        },
      });
    },
    buildActiveCandidatesChart() {
      const ctx = this.$refs.activeCandidatesChart.getContext("2d");
      const { labels, data } = this.activeCandidatesTrend;
      if (this.activeCandidatesChartInstance) this.activeCandidatesChartInstance.destroy();
      this.activeCandidatesChartInstance = new Chart(ctx, {
        type: "line",
        data: {
          labels,
          datasets: [
            {
              label: "Active candidates",
              data,
              tension: 0.38,
              pointRadius: 0,
              borderWidth: 2.5,
              borderColor: "#1b4965",
              fill: true,
              backgroundColor: "rgba(27,73,101,0.08)",
            },
          ],
        },
        options: {
          maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: { enabled: false } },
          scales: {
            x: { display: false },
            y: { display: false },
          },
        },
      });
    },
    buildJobOpeningsChart() {
      const ctx = this.$refs.jobOpeningsChart.getContext("2d");
      const { labels, data } = this.openingsTrend;

      if (this.jobOpeningsChartInstance) this.jobOpeningsChartInstance.destroy();
      this.jobOpeningsChartInstance = new Chart(ctx, {
        type: "bar",
        data: {
          labels,
          datasets: [
            {
              label: "Job Openings",
              data,
              borderRadius: 6,
              backgroundColor: "rgba(45, 106, 79, 0.85)",
            },
          ],
        },
        options: {
          maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: { enabled: true } },
          scales: {
            x: { grid: { display: false }, ticks: { maxRotation: 0 } },
            y: { display: false },
          },
        },
      });
    },
    buildInterviewsChart() {
      const ctx = this.$refs.interviewsChart.getContext("2d");
      const { labels, data } = this.interviewsTrend;

      if (this.interviewsChartInstance) this.interviewsChartInstance.destroy();
      this.interviewsChartInstance = new Chart(ctx, {
        type: "line",
        data: {
          labels,
          datasets: [
            {
              label: "Interviews",
              data,
              tension: 0.3,
              pointRadius: 2,
              borderWidth: 2,
              borderColor: "#028090",
              fill: false,
            },
          ],
        },
        options: {
          maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: { enabled: true } },
          scales: {
            x: { display: false },
            y: { display: false },
          },
        },
      });
    },
    refreshCharts() {
      this.$nextTick(() => {
        this.buildApplicationsChart();
        this.buildActiveCandidatesChart();
        this.buildJobOpeningsChart();
        this.buildInterviewsChart();
      });
    },
    downloadSummary() {
      const summary = `Job openings: ${this.jobsWithApplicants.length}
Applicants: ${this.totalApplicants}
Avg applicants/job: ${this.averageApplicants}`;
      console.log(summary);
      alert("📥 Summary exported to console! (Simulated)");
    },
    async loadDashboard() {
      this.apiError = '';
      try {
        const [jobs, applications, interviews, candidates] = await Promise.all([
          fetchJobs({ page_size: 200 }),
          fetchJobApplications({ page_size: 500 }),
          fetchInterviews({ page_size: 200 }),
          fetchCandidateProfiles({ page_size: 200 })
        ]);

        this.jobs = jobs?.results || [];
        this.jobApplications = applications?.results || [];
        this.interviews = interviews?.results || [];
        this.candidateProfiles = candidates?.results || [];

        this.applicationsTrend = this.buildMonthlySeries(this.jobApplications, 'created_at');
        this.openingsTrend = this.buildMonthlySeries(this.jobs, 'created_at');
        this.activeCandidatesTrend = this.buildMonthlySeries(this.candidateProfiles, 'created_at');
        this.interviewsTrend = this.buildMonthlySeries(this.interviews, 'scheduled_start');

        this.lastUpdatedText = new Date().toLocaleString();
        this.refreshCharts();
      } catch (error) {
        console.error('Unable to load TA dashboard data', error);
        this.apiError = 'Unable to load live talent analytics. Please verify the backend connection.';
      }
    },
    _resizeHandler: null,
  },
  created() {
    this.loadDashboard();
  },
  mounted() {
    this._resizeHandler = () => {
      this.refreshCharts();
    };
    window.addEventListener("resize", this._resizeHandler);
  },
  beforeUnmount() {
    if (this.applicationsChartInstance) this.applicationsChartInstance.destroy();
    if (this.activeCandidatesChartInstance) this.activeCandidatesChartInstance.destroy();
    if (this.jobOpeningsChartInstance) this.jobOpeningsChartInstance.destroy();
    if (this.interviewsChartInstance) this.interviewsChartInstance.destroy();
    window.removeEventListener("resize", this._resizeHandler);
  },
};
</script>



<style scoped>
.dashboard-root {
  font-family: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial;
  color: #222;
}

/* Sticky header */
.sticky-header {
  position: sticky;
  top: 0;
  background: white;
  z-index: 10;
  padding-top: 8px;
  padding-bottom: 8px;
}

/* Card polish: keep same placement but better look */
.overview-card {
  border: none;
  border-radius: 12px;
  transition: transform 220ms ease, box-shadow 220ms ease;
  background: linear-gradient(180deg, #ffffff 0%, #fbfbfd 100%);
}
.overview-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 30px rgba(31, 43, 62, 0.08);
}

.stat-number {
  font-weight: 800;
  font-size: 1.9rem;
  letter-spacing: -0.02em;
  margin-top: 4px;
  margin-bottom: 6px;
}

.icon-circle {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.03);
  box-shadow: inset 0 -1px 0 rgba(255,255,255,0.6);
}

/* mini chart container */
.mini-chart-wrap {
  height: 46px;
  margin-top: 6px;
}
.mini-canvas {
  width: 100% !important;
  height: 46px !important;
}

/* Analytics summary box */
.analytics-summary {
  background: linear-gradient(90deg, rgba(255,255,255,0.9), rgba(250,250,252,0.9));
  border: 1px solid rgba(28,35,45,0.04);
}
.analytics-number {
  font-weight: 700;
  font-size: 1.25rem;
}

/* Keep post button look similar but refined */
.post-btn {
  background: transparent;
  color: #6c757d;
  transition: 0.2s ease;
  border-radius: 8px;
  padding: 8px 12px;
}
.post-btn:hover {
  background: #6c757d;
  color: white;
}

/* Table tweaks */
.job-table thead th {
  position: sticky;
  top: 40px; /* account for sticky header + spacing */
  z-index: 5;
}
.job-table tbody tr {
  transition: background-color 180ms ease, transform 180ms ease;
}
.job-table tbody tr.table-row-hover:hover {
  background: rgba(14, 55, 85, 0.03);
  transform: translateY(-2px);
}
.job-table tbody tr:nth-child(odd) {
  background: rgba(0, 0, 0, 0.01);
}

/* badges */
.badge {
  border-radius: 20px;
  font-size: 0.9rem;
  padding: 6px 10px;
}

/* small controls */
.btn {
  border-radius: 8px;
}

/* Responsive: keep same layout but compress fonts on small screens */
@media (max-width: 767px) {
  .stat-number { font-size: 1.4rem; }
  .mini-chart-wrap { height: 36px; }
  .mini-canvas { height: 36px !important; }
  .sticky-header { top: 0; }
}
</style>