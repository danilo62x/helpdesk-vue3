import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior() {
    return { top: 0 }
  },
  routes: [
    // Public customer portal (navbar + footer)
    {
      path: '/',
      name: 'help-center',
      component: () => import('@/views/public/HelpCenterView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/kb',
      name: 'kb',
      component: () => import('@/views/public/KbListView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/kb/:slug',
      name: 'article',
      component: () => import('@/views/public/ArticleView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/abrir-chamado',
      name: 'new-ticket',
      component: () => import('@/views/public/NewTicketView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/acompanhar',
      name: 'track-ticket',
      component: () => import('@/views/public/TrackTicketView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/sobre',
      name: 'about',
      component: () => import('@/views/public/AboutView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/contato',
      name: 'contact',
      component: () => import('@/views/public/ContactView.vue'),
      meta: { layout: 'public' },
    },

    // Auth (blank layout)
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/public/LoginView.vue'),
      meta: { layout: 'blank' },
    },
    {
      path: '/registro',
      name: 'register',
      component: () => import('@/views/public/RegisterView.vue'),
      meta: { layout: 'blank' },
    },
    {
      path: '/esqueci-senha',
      name: 'forgot-password',
      component: () => import('@/views/public/ForgotPasswordView.vue'),
      meta: { layout: 'blank' },
    },

    // App (guarded, sidebar layout)
    {
      path: '/app',
      name: 'dashboard',
      component: () => import('@/views/app/DashboardView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/tickets',
      name: 'tickets',
      component: () => import('@/views/app/TicketsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/tickets/:id',
      name: 'ticket-detail',
      component: () => import('@/views/app/TicketDetailView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/base-conhecimento',
      name: 'kb-manage',
      component: () => import('@/views/app/KbManageView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/agentes',
      name: 'agents',
      component: () => import('@/views/app/AgentsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/configuracoes',
      name: 'settings',
      component: () => import('@/views/app/SettingsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },

    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/app/NotFoundView.vue'),
      meta: { layout: 'blank' },
    },
  ],
})

router.beforeEach((to, _from, next) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    next({ name: 'login', query: { redirect: to.fullPath } })
  } else {
    next()
  }
})

export default router
