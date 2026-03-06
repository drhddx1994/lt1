import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import ChatDetail from '../views/ChatDetail.vue'
import ChatEmpty from '../views/ChatEmpty.vue'
import Friends from '../views/Friends.vue'
import Groups from '../views/Groups.vue'
import ChatLayout from '../components/ChatLayout.vue'
import UserSetup from '../views/UserSetup.vue'
import Profile from '../views/Profile.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/setup',
    name: 'UserSetup',
    component: UserSetup
  },
  {
    path: '/chat',
    component: ChatLayout,
    children: [
      {
        path: '',
        name: 'ChatEmpty',
        component: ChatEmpty
      },
      {
        path: 'detail/:id',
        name: 'ChatDetail',
        component: ChatDetail
      },
      {
        path: 'friends',
        name: 'Friends',
        component: Friends
      },
      {
      path: 'groups',
      name: 'Groups',
      component: Groups
    },
    {
      path: 'profile',
      name: 'Profile',
      component: Profile
    }
  ]
}
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 全局导航守卫，检查用户是否已设置ID
router.beforeEach((to, from, next) => {
  // 检查是否已设置用户ID
  const userId = localStorage.getItem('userId')
  
  // 如果用户访问的不是设置页面，且未设置ID，则重定向到设置页面
  if (to.path !== '/setup' && !userId) {
    next('/setup')
  } else {
    next()
  }
})

export default router