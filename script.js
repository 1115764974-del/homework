const chatContainer = document.getElementById('chatContainer');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const clearBtn = document.getElementById('clearBtn');
const apiKeyInput = document.getElementById('apiKeyInput');
const loading = document.getElementById('loading');
const error = document.getElementById('error');

let messages = JSON.parse(localStorage.getItem('chatMessages')) || [];

// ============ 配置 ============
const CONFIG = {
    // 后端API地址 - 在生产环境中替换为实际的Vercel地址
    BACKEND_URL: 'https://your-vercel-app.vercel.app',
    TIMEOUT: 30000
};

// ============ 检测环境 ============
function detectEnvironment() {
    const hostname = window.location.hostname;
    
    // 如果在 GitHub Pages 上，使用配置的后端URL
    if (hostname.includes('github.io')) {
        return CONFIG.BACKEND_URL;
    }
    
    // 本地开发环境
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
        return 'http://localhost:3000'; // 假设本地后端在 3000 端口
    }
    
    return CONFIG.BACKEND_URL;
}

const BACKEND_API = detectEnvironment() + '/api/chat';

// ============ 消息渲染 ============
function renderMessages() {
    chatContainer.innerHTML = '';
    messages.forEach(msg => {
        const div = document.createElement('div');
        div.classList.add('message', msg.role);
        div.textContent = msg.content;
        chatContainer.appendChild(div);
    });
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// ============ 显示错误 ============
function showError(msg) {
    error.textContent = msg;
    error.classList.remove('hidden');
    console.error('[Chat Error]', msg);
}

// ============ 清除错误 ============
function clearError() {
    error.classList.add('hidden');
}

// ============ 保存消息 ============
function saveMessages() {
    localStorage.setItem('chatMessages', JSON.stringify(messages));
}

// ============ 发送消息 ============
async function sendMessage() {
    const apiKey = apiKeyInput.value.trim();
    const content = userInput.value.trim();
    
    // 验证API Key (前端提示用)
    if (!apiKey) {
        showError('⚠️ 请输入阿里云 API Key');
        return;
    }
    
    if (!content) {
        return;
    }
    
    // 将用户消息添加到历史
    messages.push({ role: 'user', content });
    renderMessages();
    userInput.value = '';
    saveMessages();
    
    clearError();
    loading.classList.remove('hidden');
    
    try {
        // 准备请求数据
        const requestBody = {
            messages: messages.map(m => ({
                role: m.role === 'user' ? 'user' : 'assistant',
                content: m.content
            }))
        };
        
        // ============ 调用后端API ============
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), CONFIG.TIMEOUT);
        
        const response = await fetch(BACKEND_API, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Requested-With': 'XMLHttpRequest'
            },
            body: JSON.stringify(requestBody),
            signal: controller.signal,
            credentials: 'omit' // 不发送跨域凭证
        });
        
        clearTimeout(timeoutId);
        
        // ============ 错误处理 ============
        if (!response.ok) {
            let errorMsg = '';
            
            try {
                const errorData = await response.json();
                errorMsg = errorData.error || `HTTP ${response.status}`;
            } catch (e) {
                errorMsg = `HTTP ${response.status}: ${response.statusText}`;
            }
            
            showError(`❌ 请求失败: ${errorMsg}`);
            return;
        }
        
        // ============ 解析响应 ============
        const data = await response.json();
        
        if (!data.choices || !data.choices[0] || !data.choices[0].message) {
            showError('❌ AI 模型返回数据格式异常');
            return;
        }
        
        // ============ 添加AI回复 ============
        const botMessage = data.choices[0].message.content;
        messages.push({ role: 'assistant', content: botMessage });
        renderMessages();
        saveMessages();
        
    } catch (err) {
        if (err.name === 'AbortError') {
            showError('❌ 请求超时 (30秒) - 请稍后重试');
        } else {
            showError(`❌ 网络错误: ${err.message}`);
        }
    } finally {
        loading.classList.add('hidden');
    }
}

// ============ 事件监听 ============

// 发送按钮点击
sendBtn.addEventListener('click', sendMessage);

// 回车发送 (Shift+Enter 换行)
userInput.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

// 清空对话
clearBtn.addEventListener('click', () => {
    if (confirm('确定要清空所有对话记录吗?')) {
        messages = [];
        localStorage.removeItem('chatMessages');
        renderMessages();
        clearError();
    }
});

// ============ 页面加载 ============
document.addEventListener('DOMContentLoaded', () => {
    renderMessages();
    
    // 检查后端连接 (可选)
    checkBackendConnection();
});

// ============ 后端连接检查 (可选) ============
async function checkBackendConnection() {
    try {
        const response = await fetch(
            CONFIG.BACKEND_URL + '/api/health',
            { method: 'GET', timeout: 5000 }
        );
        
        if (!response.ok) {
            console.warn('[Debug] Backend health check failed');
        } else {
            console.log('[Debug] Backend is online');
        }
    } catch (error) {
        console.warn('[Debug] Cannot reach backend:', error.message);
    }
}
