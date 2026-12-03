<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getSession, signOut } from './auth'

const route = useRoute()
const router = useRouter()
const username = computed(() => getSession()?.username ?? '')
const showDashboard = computed(() => route.meta.requiresAuth)

function logout() {
  signOut()
  router.push('/login')
}
</script>

<template>
  <div class="app-shell">
    <header v-if="showDashboard" class="topbar">
      <RouterLink class="brand" to="/users" aria-label="Orbit Dashboard home">
        <span class="brand-mark">O</span>
        <span>orbit<span class="brand-light">. dashboard</span></span>
      </RouterLink>

      <nav class="main-nav" aria-label="Main navigation">
        <RouterLink to="/users">Users</RouterLink>
        <RouterLink to="/posts">Posts</RouterLink>
        <RouterLink to="/comments">Comments</RouterLink>
      </nav>

      <div class="account">
        <span class="avatar" aria-hidden="true">{{ username.charAt(0).toUpperCase() }}</span>
        <span class="account-name">{{ username }}</span>
        <button class="logout-button" type="button" @click="logout">Sign out</button>
      </div>
    </header>

    <main>
      <RouterView />
    </main>
  </div>
</template>
