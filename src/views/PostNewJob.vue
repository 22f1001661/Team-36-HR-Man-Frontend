<template>
  <div class="container mt-5 mb-5" style="max-width: 600px;">
    <h4 class="fw-bold mb-3">Create New Job Opening</h4>
    <p class="text-muted mb-4">
      Fill out the details below to post a new job opening for candidates.
    </p>

    <form @submit.prevent="saveJob">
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

      <!-- Buttons -->
      <div class="d-flex justify-content-end">
        <router-link to="/ta_dashboard" class="btn btn-light me-2">Cancel</router-link>
        <button type="submit" class="btn btn-dark">Save Job</button>
      </div>
    </form>
  </div>
</template>

<script>
export default {
  name: "PostNewJob",
  data() {
    return {
      job: {
        title: "",
        description: "",
        requirements: "",
        location: "",
        deadline: "",
      },
    };
  },
  methods: {
    saveJob() {
      console.log("Job saved:", this.job);
      alert("Job saved successfully!");
      this.$router.push("/");
    },
  },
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
