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
          <div class="input-group">
            <span class="input-group-text bg-light border-end-0">
              <i class="bi bi-person-circle"></i>
            </span>
            <input
              type="text"
              class="form-control border-start-0"
              readonly
              value="Liam Johnson"
            />
            <span class="input-group-text bg-light">
              <i class="bi bi-search"></i>
            </span>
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
export default {
  name: "ScheduleInterview",
  props: {
    show: Boolean,
    candidateName: {
      type: String,
      default: "John Doe",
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
    };
  },
  methods: {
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
      alert(
        `Invite sent for ${this.monthName} ${this.selectedDate}, ${this.year} at ${this.selectedSlot}`
      );
      this.$emit('close');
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