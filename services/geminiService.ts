import { AppSettings, GeneratedResponse } from '../types';
import { SYSTEM_PROMPT, DEFAULT_MODEL, DEFAULT_BASE_URL } from '../constants';

// Helper to clean and parse the model's response
const cleanAndParseResponse = (text: string): GeneratedResponse => {
  let cleanText = text.trim();

  // 1. Remove Markdown code fences if present (e.g., ```json ... ```)
  cleanText = cleanText.replace(/^```(?:json)?\s*/, "").replace(/\s*```$/, "");

  // 2. Attempt to find the first '{' and last '}' to isolate the JSON object
  const firstBrace = cleanText.indexOf('{');
  const lastBrace = cleanText.lastIndexOf('}');

  if (firstBrace !== -1 && lastBrace !== -1) {
    cleanText = cleanText.substring(firstBrace, lastBrace + 1);
  }

  try {
    const parsed = JSON.parse(cleanText);
    
    // Validate structure
    return {
      svg: parsed.svg || "",
      vba: parsed.vba || "' No VBA code generated."
    };
  } catch (e) {
    console.error("JSON Parse Error:", e);
    console.log("Raw Text causing error:", text);
    throw new Error("The model generated text that could not be parsed as valid JSON. Please try again.");
  }
};

export const generateDiagramCode = async (
  settings: AppSettings,
  prompt: string,
  imageBase64: string | null,
  mimeType: string = 'image/jpeg'
): Promise<GeneratedResponse> => {
  
  const apiKey = settings.apiKey;
  const baseUrl = settings.baseUrl.replace(/\/+$/, ''); // Remove trailing slash
  const model = settings.model || DEFAULT_MODEL;

  if (!apiKey) {
    throw new Error("API Key is required. Please configure it in Settings.");
  }

  const url = `${baseUrl}/models/${model}:generateContent?key=${apiKey}`;

  const parts: any[] = [];
  
  // Construct the prompt parts
  parts.push({ text: `${SYSTEM_PROMPT}\n\nUser Request: ${prompt}` });

  if (imageBase64) {
    parts.push({
      inlineData: {
        mimeType: mimeType,
        data: imageBase64
      }
    });
  }

  const payload = {
    contents: [{ parts }],
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 8192,
      responseMimeType: "application/json" 
    }
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => null);
      throw new Error(errData?.error?.message || `API Request failed with status ${response.status}`);
    }

    const data = await response.json();
    
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      throw new Error("The model returned a successful response but generated no text content.");
    }

    return cleanAndParseResponse(text);

  } catch (error: any) {
    console.error("Gemini API Service Error:", error);
    throw new Error(error.message || "Failed to communicate with Gemini API");
  }
};