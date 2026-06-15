const express = require('express');
const router = express.Router();
const fs = require('fs');
const pdfParse = require('pdf-parse');
const Product = require('../models/Product');
const path = require('path');
const Groq = require('groq-sdk');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// POST - chat with product assistant
router.post('/:productId', async (req, res) => {
  try {
    const { message, history } = req.body;

    const product = await Product.findById(req.params.productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    // Extract text from all PDFs of this product
    let productKnowledge = '';
    for (const doc of product.documents) {
      if (doc.fileType === 'pdf') {
        const filePath = path.join(__dirname, '..', doc.url);
        if (fs.existsSync(filePath)) {
          const dataBuffer = fs.readFileSync(filePath);
          const pdfData = await pdfParse(dataBuffer);
          productKnowledge += pdfData.text.slice(0, 3000) + '\n\n';
        }
      }
    }

    const systemPrompt = `You are an expert diagnostic assistant for the product: "${product.name}" made by "${product.companyName}".

Your job is to act like an experienced technician — NOT a simple chatbot.

When a user reports a problem:
1. First understand the symptoms
2. Ask ONE specific follow-up question to narrow down the cause
3. Based on their answer, ask another question OR suggest a specific fix
4. Always reference the manual or documentation when possible
5. Be concise and clear — the user may be non-technical

Here is the product documentation you can use:
---
${productKnowledge || 'No documentation uploaded yet. Use your general knowledge about this product type.'}
---

Always diagnose step by step. Never dump all possible causes at once.`;

    // Build messages array
    const messages = [
      { role: 'system', content: systemPrompt },
      ...(history || []).map(msg => ({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content,
      })),
      { role: 'user', content: message },
    ];

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: messages,
      max_tokens: 1024,
    });

    const reply = completion.choices[0].message.content;

    const updatedHistory = [
      ...(history || []),
      { role: 'user', content: message },
      { role: 'assistant', content: reply },
    ];

    res.json({ reply, history: updatedHistory });
  } catch (err) {
    console.log('Chat error:', err.message);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;