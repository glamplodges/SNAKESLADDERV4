// This file is a Netlify Function. It runs on the server, not in the browser.
// It's the secure way to handle API keys.

import { GoogleGenAI } from "@google/genai";

// Define a simple type for the handler to avoid needing @netlify/functions package
// This makes it work in this environment.
interface NetlifyEvent {
  httpMethod: string;
  body: string | null;
}

export const handler = async (event: NetlifyEvent) => {
  // Only allow POST requests
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method Not Allowed' }),
      headers: { 'Content-Type': 'application/json' },
    };
  }

  // Get the API key from Netlify's environment variables
  const API_KEY = process.env.API_KEY;

  if (!API_KEY) {
    console.error("API_KEY environment variable not set in Netlify.");
    return {
      statusCode: 500,
      body: JSON.stringify({ story: "The storyteller is sleeping... (API key missing)" }),
      headers: { 'Content-Type': 'application/json' },
    };
  }
  
  try {
    const { effectDescription } = JSON.parse(event.body || '{}');
    if (!effectDescription) {
        return { statusCode: 400, body: JSON.stringify({ error: 'Effect description is required.' }) };
    }

    const ai = new GoogleGenAI({ apiKey: API_KEY });

    const result = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `In a game of Snakes and Ladders, a player landed on a "Karma" square. The effect is: "${effectDescription}". Write a very short, flavorful, and exciting one-sentence story (like a narrator's voice) describing this event happening to the player. Be creative and dramatic.`,
        config: {
            temperature: 0.9,
            topP: 1,
            topK: 1,
            maxOutputTokens: 1024,
            thinkingConfig: { thinkingBudget: 0 }
        },
    });

    const text = result.text.trim();

    return {
      statusCode: 200,
      body: JSON.stringify({ story: text }),
      headers: { 'Content-Type': 'application/json' },
    };

  } catch (error) {
    console.error("Error in Netlify function:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ story: `A cosmic anomaly occurred!` }),
      headers: { 'Content-Type': 'application/json' },
    };
  }
};
