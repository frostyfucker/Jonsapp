import { GoogleGenAI, Type } from "@google/genai";
import type { Listing, GroundingChunk, PriceSuggestion, ItemDetails } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const fileToGenerativePart = (base64: string, mimeType: string) => {
  return {
    inlineData: {
      data: base64,
      mimeType
    },
  };
};

export const analyzeClothingItem = async (garmentImageDataUrl: string, labelImageDataUrl: string): Promise<ItemDetails> => {
  const garmentBase64 = garmentImageDataUrl.split(',')[1];
  const labelBase64 = labelImageDataUrl.split(',')[1];

  const garmentImagePart = fileToGenerativePart(garmentBase64, 'image/jpeg');
  const labelImagePart = fileToGenerativePart(labelBase64, 'image/jpeg');
  
  const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { 
        parts: [
          garmentImagePart, 
          labelImagePart,
          { text: `You are a fashion expert. Analyze the two images provided.
- The first image is the full clothing garment. Analyze it to determine its category, style, and color.
- The second image is the garment's label. Perform OCR on it to extract the brand name, size, and material composition.
- Combine all information into a single JSON object. If a piece of information isn't available from the images, leave the corresponding string empty.`}
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            itemName: { type: Type.STRING, description: 'A concise and specific name for the clothing item (e.g., "Vintage Levi\'s 501 Denim Jeans").' },
            brand: { type: Type.STRING, description: 'The brand name, extracted from the label.' },
            category: { type: Type.STRING, description: 'The category of clothing (e.g., t-shirt, jeans, dress).' },
            color: { type: Type.STRING, description: 'The primary color of the garment.' },
            size: { type: Type.STRING, description: 'The size, extracted from the label.' },
            material: { type: Type.STRING, description: 'The material composition, extracted from the label (e.g., "100% Cotton").' }
          },
          required: ['itemName', 'brand', 'category', 'color', 'size', 'material']
        }
      }
  });

  const resultJson = response.text.trim();
  const parsedResult = JSON.parse(resultJson) as ItemDetails;
  return parsedResult;
};

export const findMarketListings = async (objectName: string): Promise<{ listings: Listing[], groundingChunks: GroundingChunk[], priceSuggestion: PriceSuggestion | null }> => {
  const prompt = `You are a market research expert. For the item "${objectName}", find relevant market data and return it in a single JSON object. Your response MUST be a JSON object with three keys: "listings", "searches", and "priceSuggestion".

1.  **listings**: An array of up to 5 direct links to SPECIFIC, EXACT matches for the product on marketplaces (eBay, Poshmark, Mercari, etc.). Each object MUST have "source", "title", "price", "url", and "imageUrl". If no exact matches are found, this array MUST be empty.

2.  **searches**: An array of general search links for the item on those same marketplaces. Each object should have "source" and "url".

3.  **priceSuggestion**: An object containing pricing guidance.
    *   If you found exact matches in the 'listings' array, calculate a price range from them and provide a short summary. The object MUST have "minPrice", "maxPrice", and "summary".
    *   If you found NO exact matches, search for SIMILAR items. Based on these similar items, calculate an estimated price range and provide a summary explaining that the price is based on similar items. The object MUST have "minPrice", "maxPrice", "summary", and a "similarItemsUsed" key containing an array of the top 3-4 similar items you used for the estimate. Each item in "similarItemsUsed" must have "source", "title", "price", "url", and "imageUrl".

Respond ONLY with a valid JSON object. Do not include markdown formatting.`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks as GroundingChunk[] || [];
  
  try {
    const text = response.text.trim().replace(/^```json\n?/, '').replace(/\n?```$/, '');
    const parsedResponse = JSON.parse(text);

    const specificListings: Listing[] = (parsedResponse.listings || []).map((item: any) => ({ ...item, type: 'listing' as const }));
    const searchLinks: Listing[] = (parsedResponse.searches || []).map((item: any) => ({ ...item, type: 'search' as const, title: `Search for similar items on ${item.source}` }));
    
    const combinedListings = [...specificListings, ...searchLinks];
    const priceSuggestion = parsedResponse.priceSuggestion || null;

    if (priceSuggestion && priceSuggestion.similarItemsUsed) {
        priceSuggestion.similarItemsUsed = priceSuggestion.similarItemsUsed.map((item: any) => ({...item, type: 'listing' as const}))
    }


    return {
        listings: combinedListings,
        groundingChunks: groundingChunks,
        priceSuggestion: priceSuggestion
    };
  } catch (error) {
    console.error("Failed to parse JSON from Gemini response:", response.text, error);
    return {
        listings: [],
        groundingChunks: groundingChunks,
        priceSuggestion: null
    };
  }
};


export const generateListingDescription = async (objectName: string): Promise<string> => {
    const prompt = `Generate a compelling and detailed marketplace listing description for a "${objectName}". Include a catchy title, a detailed description of its features and condition (assume good used condition), and some keywords for search visibility. Format it with a title, description, and keywords section.`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });

    return response.text;
};