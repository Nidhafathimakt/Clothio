const aiService = require('../services/aiService');
const catchAsync = require('../utils/catchAsync');

const aiController = {
  getStyling: catchAsync(async (req, res) => {
    const recommendations = await aiService.getStylingRecommendations(req.body);
    res.json({ success: true, recommendations });
  }),

  chat: catchAsync(async (req, res) => {
    const { message, history } = req.body;
    const result = await aiService.chat(message, history);
    res.json({ success: true, ...result });
  }),
};

module.exports = aiController;
