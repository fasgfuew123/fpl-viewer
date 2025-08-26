
import { GoogleGenAI, Type } from "@google/genai";
import { Player, SuggestedSquad } from '../types';

if (!process.env.API_KEY) {
  console.error("API_KEY environment variable not set. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const suggestTeam = async (players: Player[], budget: number): Promise<SuggestedSquad> => {
  const model = "gemini-2.5-flash";

  const simplifiedPlayers = players.map(p => ({
    id: p.id,
    web_name: p.web_name,
    team_id: p.team,
    position_id: p.element_type,
    cost: p.now_cost,
    form: parseFloat(p.form)
  }));
  
  const prompt = `
    You are an expert Fantasy Premier League (FPL) analyst.
    Your task is to create the best possible 15-player squad based on the provided list of players and a total budget.

    **Rules:**
    1.  **Total Budget:** The total cost of all 15 players must NOT exceed ${budget / 10} million.
    2.  **Squad Composition:** The squad must consist of exactly:
        - 2 Goalkeepers (position_id: 1)
        - 5 Defenders (position_id: 2)
        - 5 Midfielders (position_id: 3)
        - 3 Forwards (position_id: 4)
    3.  **Team Limit:** You can select a maximum of 3 players from any single team_id.
    4.  **Selection Criteria:** Your primary goal is to maximize the **total form** of the 15 selected players.
    5.  **Starting XI:** From the 15-player squad, select a valid starting 11. A valid formation must have 1 Goalkeeper, 3 to 5 Defenders, 2 to 5 Midfielders, and 1 to 3 Forwards. The remaining 4 players will be substitutes. The first substitute must be a goalkeeper.
    6.  **Player Data:** Here is the list of available players in JSON format: ${JSON.stringify(simplifiedPlayers)}

    Analyze the player data and return the optimal squad.
  `;
  
  const responseSchema = {
    type: Type.OBJECT,
    properties: {
        starting_11: {
            type: Type.ARRAY,
            description: "The 11 starting players.",
            items: {
                type: Type.OBJECT,
                properties: {
                    id: { type: Type.INTEGER },
                    web_name: { type: Type.STRING },
                    team_id: { type: Type.INTEGER },
                    position_id: { type: Type.INTEGER },
                    cost: { type: Type.INTEGER },
                    form: { type: Type.NUMBER },
                },
            },
        },
        substitutes: {
            type: Type.ARRAY,
            description: "The 4 substitute players.",
            items: {
                type: Type.OBJECT,
                properties: {
                    id: { type: Type.INTEGER },
                    web_name: { type: Type.STRING },
                    team_id: { type: Type.INTEGER },
                    position_id: { type: Type.INTEGER },
                    cost: { type: Type.INTEGER },
                    form: { type: Type.NUMBER },
                },
            },
        },
        total_cost: {
            type: Type.INTEGER,
            description: "The total cost of all 15 players."
        },
        total_form: {
            type: Type.NUMBER,
            description: "The total form of all 15 players."
        }
    },
  };

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
        temperature: 0.2
      }
    });

    const jsonText = response.text.trim();
    const suggestedSquad: SuggestedSquad = JSON.parse(jsonText);

    if (!suggestedSquad.starting_11 || !suggestedSquad.substitutes) {
        throw new Error("AI response is missing required squad fields.");
    }
    
    return suggestedSquad;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("The AI model failed to generate a valid squad. This could be a temporary issue or a problem with the API key configuration.");
  }
};
