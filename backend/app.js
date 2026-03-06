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

// 模拟数据库
const mockData = {
  users: [
    {
      id: 'ai_assistant',
      name: 'AI助手',
      avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=AI%20assistant%20robot%20avatar&image_size=square',
      status: '在线',
      lastOnline: new Date().toISOString(),
      isAI: true
    },
    {
      id: 'testuser',
      name: '测试用户',
      avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20portrait%20default&image_size=square',
      status: '在线',
      lastOnline: new Date().toISOString()
    }
  ],
  friends: [
    {
      id: '1',
      user_id: 'testuser',
      friend_id: 'ai_assistant',
      status: 'accepted',
      isAI: true
    },
    {
      id: '2',
      user_id: 'ai_assistant',
      friend_id: 'testuser',
      status: 'accepted',
      isAI: true
    }
  ],
  friendRequests: [],
  groups: []
};

console.log('数据库表结构已定义');

// 消息存储
const messages = [];

// Socket.io连接事件
io.on('connection', (socket) => {
  console.log('客户端已连接');
  
  // 接收消息事件
  socket.on('sendMessage', (message) => {
    console.log('收到消息:', message);
    // 存储消息
    messages.push({
      id: Date.now().toString(),
      ...message,
      timestamp: new Date().toISOString()
    });
    // 广播消息给所有连接的客户端
    io.emit('newMessage', message);
    
    // 检查是否是发送给AI助手的消息
    if (message.receiver_id === 'ai_assistant') {
      // 模拟AI助手回复
      setTimeout(() => {
        const aiResponse = generateAIResponse(message.content);
        const aiMessage = {
          id: Date.now().toString(),
          content: aiResponse,
          send_time: new Date().toISOString(),
          sender_id: 'ai_assistant',
          receiver_id: message.sender_id
        };
        // 存储AI回复
        messages.push({
          id: Date.now().toString(),
          ...aiMessage,
          timestamp: new Date().toISOString()
        });
        // 广播AI回复
        io.emit('newMessage', aiMessage);
      }, 1000); // 模拟思考时间
    }
  });
  
  // 断开连接事件
  socket.on('disconnect', () => {
    console.log('客户端已断开连接');
  });
});

// 生成AI助手回复
function generateAIResponse(message) {
  const lowerMessage = message.toLowerCase();
  
  // 固定话术回复
  if (lowerMessage.includes('你好') || lowerMessage.includes('hi') || lowerMessage.includes('hello')) {
    return '你好！我是你的AI助手，有什么可以帮助你的吗？';
  } else if (lowerMessage.includes('名字') || lowerMessage.includes('叫什么')) {
    return '我是AI助手，很高兴为你服务！';
  } else if (lowerMessage.includes('帮助') || lowerMessage.includes('功能')) {
    return '我可以陪你聊天，回答你的问题，还可以提供一些基本的帮助信息。';
  } else if (lowerMessage.includes('天气')) {
    return '抱歉，我目前还没有获取天气信息的功能。';
  } else if (lowerMessage.includes('时间')) {
    return `现在的时间是：${new Date().toLocaleString()}`;
  } else if (lowerMessage.includes('再见') || lowerMessage.includes('bye')) {
    return '再见！有需要随时找我哦！';
  } else {
    // 默认回复
    return '我是AI助手，正在学习中。请问有什么可以帮助你的吗？';
  }
}

// 基础消息接收接口
app.post('/api/messages', (req, res) => {
  const { content, sender_id, receiver_id } = req.body;
  console.log('API收到消息:', req.body);
  res.json({ success: true, message: '消息已接收' });
});

// 好友相关API

// 获取好友列表
app.get('/api/friends/:userId', (req, res) => {
  const { userId } = req.params;
  const userFriends = mockData.friends.filter(f => f.user_id === userId && f.status === 'accepted');
  const friendDetails = userFriends.map(f => {
    const friend = mockData.users.find(u => u.id === f.friend_id);
    return friend;
  });
  res.json({ success: true, data: friendDetails });
});

// 发送好友请求
app.post('/api/friends/request', (req, res) => {
  const { sender_id, receiver_id } = req.body;
  
  // 检查是否已经是好友
  const existingFriend = mockData.friends.find(f => 
    (f.user_id === sender_id && f.friend_id === receiver_id) || 
    (f.user_id === receiver_id && f.friend_id === sender_id)
  );
  
  if (existingFriend) {
    return res.json({ success: false, message: '已经是好友' });
  }
  
  // 检查是否已经有未处理的请求
  const existingRequest = mockData.friendRequests.find(r => 
    r.sender_id === sender_id && r.receiver_id === receiver_id
  );
  
  if (existingRequest) {
    return res.json({ success: false, message: '好友请求已发送' });
  }
  
  // 创建好友请求
  const newRequest = {
    id: Date.now().toString(),
    sender_id,
    receiver_id,
    status: 'pending'
  };
  
  mockData.friendRequests.push(newRequest);
  res.json({ success: true, message: '好友请求已发送' });
});

// 接受好友请求
app.post('/api/friends/accept', (req, res) => {
  const { requestId } = req.body;
  const request = mockData.friendRequests.find(r => r.id === requestId);
  
  if (!request) {
    return res.json({ success: false, message: '好友请求不存在' });
  }
  
  // 标记请求为已接受
  request.status = 'accepted';
  
  // 创建好友关系
  const newFriend1 = {
    id: Date.now().toString(),
    user_id: request.receiver_id,
    friend_id: request.sender_id,
    status: 'accepted'
  };
  
  const newFriend2 = {
    id: (Date.now() + 1).toString(),
    user_id: request.sender_id,
    friend_id: request.receiver_id,
    status: 'accepted'
  };
  
  mockData.friends.push(newFriend1);
  mockData.friends.push(newFriend2);
  
  res.json({ success: true, message: '好友请求已接受' });
});

// 拒绝好友请求
app.post('/api/friends/reject', (req, res) => {
  const { requestId } = req.body;
  const requestIndex = mockData.friendRequests.findIndex(r => r.id === requestId);
  
  if (requestIndex === -1) {
    return res.json({ success: false, message: '好友请求不存在' });
  }
  
  // 移除好友请求
  mockData.friendRequests.splice(requestIndex, 1);
  res.json({ success: true, message: '好友请求已拒绝' });
});

// 删除好友
app.delete('/api/friends/:userId/:friendId', (req, res) => {
  const { userId, friendId } = req.params;
  
  // 检查是否是AI助手
  const friend = mockData.users.find(u => u.id === friendId);
  if (friend && friend.isAI) {
    return res.json({ success: false, message: 'AI助手不能被删除' });
  }
  
  // 检查是否是AI助手的好友关系
  const aiFriendship = mockData.friends.find(f => 
    (f.user_id === userId && f.friend_id === friendId && f.isAI) ||
    (f.user_id === friendId && f.friend_id === userId && f.isAI)
  );
  if (aiFriendship) {
    return res.json({ success: false, message: 'AI助手不能被删除' });
  }
  
  // 移除好友关系
  mockData.friends = mockData.friends.filter(f => 
    !(f.user_id === userId && f.friend_id === friendId) && 
    !(f.user_id === friendId && f.friend_id === userId)
  );
  
  res.json({ success: true, message: '好友已删除' });
});

// 获取好友请求列表
app.get('/api/friends/requests/:userId', (req, res) => {
  const { userId } = req.params;
  const requests = mockData.friendRequests.filter(r => r.receiver_id === userId && r.status === 'pending');
  const requestDetails = requests.map(r => {
    const sender = mockData.users.find(u => u.id === r.sender_id);
    return { ...r, sender };
  });
  res.json({ success: true, data: requestDetails });
});

// 群组相关API

// 获取群组列表
app.get('/api/groups/:userId', (req, res) => {
  const { userId } = req.params;
  const userGroups = mockData.groups.filter(g => g.members.includes(userId));
  res.json({ success: true, data: userGroups });
});

// 创建群组
app.post('/api/groups', (req, res) => {
  const { name, members } = req.body;
  
  const newGroup = {
    id: Date.now().toString(),
    name,
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20portrait%20group&image_size=square',
    members
  };
  
  mockData.groups.push(newGroup);
  res.json({ success: true, data: newGroup });
});

// 获取所有用户列表
app.get('/api/users', (req, res) => {
  res.json({ success: true, data: mockData.users })
})

// 用户注册
app.post('/api/users/register', (req, res) => {
  const { id, name } = req.body;
  
  // 检查用户是否已存在
  const existingUser = mockData.users.find(u => u.id === id);
  if (existingUser) {
    return res.json({ success: false, message: '用户ID已存在' });
  }
  
  // 创建新用户
  const newUser = {
    id,
    name,
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20portrait%20default&image_size=square',
    status: '在线',
    lastOnline: new Date().toISOString()
  };
  
  mockData.users.push(newUser);
  
  // 自动添加AI助手为好友
  const aiAssistant = mockData.users.find(u => u.id === 'ai_assistant');
  if (aiAssistant) {
    // 创建好友关系
    const newFriend1 = {
      id: Date.now().toString(),
      user_id: newUser.id,
      friend_id: aiAssistant.id,
      status: 'accepted',
      isAI: true
    };
    
    const newFriend2 = {
      id: (Date.now() + 1).toString(),
      user_id: aiAssistant.id,
      friend_id: newUser.id,
      status: 'accepted',
      isAI: true
    };
    
    mockData.friends.push(newFriend1);
    mockData.friends.push(newFriend2);
  }
  
  res.json({ success: true, data: newUser });
})

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
});

// 启动服务器
const PORT = 3000;
server.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});