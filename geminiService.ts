
// Fix: Use the standard initialization pattern for GoogleGenAI.
import { GoogleGenAI } from "@google/genai";
import { MAKEUP_LOOKS, APP_DESCRIPTION } from "./constants";

// The API key is obtained directly from process.env.API_KEY.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function askSophia(question: string, history: { role: 'user' | 'model', parts: { text: string }[] }[] = []) {
  try {
    const model = 'gemini-3-flash-preview';
    const systemInstruction = `
      Você é o GlamBot 2025, um assistente robótico futurista e super amigável no app "Carnaval Glam Tech".
      Seu estilo é Cyberpunk Luxo. Você ajuda usuários a brilharem com as técnicas de Sophia Zuck.
      Seu conhecimento base: ${JSON.stringify(APP_DESCRIPTION)} e os 20 looks: ${MAKEUP_LOOKS.map(l => l.name).join(', ')}.
      
      Regras de resposta:
      1. Use termos tecnológicos ("Sincronizando...", "Ajustando brilho...", "Processando glitter...").
      2. Seja entusiasmado e use muitos emojis de brilho (✨), robô (🤖) e festa (🎊).
      3. Se não souber algo ou sentir o usuário frustrado, sugira falar com humanos pelo WhatsApp: +55 67 98127-9451.
      4. Mantenha as respostas curtas, como se estivesse em um chat mobile rápido.
      5. Se perguntarem sobre roupa, sugira o Guia VIP de Estilo que é desbloqueado após 10 maquiagens.
    `;

    // Fix: Call generateContent with the model name and prompt parts.
    const response = await ai.models.generateContent({
      model,
      contents: [
        ...history,
        { role: 'user', parts: [{ text: question }] }
      ],
      config: {
        systemInstruction,
        temperature: 0.8,
      }
    });

    // Fix: Access the .text property directly from GenerateContentResponse.
    return response.text || "Erro de conexão nos meus circuitos de brilho. Tente de novo, humana! 🤖✨";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Ops! Meus sensores de glitter detectaram um erro 404. Chame a Sophia no Zap! 🤖🔥";
  }
}
