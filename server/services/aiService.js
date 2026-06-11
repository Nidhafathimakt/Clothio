const productRepository = require('../repositories/productRepository');
const { geminiApiKey } = require('../config/env');
const AppError = require('../utils/AppError');

const buildStylingPrompt = (preferences, products) => {
  const productList = products
    .slice(0, 10)
    .map((p) => `- ${p.name} (${p.brand}, ₹${p.price}, colors: ${p.colors?.join(', ')})`)
    .join('\n');

  return `You are a professional women's fashion stylist for Clothio, a premium fashion e-commerce brand.

User preferences:
- Age: ${preferences.age || 'not specified'}
- Occasion: ${preferences.occasion || 'casual'}
- Body Type: ${preferences.bodyType || 'not specified'}
- Preferred Color: ${preferences.preferredColor || 'any'}
- Season: ${preferences.season || 'all season'}
- Fashion Style: ${preferences.fashionStyle || 'modern'}

Available products from our store:
${productList || 'No specific products - provide general styling advice'}

Provide a JSON response with this exact structure:
{
  "outfitSuggestions": ["suggestion 1", "suggestion 2", "suggestion 3"],
  "matchingClothes": ["item 1", "item 2"],
  "colorCombinations": ["combo 1", "combo 2"],
  "accessories": ["accessory 1", "accessory 2"],
  "trendSuggestions": ["trend 1", "trend 2"],
  "stylingTips": ["tip 1", "tip 2", "tip 3"]
}

Keep suggestions elegant, modern, and suitable for Indian women's fashion. Be specific and actionable.`;
};

const parseAIResponse = (text) => {
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]);
  } catch {
    // fallback below
  }
  return {
    outfitSuggestions: [text.slice(0, 300)],
    matchingClothes: [],
    colorCombinations: [],
    accessories: [],
    trendSuggestions: [],
    stylingTips: [],
  };
};

const aiService = {
  getStylingRecommendations: async (preferences) => {
    const products = await productRepository.findAll({ isActive: true }, { limit: 20 });

    if (!geminiApiKey) {
      return {
        outfitSuggestions: [
          `A ${preferences.preferredColor || 'neutral'} ${preferences.fashionStyle || 'elegant'} outfit perfect for ${preferences.occasion || 'any occasion'}.`,
          `Layer a structured blazer over a flowy dress for a ${preferences.bodyType || 'flattering'} silhouette.`,
        ],
        matchingClothes: products.slice(0, 3).map((p) => p.name),
        colorCombinations: [`${preferences.preferredColor || 'Blush'} + Ivory`, 'Rose Gold + Charcoal'],
        accessories: ['Pearl stud earrings', 'Structured mini handbag', 'Delicate gold chain'],
        trendSuggestions: ['Soft tailoring', 'Monochrome layering', 'Statement sleeves'],
        stylingTips: [
          'Balance fitted and flowy pieces for a polished look.',
          'Add one statement accessory to elevate a simple outfit.',
          'Choose fabrics suited to the current season for comfort and style.',
        ],
      };
    }

    const prompt = buildStylingPrompt(preferences, products);

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiApiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    if (!response.ok) {
      throw new AppError('AI service temporarily unavailable', 503);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return parseAIResponse(text);
  },

  getFallbackReply: (message) => {
    const m = message.toLowerCase();
    if (m.includes('order') || m.includes('track')) {
      return 'You can track your orders from your Profile page under the Orders tab. For product orders, visit /profile. For rentals, check /rental-service and for laundry, visit /laundry-service.';
    }
    if (m.includes('subscription') || m.includes('premium') || m.includes('plan')) {
      return 'Clothio offers 3 subscription plans: Style Basic (₹499/mo), Style Premium (₹999/mo), and Style Elite (₹1999/mo). Premium unlocks AI Stylist and exclusive discounts. Visit /subscriptions to view plans.';
    }
    if (m.includes('rental') || m.includes('rent')) {
      return 'Our rental service lets you rent designer dresses, handbags, and accessories for 4-8 days. Browse items at /rental-service, select dates, and book with secure payment.';
    }
    if (m.includes('laundry') || m.includes('pickup') || m.includes('clean')) {
      return 'Schedule a laundry pickup at /laundry-service. We offer dry cleaning (₹299/item), wash & fold (₹99/lb), and specialty care (₹499/item) with free pickup & delivery.';
    }
    if (m.includes('color')) return 'Try blush pink with ivory for an elegant look, or rose gold with charcoal for evening events.';
    if (m.includes('return') || m.includes('refund')) return 'Returns are accepted within 7 days for unworn items. Refunds are processed within 5-7 business days via Razorpay.';
    if (m.includes('shipping') || m.includes('delivery')) return 'Free shipping on orders above ₹999. Standard delivery takes 3-5 business days. Express delivery available in select cities.';
    return 'Welcome to Clothio! I can help with fashion advice, product recommendations, orders, subscriptions, rentals, and laundry services. What would you like to know?';
  },

  chat: async (message, history = []) => {
    if (!geminiApiKey) {
      return { reply: aiService.getFallbackReply(message) };
    }

    const context = history
      .slice(-6)
      .map((h) => `${h.role}: ${h.content}`)
      .join('\n');

    const prompt = `You are Clothio AI Fashion Assistant for a women's fashion e-commerce platform.

Services: Product shopping, AI Stylist (premium), Dress rentals, Laundry pickup/delivery, Subscriptions (Basic ₹499, Premium ₹999, Elite ₹1999/month).

Previous conversation:
${context}

User: ${message}

Help with: fashion advice, product recommendations, order tracking, subscriptions, rentals, laundry, FAQs.
Keep responses helpful, friendly, under 200 words. Use ₹ for prices.`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiApiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    if (!response.ok) throw new AppError('AI chat unavailable', 503);

    const data = await response.json();
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'I could not generate a response. Please try again.';
    return { reply };
  },
};

module.exports = aiService;
