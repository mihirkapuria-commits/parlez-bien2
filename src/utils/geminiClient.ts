export async function askGemini(prompt: string, systemInstruction?: string): Promise<string> {
  try {
    const res = await fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, systemInstruction })
    });
    
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || `Server error: ${res.status}`);
    }

    const data = await res.json();
    return data.text || "Désolé, je n'ai pas pu comprendre. (AI response empty)";
  } catch (error: any) {
    console.error("Gemini API call failed:", error);
    throw new Error(error instanceof Error ? error.message : 'Gemini request failed. Please try again.');\n  }\n}\n