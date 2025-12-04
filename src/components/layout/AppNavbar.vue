<template>
  <nav class="navbar navbar-expand-lg navbar-light bg-white border-bottom shadow-sm-sm" aria-label="Primary navigation">
    <div class="container-fluid px-4">
      <router-link class="navbar-brand fw-bold" :to="brandRoute">{{ brandLabel }}</router-link>

      <button
        class="navbar-toggler"
        type="button"
        data-bs-toggle="collapse"
        :data-bs-target="`#${id}`"
        aria-controls="navbarNav"
        aria-expanded="false"
        aria-label="Toggle navigation"
      >
        <span class="navbar-toggler-icon"></span>
      </button>

      <div class="collapse navbar-collapse" :id="id">
        <ul class="navbar-nav ms-auto align-items-lg-center">
          <li v-for="link in links" :key="link.to" class="nav-item">
            <router-link class="nav-link" :class="{ active: link.active }" :to="link.to">
              {{ link.label }}
            </router-link>
          </li>

          <li v-if="$slots.actions" class="nav-item">
            <div class="nav-link p-0">
              <slot name="actions" />
            </div>
          </li>

          <li v-if="userName" class="nav-item dropdown">
            <a
              class="nav-link dropdown-toggle"
              href="#"
              id="profileDropdown"
              role="button"
              data-bs-toggle="dropdown"
              aria-expanded="false"
            >
              {{ userName }}
            </a>
            <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="profileDropdown">
              <li v-if="profileRoute">
                <router-link class="dropdown-item" :to="profileRoute">Profile</router-link>
              </li>
              <li v-if="settingsRoute">
                <router-link class="dropdown-item" :to="settingsRoute">Settings</router-link>
              </li>
              <li><hr class="dropdown-divider"></li>
              <li><a class="dropdown-item" href="#" @click.prevent="$emit('logout')">Logout</a></li>
            </ul>
          </li>
        </ul>
      </div>
    </div>
  </nav>
</template>

<script>
export default {
  name: 'AppNavbar',
  props: {
    brandLabel: {
      type: String,
      default: 'XYZ Hiring'
    },
    brandRoute: {
      type: String,
      default: '/'
    },
    links: {
      type: Array,
      default: () => []
    },
    userName: {
      type: String,
      default: ''
    },
    profileRoute: {
      type: String,
      default: ''
    },
    settingsRoute: {
      type: String,
      default: ''
    },
    id: {
      type: String,
      default: () => `navbar-${Math.random().toString(36).slice(2, 7)}`
    }
  }
}
</script>

<style scoped>
.shadow-sm-sm {
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);
}
</style>
