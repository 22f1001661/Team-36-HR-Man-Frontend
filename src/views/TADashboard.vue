<template>
  <div class="container mt-4 dashboard-root">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4 sticky-header">
      <h3 class="fw-bold">Dashboard Overview</h3>
      <small class="text-muted">⏱ Last updated: {{ lastUpdatedText }}</small>
    </div>

    <!-- Dashboard Overview Cards -->
    <div class="row text-center mb-4 gx-3">
      <div class="col-md-3 mb-3">
        <div class="card overview-card shadow-sm p-3 h-100">
          <div class="d-flex justify-content-between align-items-start">
            <div>
              <h5 class="fw-bold mb-1">Total Job Openings</h5>
              <h2 class="stat-number">45</h2>
              <p class="text-muted mb-1">active positions</p>
              <small class="text-success">+5 since last week</small>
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
              <h2 class="stat-number">180</h2>
              <p class="text-muted mb-1">in pipeline</p>
              <small class="text-success">+10% from last month</small>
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
              <h2 class="stat-number">672</h2>
              <p class="text-muted mb-1">total this month</p>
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
              <h2 class="stat-number">12</h2>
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
Chart.register(...registerables);

export default {
  name: "TADashboard",
  data() {
    return {
    
      jobs: [
        {
          title: "Senior Software Engineer",
          location: "New York",
          department: "Engineering",
          status: "Hiring",
          applicants: 65,
          date: "2024-05-15",
        },
        {
          title: "Product Manager",
          location: "Remote",
          department: "Product",
          status: "Open",
          applicants: 42,
          date: "2024-04-20",
        },
        {
          title: "UX/UI Designer",
          location: "San Francisco",
          department: "Design",
          status: "Hiring",
          applicants: 38,
          date: "2024-06-18",
        },
        {
          title: "Marketing Specialist",
          location: "London",
          department: "Marketing",
          status: "Open",
          applicants: 21,
          date: "2024-07-22",
        },
        {
          title: "Human Resources Generalist",
          location: "Austin",
          department: "Human Resources",
          status: "Open",
          applicants: 15,
          date: "2024-08-10",
        },
        {
          title: "Data Scientist",
          location: "Seattle",
          department: "Data Analytics",
          status: "Hiring",
          applicants: 50,
          date: "2024-09-26",
        },
        {
          title: "Sales Executive",
          location: "Chicago",
          department: "Sales",
          status: "Open",
          applicants: 28,
          date: "2024-10-28",
        },
        {
          title: "DevOps Engineer",
          location: "Los Angeles",
          department: "Engineering",
          status: "Hiring",
          applicants: 40,
          date: "2024-09-18",
        },
        {
          title: "Business Analyst",
          location: "Toronto",
          department: "Business Intelligence",
          status: "Hiring",
          applicants: 35,
          date: "2024-08-14",
        },
        {
          title: "Content Strategist",
          location: "Remote",
          department: "Marketing",
          status: "Open",
          applicants: 25,
          date: "2024-07-02",
        },
        {
          title: "Frontend Developer",
          location: "Austin",
          department: "Engineering",
          status: "Hiring",
          applicants: 47,
          date: "2024-06-21",
        },
        {
          title: "Backend Developer",
          location: "San Diego",
          department: "Engineering",
          status: "Hiring",
          applicants: 44,
          date: "2024-05-10",
        },
      ],
      lastUpdatedText: "2 mins ago",
      showFilterModal: false,
      showSortModal: false,
      selectedDepartment: "All",
      selectedStatus: "All",
      sortOption: "Applicants (High → Low)",
      applicationsChartInstance: null,
      activeCandidatesChartInstance: null,
      jobOpeningsChartInstance: null,
      interviewsChartInstance: null,
    };
  },
  computed: {
    totalApplicants() {
      return this.jobs.reduce((s, j) => s + (j.applicants || 0), 0); // auto sums from hardcoded jobs
    },
    averageApplicants() {
      return Math.round(this.totalApplicants / Math.max(1, this.jobs.length));
    },
    percentHiring() {
      const hiringCount = this.jobs.filter((j) => j.status === "Hiring").length;
      return Math.round((hiringCount / this.jobs.length) * 100);
    },
    applicationsChangeText() {
      // simple static text since hardcoded data now ensures visibility
      return "+5% from last month";
    },
    applicationsChangeClass() {
      return "text-success";
    },
    filteredJobs() {
      let jobs = [...this.jobs];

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
    topDepartments() {
      const deptCount = {};
      this.filteredJobs.forEach(j => {
        deptCount[j.department] = (deptCount[j.department] || 0) + j.applicants;
      });
      return Object.entries(deptCount)
        .map(([dept, count]) => ({ dept, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 3);
    },
    avgApplicantsByStatus() {
      const group = {};
      this.filteredJobs.forEach(j => {
        if (!group[j.status]) group[j.status] = [];
        group[j.status].push(j.applicants);
      });
      return Object.entries(group).map(([status, arr]) => ({
        status,
        avg: Math.round(arr.reduce((a, b) => a + b, 0) / arr.length),
      }));
    },
    displayedJobs() {
      
      const filterActive =
        this.selectedDepartment !== "All" || this.selectedStatus !== "All" || this.sortOption !== "Applicants (High → Low)";
      return filterActive ? this.filteredJobs : this.jobs;
    },
  },
  methods: {
    _getLastNMonths() {
      // Hardcoded visual data for charts
      return {
        labels: ["Jun 24", "Jul 24", "Aug 24", "Sep 24", "Oct 24", "Nov 24"],
        data: [420, 510, 580, 640, 672, 710], // visible growth
      };
    },
    _getMonthBuckets() {
      
      return [
        [520, 480, 600],
        [640, 672, 710],
      ];
    },
    applyFilter() {
      this.showFilterModal = false;
    },
    applySort() {
      this.showSortModal = false;
    },
    buildApplicationsChart() {
      const ctx = this.$refs.applicationsChart.getContext("2d");
      const { labels, data } = this._getLastNMonths(6);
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
      const { labels } = this._getLastNMonths(6);
      const lineData = [50, 75, 90, 120, 150, 180]; // static line data for visible curve
      if (this.activeCandidatesChartInstance) this.activeCandidatesChartInstance.destroy();
      this.activeCandidatesChartInstance = new Chart(ctx, {
        type: "line",
        data: {
          labels,
          datasets: [
            {
              label: "Active candidates",
              data: lineData,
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
      const labels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
      const data = [30, 32, 35, 40, 43, 45]; 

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
              backgroundColor: "rgba(45, 106, 79, 0.85)", // same green tone
            },
          ],
        },
        options: {
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { display: false } },
            y: { display: false },
          },
        },
      });
    },

    buildInterviewsChart() {
      const ctx = this.$refs.interviewsChart.getContext("2d");
      const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      const data = [4, 5, 6, 5, 7, 8, 9]; // interviews scheduled over next week

      if (this.interviewsChartInstance) this.interviewsChartInstance.destroy();
      this.interviewsChartInstance = new Chart(ctx, {
        type: "line",
        data: {
          labels,
          datasets: [
            {
              label: "Interviews",
              data,
              tension: 0.4,
              borderWidth: 2.5,
              borderColor: "#028090",
              pointRadius: 0,
              fill: {
                target: "origin",
              },
              backgroundColor: "rgba(2,128,144,0.08)",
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
    refreshCharts() {
      this.lastUpdatedText = "just now";
      this.buildApplicationsChart();
      this.buildActiveCandidatesChart();
    },
    downloadSummary() {
      const header = ["Title,Location,Department,Status,Applicants,Date"];
      const rows = this.jobs.map(
        (j) => `${j.title},${j.location},${j.department},${j.status},${j.applicants},${j.date}`
      );
      const contents = header.concat(rows).join("\n");
      const blob = new Blob([contents], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.setAttribute("download", "jobs_summary.csv");
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    },
  },
  mounted() {
    this.buildApplicationsChart();
    this.buildActiveCandidatesChart();
    this.buildJobOpeningsChart();
    this.buildInterviewsChart();
    this._resizeHandler = () => {
      if (this.applicationsChartInstance) this.applicationsChartInstance.resize();
      if (this.activeCandidatesChartInstance) this.activeCandidatesChartInstance.resize();
      if (this.jobOpeningsChartInstance) this.jobOpeningsChartInstance.resize();
      if (this.interviewsChartInstance) this.interviewsChartInstance.resize();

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