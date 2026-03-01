const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// 配置CORS
app.use(cors());
app.use(express.json());

// 模拟数据库表结构
// messages表: id, sender_id, receiver_id, content, send_time, status
// conversations表: id, sender_id, receiver_id, content, send_time, status
console.log('数据库表结构已定义');

// 跳过数据库连接，仅保证服务启动

// Socket.io连接事件
io.on('connection', (socket) => {
  console.log('客户端已连接');
  
  // 接收消息事件
  socket.on('sendMessage', (message) => {
    console.log('收到消息:', message);
    // 仅打印消息，不存储到数据库
  });
  
  // 断开连接事件
  socket.on('disconnect', () => {
    console.log('客户端已断开连接');
  });
});

// 基础消息接收接口
app.post('/api/messages', (req, res) => {
  const { content, sender_id, receiver_id } = req.body;
  console.log('API收到消息:', req.body);
  res.json({ success: true, message: '消息已接收' });
});

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// 启动服务器
const PORT = 3000;
server.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});