<template>
  <div class="chat-detail">
    <!-- 聊天头部 -->
    <div class="chat-header">
      <div class="chat-title">
        <h3>{{ currentChat.name }}</h3>
        <span class="online-status">{{ formatOnlineStatus(currentChat.status, currentChat.lastOnline) }}</span>
      </div>
      <div class="chat-actions">
        <button class="action-btn">⋮</button>
      </div>
    </div>
    
    <!-- 消息展示区 -->
    <div class="message-list" ref="messageList">
      <div 
        v-for="(msg, index) in messages" 
        :key="index"
        :class="['message-item', msg.self ? 'self-message' : 'other-message']"
      >
        <div class="message-avatar">
          <img :src="msg.avatar" :alt="msg.name" />
        </div>
        <div class="message-content">
          <!-- 普通文本消息 -->
          <div v-if="!msg.file" :class="['message-bubble', msg.self ? 'self-bubble' : 'other-bubble']">
            {{ msg.text }}
          </div>
          <!-- 文件消息 -->
          <div v-else :class="['message-bubble', 'message-file', msg.self ? 'self-bubble' : 'other-bubble']">
            <div class="file-icon">📎</div>
            <div class="file-info">
              <div class="file-name">{{ msg.file.name }}</div>
              <div class="file-size">{{ formatFileSize(msg.file.size) }}</div>
            </div>
            <button class="file-download">下载</button>
          </div>
          <div class="message-time">{{ msg.time }}</div>
        </div>
      </div>
    </div>
    
    <!-- 消息输入区 -->
    <div class="message-input-area">
      <div class="input-tools">
        <button class="tool-btn" @click="triggerFileInput">📎</button>
        <input 
          type="file" 
          ref="fileInput" 
          class="file-input"
          @change="handleFileSelect"
          multiple
        />
        <button class="tool-btn" @click="toggleEmojiPicker">😊</button>
        <button class="tool-btn">🎨</button>
      </div>
      
      <!-- 表情选择器 -->
      <div v-if="showEmojiPicker" class="emoji-picker">
        <div class="emoji-grid">
          <button 
            v-for="emoji in emojis" 
            :key="emoji"
            class="emoji-btn"
            @click="selectEmoji(emoji)"
          >
            {{ emoji }}
          </button>
        </div>
      </div>
      
      <!-- 文件上传进度 -->
      <div v-if="uploadingFile" class="file-upload-progress">
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: uploadProgress + '%' }"></div>
        </div>
        <span class="progress-text">{{ uploadingFileName }} ({{ uploadProgress }}%)</span>
      </div>
      
      <div class="input-container">
        <input 
          type="text" 
          v-model="inputMessage"
          class="message-input"
          placeholder="输入消息..."
          @keyup.enter="sendMessage"
        />
        <button class="send-btn" @click="sendMessage">发送</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { io } from 'socket.io-client'

const route = useRoute()
const messageList = ref(null)
const inputMessage = ref('')
const loading = ref(false)
const currentUserId = ref(localStorage.getItem('userId') || '1')
const showEmojiPicker = ref(false)

// 格式化在线状态显示
const formatOnlineStatus = (status, lastOnline) => {
  if (status === '在线') {
    return '在线'
  }
  
  if (!lastOnline) {
    return '离线'
  }
  
  const now = new Date()
  const lastOnlineDate = new Date(lastOnline)
  const diffMs = now - lastOnlineDate
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)
  
  if (diffMins < 1) {
    return '刚刚在线'
  } else if (diffMins < 60) {
    return `${diffMins}分钟前在线`
  } else if (diffHours < 24) {
    return `${diffHours}小时前在线`
  } else if (diffDays < 7) {
    return `${diffDays}天前在线`
  } else if (diffDays < 30) {
    return `${Math.floor(diffDays / 7)}周前在线`
  } else {
    return '长期离线'
  }
}

// 常用表情列表
const emojis = [
  '😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣',
  '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰',
  '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜',
  '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏',
  '😒', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣',
  '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠',
  '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨',
  '😰', '😥', '😓', '🤗', '🤔', '🤭', '🤫', '🤥'
]

// 切换表情选择器
const toggleEmojiPicker = () => {
  showEmojiPicker.value = !showEmojiPicker.value
}

// 选择表情
const selectEmoji = (emoji) => {
  inputMessage.value += emoji
  showEmojiPicker.value = false
}

// 格式化文件大小
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// 文件上传相关状态
const fileInput = ref(null)
const uploadingFile = ref(false)
const uploadProgress = ref(0)
const uploadingFileName = ref('')

// 触发文件输入
const triggerFileInput = () => {
  fileInput.value.click()
}

// 处理文件选择
const handleFileSelect = (event) => {
  const files = event.target.files
  if (files.length > 0) {
    for (let i = 0; i < files.length; i++) {
      uploadFile(files[i])
    }
  }
  // 重置文件输入，允许重复选择同一个文件
  event.target.value = ''
}

// 上传文件
const uploadFile = (file) => {
  uploadingFile.value = true
  uploadingFileName.value = file.name
  uploadProgress.value = 0
  
  // 模拟文件上传进度
  const interval = setInterval(() => {
    uploadProgress.value += 10
    if (uploadProgress.value >= 100) {
      clearInterval(interval)
      // 上传完成后发送文件消息
      sendFileMessage(file)
      uploadingFile.value = false
    }
  }, 300)
}

// 发送文件消息
const sendFileMessage = (file) => {
  const chatId = route.params.id
  if (!chatId) return
  
  // 获取存储的用户名
  const userName = localStorage.getItem('userName') || '我'
  
  // 创建文件消息
  const fileMessage = {
    id: Date.now(),
    text: `[文件] ${file.name}`,
    time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    self: true,
    name: userName,
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20portrait%20default&image_size=square',
    file: {
      name: file.name,
      size: file.size,
      type: file.type
    }
  }
  
  // 添加到本地消息列表
  messages.value.push(fileMessage)
  
  // 滚动到底部
  scrollToBottom()
  
  // 发送消息到服务器
  socket.emit('sendMessage', {
    content: `[文件] ${file.name}`,
    send_time: new Date().toISOString(),
    sender_id: currentUserId.value,
    receiver_id: chatId,
    file: {
      name: file.name,
      size: file.size,
      type: file.type
    }
  })
}

// 连接WebSocket
const socket = io('http://localhost:3000')

// 聊天数据
const currentChat = ref({
  id: '',
  name: '选择聊天',
  avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20portrait%20default&image_size=square'
})

const messages = ref([])

// 加载聊天对象信息
const loadChatInfo = async () => {
  const chatId = route.params.id
  if (!chatId) return
  
  try {
    const response = await fetch('http://localhost:3000/api/users')
    const data = await response.json()
    if (data.success) {
      const user = data.data.find(u => u.id === chatId)
      if (user) {
        currentChat.value = user
      }
    }
  } catch (error) {
    console.error('加载聊天对象信息失败:', error)
  }
}

// 加载聊天记录
const loadChatHistory = async () => {
  const chatId = route.params.id
  if (!chatId) return
  
  loading.value = true
  try {
    // 模拟加载聊天记录
    // 实际项目中应该从后端API获取
    console.log('加载聊天记录')
    // 暂时添加一些模拟数据
    messages.value = [
      {
        id: 1,
        text: '你好！',
        time: '10:00',
        self: false,
        name: currentChat.value.name,
        avatar: currentChat.value.avatar
      },
      {
        id: 2,
        text: '你好，最近怎么样？',
        time: '10:01',
        self: true,
        name: '我',
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20portrait%20default&image_size=square'
      }
    ]
  } catch (error) {
    console.error('加载聊天记录失败:', error)
  } finally {
    loading.value = false
  }
}

// 发送消息
const sendMessage = async () => {
  if (!inputMessage.value.trim()) return
  
  const chatId = route.params.id
  if (!chatId) return
  
  // 获取存储的用户名
  const userName = localStorage.getItem('userName') || '我'
  
  const message = {
    id: Date.now(),
    text: inputMessage.value,
    time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    self: true,
    name: userName,
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20portrait%20default&image_size=square'
  }
  
  // 添加到本地消息列表
  messages.value.push(message)
  
  // 清空输入框
  inputMessage.value = ''
  
  // 滚动到底部
  scrollToBottom()
  
  try {
    // 发送消息到服务器
    const response = await fetch('http://localhost:3000/api/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        content: message.text,
        sender_id: currentUserId.value,
        receiver_id: chatId
      })
    })
    
    const data = await response.json()
    if (data.success) {
      console.log('消息发送成功')
    } else {
      console.error('消息发送失败:', data.message)
    }
  } catch (error) {
    console.error('发送消息失败:', error)
  }
  
  // 通过WebSocket发送消息，确保AI助手能接收到
  socket.emit('sendMessage', {
    content: message.text,
    send_time: new Date().toISOString(),
    sender_id: currentUserId.value,
    receiver_id: chatId
  })
}

// 滚动到底部
const scrollToBottom = () => {
  setTimeout(() => {
    if (messageList.value) {
      messageList.value.scrollTop = messageList.value.scrollHeight
    }
  }, 100)
}

// 监听路由变化
watch(() => route.params.id, async (newId) => {
  if (newId) {
    await loadChatInfo()
    await loadChatHistory()
  }
})

// 监听WebSocket消息
socket.on('connect', () => {
  console.log('WebSocket连接成功')
})

socket.on('disconnect', () => {
  console.log('WebSocket连接断开')
})

// 监听新消息
socket.on('newMessage', (message) => {
  console.log('收到新消息:', message)
  // 添加到消息列表
  messages.value.push({
    id: Date.now(),
    text: message.content,
    time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    self: false,
    name: currentChat.value.name,
    avatar: currentChat.value.avatar
  })
  // 滚动到底部
  scrollToBottom()
})

onMounted(async () => {
  console.log('聊天窗口已加载')
  await loadChatInfo()
  await loadChatHistory()
  scrollToBottom()
})
</script>

<style scoped>
.chat-detail {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.chat-header {
  padding: 16px 20px;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #fafafa;
}

.chat-title h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.online-status {
  font-size: 12px;
  color: #52c41a;
  margin-left: 8px;
}

.chat-actions {
  display: flex;
  gap: 12px;
}

.action-btn {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.action-btn:hover {
  background-color: #f0f0f0;
}

.message-list {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background-color: #f5f5f5;
  scroll-behavior: smooth;
}

.message-item {
  display: flex;
  margin-bottom: 16px;
  align-items: flex-end;
}

.self-message {
  flex-direction: row-reverse;
}

.message-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  overflow: hidden;
  margin: 0 8px;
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
  border-radius: 18px;
  font-size: 14px;
  line-height: 1.4;
  word-wrap: break-word;
}

.self-bubble {
  background-color: #1890ff;
  color: white;
  border-bottom-right-radius: 4px;
}

.other-bubble {
  background-color: white;
  color: #333;
  border-bottom-left-radius: 4px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.message-time {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
  text-align: right;
}

.self-message .message-time {
  text-align: left;
}

.message-input-area {
  padding: 16px;
  border-top: 1px solid #e0e0e0;
  background-color: white;
}

.input-tools {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
}

.tool-btn {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.tool-btn:hover {
  background-color: #f0f0f0;
}

.input-container {
  display: flex;
  gap: 12px;
  align-items: center;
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
  padding: 10px 20px;
  background-color: #1890ff;
  color: white;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
}

.send-btn:hover {
  background-color: #40a9ff;
}

/* 表情选择器样式 */
.emoji-picker {
  position: absolute;
  bottom: 100px;
  left: 16px;
  background-color: white;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  z-index: 100;
  max-width: 300px;
}

.emoji-grid {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 8px;
  max-height: 200px;
  overflow-y: auto;
}

.emoji-btn {
  width: 32px;
  height: 32px;
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  border-radius: 4px;
  transition: background-color 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.emoji-btn:hover {
  background-color: #f0f0f0;
}

/* 确保输入区域相对定位，使表情选择器能够正确定位 */
.message-input-area {
  position: relative;
}

/* 文件输入样式 */
.file-input {
  display: none;
}

/* 文件上传进度样式 */
.file-upload-progress {
  margin-bottom: 12px;
  padding: 8px;
  background-color: #f5f5f5;
  border-radius: 8px;
  font-size: 12px;
  color: #666;
}

.progress-bar {
  width: 100%;
  height: 6px;
  background-color: #e0e0e0;
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 4px;
}

.progress-fill {
  height: 100%;
  background-color: #1890ff;
  border-radius: 3px;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 12px;
  color: #666;
}

/* 文件消息样式 */
.message-file {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 8px;
}

/* 自己发送的文件消息 */
.self-bubble.message-file {
  background-color: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
}

/* 别人发送的文件消息 */
.other-bubble.message-file {
  background-color: rgba(255, 255, 255, 0.9);
  border: 1px solid #e0e0e0;
}

.file-icon {
  font-size: 16px;
}

/* 自己发送的文件消息的图标和文本颜色 */
.self-bubble.message-file .file-icon {
  color: rgba(255, 255, 255, 0.8);
}

.self-bubble.message-file .file-name {
  color: rgba(255, 255, 255, 0.9);
}

.self-bubble.message-file .file-size {
  color: rgba(255, 255, 255, 0.7);
}

.file-info {
  flex: 1;
}

.file-name {
  font-size: 12px;
  font-weight: 500;
  color: #333;
  margin-bottom: 2px;
}

.file-size {
  font-size: 10px;
  color: #999;
}

.file-download {
  padding: 4px 8px;
  background-color: rgba(255, 255, 255, 0.3);
  border: none;
  border-radius: 4px;
  font-size: 10px;
  cursor: pointer;
  transition: background-color 0.2s;
}

/* 别人发送的文件消息的下载按钮 */
.other-bubble.message-file .file-download {
  background-color: #f0f0f0;
  color: #333;
}

.other-bubble.message-file .file-download:hover {
  background-color: #e0e0e0;
}

/* 自己发送的文件消息的下载按钮 */
.self-bubble.message-file .file-download {
  background-color: rgba(255, 255, 255, 0.3);
  color: rgba(255, 255, 255, 0.9);
}

.self-bubble.message-file .file-download:hover {
  background-color: rgba(255, 255, 255, 0.4);
}
</style>