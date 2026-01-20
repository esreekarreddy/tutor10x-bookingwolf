export type ModelType = 'primary' | 'reasoning' | 'creative';

const OLLAMA_HOST = 'https://api.ollama.com';

// Ollama Cloud model identifiers (January 2026)
// Only models with "cloud" tag work via api.ollama.com
export const cloudModels: Record<ModelType, string> = {
  primary: 'gemini-3-flash-preview',
  reasoning: 'gpt-oss:20b-cloud',
  creative: 'gpt-oss:20b-cloud',
};

export const modelDescriptions: Record<ModelType, string> = {
  primary: 'Gemini 3 Flash Preview - Frontier intelligence for analysis',
  reasoning: 'GPT-OSS 20B Cloud - OpenAI open-weight reasoning model',
  creative: 'GPT-OSS 20B Cloud - Agentic tasks and content generation',
};

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface ChatOptions {
  model: string;
  messages: ChatMessage[];
  temperature?: number;
}

function getApiKey(): string {
  const apiKey = process.env.OLLAMA_API_KEY;
  if (!apiKey || apiKey === 'your-ollama-api-key-here') {
    throw new Error(
      'OLLAMA_API_KEY is required. Get your free key at https://ollama.com/settings/keys'
    );
  }
  return apiKey;
}

export async function ollamaChat(options: ChatOptions): Promise<string> {
  const { model, messages, temperature = 0.3 } = options;
  const apiKey = getApiKey();

  const response = await fetch(`${OLLAMA_HOST}/api/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      stream: false,
      options: {
        temperature,
        num_ctx: 4096,
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new Error(`Ollama Cloud error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  return data.message?.content || '';
}

export async function ollamaChatJSON<T>(
  options: ChatOptions & { schema?: unknown }
): Promise<T> {
  const content = await ollamaChat(options);
  
  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('No JSON found in response');
  }
  
  try {
    return JSON.parse(jsonMatch[0]) as T;
  } catch {
    throw new Error('Invalid JSON in response');
  }
}

export function getModelName(type: ModelType = 'primary'): string {
  return cloudModels[type];
}

export function getModelInfo() {
  return {
    mode: 'cloud',
    models: cloudModels,
    provider: 'Ollama Cloud',
  };
}
