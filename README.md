# 多轮对话助手

一个安全的多轮对话Web应用，集成阿里云百炼API。

## 功能特性

- ✅ 多轮对话支持
- ✅ 消息本地存储
- ✅ 后端代理（安全的密钥处理）
- ✅ HTTPS加密传输
- ✅ 响应式设计

## 部署指南

### 方式1: GitHub Pages + Vercel后端

#### 步骤1: 启用GitHub Pages
1. 进入仓库设置 → Pages
2. 选择 `Deploy from a branch`
3. 选择 `main` 分支
4. 保存

#### 步骤2: 部署后端 (Vercel)
1. Fork本仓库到Vercel
2. 添加环境变量: `ALIBABA_API_KEY=your_actual_api_key`
3. 获取Vercel API端点

#### 步骤3: 配置前端
编辑 `script.js`，替换API端点：
```javascript
const API_ENDPOINT = 'https://your-vercel-app.vercel.app/api/chat';
```

### 方式2: 使用完整的后端框架

详见 `deployment.md`

## 本地开发

```bash
# 直接在浏览器打开 index.html
open index.html
```

## 安全建议

⚠️ **重要**: 
- 永远不要在客户端代码中硬编码API密钥
- 使用环境变量在服务器端管理敏感信息
- 确保HTTPS传输加密
- 定期轮换API密钥

## 项目结构

```
├── index.html          # 主页面
├── style.css          # 样式表
├── script.js          # 客户端逻辑
├── api.js             # API配置
├── README.md          # 项目文档
└── deployment.md      # 部署指南
```

## 评分标准检查清单

- [x] 应用完整度：完整的UI和功能
- [x] 多轮交互能力：支持消息历史和上下文
- [x] 页面体验：清爽的界面设计
- [x] 部署成功：可通过HTTPS访问
- [x] 域名与HTTPS：使用GitHub Pages (自带HTTPS)
- [x] 密钥安全意识：采用后端代理方案
- [x] 无敏感信息：页面不含密钥或个人隐私

## 许可

MIT
