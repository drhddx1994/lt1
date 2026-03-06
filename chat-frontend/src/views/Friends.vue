<template>
  <div class="friends">
    <div class="friends-header">
      <h3>好友管理</h3>
      <div class="header-actions">
        <button class="add-friend-btn" @click="openAddFriendModal">+ 添加好友</button>
        <button class="requests-btn" @click="showRequestsModal = true" v-if="friendRequests.length > 0">
          请求 {{ friendRequests.length }}
        </button>
      </div>
    </div>
    
    <!-- 添加好友模态框 -->
    <div v-if="showAddFriendModal" class="modal-overlay" @click="showAddFriendModal = false">
      <div class="modal-content" @click.stop style="max-width: 500px;">
        <h4>添加好友</h4>
        <div class="search-box">
          <input 
            type="text" 
            v-model="searchQuery"
            placeholder="搜索用户..."
            class="search-input"
          />
        </div>
        <div class="user-list">
          <div v-if="loadingUsers" class="loading-state">
            <p>加载用户中...</p>
          </div>
          <div v-else-if="filteredUsers.length === 0" class="empty-state">
            <p>未找到用户</p>
          </div>
          <div v-else v-for="user in filteredUsers" :key="user.id" class="user-item">
            <div class="user-avatar">
              <img :src="user.avatar" :alt="user.name" />
              <span class="user-status" :class="user.status"></span>
            </div>
            <div class="user-info">
              <h5 class="user-name">{{ user.name }}</h5>
              <p class="user-id">ID: {{ user.id }}</p>
              <p class="user-last-online">{{ formatOnlineStatus(user.status, user.lastOnline) }}</p>
            </div>
            <div class="user-actions">
              <button 
                class="add-btn" 
                @click="sendFriendRequest(user.id, user.name)"
                :disabled="isFriend(user.id) || loading"
              >
                {{ isFriend(user.id) ? '已添加' : (loading ? '发送中...' : '添加') }}
              </button>
            </div>
          </div>
        </div>
        <div class="modal-actions">
          <button class="cancel-btn" @click="showAddFriendModal = false">关闭</button>
        </div>
      </div>
    </div>
    
    <!-- 好友请求模态框 -->
    <div v-if="showRequestsModal" class="modal-overlay" @click="showRequestsModal = false">
      <div class="modal-content" @click.stop>
        <h4>好友请求</h4>
        <div v-if="friendRequests.length === 0" class="empty-state">
          <p>暂无好友请求</p>
        </div>
        <div v-for="request in friendRequests" :key="request.id" class="request-item">
          <div class="request-avatar">
            <img :src="request.sender.avatar" :alt="request.sender.name" />
          </div>
          <div class="request-info">
            <h5>{{ request.sender.name }}</h5>
            <p>请求添加您为好友</p>
          </div>
          <div class="request-actions">
            <button class="accept-btn" @click="acceptFriendRequest(request.id)">接受</button>
            <button class="reject-btn" @click="rejectFriendRequest(request.id)">拒绝</button>
          </div>
        </div>
        <div class="modal-actions" style="margin-top: 20px;">
          <button class="cancel-btn" @click="showRequestsModal = false">关闭</button>
        </div>
      </div>
    </div>
    
    <div class="friends-list">
      <div v-if="loading" class="loading-state">
        <p>加载中...</p>
      </div>
      <div v-else-if="friends.length === 0" class="empty-state">
        <p>暂无好友，点击添加好友按钮开始添加</p>
      </div>
      <div v-else v-for="friend in friends" :key="friend.id" class="friend-item">
        <div class="friend-avatar">
          <img :src="friend.avatar" :alt="friend.name" />
          <span class="user-status" :class="friend.status"></span>
        </div>
        <div class="friend-info">
          <h4 class="friend-name">{{ friend.name }}</h4>
          <p class="friend-status">{{ formatOnlineStatus(friend.status, friend.lastOnline) }}</p>
        </div>
        <div class="friend-actions">
          <button class="chat-btn" @click="startChat(friend.id)">
            开始聊天
          </button>
          <button class="delete-btn" @click="confirmDeleteFriend(friend.id, friend.name)">
            删除
          </button>
        </div>
      </div>
    </div>
    
    <!-- 删除好友确认模态框 -->
    <div v-if="showDeleteModal" class="modal-overlay" @click="showDeleteModal = false">
      <div class="modal-content" @click.stop>
        <h4>确认删除</h4>
        <p>确定要删除 {{ deleteFriendName }} 吗？</p>
        <div class="modal-actions">
          <button class="cancel-btn" @click="showDeleteModal = false">取消</button>
          <button class="delete-confirm-btn" @click="deleteFriend">删除</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const showAddFriendModal = ref(false)
const showRequestsModal = ref(false)
const showDeleteModal = ref(false)
const friendUsername = ref('')
const friends = ref([])
const friendRequests = ref([])
const users = ref([])
const searchQuery = ref('')
const loading = ref(false)
const loadingUsers = ref(false)
const deleteFriendId = ref('')
const deleteFriendName = ref('')
const currentUserId = ref(localStorage.getItem('userId') || '1') // 从localStorage获取用户ID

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

// 过滤后的用户列表
const filteredUsers = computed(() => {
  if (!searchQuery.value) {
    return users.value.filter(user => user.id !== currentUserId.value)
  }
  return users.value.filter(user => 
    user.id !== currentUserId.value && 
    (user.name.toLowerCase().includes(searchQuery.value.toLowerCase()) || 
     user.id.includes(searchQuery.value))
  )
})

// 检查用户是否已经是好友
const isFriend = (userId) => {
  return friends.value.some(friend => friend.id === userId)
}

// 获取所有用户列表
const fetchUsers = async () => {
  loadingUsers.value = true
  try {
    const response = await fetch('http://localhost:3000/api/users')
    const data = await response.json()
    if (data.success) {
      users.value = data.data
    }
  } catch (error) {
    console.error('获取用户列表失败:', error)
  } finally {
    loadingUsers.value = false
  }
}

// 获取好友列表
const fetchFriends = async () => {
  loading.value = true
  try {
    const response = await fetch(`http://localhost:3000/api/friends/${currentUserId.value}`)
    const data = await response.json()
    if (data.success) {
      friends.value = data.data
    }
  } catch (error) {
    console.error('获取好友列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 获取好友请求列表
const fetchFriendRequests = async () => {
  try {
    const response = await fetch(`http://localhost:3000/api/friends/requests/${currentUserId.value}`)
    const data = await response.json()
    if (data.success) {
      friendRequests.value = data.data
    }
  } catch (error) {
    console.error('获取好友请求失败:', error)
  }
}

// 发送好友请求
const sendFriendRequest = async (receiverId, receiverName) => {
  if (!receiverId) return
  
  loading.value = true
  try {
    const response = await fetch('http://localhost:3000/api/friends/request', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        sender_id: currentUserId.value,
        receiver_id: receiverId
      })
    })
    const data = await response.json()
    if (data.success) {
      alert(`好友请求已发送给 ${receiverName}`)
    } else {
      alert(data.message)
    }
  } catch (error) {
    console.error('发送好友请求失败:', error)
    alert('发送好友请求失败')
  } finally {
    loading.value = false
  }
}

// 打开添加好友模态框
const openAddFriendModal = () => {
  showAddFriendModal.value = true
  fetchUsers()
}

// 接受好友请求
const acceptFriendRequest = async (requestId) => {
  try {
    const response = await fetch('http://localhost:3000/api/friends/accept', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ requestId })
    })
    const data = await response.json()
    if (data.success) {
      // 重新获取好友列表和请求列表
      await fetchFriends()
      await fetchFriendRequests()
      alert('好友请求已接受')
    } else {
      alert(data.message)
    }
  } catch (error) {
    console.error('接受好友请求失败:', error)
    alert('接受好友请求失败')
  }
}

// 拒绝好友请求
const rejectFriendRequest = async (requestId) => {
  try {
    const response = await fetch('http://localhost:3000/api/friends/reject', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ requestId })
    })
    const data = await response.json()
    if (data.success) {
      // 重新获取请求列表
      await fetchFriendRequests()
      alert('好友请求已拒绝')
    } else {
      alert(data.message)
    }
  } catch (error) {
    console.error('拒绝好友请求失败:', error)
    alert('拒绝好友请求失败')
  }
}

// 确认删除好友
const confirmDeleteFriend = (friendId, friendName) => {
  deleteFriendId.value = friendId
  deleteFriendName.value = friendName
  showDeleteModal.value = true
}

// 删除好友
const deleteFriend = async () => {
  try {
    const response = await fetch(`http://localhost:3000/api/friends/${currentUserId.value}/${deleteFriendId.value}`, {
      method: 'DELETE'
    })
    const data = await response.json()
    if (data.success) {
      // 重新获取好友列表
      await fetchFriends()
      showDeleteModal.value = false
      alert('好友已删除')
    } else {
      alert(data.message)
    }
  } catch (error) {
    console.error('删除好友失败:', error)
    alert('删除好友失败')
  }
}

// 开始聊天
const startChat = (friendId) => {
  router.push(`/chat/detail/${friendId}`)
}

// 页面加载时获取数据
onMounted(async () => {
  await fetchFriends()
  await fetchFriendRequests()
})
</script>

<style scoped>
.friends {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #fff;
}

.friends-header {
  padding: 16px 20px;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.friends-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.add-friend-btn {
  padding: 8px 16px;
  background-color: #1890ff;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.add-friend-btn:hover {
  background-color: #1677ff;
}

.requests-btn {
  padding: 6px 12px;
  background-color: #ff4d4f;
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 12px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.requests-btn:hover {
  background-color: #cf1322;
}

.loading-state {
  text-align: center;
  padding: 40px 20px;
  color: #666;
  font-size: 14px;
}

.request-item {
  display: flex;
  align-items: center;
  padding: 12px;
  margin-bottom: 12px;
  border-radius: 8px;
  background-color: #f5f5f5;
}

.request-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
  margin-right: 12px;
}

.request-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.request-info {
  flex: 1;
}

.request-info h5 {
  margin: 0 0 4px 0;
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.request-info p {
  margin: 0;
  font-size: 12px;
  color: #666;
}

.request-actions {
  display: flex;
  gap: 8px;
}

.accept-btn {
  padding: 4px 10px;
  background-color: #52c41a;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.accept-btn:hover {
  background-color: #389e0d;
}

.reject-btn {
  padding: 4px 10px;
  background-color: #f0f0f0;
  color: #333;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.reject-btn:hover {
  background-color: #e0e0e0;
}

.friend-actions {
  display: flex;
  gap: 8px;
}

.chat-btn {
  padding: 6px 12px;
  background-color: #1890ff;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.chat-btn:hover {
  background-color: #1677ff;
}

.delete-btn {
  padding: 6px 12px;
  background-color: #f0f0f0;
  color: #333;
  border: none;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.delete-btn:hover {
  background-color: #ff4d4f;
  color: white;
}

.delete-confirm-btn {
  padding: 8px 16px;
  background-color: #ff4d4f;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.delete-confirm-btn:hover {
  background-color: #cf1322;
}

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

.friend-input {
  width: 100%;
  padding: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  margin-bottom: 20px;
  outline: none;
  transition: border-color 0.2s;
}

.friend-input:focus {
  border-color: #1890ff;
}

.search-box {
  margin-bottom: 16px;
}

.search-input {
  width: 100%;
  padding: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.search-input:focus {
  border-color: #1890ff;
}

.user-list {
  max-height: 300px;
  overflow-y: auto;
  margin-bottom: 20px;
}

.user-item {
  display: flex;
  align-items: center;
  padding: 12px;
  margin-bottom: 8px;
  border-radius: 8px;
  background-color: #f5f5f5;
  transition: background-color 0.2s;
}

.user-item:hover {
  background-color: #e6f4ff;
}

.user-avatar {
  position: relative;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  overflow: hidden;
  margin-right: 16px;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-status {
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid white;
}

.user-status.在线 {
  background-color: #52c41a;
}

.user-status.离线 {
  background-color: #999;
}

.user-info {
  flex: 1;
}

.user-name {
  margin: 0 0 4px 0;
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.user-id {
  margin: 0 0 2px 0;
  font-size: 12px;
  color: #999;
}

.user-last-online {
  margin: 0;
  font-size: 11px;
  color: #b3b3b3;
}

.user-actions {
  display: flex;
  gap: 8px;
}

.add-btn {
  padding: 6px 12px;
  background-color: #1890ff;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.add-btn:hover:not(:disabled) {
  background-color: #1677ff;
}

.add-btn:disabled {
  background-color: #e0e0e0;
  color: #999;
  cursor: not-allowed;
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

.confirm-btn:hover {
  background-color: #1677ff;
}

.friends-list {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #999;
  font-size: 14px;
}

.friend-item {
  display: flex;
  align-items: center;
  padding: 12px;
  margin-bottom: 12px;
  border-radius: 8px;
  background-color: #f5f5f5;
  transition: background-color 0.2s;
}

.friend-item:hover {
  background-color: #e6f4ff;
}

.friend-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  overflow: hidden;
  margin-right: 16px;
}

.friend-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.friend-info {
  flex: 1;
}

.friend-name {
  margin: 0 0 4px 0;
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.friend-status {
  margin: 0;
  font-size: 12px;
  color: #999;
}

.chat-btn {
  padding: 6px 12px;
  background-color: #1890ff;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.chat-btn:hover {
  background-color: #1677ff;
}
</style>