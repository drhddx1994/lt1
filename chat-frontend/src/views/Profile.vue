<template>
  <div class="profile">
    <div class="profile-header">
      <h3>个人中心</h3>
    </div>
    <div class="profile-content">
      <!-- 用户信息卡片 -->
      <div class="profile-card">
        <div class="user-info">
          <div class="user-avatar">
            <img :src="userInfo.avatar" :alt="userInfo.name" />
          </div>
          <div class="user-details">
          <div class="name-edit">
            <h4 class="user-name">{{ userInfo.name }}</h4>
            <button class="edit-btn" @click="openNameEditModal">编辑</button>
          </div>
          <p class="user-id">ID: {{ userInfo.id }}</p>
          <p class="user-status">{{ userInfo.status }}</p>
        </div>
        </div>
      </div>
      
      <!-- 编辑名字模态框 -->
      <div v-if="showNameEdit" class="modal-overlay" @click="showNameEdit = false">
        <div class="modal-content" @click.stop>
          <h4>修改名字</h4>
          <input 
            type="text" 
            v-model="newName"
            placeholder="请输入新名字"
            class="name-input"
            maxlength="20"
            ref="nameInput"
          />
          <div class="modal-actions">
            <button class="cancel-btn" @click="showNameEdit = false">取消</button>
            <button class="confirm-btn" @click="saveName" :disabled="!newName.trim()">保存</button>
          </div>
        </div>
      </div>
      
      <!-- 设置选项 -->
      <div class="settings-section">
        <h4 class="section-title">设置</h4>
        <div class="setting-item" @click="toggleSetting('notifications')">
          <div class="setting-label">
            <span class="setting-icon">🔔</span>
            <span class="setting-name">消息通知</span>
          </div>
          <div class="setting-control">
            <label class="toggle-switch">
              <input type="checkbox" v-model="settings.notifications">
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>
        <div class="setting-item" @click="toggleSetting('darkMode')">
          <div class="setting-label">
            <span class="setting-icon">🌙</span>
            <span class="setting-name">深色模式</span>
          </div>
          <div class="setting-control">
            <label class="toggle-switch">
              <input type="checkbox" v-model="settings.darkMode">
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>
        <div class="setting-item" @click="toggleSetting('autoSave')">
          <div class="setting-label">
            <span class="setting-icon">💾</span>
            <span class="setting-name">自动保存聊天记录</span>
          </div>
          <div class="setting-control">
            <label class="toggle-switch">
              <input type="checkbox" v-model="settings.autoSave">
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>
      </div>
      
      <!-- 其他功能 -->
      <div class="settings-section">
        <h4 class="section-title">其他</h4>
        <div class="setting-item" @click="clearCache">
          <div class="setting-label">
            <span class="setting-icon">🗑️</span>
            <span class="setting-name">清理缓存</span>
          </div>
          <div class="setting-arrow">→</div>
        </div>
        <div class="setting-item" @click="about">
          <div class="setting-label">
            <span class="setting-icon">ℹ️</span>
            <span class="setting-name">关于</span>
          </div>
          <div class="setting-arrow">→</div>
        </div>
        <div class="setting-item" @click="logout">
          <div class="setting-label">
            <span class="setting-icon">🚪</span>
            <span class="setting-name">退出登录</span>
          </div>
          <div class="setting-arrow">→</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const currentUserId = ref(localStorage.getItem('userId') || '1')
const nameInput = ref(null)

// 用户信息
const userInfo = ref({
  id: currentUserId.value,
  name: '我',
  avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20portrait%20default&image_size=square',
  status: '在线'
})

// 编辑名字相关状态
const showNameEdit = ref(false)
const newName = ref('')

// 设置选项
const settings = ref({
  notifications: true,
  darkMode: false,
  autoSave: true
})

// 打开名字编辑模态框
const openNameEditModal = () => {
  newName.value = userInfo.value.name
  showNameEdit.value = true
  // 延迟聚焦输入框
  setTimeout(() => {
    nameInput.value?.focus()
  }, 100)
}

// 加载用户信息
const loadUserInfo = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/users')
    const data = await response.json()
    if (data.success) {
      const user = data.data.find(u => u.id === currentUserId.value)
      if (user) {
        userInfo.value = user
      }
    }
  } catch (error) {
    console.error('加载用户信息失败:', error)
  }
}

// 切换设置
const toggleSetting = (key) => {
  settings.value[key] = !settings.value[key]
  // 保存设置到本地存储
  localStorage.setItem('settings', JSON.stringify(settings.value))
}

// 清理缓存
const clearCache = () => {
  if (confirm('确定要清理缓存吗？')) {
    localStorage.clear()
    alert('缓存已清理')
  }
}

// 关于
const about = () => {
  alert('聊天平台 v1.0.0\n\n一个功能强大的实时聊天应用')
}

// 保存名字
const saveName = () => {
  if (newName.value.trim()) {
    userInfo.value.name = newName.value.trim()
    // 保存到本地存储
    localStorage.setItem('userName', userInfo.value.name)
    showNameEdit.value = false
    newName.value = ''
    alert('名字已更新')
  }
}

// 退出登录
const logout = () => {
  if (confirm('确定要退出登录吗？')) {
    localStorage.removeItem('userId')
    localStorage.removeItem('userName')
    router.push('/setup')
  }
}

// 监听 showNameEdit 变化，自动聚焦输入框
watch(showNameEdit, (newVal) => {
  if (newVal) {
    setTimeout(() => {
      nameInput.value?.focus()
    }, 100)
  }
})

onMounted(async () => {
  await loadUserInfo()
  // 从本地存储加载用户名
  const savedName = localStorage.getItem('userName')
  if (savedName) {
    userInfo.value.name = savedName
  }
  // 从本地存储加载设置
  const savedSettings = localStorage.getItem('settings')
  if (savedSettings) {
    settings.value = JSON.parse(savedSettings)
  }
})
</script>

<style scoped>
.profile {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
}

.profile-header {
  padding: 16px 20px;
  border-bottom: 1px solid #e0e0e0;
  background-color: #fff;
}

.profile-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.profile-content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

.profile-card {
  background-color: #fff;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.user-info {
  display: flex;
  align-items: center;
}

.user-avatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  overflow: hidden;
  margin-right: 16px;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-details {
  flex: 1;
}

.user-name {
  margin: 0 0 4px 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.user-id {
  margin: 0 0 2px 0;
  font-size: 14px;
  color: #666;
}

.user-status {
  margin: 0;
  font-size: 14px;
  color: #52c41a;
}

.name-edit {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 4px;
}

.edit-btn {
  padding: 4px 8px;
  background-color: #f0f0f0;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.edit-btn:hover {
  background-color: #e0e0e0;
}

/* 模态框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background-color: white;
  border-radius: 12px;
  padding: 24px;
  width: 90%;
  max-width: 400px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.modal-content h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.name-input {
  width: 100%;
  padding: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  margin-bottom: 20px;
  outline: none;
  transition: border-color 0.2s;
}

.name-input:focus {
  border-color: #1890ff;
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.cancel-btn {
  padding: 8px 16px;
  background-color: #f0f0f0;
  color: #333;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.cancel-btn:hover {
  background-color: #e0e0e0;
}

.confirm-btn {
  padding: 8px 16px;
  background-color: #1890ff;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.confirm-btn:hover:not(:disabled) {
  background-color: #1677ff;
}

.confirm-btn:disabled {
  background-color: #e0e0e0;
  color: #999;
  cursor: not-allowed;
}

.settings-section {
  background-color: #fff;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.section-title {
  margin: 0 0 16px 0;
  font-size: 14px;
  font-weight: 600;
  color: #999;
}

.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background-color 0.2s;
}

.setting-item:hover {
  background-color: #f9f9f9;
}

.setting-item:last-child {
  border-bottom: none;
}

.setting-label {
  display: flex;
  align-items: center;
  gap: 12px;
}

.setting-icon {
  font-size: 18px;
}

.setting-name {
  font-size: 14px;
  color: #333;
}

.setting-control {
  display: flex;
  align-items: center;
}

.setting-arrow {
  font-size: 14px;
  color: #999;
}

/* 开关样式 */
.toggle-switch {
  position: relative;
  display: inline-block;
  width: 44px;
  height: 24px;
}

.toggle-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #ccc;
  transition: .4s;
  border-radius: 24px;
}

.toggle-slider:before {
  position: absolute;
  content: "";
  height: 18px;
  width: 18px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: .4s;
  border-radius: 50%;
}

input:checked + .toggle-slider {
  background-color: #1890ff;
}

input:focus + .toggle-slider {
  box-shadow: 0 0 1px #1890ff;
}

input:checked + .toggle-slider:before {
  transform: translateX(20px);
}
</style>