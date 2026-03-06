<template>
  <div class="groups">
    <div class="groups-header">
      <h3>群组管理</h3>
      <button class="create-group-btn" @click="openCreateGroupModal">+ 创建群聊</button>
    </div>
    
    <!-- 创建群聊模态框 -->
    <div v-if="showCreateGroupModal" class="modal-overlay" @click="showCreateGroupModal = false">
      <div class="modal-content" @click.stop>
        <h4>创建群聊</h4>
        <input 
          type="text" 
          v-model="groupName"
          placeholder="输入群聊名称"
          class="group-input"
        />
        <div class="friends-selector">
          <h5>选择成员</h5>
          <div v-if="loadingFriends" class="loading-state">
            <p>加载好友中...</p>
          </div>
          <div v-else class="friends-list">
            <div v-for="friend in friends" :key="friend.id" class="friend-checkbox">
              <input 
                type="checkbox" 
                :id="`friend-${friend.id}`"
                :value="friend.id"
                v-model="selectedFriends"
              />
              <label :for="`friend-${friend.id}`">
                <div class="friend-avatar small">
                  <img :src="friend.avatar" :alt="friend.name" />
                </div>
                <span>{{ friend.name }}</span>
              </label>
            </div>
          </div>
        </div>
        <div class="modal-actions">
          <button class="cancel-btn" @click="showCreateGroupModal = false">取消</button>
          <button class="confirm-btn" @click="createGroup" :disabled="loading || selectedFriends.length === 0">
            {{ loading ? '创建中...' : '创建' }}
          </button>
        </div>
      </div>
    </div>
    
    <div class="groups-list">
      <div v-if="loading" class="loading-state">
        <p>加载中...</p>
      </div>
      <div v-else-if="groups.length === 0" class="empty-state">
        <p>暂无群聊，点击创建群聊按钮开始创建</p>
      </div>
      <div v-else v-for="group in groups" :key="group.id" class="group-item">
        <div class="group-avatar">
          <img :src="group.avatar" :alt="group.name" />
        </div>
        <div class="group-info">
          <h4 class="group-name">{{ group.name }}</h4>
          <p class="group-members">{{ group.members.length }} 位成员</p>
        </div>
        <button class="chat-btn" @click="startGroupChat(group.id)">
          进入群聊
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const showCreateGroupModal = ref(false)
const groupName = ref('')
const selectedFriends = ref([])
const friends = ref([])
const groups = ref([])
const loading = ref(false)
const loadingFriends = ref(false)
const currentUserId = ref('1') // 模拟当前用户ID

// 获取群组列表
const fetchGroups = async () => {
  loading.value = true
  try {
    const response = await fetch(`http://localhost:3000/api/groups/${currentUserId.value}`)
    const data = await response.json()
    if (data.success) {
      groups.value = data.data
    }
  } catch (error) {
    console.error('获取群组列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 获取好友列表（用于创建群聊时选择成员）
const fetchFriends = async () => {
  loadingFriends.value = true
  try {
    const response = await fetch(`http://localhost:3000/api/friends/${currentUserId.value}`)
    const data = await response.json()
    if (data.success) {
      friends.value = data.data
    }
  } catch (error) {
    console.error('获取好友列表失败:', error)
  } finally {
    loadingFriends.value = false
  }
}

// 创建群组
const createGroup = async () => {
  if (!groupName.value || selectedFriends.value.length === 0) return
  
  loading.value = true
  try {
    // 确保包含当前用户
    const members = [...selectedFriends.value, currentUserId.value]
    
    const response = await fetch('http://localhost:3000/api/groups', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: groupName.value,
        members
      })
    })
    const data = await response.json()
    if (data.success) {
      // 重新获取群组列表
      await fetchGroups()
      showCreateGroupModal.value = false
      groupName.value = ''
      selectedFriends.value = []
      alert('群聊创建成功')
    } else {
      alert('群聊创建失败')
    }
  } catch (error) {
    console.error('创建群聊失败:', error)
    alert('创建群聊失败')
  } finally {
    loading.value = false
  }
}

// 开始群聊
const startGroupChat = (groupId) => {
  router.push(`/chat/detail/${groupId}`)
}

// 页面加载时获取数据
onMounted(async () => {
  await fetchGroups()
})

// 打开创建群聊模态框时获取好友列表
const openCreateGroupModal = async () => {
  await fetchFriends()
  showCreateGroupModal.value = true
}

// 替换原有的点击事件
const originalCreateGroupBtnClick = () => {
  openCreateGroupModal()
}
</script>

<style scoped>
.groups {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #fff;
}

.groups-header {
  padding: 16px 20px;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.groups-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.create-group-btn {
  padding: 8px 16px;
  background-color: #1890ff;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.create-group-btn:hover {
  background-color: #1677ff;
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
  max-width: 500px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  max-height: 80vh;
  overflow-y: auto;
}

.modal-content h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.group-input {
  width: 100%;
  padding: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  margin-bottom: 20px;
  outline: none;
  transition: border-color 0.2s;
}

.group-input:focus {
  border-color: #1890ff;
}

.friends-selector h5 {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.friends-list {
  margin-bottom: 20px;
}

.friend-checkbox {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  cursor: pointer;
}

.friend-checkbox input[type="checkbox"] {
  margin-right: 12px;
}

.friend-checkbox label {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.friend-avatar.small {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  overflow: hidden;
  margin-right: 8px;
}

.friend-avatar.small img {
  width: 100%;
  height: 100%;
  object-fit: cover;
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

.groups-list {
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

.group-item {
  display: flex;
  align-items: center;
  padding: 12px;
  margin-bottom: 12px;
  border-radius: 8px;
  background-color: #f5f5f5;
  transition: background-color 0.2s;
}

.group-item:hover {
  background-color: #e6f4ff;
}

.group-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  overflow: hidden;
  margin-right: 16px;
}

.group-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.group-info {
  flex: 1;
}

.group-name {
  margin: 0 0 4px 0;
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.group-members {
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