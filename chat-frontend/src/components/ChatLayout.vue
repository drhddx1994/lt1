<template>
  <div class="chat-layout">
    <!-- 左侧：会话列表区 -->
    <div class="sidebar">
      <div class="sidebar-header">
        <h2>聊天平台</h2>
        <button class="new-chat-btn">+ 新聊天</button>
      </div>
      <div class="chat-list">
        <router-view />
      </div>
    </div>
    
    <!-- 右侧：聊天窗口区 -->
    <div class="main-content">
      <div class="chat-header">
        <h3>张三</h3>
      </div>
      <div class="message-list">
        <!-- 消息展示区 -->
        <div class="message-item other-message">
          <div class="message-avatar">
            <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20portrait%20male&image_size=square" alt="张三" />
          </div>
          <div class="message-content">
            <div class="message-bubble">你好！</div>
            <div class="message-time">10:00</div>
          </div>
        </div>
        <div class="message-item self-message">
          <div class="message-content">
            <div class="message-bubble">你好，最近怎么样？</div>
            <div class="message-time">10:01</div>
          </div>
          <div class="message-avatar">
            <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20portrait%20default&image_size=square" alt="我" />
          </div>
        </div>
        <div class="message-item other-message">
          <div class="message-avatar">
            <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20portrait%20male&image_size=square" alt="张三" />
          </div>
          <div class="message-content">
            <div class="message-bubble">挺好的，在忙项目</div>
            <div class="message-time">10:02</div>
          </div>
        </div>
      </div>
      <div class="message-input-area">
        <input 
          type="text" 
          placeholder="输入消息..."
          class="message-input"
        />
        <button class="send-btn">
          <span>➤</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
// Chat layout component
</script>

<style scoped>
.chat-layout {
  display: flex;
  width: 100%;
  height: 100vh;
  background-color: #fff;
}

.sidebar {
  width: 300px;
  background-color: #f5f5f5;
  border-right: 1px solid #e0e0e0;
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  padding: 16px 20px;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.sidebar-header h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.new-chat-btn {
  padding: 8px 16px;
  background-color: #1890ff;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
}

.new-chat-btn:hover {
  background-color: #1677ff;
}

.chat-list {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: #fff;
}

.chat-header {
  padding: 16px 20px;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  align-items: center;
}

.chat-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.message-list {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

.message-item {
  display: flex;
  margin-bottom: 16px;
  align-items: flex-end;
}

.other-message {
  flex-direction: row;
}

.self-message {
  flex-direction: row-reverse;
}

.message-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
  margin: 0 12px;
}

.message-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.message-content {
  max-width: 70%;
}

.message-bubble {
  padding: 10px 14px;
  border-radius: 12px;
  font-size: 14px;
  line-height: 1.4;
  word-wrap: break-word;
}

.other-message .message-bubble {
  background-color: #f0f0f0;
  color: #333;
  border-bottom-left-radius: 4px;
}

.self-message .message-bubble {
  background-color: #1890ff;
  color: white;
  border-bottom-right-radius: 4px;
}

.message-time {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
  text-align: right;
}

.other-message .message-time {
  text-align: left;
}

.message-input-area {
  height: 60px;
  padding: 12px 20px;
  border-top: 1px solid #e0e0e0;
  display: flex;
  align-items: center;
  gap: 12px;
}

.message-input {
  flex: 1;
  padding: 10px 16px;
  border: 1px solid #e0e0e0;
  border-radius: 20px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.message-input:focus {
  border-color: #1890ff;
}

.send-btn {
  width: 40px;
  height: 40px;
  background-color: #1890ff;
  color: white;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;
}

.send-btn:hover {
  background-color: #1677ff;
}
</style>