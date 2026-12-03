<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  resource: {
    type: String,
    required: true,
  },
})

const resources = {
  users: {
    title: 'Users',
    description: 'A directory of people and their contact details.',
    endpoint: 'https://jsonplaceholder.typicode.com/users',
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'username', label: 'Username' },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Phone' },
      { key: 'website', label: 'Website' },
    ],
  },
  posts: {
    title: 'Posts',
    description: 'Browse posts shared by the community.',
    endpoint: 'https://jsonplaceholder.typicode.com/posts',
    columns: [
      { key: 'id', label: 'ID' },
      { key: 'userId', label: 'Author ID' },
      { key: 'title', label: 'Title' },
      { key: 'body', label: 'Content' },
    ],
  },
  comments: {
    title: 'Comments',
    description: 'Conversations and replies from across the dashboard.',
    endpoint: 'https://jsonplaceholder.typicode.com/comments',
    columns: [
      { key: 'id', label: 'ID' },
      { key: 'postId', label: 'Post ID' },
      { key: 'name', label: 'Name' },
      { key: 'email', label: 'Email' },
      { key: 'body', label: 'Comment' },
    ],
  },
}

const pageSize = 8
const rows = ref([])
const search = ref('')
const currentPage = ref(1)
const loading = ref(false)
const error = ref('')
let activeRequest

const resourceInfo = computed(() => resources[props.resource])
const filteredRows = computed(() => {
  const query = search.value.trim().toLowerCase()
  if (!query) return rows.value

  return rows.value.filter((row) =>
    resourceInfo.value.columns.some((column) =>
      String(row[column.key] ?? '').toLowerCase().includes(query),
    ),
  )
})
const pageCount = computed(() => Math.max(1, Math.ceil(filteredRows.value.length / pageSize)))
const visibleRows = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredRows.value.slice(start, start + pageSize)
})
const firstResult = computed(() =>
  filteredRows.value.length ? (currentPage.value - 1) * pageSize + 1 : 0,
)
const lastResult = computed(() => Math.min(currentPage.value * pageSize, filteredRows.value.length))

watch(search, () => {
  currentPage.value = 1
})

watch(
  () => props.resource,
  async (resource) => {
    activeRequest?.abort()
    const controller = new AbortController()
    activeRequest = controller
    loading.value = true
    error.value = ''
    rows.value = []
    search.value = ''
    currentPage.value = 1

    try {
      const response = await fetch(resources[resource].endpoint, { signal: controller.signal })
      if (!response.ok) {
        throw new Error(`Could not load ${resources[resource].title.toLowerCase()} (HTTP ${response.status}).`)
      }
      rows.value = await response.json()
    } catch (caughtError) {
      if (caughtError.name !== 'AbortError') {
        error.value =
          caughtError instanceof Error
            ? caughtError.message
            : 'Could not load the data. Check your connection and try again.'
      }
    } finally {
      if (!controller.signal.aborted) loading.value = false
    }
  },
  { immediate: true },
)
</script>

<template>
  <section class="dashboard-page">
    <div class="page-heading">
      <div>
        <p class="eyebrow">YOUR WORKSPACE</p>
        <h1>{{ resourceInfo.title }}</h1>
        <p class="page-description">{{ resourceInfo.description }}</p>
      </div>
      <div class="data-source"><span class="status-dot"></span> Live sample data</div>
    </div>

    <div class="table-card">
      <div class="table-toolbar">
        <div>
          <h2>{{ resourceInfo.title }} directory</h2>
          <p>Search across any field in this table</p>
        </div>
        <label class="search-box">
          <span class="search-icon" aria-hidden="true">⌕</span>
          <input v-model="search" type="search" :aria-label="`Search ${resourceInfo.title}`" placeholder="Search..." />
        </label>
      </div>

      <div v-if="loading" class="table-message" role="status">
        <span class="loading-spinner"></span>
        Loading {{ resourceInfo.title.toLowerCase() }}...
      </div>
      <div v-else-if="error" class="table-message error-message" role="alert">
        <span>{{ error }}</span>
        <button class="retry-button" type="button" @click="$router.go(0)">Try again</button>
      </div>
      <div v-else-if="filteredRows.length === 0" class="table-message">
        {{ rows.length ? 'No results match your search.' : 'No data available.' }}
      </div>
      <div v-else class="table-scroll">
        <table>
          <thead>
            <tr>
              <th v-for="column in resourceInfo.columns" :key="column.key" scope="col">
                {{ column.label }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in visibleRows" :key="row.id">
              <td v-for="column in resourceInfo.columns" :key="column.key">
                {{ row[column.key] }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <footer v-if="!loading && !error && filteredRows.length" class="table-footer">
        <span>Showing <strong>{{ firstResult }}–{{ lastResult }}</strong> of <strong>{{ filteredRows.length }}</strong></span>
        <div class="pagination" aria-label="Table pagination">
          <button
            type="button"
            aria-label="Previous page"
            :disabled="currentPage === 1"
            @click="currentPage--"
          >
            Previous
          </button>
          <span>Page {{ currentPage }} of {{ pageCount }}</span>
          <button
            type="button"
            aria-label="Next page"
            :disabled="currentPage === pageCount"
            @click="currentPage++"
          >
            Next
          </button>
        </div>
      </footer>
    </div>
    <p class="data-attribution">Sample data provided by JSONPlaceholder</p>
  </section>
</template>
