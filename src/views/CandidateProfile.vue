<template>
  <div class="container py-4">
    <div class="d-flex justify-content-between align-items-center mb-3">
      <router-link to="/candidates/Data Scientist" class="btn btn-outline-secondary btn-sm">
        ← Back to Candidates
      </router-link>
      <div>
        <button class="btn btn-outline-secondary btn-sm me-2" @click="openSchedulePopup">Schedule Interview</button>
        <button class="btn btn-outline-danger btn-sm me-2">Reject Candidate</button>
        <button class="btn btn-outline-dark btn-sm">Add to Compare</button>
      </div>
    </div>

    <!-- Candidate Header -->
    <div class="card p-4 mb-4 shadow-sm border-0">
      <div class="d-flex align-items-center">
        <img
          :src="candidate.image"
          alt="profile"
          class="rounded-circle me-4"
          width="90"
          height="90"
        />
        <div>
          <h5 class="fw-bold mb-1">{{ candidate.name }}</h5>
          <p class="mb-1 text-muted">{{ candidate.role }} – {{ candidate.location }}</p>
          <div class="text-muted small">
            <i class="bi bi-envelope me-2"></i>{{ candidate.email }} |
            <i class="bi bi-telephone ms-2 me-2"></i>{{ candidate.phone }} |
            <i class="bi bi-linkedin ms-2"></i> LinkedIn Profile
          </div>
        </div>
      </div>
    </div>

    <!-- Tabs and Key Scores -->
    <div class="row g-4">
      <!-- Tabs -->
      <div class="col-md-8">
        <ul class="nav nav-tabs mb-3" id="profileTabs">
          <li class="nav-item">
            <button class="nav-link active" data-bs-toggle="tab" data-bs-target="#experience">Experience</button>
          </li>
          <li class="nav-item">
            <button class="nav-link" data-bs-toggle="tab" data-bs-target="#skills">Skills & Education</button>
          </li>
          <li class="nav-item">
            <button class="nav-link" data-bs-toggle="tab" data-bs-target="#notes">Notes & Activity</button>
          </li>
        </ul>

        <div class="tab-content">
          <!-- Experience -->
          <div class="tab-pane fade show active" id="experience">
            <div v-for="(exp, index) in candidate.experience" :key="index" class="mb-4">
              <h6 class="fw-bold">{{ exp.title }} at {{ exp.company }}</h6>
              <small class="text-muted d-block mb-1">{{ exp.duration }}</small>
              <ul>
                <li v-for="(item, i) in exp.details" :key="i">{{ item }}</li>
              </ul>
            </div>
          </div>

          <!-- Skills -->
          <div class="tab-pane fade" id="skills">
            <p><strong>Education:</strong> {{ candidate.education }}</p>
            <p><strong>Skills:</strong> {{ candidate.skills.join(', ') }}</p>
            <p><strong>Certifications:</strong> {{ candidate.certifications.join(', ') }}</p>
          </div>

          <!-- Notes -->
          <div class="tab-pane fade" id="notes">
            <p class="text-muted">No notes added yet.</p>
          </div>
        </div>
      </div>

      <!-- Key Scores -->
      <div class="col-md-4">
        <div class="card border-0 shadow-sm p-3">
          <h6 class="fw-bold mb-3">Key Scores</h6>
          <div v-for="(score, index) in candidate.scores" :key="index" class="mb-3">
            <div class="d-flex justify-content-between">
              <span>{{ score.label }}</span>
              <span class="fw-bold">{{ score.value }}%</span>
            </div>
            <div class="progress" style="height: 6px;">
              <div
                class="progress-bar bg-primary"
                role="progressbar"
                :style="{ width: score.value + '%' }"
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <ScheduleInterview 
    :show="showSchedulePopup" 
    :candidateName="candidate.name"
    @close="showSchedulePopup = false" 
    />
  </div>
</template>

<script>
import ScheduleInterview from "./ScheduleInterview.vue";
export default {
  components: {
    ScheduleInterview
  },
  data() {
    return {
      candidate: {
        name: "Alice Johnson",
        role: "Senior Software Engineer at Tech Solutions Inc.",
        location: "San Francisco, CA",
        email: "alice.johnson@example.com",
        phone: "(123) 456-7890",
        image: "https://cdn-icons-png.flaticon.com/512/219/219983.png",
        education: "B.Tech in Computer Science, Stanford University",
        skills: ["JavaScript", "Node.js", "AWS", "CI/CD", "REST APIs"],
        certifications: ["AWS Certified Developer", "Scrum Master"],
        experience: [
          {
            title: "Senior Software Engineer",
            company: "Tech Solutions Inc.",
            duration: "Jan 2021 – Present",
            details: [
              "Led a team of 5 engineers to build scalable backend services using Node.js and AWS.",
              "Implemented CI/CD pipelines reducing deployment time by 30%.",
              "Mentored junior developers to improve code quality and efficiency."
            ]
          },
          {
            title: "Software Engineer",
            company: "Innovate Co.",
            duration: "Jul 2018 – Dec 2020",
            details: [
              "Developed RESTful APIs for client-facing applications.",
              "Collaborated with product teams to define requirements.",
              "Optimized database queries for high-traffic applications."
            ]
          }
        ],
        
        scores: [
          { label: "Overall Match", value: 92 },
          { label: "Skill Match", value: 88 },
          { label: "Experience Match", value: 95 },
          { label: "Culture Fit", value: 85 }
        ]
      },
      showSchedulePopup: false,
    };
  },
  methods: {
    openSchedulePopup() {
      this.showSchedulePopup = true
    }
  },
};
</script>

<style scoped>
.nav-link.active {
  background-color: #f8f9fa;
  border-bottom: 2px solid #0d6efd;
  color: #0d6efd;
}
.progress-bar {
  transition: width 0.5s ease;
}
.card:hover {
  transition: 0.3s ease;
  transform: translateY(-2px);
}
</style>
