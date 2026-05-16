# 架构设计
要做一个做知识库问答助手的后端
首先不设计多用户，只做mvp

编程语言：python
构建虚拟环境：uv
llm初始化：openaisdk
数据库选型和应用设计：sqlite
api框架：fastapi
llm配置文件：config/llm_api.yaml

## sqlite schema

session表
session_id string (UUID，主键)
session_name string
message_ids string (JSON 数组，存 message_id 列表)
created_at datetime
updated_at datetime

message表
message_id string (UUID，主键)
session_id string (外键关联 session)
role string (user/ai)
content string (AI 返回存 markdown 格式)
created_at datetime

## 其他约定

- session 和 message 的 ID 均使用 UUID v4
- messages_ids 字段存 JSON 数组字符串，如 ["msg_id_1", "msg_id_2"]
- 查询时反序列化 JSON 获取 message_ids 列表，再查 message 表
- llm config 文件放在项目根目录 config/llm_api.yaml
- 不做用户认证，MVP 版本所有会话都在同一个数据库里

---

# 开发记录

## ✅ 已完成功能

### 1. 项目结构初始化
- **config/llm_api.yaml** - LLM API配置文件
- **config/database.yaml** - 数据库配置文件
- **requirements.txt** - Python依赖文件

### 2. 数据库实现
- **src/app/core/database.py** - 数据库连接和会话管理
- **src/app/models/models.py** - Session和Message数据模型
- **src/app/models/schemas.py** - Pydantic数据验证schemas

### 3. API端点实现

#### Session管理 (/sessions)
- `POST /sessions/` - 创建新会话
- `GET /sessions/` - 获取所有会话列表
- `GET /sessions/{session_id}` - 获取指定会话详情
- `PUT /sessions/{session_id}` - 更新会话名称
- `DELETE /sessions/{session_id}` - 删除会话

#### Message管理 (/messages)
- `GET /messages/session/{session_id}` - 获取会话的所有消息
- `GET /messages/{message_id}` - 获取指定消息
- `DELETE /messages/{message_id}` - 删除消息

#### Chat功能 (/chat)
- `POST /chat/` - 发送消息并获取AI响应

### 4. LLM服务集成
- **src/app/services/llm_config.py** - LLM配置管理
- **src/app/services/ai_service.py** - OpenAI API服务封装

### 5. 应用入口
- **src/app/main.py** - FastAPI应用主入口
- **scripts/init_db.py** - 数据库初始化脚本
- **scripts/run_server.py** - 服务器启动脚本

## 🚀 最终启动方案

### ✅ 已解决的问题

在启动过程中发现并修复了以下问题：

#### 1. 依赖未安装
**问题**：虚拟环境中没有安装依赖
**解决**：使用 `uv pip install -r requirements.txt` 安装所有依赖

#### 2. 配置文件路径错误
**问题**：database.py 和 llm_config.py 中配置文件路径不正确
**解决**：修正路径计算
- `database.py`: 修正为 `'..', '..', '..', 'config', 'database.yaml'`
- `llm_config.py`: 修正为 `'..', '..', '..', 'config', 'llm_api.yaml'`

#### 3. 模块导入路径错误
**问题**：models.py 中使用错误的相对导入 `from .core.database`
**解决**：修正为 `from ..core.database`

#### 4. OpenAI库版本兼容性问题
**问题**：openai 1.12.0 与 httpx 0.28.1 存在 `proxies` 参数不兼容问题
**解决**：升级 openai 到最新版本 `uv pip install "openai>=1.35.0"`

#### 5. Uvicorn启动配置问题
**问题**：uvicorn.run() 需要使用导入字符串才能启用reload模式
**解决**：修改 run_server.py，使用 `"src.app.main:app"` 作为应用参数

### 📋 启动步骤

```bash
# 1. 进入项目目录
cd deepmemo

# 2. 激活虚拟环境
.\.venv\Scripts\Activate.ps1

# 3. 安装/更新依赖（首次启动或依赖变更时执行）
uv pip install -r requirements.txt
uv pip install "openai>=1.35.0"

# 4. 初始化数据库（首次启动时执行）
.\.venv\Scripts\python.exe scripts\init_db.py

# 5. 启动服务
.\.venv\Scripts\python.exe scripts\run_server.py
```

### 🔗 服务地址

- **API地址**: http://localhost:8000
- **API文档**: http://localhost:8000/docs
- **健康检查**: http://localhost:8000/health

### ⚙️ 依赖版本（已验证）

```
fastapi==0.109.0
uvicorn[standard]==0.27.0
sqlalchemy==2.0.25
python-dotenv==1.0.0
pyyaml==6.0.1
openai>=1.35.0 (建议2.x版本)
pydantic==2.5.3
pydantic-settings==2.1.0
```

## 🔧 API使用示例

### 创建会话
```bash
Invoke-RestMethod -Method POST -Uri "http://localhost:8000/sessions/" -ContentType "application/json" -Body '{"session_name": "我的第一个会话"}'
```

### 发送消息
```bash
Invoke-RestMethod -Method POST -Uri "http://localhost:8000/chat/" -ContentType "application/json" -Body '{"session_id": "your-session-id", "message": "你好"}'
```

### 获取会话列表
```bash
Invoke-RestMethod -Method GET -Uri "http://localhost:8000/sessions/"
```

### 获取会话详情
```bash
Invoke-RestMethod -Method GET -Uri "http://localhost:8000/sessions/your-session-id"
```

## 📂 项目结构
```
deepmemo/
├── config/
│   ├── llm_api.yaml
│   └── database.yaml
├── scripts/
│   ├── init_db.py
│   └── run_server.py
├── src/
│   └── app/
│       ├── core/
│       │   └── database.py
│       ├── models/
│       │   ├── models.py
│       │   └── schemas.py
│       ├── routers/
│       │   ├── sessions.py
│       │   ├── messages.py
│       │   └── chat.py
│       ├── services/
│       │   ├── llm_config.py
│       │   └── ai_service.py
│       └── main.py
├── requirements.txt
└── deepmemo.db (启动后自动创建)
```

## 🔄 开发状态
- [x] 项目结构和配置文件初始化
- [x] 数据库模型和schema实现
- [x] Session CRUD API
- [x] Message CRUD API
- [x] Chat API (集成LLM)
- [x] 服务器启动脚本
- [x] 启动问题修复
- [ ] 前端集成
- [ ] 单元测试
- [ ] API文档完善
