import { createRouter, createWebHistory } from 'vue-router'
import ChatLayout from '../components/ChatLayout.vue'

const routes = [
  {
    path: '/',
    component: ChatLayout,
    children: [
      {
        path: '',
        name: 'ChatList',
        component: () => import('../views/ChatList.vue')
      },
      {
        path: 'chat/:id',
        name: 'ChatDetail',
        component: () => import('../views/ChatDetail.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router