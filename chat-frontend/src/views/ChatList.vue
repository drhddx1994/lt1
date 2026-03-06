<template>
  <div class="chat-list-content">
    <!-- 会话列表区域 -->
    <div class="chat-items">
      <!-- 模拟会话项 1 -->
      <router-link to="/chat/detail/1" class="chat-item active">
        <div class="chat-avatar">
          <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20portrait%20male&image_size=square" alt="张三" />
        </div>
        <div class="chat-info">
          <div class="chat-header">
            <h4 class="chat-name">张三</h4>
            <span class="chat-time">10:02</span>
          </div>
          <p class="chat-preview">挺好的，在忙项目</p>
        </div>
      </router-link>
      
      <!-- 模拟会话项 2 -->
      <router-link to="/chat/detail/2" class="chat-item">
        <div class="chat-avatar">
          <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20portrait%20female&image_size=square" alt="李四" />
        </div>
        <div class="chat-info">
          <div class="chat-header">
            <h4 class="chat-name">李四</h4>
            <span class="chat-time">09:30</span>
          </div>
          <p class="chat-preview">明天会议几点开始？</p>
        </div>
      </router-link>
      
      <!-- 模拟会话项 3 -->
      <router-link to="/chat/detail/3" class="chat-item">
        <div class="chat-avatar">
          <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20portrait%20group&image_size=square" alt="项目组" />
        </div>
        <div class="chat-info">
          <div class="chat-header">
            <h4 class="chat-name">项目组</h4>
            <span class="chat-time">昨天</span>
          </div>
          <p class="chat-preview">[群消息] 王五: 进度报告已更新</p>
        </div>
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 预留新建聊天功能
const createPrivateChat = () => {
  console.log('新建私聊')
}

const createGroupChat = () => {
  console.log('新建群聊')
}
</script>

<style scoped>
.chat-list-content {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.chat-items {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}

.chat-item {
  display: flex;
  align-items: center;
  padding: 12px;
  margin-bottom: 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.2s;
  text-decoration: none;
  color: inherit;
}

.chat-item:hover {
  background-color: #f0f0f0;
}

.chat-item.active {
  background-color: #e6f4ff;
}

.chat-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
  margin-right: 12px;
}

.chat-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.chat-info {
  flex: 1;
  min-width: 0;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.chat-name {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.chat-time {
  font-size: 12px;
  color: #999;
}

.chat-preview {
  margin: 0;
  font-size: 12px;
  color: #999;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>