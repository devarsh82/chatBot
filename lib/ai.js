export async function* streamGroqChat({ apiKey, model, systemPrompt, messages }) {
    const endpoint = 'https://api.groq.com/openai/v1/chat/completions';
  
    const body = {
      model: model || 'llama-3.1-70b-versatile',
      messages: [
        ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
        ...messages,
      ],
      temperature: 0.7,
      stream: true,
    };
  
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + apiKey,
      },
      body: JSON.stringify(body),
    });
  
    if (!res.ok || !res.body) {
      const text = await res.text().catch(() => '');
      throw new Error('Groq error: ' + res.status + ' ' + res.statusText + ' ' + text);
    }
  
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
  
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
  
      buffer += decoder.decode(value, { stream: true });
  
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';
  
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        if (trimmed === 'data: [DONE]') return;
        if (!trimmed.startsWith('data:')) continue;
  
        try {
          const jsonStr = trimmed.replace(/^data:\s*/, '');
          const data = JSON.parse(jsonStr);
          const delta = data.choices && data.choices[0] && data.choices.delta && data.choices.delta.content;
          if (delta) {
            yield delta;
          }
        } catch (e) {
          // partial frames
        }
      }
    }
  }
  
  export async function getAIResponseStream({ apiKey, model, systemPrompt, messages }) {
    return streamGroqChat({ apiKey, model, systemPrompt, messages });
  }
  