const axios = require('axios');
const ReligiousPlace = require('../models/ReligiousPlace');

// Groq API configuration
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

// Initialize Groq client
const groqClient = axios.create({
  baseURL: GROQ_API_URL,
  headers: {
    'Authorization': `Bearer ${GROQ_API_KEY}`,
    'Content-Type': 'application/json'
  }
});

// Get AI-powered temple recommendations
exports.getTempleRecommendations = async (req, res) => {
  try {
    const { userPreferences, location, interests, previousVisits } = req.body;

    if (!GROQ_API_KEY) {
      return res.status(500).json({
        success: false,
        error: 'AI service not configured'
      });
    }

    // Get available temples for context
    const temples = await ReligiousPlace.find({ 
      category: 'temples', 
      isActive: true 
    }).select('name state deity significance description');

    const prompt = `
    As a cultural heritage expert specializing in Hindu temples in India, provide personalized temple recommendations based on the following:

    User Preferences: ${JSON.stringify(userPreferences)}
    Location: ${location}
    Interests: ${JSON.stringify(interests)}
    Previously Visited: ${JSON.stringify(previousVisits)}

    Available Temples: ${JSON.stringify(temples)}

    Please provide:
    1. Top 5 temple recommendations with reasons
    2. Cultural significance explanation
    3. Best time to visit each recommended temple
    4. Cultural practices and rituals to know
    5. Personal insights about the spiritual experience

    Format the response as a structured JSON with clear sections.
    `;

    const response = await groqClient.post('', {
      model: 'llama3-8b-8192',
      messages: [
        {
          role: 'system',
          content: 'You are an expert cultural guide specializing in Hindu temples and Indian spiritual heritage. Provide detailed, accurate, and culturally sensitive recommendations.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000
    });

    const recommendations = response.data.choices[0].message.content;

    res.status(200).json({
      success: true,
      data: {
        recommendations: recommendations,
        generatedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('AI recommendation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate recommendations',
      message: error.message
    });
  }
};

// Get cultural context for a temple
exports.getCulturalContext = async (req, res) => {
  try {
    const { templeId } = req.params;
    const { aspect } = req.query; // 'history', 'architecture', 'rituals', 'legends'

    if (!GROQ_API_KEY) {
      return res.status(500).json({
        success: false,
        error: 'AI service not configured'
      });
    }

    // Get temple details
    const temple = await ReligiousPlace.findById(templeId);
    if (!temple) {
      return res.status(404).json({
        success: false,
        error: 'Temple not found'
      });
    }

    const prompt = `
    Provide detailed cultural context for the Hindu temple: ${temple.name}

    Temple Details:
    - Deity: ${temple.deity}
    - State: ${temple.state}
    - Significance: ${temple.significance}
    - Description: ${temple.description}
    - Architecture: ${temple.architecture}
    - Legends: ${temple.legends}

    Focus on: ${aspect || 'general cultural significance'}

    Please provide:
    1. Historical background and cultural evolution
    2. Religious significance in Hindu tradition
    3. Architectural features and their symbolic meaning
    4. Associated festivals and rituals
    5. Local customs and practices
    6. Cultural impact on the region

    Format as a comprehensive, educational response suitable for cultural heritage enthusiasts.
    `;

    const response = await groqClient.post('', {
      model: 'llama3-8b-8192',
      messages: [
        {
          role: 'system',
          content: 'You are a cultural historian and Hindu religious scholar. Provide accurate, detailed cultural context and historical information about Hindu temples.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.6,
      max_tokens: 2500
    });

    const culturalContext = response.data.choices[0].message.content;

    res.status(200).json({
      success: true,
      data: {
        templeId,
        aspect: aspect || 'general',
        culturalContext,
        generatedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Cultural context error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate cultural context',
      message: error.message
    });
  }
};

// Get personalized spiritual journey plan
exports.getSpiritualJourney = async (req, res) => {
  try {
    const { 
      duration, 
      startingPoint, 
      spiritualGoals, 
      physicalCapabilities,
      budget,
      preferredSeason
    } = req.body;

    if (!GROQ_API_KEY) {
      return res.status(500).json({
        success: false,
        error: 'AI service not configured'
      });
    }

    // Get temples for planning
    const temples = await ReligiousPlace.find({ 
      category: 'temples', 
      isActive: true 
    }).select('name state deity significance coordinates bestTime');

    const prompt = `
    Create a personalized spiritual journey plan for visiting Hindu temples in India:

    Journey Parameters:
    - Duration: ${duration}
    - Starting Point: ${startingPoint}
    - Spiritual Goals: ${JSON.stringify(spiritualGoals)}
    - Physical Capabilities: ${physicalCapabilities}
    - Budget: ${budget}
    - Preferred Season: ${preferredSeason}

    Available Temples: ${JSON.stringify(temples)}

    Please create:
    1. Day-by-day itinerary with temple visits
    2. Logical route optimization
    3. Cultural significance of each stop
    4. Practical travel tips and logistics
    5. Spiritual practices and preparation
    6. Budget breakdown and accommodation suggestions
    7. Cultural etiquette and dress code
    8. Health and safety considerations

    Format as a comprehensive travel plan with clear sections and practical details.
    `;

    const response = await groqClient.post('', {
      model: 'llama3-8b-8192',
      messages: [
        {
          role: 'system',
          content: 'You are an expert spiritual travel planner specializing in Hindu pilgrimage routes in India. Create practical, culturally authentic, and spiritually meaningful journey plans.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 3000
    });

    const spiritualJourney = response.data.choices[0].message.content;

    res.status(200).json({
      success: true,
      data: {
        spiritualJourney,
        parameters: {
          duration,
          startingPoint,
          spiritualGoals,
          physicalCapabilities,
          budget,
          preferredSeason
        },
        generatedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Spiritual journey error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate spiritual journey plan',
      message: error.message
    });
  }
};

// Get festival insights and recommendations
exports.getFestivalInsights = async (req, res) => {
  try {
    const { festival, templeId, year } = req.query;

    if (!GROQ_API_KEY) {
      return res.status(500).json({
        success: false,
        error: 'AI service not configured'
      });
    }

    let temple = null;
    if (templeId) {
      temple = await ReligiousPlace.findById(templeId);
    }

    const prompt = `
    Provide comprehensive insights about Hindu festivals and temple celebrations:

    Festival: ${festival || 'General Hindu festivals'}
    Temple: ${temple ? temple.name : 'Not specified'}
    Year: ${year || new Date().getFullYear()}

    ${temple ? `
    Temple Details:
    - Deity: ${temple.deity}
    - State: ${temple.state}
    - Significance: ${temple.significance}
    ` : ''}

    Please provide:
    1. Historical and mythological background
    2. Religious significance and spiritual meaning
    3. Traditional celebrations and rituals
    4. Best practices for visitors and devotees
    5. Cultural customs and dress codes
    6. Practical tips for attending
    7. Local traditions and variations
    8. Spiritual benefits and practices

    Format as an educational guide with practical information for cultural enthusiasts.
    `;

    const response = await groqClient.post('', {
      model: 'llama3-8b-8192',
      messages: [
        {
          role: 'system',
          content: 'You are a Hindu religious scholar and cultural expert. Provide accurate, respectful, and comprehensive information about Hindu festivals and temple celebrations.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.6,
      max_tokens: 2500
    });

    const festivalInsights = response.data.choices[0].message.content;

    res.status(200).json({
      success: true,
      data: {
        festival: festival || 'General Hindu festivals',
        temple: temple ? temple.name : null,
        year: year || new Date().getFullYear(),
        insights: festivalInsights,
        generatedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Festival insights error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate festival insights',
      message: error.message
    });
  }
};

// Health check for AI service
exports.aiHealthCheck = async (req, res) => {
  try {
    if (!GROQ_API_KEY) {
      return res.status(503).json({
        success: false,
        status: 'AI service not configured',
        message: 'GROQ_API_KEY environment variable is not set'
      });
    }

    // Test Groq API connection
    const response = await groqClient.post('', {
      model: 'llama3-8b-8192',
      messages: [
        {
          role: 'user',
          content: 'Hello, please respond with "AI service is working"'
        }
      ],
      max_tokens: 10
    });

    res.status(200).json({
      success: true,
      status: 'AI service operational',
      message: 'Groq API connection successful',
      response: response.data.choices[0].message.content,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('AI health check error:', error);
    res.status(503).json({
      success: false,
      status: 'AI service error',
      message: 'Failed to connect to Groq API',
      error: error.message
    });
  }
};
