<template>
  <div class="notification-center">
    <!-- Header -->
    <div class="notification-header">
      <h2>Notifications Center</h2>
      <div class="header-actions">
        <button 
          class="btn-filter" 
          :class="{ active: filter === 'all' }"
          @click="filter = 'all'"
        >
          All
        </button>
        <button 
          class="btn-filter" 
          :class="{ active: filter === 'unread' }"
          @click="filter = 'unread'"
        >
          Unread
        </button>
        <button 
          class="btn-filter" 
          :class="{ active: filter === 'system' }"
          @click="filter = 'system'"
        >
          System
        </button>
        <button 
          class="btn-filter" 
          :class="{ active: filter === 'applications' }"
          @click="filter = 'applications'"
        >
          Job Applications
        </button>
        <button 
          class="btn-filter" 
          :class="{ active: filter === 'messages' }"
          @click="filter = 'messages'"
        >
          Messages
        </button>
        <button 
          class="btn-filter" 
          :class="{ active: filter === 'reminders' }"
          @click="filter = 'reminders'"
        >
          Reminders
        </button>
        <button class="btn-mark-all" @click="markAllAsRead">
          Mark All as Read
        </button>
      </div>
    </div>

    <!-- Notification List -->
    <div class="notification-list">
      <div v-if="apiError" class="alert alert-warning" role="alert">{{ apiError }}</div>
      <div
        v-for="notification in filteredNotifications"
        :key="notification.id"
        class="notification-card"
        :class="{ unread: !notification.read }"
      >
        <div class="notification-left">
          <input 
            type="checkbox" 
            class="notification-checkbox" 
            :checked="notification.read"
            @change="markAsRead(notification.id)"
          />
          <div class="notification-icon">
            <i :class="getIconClass(notification.type)"></i>
          </div>
        </div>
        
        <div class="notification-content">
          <h4>{{ notification.title }}</h4>
          <p>{{ notification.message }}</p>
          <div class="notification-meta">
            <span class="time">{{ notification.time }}</span>
          </div>
        </div>

        <div class="notification-actions">
          <span v-if="!notification.read" class="badge-new">New</span>
          <button 
            class="btn-view" 
            @click="viewDetails(notification)"
          >
            View Details
          </button>
          <button 
            class="btn-delete" 
            @click="deleteNotification(notification.id)"
          >
            ×
          </button>
        </div>
      </div>

      <!-- Empty State -->
      <div v-if="filteredNotifications.length === 0" class="empty-state">
        <i class="bi bi-bell-slash"></i>
        <h3>No notifications</h3>
        <p>{{ filter === 'unread' ? 'All caught up!' : 'You have no notifications yet.' }}</p>
      </div>
    </div>
  </div>
</template>

<script>
import { fetchInterviewFeedback, fetchInterviews, fetchJobApplications } from '@/services/api'

export default {
  name: 'NotificationCenter',
  data() {
    return {
      filter: 'all',
      notifications: [],
      apiError: ''
    }
  },
  created() {
    this.loadNotifications()
  },
  computed: {
    filteredNotifications() {
      if (this.filter === 'unread') {
        return this.notifications.filter(n => !n.read)
      }
      if (this.filter === 'system') {
        return this.notifications.filter(n => n.type === 'system')
      }
      if (this.filter === 'applications') {
        return this.notifications.filter(n => n.type === 'application')
      }
      if (this.filter === 'messages') {
        return this.notifications.filter(n => n.type === 'message')
      }
      if (this.filter === 'reminders') {
        return this.notifications.filter(n => n.type === 'reminder')
      }
      return this.notifications
    }
  },
  methods: {
    getIconClass(type) {
      const icons = {
        application: 'bi bi-briefcase',
        message: 'bi bi-envelope',
        system: 'bi bi-info-circle',
        reminder: 'bi bi-bell'
      }
      return icons[type] || 'bi bi-bell'
    },
    async loadNotifications() {
      this.apiError = ''
      try {
        const [applications, interviews, feedback] = await Promise.all([
          fetchJobApplications({ page_size: 50 }),
          fetchInterviews({ page_size: 50 }),
          fetchInterviewFeedback({ page_size: 50 })
        ])

        const appNotices = (applications?.results || []).map((app) => ({
          id: `app-${app.id}`,
          type: 'application',
          category: 'Job Applications',
          title: `Application ${app.status || 'update'}`,
          message: `${app.candidate_profile?.user?.username || 'Candidate'} for ${app.job?.title || 'a role'} now ${app.status || 'updated'}.`,
          time: app.created_at || new Date().toISOString(),
          read: false
        }))

        const interviewNotices = (interviews?.results || []).map((item) => ({
          id: `int-${item.id}`,
          type: 'reminder',
          category: 'Reminders',
          title: `Interview for ${item.application?.job?.title || 'role'}`,
          message: `Interview scheduled with ${item.application?.candidate?.user?.username || 'candidate'} at ${item.scheduled_start || 'TBD'}.`,
          time: item.scheduled_start || new Date().toISOString(),
          read: false
        }))

        const feedbackNotices = (feedback?.results || []).map((fb) => ({
          id: `fb-${fb.id}`,
          type: 'message',
          category: 'Messages',
          title: 'New interview feedback submitted',
          message: `${fb.panelist?.user?.username || 'Panelist'} left feedback for ${fb.interview?.application?.candidate?.user?.username || 'candidate'}.`,
          time: fb.created_at || new Date().toISOString(),
          read: true
        }))

        this.notifications = [...appNotices, ...interviewNotices, ...feedbackNotices]
      } catch (error) {
        console.error('Unable to load notifications', error)
        this.apiError = 'Unable to pull live notifications. Please verify backend connectivity.'
      }
    },
    markAsRead(id) {
      const notification = this.notifications.find(n => n.id === id)
      if (notification) {
        notification.read = !notification.read
      }
    },
    markAllAsRead() {
      this.notifications.forEach(n => n.read = true)
    },
    deleteNotification(id) {
      const index = this.notifications.findIndex(n => n.id === id)
      if (index !== -1) {
        this.notifications.splice(index, 1)
      }
    },
    viewDetails(notification) {
      alert(`Viewing details for: ${notification.title}`)
      // Navigate to detail page or show modal
    }
  }
}
</script>

<style scoped>
.notification-center {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  background-color: #f8f9fa;
  min-height: 100vh;
}

.notification-header {
  background: white;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.notification-header h2 {
  margin: 0 0 20px 0;
  font-size: 24px;
  font-weight: 600;
  color: #1a1a1a;
}

.header-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  align-items: center;
}

.btn-filter {
  padding: 8px 16px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 14px;
  color: #666;
}

.btn-filter:hover {
  background: #f8f9fa;
}

.btn-filter.active {
  background: #495057;
  color: white;
  border-color: #495057;
}

.btn-mark-all {
  padding: 8px 16px;
  background: white;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  color: #666;
  margin-left: auto;
}

.btn-mark-all:hover {
  background: #f8f9fa;
}

.notification-list {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.notification-card {
  display: flex;
  gap: 15px;
  padding: 20px;
  background: white;
  border-bottom: 1px solid #e0e0e0;
  transition: all 0.2s;
  align-items: flex-start;
}

.notification-card:first-child {
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
}

.notification-card:last-child {
  border-bottom-left-radius: 8px;
  border-bottom-right-radius: 8px;
  border-bottom: none;
}

.notification-card.unread {
  background: #f8f9ff;
  border-left: 3px solid #007bff;
}

.notification-card:hover {
  background: #f8f9fa;
}

.notification-left {
  display: flex;
  gap: 12px;
  align-items: center;
}

.notification-checkbox {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.notification-icon {
  width: 40px;
  height: 40px;
  border-radius: 4px;
  background: #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 18px;
  color: #666;
}

.notification-content {
  flex: 1;
}

.notification-content h4 {
  margin: 0 0 6px 0;
  font-size: 15px;
  font-weight: 600;
  color: #1a1a1a;
}

.notification-content p {
  margin: 0 0 8px 0;
  color: #666;
  font-size: 14px;
  line-height: 1.5;
}

.notification-meta .time {
  font-size: 13px;
  color: #999;
}

.notification-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.badge-new {
  padding: 4px 10px;
  background: #495057;
  color: white;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.btn-view {
  padding: 6px 14px;
  background: white;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  color: #666;
  white-space: nowrap;
}

.btn-view:hover {
  background: #f8f9fa;
  border-color: #999;
}

.btn-delete {
  width: 28px;
  height: 28px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: #999;
  padding: 0;
}

.btn-delete:hover {
  background: #f8f9fa;
  color: #dc3545;
  border-color: #dc3545;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 8px;
}

.empty-state i {
  font-size: 64px;
  margin-bottom: 20px;
  display: block;
  color: #ccc;
}

.empty-state h3 {
  margin: 0 0 10px 0;
  color: #666;
}

.empty-state p {
  margin: 0;
  color: #999;
}

@media (max-width: 768px) {
  .header-actions {
    flex-direction: column;
    align-items: stretch;
  }
  
  .btn-mark-all {
    margin-left: 0;
  }
  
  .notification-card {
    flex-direction: column;
  }
  
  .notification-left {
    width: 100%;
  }
  
  .notification-actions {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
