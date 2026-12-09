export async function askGemini(prompt: string, systemInstruction?: string): Promise<string> {
  const res = await fetch('/api/gemini', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ prompt, systemInstruction })
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Gemini request failed (HTTP ${res.status}).`);
  }
  if (!data.text) {
    throw new Error('Gemini returned an empty response. Please try again.');
  }
  return data.text;
}
