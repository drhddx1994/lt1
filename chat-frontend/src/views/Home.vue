<template>
  <div class="home">
    <div class="home-container">
      <div class="home-header">
        <h1>聊天平台</h1>
        <p>实时沟通，连接你我</p>
      </div>
      <div class="home-features">
        <div class="feature-item">
          <div class="feature-icon">💬</div>
          <h3>实时聊天</h3>
          <p>支持一对一私聊和群组聊天，消息实时送达</p>
        </div>
        <div class="feature-item">
          <div class="feature-icon">🔒</div>
          <h3>安全保障</h3>
          <p>端到端加密，保护你的隐私和数据安全</p>
        </div>
        <div class="feature-item">
          <div class="feature-icon">📱</div>
          <h3>多端同步</h3>
          <p>支持PC端和移动端，随时随地保持联系</p>
        </div>
      </div>
      <div class="home-actions">
        <router-link to="/chat" class="start-btn">开始聊天</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
// Home component
</script>

<style scoped>
.home {
  width: 100vw;
  height: 100vh;
  background: linear-gradient(135deg, #1890ff 0%, #722ed1 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.home-container {
  max-width: 800px;
  width: 90%;
  text-align: center;
  color: white;
}

.home-header h1 {
  font-size: 48px;
  margin-bottom: 16px;
  font-weight: 700;
}

.home-header p {
  font-size: 20px;
  margin-bottom: 48px;
  opacity: 0.9;
}

.home-features {
  display: flex;
  gap: 32px;
  margin-bottom: 48px;
}

.feature-item {
  flex: 1;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  padding: 24px;
  border-radius: 12px;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.feature-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
}

.feature-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.feature-item h3 {
  font-size: 18px;
  margin-bottom: 8px;
  font-weight: 600;
}

.feature-item p {
  font-size: 14px;
  opacity: 0.8;
}

.start-btn {
  display: inline-block;
  padding: 16px 48px;
  background-color: white;
  color: #1890ff;
  text-decoration: none;
  border-radius: 32px;
  font-size: 16px;
  font-weight: 600;
  transition: background-color 0.3s ease, color 0.3s ease;
}

.start-btn:hover {
  background-color: #f5f5f5;
  color: #1677ff;
}

@media (max-width: 768px) {
  .home-features {
    flex-direction: column;
  }
  
  .home-header h1 {
    font-size: 36px;
  }
}
</style>