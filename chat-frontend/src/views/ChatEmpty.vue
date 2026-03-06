<template>
  <div class="chat-empty">
    <div class="empty-content">
      <div class="empty-icon">💬</div>
      <h3>暂无聊天</h3>
      <p>点击底部导航栏的"好友"按钮添加好友开始聊天</p>
      <button class="new-chat-btn" @click="goToFriends">添加好友</button>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const goToFriends = () => {
  router.push('/chat/friends')
}
</script>

<style scoped>
.chat-empty {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f5f5;
}

.empty-content {
  text-align: center;
  max-width: 400px;
  padding: 40px;
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 24px;
}

.empty-content h3 {
  margin: 0 0 8px 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.empty-content p {
  margin: 0 0 24px 0;
  font-size: 14px;
  color: #666;
}

.new-chat-btn {
  padding: 12px 24px;
  background-color: #1890ff;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.new-chat-btn:hover {
  background-color: #1677ff;
}
</style>