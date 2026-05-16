import type { KnowledgeBase, Message, Reference, SearchModeOption } from '../types';

export const mockKnowledgeBases: KnowledgeBase[] = [
  {
    id: '1',
    name: '产品知识库',
    documentCount: 128,
    updatedAt: '2024-01-15',
    selected: true,
  },
  {
    id: '2',
    name: '技术文档',
    documentCount: 86,
    updatedAt: '2024-01-14',
  },
  {
    id: '3',
    name: 'API手册',
    documentCount: 45,
    updatedAt: '2024-01-13',
  },
  {
    id: '4',
    name: '常见问题',
    documentCount: 23,
    updatedAt: '2024-01-12',
  },
];

export const searchModeOptions: SearchModeOption[] = [
  { value: 'semantic', label: '语义检索' },
  { value: 'keyword', label: '关键词' },
  { value: 'hybrid', label: '混合检索' },
];

export const sampleQuestions = [
  '如何部署应用？',
  '权限管理如何配置？',
  '如何导入数据？',
];

export const mockReferences: Reference[] = [
  {
    id: '1',
    title: '部署指南',
    fileName: 'deployment.md',
    snippet: '应用支持 Docker 部署和 Kubernetes 部署两种方式。Docker 部署需要安装 Docker 20.10+ 版本...',
    similarity: 'high',
    updatedAt: '2024-01-15',
  },
  {
    id: '2',
    title: '权限配置说明',
    fileName: 'permission.md',
    snippet: '系统采用 RBAC 权限模型，支持角色创建、权限分配和继承机制...',
    similarity: 'high',
    updatedAt: '2024-01-14',
  },
  {
    id: '3',
    title: 'API 使用手册',
    fileName: 'api_manual.md',
    snippet: '所有 API 接口都需要在请求头中携带 Authorization Token...',
    similarity: 'medium',
    updatedAt: '2024-01-13',
  },
];

const deploymentAnswer = `
部署 DeepMemo 应用非常简单，支持多种部署方式：

**Docker 部署（推荐）**

只需运行以下命令：
\`\`\`bash
docker run -d -p 8080:8080 \\
  -v ./data:/app/data \\
  deepmemo/app:latest
\`\`\`

**Kubernetes 部署**

使用 Helm chart 进行部署：
\`\`\`bash
helm install deepmemo ./charts/deepmemo \\
  --set replicaCount=3 \\
  --set service.type=LoadBalancer
\`\`\`

**环境要求**
- Docker 20.10+ 或 Kubernetes 1.20+
- 至少 2GB 内存
- 至少 2 核 CPU

详细的部署步骤请参考 [1] 和 [2]。
`;

const permissionAnswer = `
DeepMemo 的权限管理基于 RBAC（角色基于访问控制）模型：

**角色类型**
- **管理员**：拥有所有权限，可管理用户和系统配置
- **编辑者**：可创建、编辑和删除文档
- **查看者**：仅能查看文档内容

**权限配置步骤**
1. 登录系统后进入「设置」->「权限管理」
2. 创建或选择角色
3. 为角色分配具体权限
4. 将用户添加到角色中

权限变更会立即生效，无需重启服务。相关文档请参考 [2]。
`;

const generalAnswer = `
感谢您的提问！DeepMemo 是一个智能知识库问答系统，可以帮助您快速检索和理解文档内容。

**主要功能**
- 语义检索：理解您的问题意图，返回最相关的答案
- 多知识库支持：可在不同知识库间切换
- 来源追溯：显示回答引用的原始文档片段

**使用建议**
- 尝试使用自然语言提问
- 问题越具体，回答越精准
- 可以使用右侧面板查看引用来源

如需了解特定功能，请参考 [1]、[2] 和 [3]。
`;

export const getMockAnswer = (question: string): { content: string; references: Reference[] } => {
  if (question.includes('部署') || question.includes('deploy')) {
    return {
      content: deploymentAnswer,
      references: mockReferences.slice(0, 2),
    };
  }
  if (question.includes('权限') || question.includes('permission') || question.includes('role')) {
    return {
      content: permissionAnswer,
      references: mockReferences.slice(1, 3),
    };
  }
  return {
    content: generalAnswer,
    references: mockReferences,
  };
};

export const createMessage = (
  type: 'user' | 'assistant',
  content: string,
  references?: Reference[]
): Message => ({
  id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
  type,
  content,
  timestamp: new Date().toLocaleString('zh-CN'),
  references,
});
