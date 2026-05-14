import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface CVInfo {
  name: string;
  email: string;
  phone: string;
  skills: string[];
  experience: {
    company: string;
    role: string;
    duration: string;
    description: string;
  }[];
  education: {
    institution: string;
    degree: string;
    year: string;
  }[];
  languages: string[];
}

export interface MatchResult {
  score: number;
  category: "Cumple" | "No cumple";
  justification: string;
}

export const extractCVInfo = async (cvText: string): Promise<CVInfo | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analiza el siguiente texto de un CV y extrae la información relevante en formato JSON. 
      Toda la respuesta debe estar en español.
      
      CV Text: ${cvText}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            email: { type: Type.STRING },
            phone: { type: Type.STRING },
            skills: { type: Type.ARRAY, items: { type: Type.STRING } },
            experience: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  company: { type: Type.STRING },
                  role: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  description: { type: Type.STRING },
                },
              },
            },
            education: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  institution: { type: Type.STRING },
                  degree: { type: Type.STRING },
                  year: { type: Type.STRING },
                },
              },
            },
            languages: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ["name", "email", "skills"],
        },
      },
    });

    return JSON.parse(response.text || "null");
  } catch (error) {
    console.error("Error extracting CV info:", error);
    return null;
  }
};

export const matchVacant = async (cvInfo: CVInfo, vacantRequirements: string): Promise<MatchResult | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Compara el perfil del candidato con los requisitos de la vacante.
      Calcula el porcentaje de coincidencia (0-100) y categoriza como 'Cumple' si es >= 80% o 'No cumple' si es < 80%.
      Proporciona una breve justificación en español.
      
      Candidato: ${JSON.stringify(cvInfo)}
      Requisitos Vacante: ${vacantRequirements}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER, description: "Porcentaje de coincidencia entre 0 y 100" },
            category: { type: Type.STRING, enum: ["Cumple", "No cumple"] },
            justification: { type: Type.STRING, description: "Justificación detallada del resultado" },
          },
          required: ["score", "category", "justification"],
        },
      },
    });

    return JSON.parse(response.text || "null");
  } catch (error) {
    console.error("Error matching vacant:", error);
    return null;
  }
};
