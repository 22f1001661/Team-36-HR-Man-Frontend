<template>
  <!-- Modal Overlay -->
  <div
    v-if="show"
    class="modal fade show"
    tabindex="-1"
    style="display: block; background-color: rgba(0,0,0,0.6);"
    @click.self="$emit('close')"
  >
    <div class="modal-dialog modal-dialog-centered" style="max-width: 800px;">
      <div class="modal-content p-4 rounded-3 shadow-lg">
        <!-- Header -->
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h5 class="fw-bold mb-0">Schedule Interview for {{ candidateName }}</h5>
          <button class="btn-close" @click="$emit('close')"></button>
        </div>
        <p class="text-muted small mb-4">
          Select panel members, a date, and time for the interview.
        </p>

        <!-- Interview Panel -->
        <div class="mb-3">
          <label class="form-label fw-semibold">SELECT INTERVIEW PANEL</label>
          
          <!-- Selected Panel Members -->
          <div v-if="selectedPanelMembers.length > 0" class="mb-2">
            <div class="d-flex flex-wrap gap-2">
              <div v-for="member in selectedPanelMembers" :key="member.id" class="badge bg-dark d-flex align-items-center gap-2">
                {{ member.username }}
                <button 
                  type="button" 
                  class="btn-close btn-close-white" 
                  @click="removePanelMember(member.id)"
                  style="font-size: 0.7rem;"
                ></button>
              </div>
            </div>
          </div>
          
          <!-- Search/Select Dropdown -->
          <div class="input-group position-relative">
            <span class="input-group-text bg-light border-end-0">
              <i class="bi bi-person-circle"></i>
            </span>
            <input
              type="text"
              class="form-control border-start-0"
              placeholder="Search and select interviewers..."
              v-model="panelSearchInput"
              @focus="showPanelDropdown = true"
              @input="filterInterviewers"
            />
            <span class="input-group-text bg-light">
              <i class="bi bi-search"></i>
            </span>
            
            <!-- Dropdown List -->
            <div v-if="showPanelDropdown" class="dropdown-menu w-100 show" style="max-height: 250px; overflow-y: auto; position: absolute; top: 100%; left: 0; right: 0; border-top: none; border-radius: 0 0 0.375rem 0.375rem;">
              <div v-if="filteredInterviewers.length === 0" class="dropdown-item text-muted">
                No interviewers found
              </div>
              <a 
                v-for="interviewer in filteredInterviewers" 
                :key="interviewer.id" 
                href="#" 
                class="dropdown-item"
                :class="{ 'active': isInterviewerSelected(interviewer.id) }"
                @click.prevent="addPanelMember(interviewer)"
              >
                <i class="bi bi-person-fill me-2"></i>
                {{ interviewer.username }} ({{ interviewer.email }})
              </a>
            </div>
          </div>
        </div>

        <!-- Interview Round Type -->
        <div class="mb-3">
          <label class="form-label fw-semibold">INTERVIEW ROUND TYPE</label>
          <select class="form-select">
            <option selected>Technical Round 1</option>
            <option>Technical Round 2</option>
            <option>HR Round</option>
          </select>
        </div>

        <!-- Select Date & Time -->
        <div class="row">
          <div class="col-md-6 mb-3">
            <label class="form-label fw-semibold">SELECT DATE</label>
            <div class="border rounded p-2">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <button class="btn btn-sm btn-light" @click="prevMonth">
                  <i class="bi bi-chevron-left"></i>
                </button>
                <strong>{{ monthName }} {{ year }}</strong>
                <button class="btn btn-sm btn-light" @click="nextMonth">
                  <i class="bi bi-chevron-right"></i>
                </button>
              </div>

              <!-- Calendar -->
              <div class="text-center small fw-semibold mb-1">
                <div class="d-flex justify-content-between">
                  <span v-for="d in days" :key="d" class="flex-fill">{{ d }}</span>
                </div>
              </div>

              <div class="calendar-grid">
                <div
                  v-for="date in dates"
                  :key="date.day"
                  class="calendar-cell"
                  :class="{ 'selected-date': date.day === selectedDate }"
                  @click="selectDate(date.day)"
                >
                  {{ date.day }}
                </div>
              </div>
            </div>
          </div>

          <div class="col-md-6 mb-3">
            <label class="form-label fw-semibold">AVAILABLE TIME SLOTS</label>
            <div class="d-flex flex-column gap-2">
              <button
                v-for="slot in timeSlots"
                :key="slot"
                class="btn btn-outline-secondary text-start"
                :class="{ 'btn-dark text-white': selectedSlot === slot }"
                @click="selectSlot(slot)"
              >
                {{ slot }}
              </button>
            </div>
          </div>
        </div>

        <!-- Footer Buttons -->
        <div class="d-flex justify-content-end gap-2 mt-3">
          <button class="btn btn-light" @click="$emit('close')">Cancel</button>
          <button class="btn btn-dark" @click="sendInvites">Send Invites</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { fetchInterviewers, createInterview, fetchJobApplications, createJobApplication } from '@/services/api'

export default {
  name: "ScheduleInterview",
  props: {
    show: Boolean,
    candidateName: {
      type: String,
      default: "John Doe",
    },
    applicationId: {
      type: Number,
      default: null,
    },
  },
  data() {
    return {
      days: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
      monthName: "October",
      year: 2025,
      dates: Array.from({ length: 31 }, (_, i) => ({ day: i + 1 })),
      timeSlots: [
        "9:00 AM - 10:00 AM",
        "10:00 AM - 11:00 AM",
        "11:00 AM - 12:00 PM",
        "1:00 PM - 2:00 PM",
        "2:00 PM - 3:00 PM",
        "3:00 PM - 4:00 PM",
        "4:00 PM - 5:00 PM",
      ],
      selectedDate: 15,
      selectedSlot: "10:00 AM - 11:00 AM",
      // Panel selection
      allInterviewers: [],
      selectedPanelMembers: [],
      panelSearchInput: "",
      showPanelDropdown: false,
      filteredInterviewers: [],
      resolvedApplicationId: null,
    };
  },
  watch: {
    show(newVal) {
      if (newVal) {
        this.loadInterviewers();
        // Add a small delay to ensure resolution happens after modal opens
        setTimeout(() => {
          this.resolveApplicationId();
        }, 100);
      }
    }
  },
  methods: {
    async resolveApplicationId() {
      console.log('=== Resolving Application ID ===');
      console.log('Route params:', this.$route.params);
      console.log('Route query:', this.$route.query);
      
      // If applicationId is directly provided, use it
      if (this.applicationId) {
        this.resolvedApplicationId = this.applicationId;
        console.log('Using provided applicationId:', this.applicationId);
        return;
      }

      // Otherwise, try to fetch the application from route query params
      const candidateId = this.$route.params.id;
      const jobKey = this.$route.query.jobKey;
      const jobTitle = this.$route.query.jobTitle;

      if (!candidateId || (!jobKey && !jobTitle)) {
        console.warn('Cannot resolve application ID - missing candidate ID or job key');
        return;
      }

      try {
        console.log('Fetching applications for candidateId:', candidateId, 'jobKey:', jobKey, 'jobTitle:', jobTitle);
        
        // Try to fetch applications with filters if supported
        let applications = [];
        try {
          const response = await fetchJobApplications({ candidate: parseInt(candidateId) });
          applications = Array.isArray(response) ? response : (response.results || []);
          console.log('Fetched with candidate filter:', applications.length);
        } catch (err) {
          console.log('Filter by candidate not supported, fetching all...');
          const response = await fetchJobApplications();
          applications = Array.isArray(response) ? response : (response.results || []);
        }
        
        console.log('All applications returned:', applications.length);
        
        // Find the application matching this candidate and job
        let matchingApp = null;
        
        // First try to match by numeric jobKey (Job ID)
        if (jobKey) {
          const jobId = parseInt(jobKey);
          matchingApp = applications.find(app => {
            const candidateMatch = app.candidate?.id === parseInt(candidateId) || app.candidate === parseInt(candidateId);
            const jobMatch = app.job?.id === jobId || app.job === jobId;
            console.log(`App ${app.id}: candidate_match=${candidateMatch}, job_match=${jobMatch}, app.job=${app.job}, jobId=${jobId}`);
            return candidateMatch && jobMatch;
          });
        }
        
        // If not found by job ID, try matching by job title
        if (!matchingApp && jobTitle) {
          const decodedTitle = decodeURIComponent(jobTitle);
          matchingApp = applications.find(app => {
            const candidateMatch = app.candidate?.id === parseInt(candidateId) || app.candidate === parseInt(candidateId);
            const jobMatch = app.job?.title === decodedTitle || app.job?.title === jobTitle;
            console.log(`App ${app.id}: candidate_match=${candidateMatch}, job_match=${jobMatch}, app.job.title=${app.job?.title}`);
            return candidateMatch && jobMatch;
          });
        }

        if (matchingApp) {
          this.resolvedApplicationId = matchingApp.id;
          console.log('✓ Resolved application ID:', this.resolvedApplicationId);
        } else {
          console.warn('✗ No matching application found');
          console.log('Available applications:', applications.map(a => ({
            id: a.id,
            candidate: a.candidate,
            candidateId: a.candidate?.id,
            job: a.job,
            jobId: a.job?.id,
            jobTitle: a.job?.title
          })));
          
          console.log('Attempting to create application...');
          
          // Try to create an application if it doesn't exist
          if (jobKey) {
            await this.createApplicationIfNeeded(parseInt(candidateId), parseInt(jobKey));
          }
        }
      } catch (error) {
        console.error('Failed to resolve application ID:', error);
      }
    },
    
    async createApplicationIfNeeded(candidateId, jobId) {
      try {
        console.log('Creating new application for candidateId:', candidateId, 'jobId:', jobId);
        
        const newApp = await createJobApplication({
          job: jobId,
          candidate: candidateId,
          status: 'SHORTLISTED'
        });
        
        this.resolvedApplicationId = newApp.id;
        console.log('✓ Created application with ID:', this.resolvedApplicationId);
      } catch (error) {
        console.error('Failed to create application:', error);
        console.error('Error details:', {
          message: error.message,
          status: error.status,
          body: error.body
        });
      }
    },
    
    async loadInterviewers() {
      try {
        const response = await fetchInterviewers();
        this.allInterviewers = response.results || response;
        this.filteredInterviewers = this.allInterviewers;
      } catch (error) {
        console.error('Failed to load interviewers:', error);
        this.allInterviewers = [];
      }
    },
    filterInterviewers() {
      if (!this.panelSearchInput.trim()) {
        this.filteredInterviewers = this.allInterviewers;
      } else {
        const query = this.panelSearchInput.toLowerCase();
        this.filteredInterviewers = this.allInterviewers.filter(interviewer =>
          interviewer.username.toLowerCase().includes(query) ||
          interviewer.email.toLowerCase().includes(query)
        );
      }
    },
    isInterviewerSelected(interviewerId) {
      return this.selectedPanelMembers.some(member => member.id === interviewerId);
    },
    addPanelMember(interviewer) {
      if (!this.isInterviewerSelected(interviewer.id)) {
        this.selectedPanelMembers.push(interviewer);
      }
      this.panelSearchInput = "";
      this.filteredInterviewers = this.allInterviewers;
    },
    removePanelMember(interviewerId) {
      this.selectedPanelMembers = this.selectedPanelMembers.filter(
        member => member.id !== interviewerId
      );
    },
    selectDate(day) {
      this.selectedDate = day;
    },
    selectSlot(slot) {
      this.selectedSlot = slot;
    },
    prevMonth() {
      // No month change (hardcoded October 2025)
    },
    nextMonth() {
      // No month change (hardcoded October 2025)
    },
    sendInvites() {
      if (this.selectedPanelMembers.length === 0) {
        alert("Please select at least one interviewer for the panel.");
        return;
      }
      
      const appId = this.resolvedApplicationId || this.applicationId;
      if (!appId) {
        console.warn('Application ID still not resolved. Attempting once more...');
        this.resolveApplicationId();
        
        // Retry after a short delay
        setTimeout(() => {
          const retryAppId = this.resolvedApplicationId || this.applicationId;
          if (!retryAppId) {
            alert("Application ID is missing. Cannot schedule interview. Please try again.");
            return;
          }
          this.createInterview(retryAppId);
        }, 500);
        return;
      }

      this.createInterview(appId);
    },
    
    createInterview(appId) {
      // Parse the selected date and time slot
      const timeMatch = this.selectedSlot.match(/(\d+):(\d+)\s(AM|PM)/);
      if (!timeMatch) {
        alert("Invalid time slot format.");
        return;
      }

      let hour = parseInt(timeMatch[1]);
      const minute = parseInt(timeMatch[2]);
      const period = timeMatch[3];
      
      // Convert to 24-hour format
      if (period === "PM" && hour !== 12) {
        hour += 12;
      } else if (period === "AM" && hour === 12) {
        hour = 0;
      }

      // Create ISO datetime strings
      const startDateTime = new Date(this.year, this.getMonthIndex(), this.selectedDate, hour, minute, 0);
      const endDateTime = new Date(this.year, this.getMonthIndex(), this.selectedDate, hour + 1, minute, 0);

      const interviewData = {
        application_id: appId,
        scheduled_start: startDateTime.toISOString(),
        scheduled_end: endDateTime.toISOString(),
        panel_ids: this.selectedPanelMembers.map(m => m.id),
        round_number: 1,
        status: "SCHEDULED",
      };

      console.log('Creating interview with data:', interviewData);

      // Send to backend
      createInterview(interviewData)
        .then(() => {
          const panelNames = this.selectedPanelMembers.map(m => m.username).join(", ");
          alert(`Interview scheduled successfully with panel: [${panelNames}]`);
          this.selectedPanelMembers = [];
          this.panelSearchInput = "";
          this.$emit('close');
        })
        .catch(error => {
          console.error('Failed to create interview:', error);
          alert(`Failed to schedule interview: ${error.message || 'Unknown error'}`);
        });
    },
    getMonthIndex() {
      // October = 9 (0-indexed)
      const monthMap = {
        "January": 0, "February": 1, "March": 2, "April": 3,
        "May": 4, "June": 5, "July": 6, "August": 7,
        "September": 8, "October": 9, "November": 10, "December": 11
      };
      return monthMap[this.monthName] || 9;
    },
  },
};
</script>

<style scoped>
.modal-content {
  width: 100%;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
  text-align: center;
}

.calendar-cell {
  padding: 6px 0;
  border-radius: 6px;
  cursor: pointer;
  color: white;
  background-color: #111;
}

.calendar-cell:hover {
  background-color: #333;
}

.selected-date {
  background-color: #495057 !important;
  border: 2px solid #6c757d;
}
</style>