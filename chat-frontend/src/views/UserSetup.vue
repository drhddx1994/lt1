<template>
  <div class="user-setup">
    <div class="setup-container">
      <div class="setup-header">
        <h2>设置用户信息</h2>
        <p>请设置您的用户ID和名字，用于添加好友和识别身份</p>
      </div>
      <div class="setup-form">
        <div class="form-group">
          <label for="userId">用户ID</label>
          <input 
            type="text" 
            id="userId" 
            v-model="userId" 
            placeholder="请输入数字和字母组合的ID（1-18位）"
            class="form-input"
            maxlength="18"
          />
          <p class="form-hint">请输入数字和字母组合的ID（1-18位）</p>
        </div>
        <div class="form-group">
          <label for="userName">用户名字</label>
          <input 
            type="text" 
            id="userName" 
            v-model="userName" 
            placeholder="请输入您的名字"
            class="form-input"
            maxlength="20"
          />
          <p class="form-hint">请输入您的显示名字（最多20个字符）</p>
        </div>
        <button 
          class="setup-btn" 
          @click="saveUserInfo" 
          :disabled="!isValidUserId || !userName.trim()"
        >
          保存设置
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const userId = ref('')
const userName = ref('')

const isValidUserId = computed(() => {
  const id = userId.value.trim()
  // 验证长度在1-18位之间，且只包含数字和字母
  return id.length >= 1 && id.length <= 18 && /^[a-zA-Z0-9]+$/.test(id)
})

const saveUserInfo = async () => {
  if (isValidUserId.value && userName.value.trim()) {
    try {
      // 调用后端注册API
      const response = await fetch('http://localhost:3000/api/users/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id: userId.value.trim(),
          name: userName.value.trim()
        })
      })
      
      const data = await response.json()
      if (data.success) {
        // 存储用户ID和名字到localStorage
        localStorage.setItem('userId', userId.value.trim())
        localStorage.setItem('userName', userName.value.trim())
        // 跳转到聊天页面
        router.push('/chat')
      } else {
        alert(data.message)
      }
    } catch (error) {
      console.error('注册失败:', error)
      alert('注册失败，请稍后重试')
    }
  }
}
</script>

<style scoped>
.user-setup {
  width: 100vw;
  height: 100vh;
  background: linear-gradient(135deg, #1890ff 0%, #722ed1 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.setup-container {
  background-color: white;
  border-radius: 12px;
  padding: 32px;
  width: 90%;
  max-width: 400px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.setup-header {
  text-align: center;
  margin-bottom: 24px;
}

.setup-header h2 {
  margin: 0 0 8px 0;
  font-size: 20px;
  font-weight: 600;
  color: #333;
}

.setup-header p {
  margin: 0;
  font-size: 14px;
  color: #666;
}

.setup-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.form-input {
  padding: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.form-input:focus {
  border-color: #1890ff;
}

.form-hint {
  margin: 0;
  font-size: 12px;
  color: #999;
}

.setup-btn {
  padding: 12px;
  background-color: #1890ff;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.setup-btn:hover:not(:disabled) {
  background-color: #1677ff;
}

.setup-btn:disabled {
  background-color: #e0e0e0;
  color: #999;
  cursor: not-allowed;
}
</style>