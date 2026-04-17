
import { GoogleGenAI } from "@google/genai";
import { Order, DashboardStats } from "../types";

export const getAIInsights = async (orders: Order[], stats: DashboardStats): Promise<string> => {
  // Use process.env.API_KEY directly as per GenAI guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const orderSummary = orders.slice(0, 10).map(o => ({
    order: o.orderNumber,
    profit: o.netProfit,
    revenue: o.totalRevenue
  }));

  const prompt = `
    Analyze the following business performance data for Petal.pk (a self-watering plant pot store).
    
    Overall Stats:
    Total Revenue: ${stats.totalRevenue}
    Total Profit: ${stats.totalProfit}
    Total Orders: ${stats.orderCount}
    Top Selling Plants: ${stats.topPlants.map(p => `${p.name} (${p.count})`).join(', ')}
    
    Sample Recent Orders:
    ${JSON.stringify(orderSummary)}
    
    Provide 3 concise, actionable insights on how to improve profit margins, which plants to stock more of, and logistics optimization.
    Format the response as clear bullet points.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    // The response.text property directly returns the generated string
    return response.text || "Unable to generate insights at this time.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error connecting to AI service.";
  }
};
