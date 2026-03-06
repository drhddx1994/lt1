<template>
  <div class="chat-layout">
    <!-- 主内容区 -->
    <div class="main-content">
      <div class="content-wrapper">
        <router-view />
      </div>
      
      <!-- 底部切换栏 -->
      <div class="bottom-nav">
        <router-link to="/chat" class="nav-item">
          <span class="nav-icon">💬</span>
          <span class="nav-text">聊天</span>
        </router-link>
        <router-link to="/chat/friends" class="nav-item">
          <span class="nav-icon">👥</span>
          <span class="nav-text">好友</span>
        </router-link>
        <router-link to="/chat/groups" class="nav-item">
          <span class="nav-icon">👪</span>
          <span class="nav-text">群组</span>
        </router-link>
        <router-link to="/chat/profile" class="nav-item">
          <span class="nav-icon">👤</span>
          <span class="nav-text">我的</span>
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { onMounted } from 'vue'

const router = useRouter()

// 页面加载
onMounted(() => {
  console.log('ChatLayout mounted')
})
</script>

<style scoped>
.chat-layout {
  width: 100%;
  height: 100vh;
  background-color: #fff;
}

.main-content {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #fff;
}

.content-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 底部切换栏样式 */
.bottom-nav {
  display: flex;
  border-top: 1px solid #e0e0e0;
  background-color: #fff;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
}

.nav-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 12px 0;
  text-decoration: none;
  color: #666;
  transition: all 0.2s;
}

.nav-item:hover {
  color: #1890ff;
  background-color: #f5f5f5;
}

.nav-item.router-link-active {
  color: #1890ff;
  background-color: #f0f7ff;
}

.nav-icon {
  font-size: 20px;
  margin-bottom: 4px;
}

.nav-text {
  font-size: 12px;
  font-weight: 500;
}
</style>