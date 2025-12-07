<template>
  <div class="container mt-5 mb-5" style="max-width: 600px;">
    <h4 class="fw-bold mb-3">Create New Job Opening</h4>
    <p class="text-muted mb-4">
      Fill out the details below to post a new job opening for candidates.
    </p>

    <form @submit.prevent="saveJob">
      <div class="mb-3">
        <label class="form-label fw-semibold">Company Name</label>
        <input
          type="text"
          v-model="job.companyName"
          class="form-control"
          placeholder="e.g., XYZ Hiring"
          required
        />
      </div>

      <!-- Job Title -->
      <div class="mb-3">
        <label class="form-label fw-semibold">Job Title</label>
        <input
          type="text"
          v-model="job.title"
          class="form-control"
          placeholder="e.g., Senior Software Engineer"
          required
        />
      </div>

      <!-- Job Description -->
      <div class="mb-3">
        <label class="form-label fw-semibold">Job Description</label>
        <textarea
          v-model="job.description"
          class="form-control"
          rows="3"
          placeholder="Describe the core responsibilities and team role within the organization."
          required
        ></textarea>
      </div>

      <!-- Job Requirements -->
      <div class="mb-3">
        <label class="form-label fw-semibold">Job Requirements</label>
        <textarea
          v-model="job.requirements"
          class="form-control"
          rows="3"
          placeholder="List essential skills, qualifications, and experience required for this role."
          required
        ></textarea>
      </div>

      <!-- Job Location -->
      <div class="mb-3">
        <label class="form-label fw-semibold">Job Location</label>
        <input
          type="text"
          v-model="job.location"
          class="form-control"
          placeholder="e.g., Remote, San Francisco, CA, Hybrid"
          required
        />
      </div>

      <!-- Application Deadline -->
      <div class="mb-4">
        <label class="form-label fw-semibold">Application Deadline</label>
        <input
          type="date"
          v-model="job.deadline"
          class="form-control"
        required
      />
      </div>

      <div class="row g-3 mb-4">
        <div class="col-md-6">
          <label class="form-label fw-semibold">Total Rounds Planned</label>
          <input
            type="number"
            min="1"
            v-model.number="job.totalRounds"
            class="form-control"
            placeholder="e.g., 3"
          />
        </div>
        <div class="col-md-6">
          <label class="form-label fw-semibold">External Reference</label>
          <input
            type="text"
            v-model="job.externalRef"
            class="form-control"
            placeholder="ATS or vendor reference"
          />
        </div>
      </div>

      <div class="form-check form-switch mb-4">
        <input
          class="form-check-input"
          type="checkbox"
          id="publishSwitch"
          v-model="job.isPublished"
        >
        <label class="form-check-label" for="publishSwitch">Publish immediately</label>
      </div>

      <!-- Buttons -->
      <div class="d-flex justify-content-end">
        <!-- Use a full href so we explicitly navigate back to the TA dashboard host/port. -->
        <a href="http://localhost:8080/ta_dashboard" class="btn btn-light me-2">Cancel</a>
        <button type="submit" class="btn btn-dark">Save Job</button>
      </div>
    </form>
  </div>
</template>

<script>
import { createJob } from '@/services/api'

export default {
  name: "PostNewJob",
  data() {
    return {
      job: {
        companyName: "",
        title: "",
        description: "",
        requirements: "",
        location: "",
        deadline: "",
        totalRounds: null,
        isPublished: true,
        externalRef: "",
      },
    };
  },
  methods: {
    async saveJob() {
      try {
        const payload = {
          company_name: this.job.companyName,
          title: this.job.title,
          description: `${this.job.description}\n\nRequirements:\n${this.job.requirements}`,
          location: this.job.location,
          total_rounds_planned: this.job.totalRounds,
          is_published: this.job.isPublished,
          external_ref: this.job.externalRef,
          extras: {
            deadline: this.job.deadline
          }
        }

        await createJob(payload)
        alert("Job saved successfully!")
        // Send the user straight back to the TA dashboard and force a full reload so the new job shows immediately.
        window.location.href = "http://localhost:8080/ta_dashboard"
      } catch (error) {
        console.error('Job creation failed', error)
        alert(`❌ Unable to save job. ${error.message}`)
      }
    },
  }
};
</script>

<style scoped>
.form-control {
  border-radius: 10px;
  padding: 10px 12px;
  box-shadow: none;
  border: 1px solid #dee2e6;
}

.form-control:focus {
  border-color: #6c757d;
  box-shadow: 0 0 0 0.15rem rgba(108, 117, 125, 0.25);
}

.btn-dark {
  border-radius: 8px;
  font-weight: 500;
  transition: 0.3s;
}

.btn-dark:hover {
  background-color: #5a5a5a;
}

.btn-light {
  border-radius: 8px;
}

label {
  font-size: 0.95rem;
}
</style>
