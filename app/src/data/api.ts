import type { Message, Reference } from '../types';

const API_BASE = '/api';

export interface SessionResponse {
  session_id: string;
  session_name: string;
  message_ids: string[];
  created_at: string;
  updated_at: string;
  messages?: Array<{
    message_id: string;
    role: string;
    content: string;
    created_at: string;
  }>;
}

export interface ChatResponse {
  message_id: string;
  session_id: string;
  content: string;
  role: string;
  created_at: string;
}

export const api = {
  sessions: {
    create: async (name: string): Promise<SessionResponse> => {
      const response = await fetch(`${API_BASE}/sessions/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ session_name: name }),
      });
      return response.json();
    },

    getAll: async (): Promise<SessionResponse[]> => {
      const response = await fetch(`${API_BASE}/sessions/`);
      return response.json();
    },

    getById: async (id: string): Promise<SessionResponse> => {
      const response = await fetch(`${API_BASE}/sessions/${id}`);
      return response.json();
    },

    update: async (id: string, name: string): Promise<SessionResponse> => {
      const response = await fetch(`${API_BASE}/sessions/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ session_name: name }),
      });
      return response.json();
    },

    delete: async (id: string): Promise<void> => {
      await fetch(`${API_BASE}/sessions/${id}`, {
        method: 'DELETE',
      });
    },
  },

  chat: {
    send: async (sessionId: string, message: string): Promise<ChatResponse> => {
      const response = await fetch(`${API_BASE}/chat/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ session_id: sessionId, message }),
      });
      return response.json();
    },
  },

  messages: {
    getBySession: async (sessionId: string): Promise<Array<{
      message_id: string;
      session_id: string;
      role: string;
      content: string;
      created_at: string;
    }>> => {
      const response = await fetch(`${API_BASE}/messages/session/${sessionId}`);
      return response.json();
    },

    delete: async (messageId: string): Promise<void> => {
      await fetch(`${API_BASE}/messages/${messageId}`, {
        method: 'DELETE',
      });
    },
  },
};

export const convertToMessage = (
  apiMessage: { message_id: string; role: string; content: string; created_at: string },
  references?: Reference[]
): Message => ({
  id: apiMessage.message_id,
  type: apiMessage.role === 'user' ? 'user' : 'assistant',
  content: apiMessage.content,
  timestamp: new Date(apiMessage.created_at).toLocaleString('zh-CN'),
  references,
});
