import { createRouter, createWebHistory } from 'vue-router'
import { getSession } from './auth'
import AuthView from './views/AuthView.vue'
import DataTableView from './views/DataTableView.vue'
import NotFoundView from './views/NotFoundView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/users' },
    { path: '/login', component: AuthView, props: { mode: 'login' }, meta: { guestOnly: true } },
    { path: '/signup', component: AuthView, props: { mode: 'signup' }, meta: { guestOnly: true } },
    {
      path: '/users',
      component: DataTableView,
      props: { resource: 'users' },
      meta: { requiresAuth: true },
    },
    {
      path: '/posts',
      component: DataTableView,
      props: { resource: 'posts' },
      meta: { requiresAuth: true },
    },
    {
      path: '/comments',
      component: DataTableView,
      props: { resource: 'comments' },
      meta: { requiresAuth: true },
    },
    { path: '/:pathMatch(.*)*', component: NotFoundView },
  ],
})

router.beforeEach((to) => {
  const isSignedIn = Boolean(getSession())

  if (to.meta.requiresAuth && !isSignedIn) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }

  if (to.meta.guestOnly && isSignedIn) {
    return '/users'
  }
})

export default router
