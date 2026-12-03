<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { register, signIn } from '../auth'

const props = defineProps({
  mode: {
    type: String,
    required: true,
  },
})

const route = useRoute()
const router = useRouter()
const username = ref('')
const password = ref('')
const confirmPassword = ref('')
const error = ref('')
const isSubmitting = ref(false)
const accountCreated = ref(false)

watch(
  () => props.mode,
  () => {
    error.value = ''
    accountCreated.value = false
    password.value = ''
    confirmPassword.value = ''
  },
)

async function submit() {
  error.value = ''

  if (!username.value.trim() || !password.value) {
    error.value = 'Enter your username and password to continue.'
    return
  }

  if (props.mode === 'signup' && password.value !== confirmPassword.value) {
    error.value = 'Those passwords do not match.'
    return
  }

  isSubmitting.value = true
  try {
    if (props.mode === 'signup') {
      await register(username.value, password.value)
      password.value = ''
      confirmPassword.value = ''
      accountCreated.value = true
      return
    }

    await signIn(username.value, password.value)
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/users'
    await router.replace(redirect)
  } catch (caughtError) {
    error.value = caughtError instanceof Error ? caughtError.message : 'Something went wrong. Please try again.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <section class="auth-page">
    <div class="auth-decoration decoration-one"></div>
    <div class="auth-decoration decoration-two"></div>

    <div class="auth-card">
      <RouterLink class="brand auth-brand" to="/login">
        <span class="brand-mark">O</span>
        <span>orbit<span class="brand-light">. dashboard</span></span>
      </RouterLink>

      <div v-if="accountCreated" class="auth-heading">
        <p class="eyebrow">ACCOUNT CREATED</p>
        <h1>You're all set, {{ username }}!</h1>
        <p class="auth-subtitle">
          Your account was created successfully. Sign in to continue to your dashboard.
        </p>
        <RouterLink class="primary-button auth-submit success-sign-in" to="/login">
          Sign in
        </RouterLink>
      </div>

      <div v-else class="auth-heading">
        <p class="eyebrow">{{ mode === 'signup' ? 'GET STARTED' : 'WELCOME BACK' }}</p>
        <h1>{{ mode === 'signup' ? 'Create your account' : 'Sign in to your account' }}</h1>
        <p class="auth-subtitle">
          {{
            mode === 'signup'
              ? 'Create an account to explore your dashboard.'
              : 'Enter your details to continue to your dashboard.'
          }}
        </p>
      </div>

      <form v-if="!accountCreated" class="auth-form" @submit.prevent="submit">
        <label for="username">Username</label>
        <input
          id="username"
          v-model="username"
          autocomplete="username"
          placeholder="e.g. alex"
          required
        />

        <label for="password">Password</label>
        <input
          id="password"
          v-model="password"
          :autocomplete="mode === 'signup' ? 'new-password' : 'current-password'"
          type="password"
          placeholder="Enter your password"
          required
        />

        <template v-if="mode === 'signup'">
          <label for="confirm-password">Confirm password</label>
          <input
            id="confirm-password"
            v-model="confirmPassword"
            autocomplete="new-password"
            type="password"
            placeholder="Re-enter your password"
            required
          />
        </template>

        <p v-if="error" class="form-error" role="alert">
          {{ error }}
          <RouterLink v-if="mode === 'login' && error.includes('sign up')" to="/signup">
            Sign up
          </RouterLink>
        </p>

        <button class="primary-button auth-submit" type="submit" :disabled="isSubmitting">
          {{
            isSubmitting
              ? 'Please wait...'
              : mode === 'signup'
                ? 'Create account'
                : 'Sign in'
          }}
        </button>
      </form>

      <p v-if="!accountCreated" class="auth-switch">
        {{ mode === 'signup' ? 'Already have an account?' : 'New to Orbit?' }}
        <RouterLink :to="mode === 'signup' ? '/login' : '/signup'">
          {{ mode === 'signup' ? 'Sign in' : 'Create an account' }}
        </RouterLink>
      </p>
      <p class="local-note">Demo app · Your account is saved in this browser only</p>
    </div>
  </section>
</template>
