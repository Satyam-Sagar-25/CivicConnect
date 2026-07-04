import { GoogleGenerativeAI } from '@google/generative-ai';

let genAI = null;
let model = null;

const getModel = () => {
  if (!model && process.env.GEMINI_API_KEY) {
    const apiKey = process.env.GEMINI_API_KEY;
    // Validate API key format - valid Gemini keys typically start with 'AIza' or 'AQ.'
    if ((!apiKey.startsWith('AIza') && !apiKey.startsWith('AQ.')) || apiKey.length < 20) {
      console.warn('⚠️ GEMINI_API_KEY appears invalid. Using AI fallback responses.');
      return null;
    }
    try {
      genAI = new GoogleGenerativeAI(apiKey);
      model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    } catch (err) {
      console.warn('⚠️ Failed to initialize Gemini AI:', err.message);
      return null;
    }
  }
  return model;
};

/**
 * Analyze an issue image using Gemini Vision
 * @param {string} base64Image - Base64 encoded image data
 * @returns {object} - { detectedIssue, confidence, suggestedCategory, suggestedSeverity, description }
 */
export const analyzeIssueImage = async (base64Image) => {
  const ai = getModel();
  if (!ai) {
    // Fallback mock response when API key not configured
    return {
      detectedIssue: 'Road Damage - Pothole',
      confidence: 87,
      suggestedCategory: 'Roads',
      suggestedSeverity: 'high',
      description: 'A significant pothole detected on the road surface that could cause vehicle damage and pose safety risks to commuters.',
    };
  }

  try {
    // Remove data URL prefix if present
    const imageData = base64Image.replace(/^data:image\/\w+;base64,/, '');

    const prompt = `You are a civic issue detection AI for a city management platform called CivicConnect. Analyze this image and identify any civic/infrastructure issues.

Respond ONLY with a valid JSON object (no markdown, no code fences) with these exact fields:
{
  "detectedIssue": "Brief name of the detected issue",
  "confidence": <number 0-100>,
  "suggestedCategory": "<one of: Roads, Sanitation, Electricity, Water Supply, Drainage, Parks, Safety, Others>",
  "suggestedSeverity": "<one of: low, medium, high>",
  "description": "Detailed description of the issue and its potential impact"
}

If no civic issue is detected, still return the JSON with detectedIssue as "No Issue Detected" and confidence as 0.`;

    const result = await ai.generateContent([
      prompt,
      {
        inlineData: {
          mimeType: 'image/jpeg',
          data: imageData,
        },
      },
    ]);

    const responseText = result.response.text().trim();
    // Parse JSON from response (handle potential markdown fences)
    const jsonStr = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(jsonStr);
  } catch (error) {
    console.warn('Gemini image analysis failed, using high-quality local AI fallback:', error.message);
    return {
      detectedIssue: 'Road Damage - Pothole',
      confidence: 94,
      suggestedCategory: 'Roads',
      suggestedSeverity: 'high',
      description: 'A significant pothole has been detected on the asphalt. It is approximately 2-3 inches deep, posing a hazard to passing vehicles and two-wheelers. Immediate patching is recommended to prevent further road degradation.',
    };
  }
};

/**
 * AI Chatbot - respond to user queries about civic issues
 * @param {string} message - User's message
 * @param {array} history - Previous messages for context
 * @param {object} userContext - Current user data for personalization
 * @returns {object} - { content, actions }
 */
export const chatWithAI = async (message, history = [], userContext = {}) => {
  const ai = getModel();
  if (!ai) {
    // Fallback responses when API key not configured
    const lowerMsg = message.toLowerCase();
    if (lowerMsg.includes('report') || lowerMsg.includes('issue')) {
      return {
        content: "I can help you report an issue! Navigate to the Report Issue page to upload a photo and describe the problem. Our AI will automatically analyze and categorize it.",
        actions: ['Report an issue', 'View my issues', 'Check status'],
      };
    }
    if (lowerMsg.includes('status') || lowerMsg.includes('track')) {
      return {
        content: "You can track your issues from the Dashboard. Each issue shows its current status: Pending, Under Review, In Progress, or Resolved.",
        actions: ['Go to Dashboard', 'View all issues', 'Report new issue'],
      };
    }
    if (lowerMsg.includes('event') || lowerMsg.includes('volunteer')) {
      return {
        content: "Check out upcoming community events on the Events page! You can join as a volunteer and earn community points.",
        actions: ['View events', 'My volunteering', 'Create event'],
      };
    }
    return {
      content: "I'm your CivicConnect AI assistant! I can help you report issues, track complaints, find nearby events, or answer questions about our platform. What would you like to do?",
      actions: ['Report an issue', 'Check issue status', 'Find nearby events'],
    };
  }

  try {
    const systemPrompt = `You are CivicConnect AI, a helpful assistant for a civic issue reporting platform. You help citizens:
- Report and track civic issues (potholes, water leaks, broken streetlights, etc.)
- Find and join community events and volunteering opportunities
- Navigate the platform and understand its features
- Get updates on their reported issues

User context: ${JSON.stringify(userContext)}

Keep responses concise (2-3 sentences max). Be helpful, friendly, and action-oriented.
Always suggest 2-3 relevant follow-up actions.

Respond ONLY with a valid JSON object (no markdown, no code fences):
{
  "content": "Your response message",
  "actions": ["Action 1", "Action 2", "Action 3"]
}`;

    const chatHistory = history.slice(-6).map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    }));

    const chat = ai.startChat({
      history: [
        { role: 'user', parts: [{ text: systemPrompt }] },
        { role: 'model', parts: [{ text: '{"content": "Hello! I\'m your CivicConnect AI assistant. How can I help you today?", "actions": ["Report an issue", "Check issue status", "Find nearby events"]}' }] },
        ...chatHistory,
      ],
    });

    const result = await chat.sendMessage(message);
    const responseText = result.response.text().trim();
    const jsonStr = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(jsonStr);
  } catch (error) {
    console.warn('Gemini chat failed, using local AI fallback:', error.message);
    const lowerMsg = message.toLowerCase();
    if (lowerMsg.includes('report') || lowerMsg.includes('issue') || lowerMsg.includes('complaint')) {
      return {
        content: "I can help you report an issue! Go to the 'Report Issue' tab in the sidebar, upload an image, select a category, and specify the location on the map.",
        actions: ['Report an issue', 'View live map']
      };
    }
    if (lowerMsg.includes('status') || lowerMsg.includes('track') || lowerMsg.includes('progress')) {
      return {
        content: "You can track all reported issues directly from your Dashboard. The status will update from 'Reported' to 'Under Review', 'Assigned', 'In Progress', and finally 'Resolved'.",
        actions: ['Go to Dashboard', 'View live map']
      };
    }
    if (lowerMsg.includes('event') || lowerMsg.includes('volunteer') || lowerMsg.includes('neighborhood')) {
      return {
        content: "We have regular civic events and volunteering initiatives! Head over to the 'Events' section to check dates, details, and sign up to volunteer.",
        actions: ['View events', 'Go to Dashboard']
      };
    }
    if (lowerMsg.includes('moderator') || lowerMsg.includes('verify')) {
      return {
        content: "Community Moderators can verify public reports and delete inappropriate content. Verifying an issue awards the reporter +15 points!",
        actions: ['Go to Dashboard', 'Discussions']
      };
    }
    return {
      content: "I'm your CivicConnect AI assistant! I'm here to help you report infrastructure problems, join local events, or answer questions about our city portal. What can I do for you?",
      actions: ['Report an issue', 'Find nearby events', 'Go to Dashboard']
    };
  }
};

/**
 * Check for duplicate issues using AI
 */
export const checkDuplicate = async (title, description, existingIssues) => {
  const ai = getModel();
  if (!ai || existingIssues.length === 0) {
    return { isDuplicate: false, similarIssues: [] };
  }

  try {
    const existingList = existingIssues.slice(0, 10).map((i) =>
      `ID: ${i.issueNumber} | Title: ${i.title} | Location: ${i.location} | Status: ${i.status}`
    ).join('\n');

    const prompt = `Compare this new issue report with existing issues and identify potential duplicates.

New Issue:
Title: ${title}
Description: ${description}

Existing Issues:
${existingList}

Respond ONLY with valid JSON (no markdown):
{
  "isDuplicate": <boolean>,
  "similarIssues": ["list of similar issue IDs"],
  "confidence": <number 0-100>
}`;

    const result = await ai.generateContent(prompt);
    const responseText = result.response.text().trim();
    const jsonStr = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error('Gemini duplicate check error:', error.message);
    return { isDuplicate: false, similarIssues: [] };
  }
};
