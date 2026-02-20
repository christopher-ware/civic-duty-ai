const OLLAMA_API = process.env.OLLAMA_API_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen3:latest';

export async function ollamaChat(systemPrompt: string, userMessage: string): Promise<string> {
  const res = await fetch(`${OLLAMA_API}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      stream: false,
    }),
  });

  if (!res.ok) throw new Error(`Ollama error: ${res.status}`);
  const data = await res.json();
  const text: string = data.message?.content || '';
  // Strip qwen3 thinking blocks
  return text.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
}
