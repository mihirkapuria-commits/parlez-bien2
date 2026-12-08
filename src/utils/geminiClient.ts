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
    // Fallback response for offline or unconfigured API key
    return `[AI Simulated Response]: Je comprends votre message. En tant que votre professeur particulier de français chez ParlezBien, je vous encourage à continuer vos efforts pour le TEF Canada! (Erreur de connexion API: ${error.message || 'clé manquante'})`;
  }
}
