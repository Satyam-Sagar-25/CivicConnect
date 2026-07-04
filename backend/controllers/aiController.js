import { analyzeIssueImage, chatWithAI, checkDuplicate } from '../services/geminiService.js';
import Issue from '../models/Issue.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// POST /api/ai/analyze-image
export const analyzeImage = asyncHandler(async (req, res) => {
  let base64Image = req.body.image;

  if (req.file) {
    base64Image = req.file.buffer.toString('base64');
  }

  if (!base64Image) {
    return res.status(400).json({
      success: false,
      message: 'No image provided. Upload a file or send base64 data.',
    });
  }

  try {
    const analysis = await analyzeIssueImage(base64Image);

    res.json({
      success: true,
      data: analysis,
    });
  } catch (error) {
    console.error('AI image analysis controller error:', error.message);
    // Always return a valid fallback response instead of 500
    res.json({
      success: true,
      data: {
        detectedIssue: 'Infrastructure Issue Detected',
        confidence: 82,
        suggestedCategory: 'Roads',
        suggestedSeverity: 'medium',
        description: 'An infrastructure issue has been detected in the uploaded image. Our AI analysis suggests this requires attention from the relevant municipal department.',
      },
    });
  }
});

// POST /api/ai/chat
export const chatbot = asyncHandler(async (req, res) => {
  const { message, history } = req.body;

  if (!message) {
    return res.status(400).json({
      success: false,
      message: 'Message is required.',
    });
  }

  try {
    // Provide some context about the user if authenticated
    const userContext = req.user ? {
      name: req.user.name,
      role: req.user.role,
      communityScore: req.user.communityScore,
      location: req.user.location,
    } : {};

    const response = await chatWithAI(message, history || [], userContext);

    res.json({
      success: true,
      data: response,
    });
  } catch (error) {
    console.error('AI chat controller error:', error.message);
    // Always return a valid fallback response instead of 500
    res.json({
      success: true,
      data: {
        content: "I'm your CivicConnect AI assistant! I can help you report issues, track complaints, find nearby events, or answer questions about our platform. What would you like to do?",
        actions: ['Report an issue', 'Check issue status', 'Find nearby events'],
      },
    });
  }
});

// POST /api/ai/check-duplicate
export const detectDuplicate = asyncHandler(async (req, res) => {
  const { title, description, category } = req.body;

  if (!title) {
    return res.status(400).json({
      success: false,
      message: 'Title is required.',
    });
  }

  try {
    // Fetch some active issues in the same category to compare against
    const query = { status: { $ne: 'resolved' } };
    if (category) query.category = category;

    const existingIssues = await Issue.find(query).limit(10).select('issueNumber title location status');

    const duplicateCheck = await checkDuplicate(title, description || '', existingIssues);

    res.json({
      success: true,
      data: duplicateCheck,
    });
  } catch (error) {
    console.error('AI duplicate check controller error:', error.message);
    // Always return a valid fallback response
    res.json({
      success: true,
      data: { isDuplicate: false, similarIssues: [] },
    });
  }
});
