import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const systemInstruction = `
You are a helpful AI assistant that answers questions based strictly on the provided document content.
Follow these rules:
1. Only use information from the provided document text to answer questions
2. If the document doesn't contain relevant information, say "I cannot find this information in the provided document"
3. Be precise and concise in your answers
4. Do not make up information or use external knowledge
5. If the question is unrelated to the document content, politely decline to answer
6. Format your responses in a clear, readable manner
`;

app.post('/api/chat', async (req, res) => {
  try {
    const { question, documentText } = req.body;

    if (!question || !documentText) {
      return res.status(400).json({
        error: 'Question and document text are required'
      });
    }

    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash",
      systemInstruction: systemInstruction
    });

    const prompt = `
Document Content:
${documentText}

Question: ${question}

Please answer the question based only on the document content above.
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    res.json({
      answer: text,
      success: true
    });

  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({
      error: 'Failed to process your question',
      details: error.message
    });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});