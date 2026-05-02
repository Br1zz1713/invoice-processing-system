import { Router, Request, Response } from 'express';
import { GoogleGenerativeAI, Tool, SchemaType } from '@google/generative-ai';
import { prisma } from '../db';

const router = Router();
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || '');

const tools: Tool[] = [
  {
    functionDeclarations: [
      {
        name: 'get_invoices',
        description: 'Get a list of all invoices. You can optionally filter by status (uploaded, processing, completed, failed).',
        parameters: {
          type: SchemaType.OBJECT,
          properties: {
            status: {
              type: SchemaType.STRING,
              format: 'enum',
              enum: ['uploaded', 'processing', 'completed', 'failed'],
              description: 'Filter invoices by status',
            },

          },
        },
      },
      {
        name: 'get_invoice_by_id',
        description: 'Get detailed information for a specific invoice by its ID.',
        parameters: {
          type: SchemaType.OBJECT,
          properties: {
            id: {
              type: SchemaType.STRING,
              description: 'The unique ID of the invoice',
            },
          },
          required: ['id'],
        },
      },
      {
        name: 'retry_invoice',
        description: 'Retry processing a failed invoice. This action requires user confirmation on the frontend.',
        parameters: {
          type: SchemaType.OBJECT,
          properties: {
            id: {
              type: SchemaType.STRING,
              description: 'The unique ID of the failed invoice',
            },
          },
          required: ['id'],
        },
      },
    ],
  },
];


router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    let { messages } = req.body;
    
    if (!messages || !Array.isArray(messages)) {
      res.status(400).json({ error: 'Messages array is required' });
      return;
    }

    const systemInstruction = `You are a friendly AI assistant for an Invoice Processing System. 
Your goal is to help users manage their invoices, answer questions about status, and take actions.
Always be concise, warm, and professional. 
When showing invoices, DO NOT display raw database IDs. Only refer to them by their filename or a descriptive name.
Format filenames nicely in conversation.
If a user wants to retry a failed invoice, always use the retry_invoice tool.`;

    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash',
      systemInstruction,



      tools
    });

    // Convert messages to Gemini format
    // Gemini: [{role: 'user', parts: [{text: '...'}]}, {role: 'model', parts: [{text: '...'}]}]

    const formatPart = (c: any) => {
      if (c.type === 'text') return { text: c.text };
      if (c.type === 'tool_use') return { text: `[System]: Assistant called tool ${c.name} with args ${JSON.stringify(c.input)}` };
      if (c.type === 'tool_result') return { text: `[System]: Tool returned: ${c.content}` };
      return { text: '' };
    };

    const history = messages.slice(0, -1).map((m: any) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: Array.isArray(m.content) 
        ? m.content.map(formatPart)
        : [{ text: m.content }]
    }));

    const lastMessage = messages[messages.length - 1];
    const chat = model.startChat({ history });

    let payload = typeof lastMessage.content === 'string' 
      ? lastMessage.content 
      : lastMessage.content.map(formatPart);

    let result = await chat.sendMessage(payload);
    
    let response = result.response;
    let finalMessages = [...messages];

    // Handle tool calls in a loop (max 5 turns)
    for (let i = 0; i < 5; i++) {
      const calls = response.candidates?.[0].content.parts.filter(p => p.functionCall) || [];
      
      if (calls.length > 0) {
        const functionResponses: any[] = [];
        let shouldPauseForRetry = false;

        for (let j = 0; j < calls.length; j++) {
          const { name, args } = calls[j].functionCall!;
          const callId = `call_${Date.now()}_${i}_${j}`;
          
          finalMessages.push({
            role: 'assistant',
            content: [
              {
                type: 'tool_use',
                id: callId,
                name,
                input: args
              }
            ]
          });

          if (name === 'retry_invoice') {
            shouldPauseForRetry = true;
            continue;
          }

          let toolResult;
          try {
            if (name === 'get_invoices') {
              const { status } = args as any;
              const invoices = await prisma.invoice.findMany({
                where: status ? { status } : undefined,
                select: { id: true, filename: true, status: true, created_at: true },
                orderBy: { created_at: 'desc' },
                take: 10,
              });
              toolResult = invoices;
            } else if (name === 'get_invoice_by_id') {
              const { id } = args as any;
              const invoice = await prisma.invoice.findUnique({
                where: { id },
              });
              toolResult = invoice || { error: 'Invoice not found' };
            }
          } catch (err: any) {
            toolResult = { error: err.message };
          }

          functionResponses.push({
            functionResponse: {
              name,
              response: { content: JSON.stringify(toolResult) }
            }
          });
          
          finalMessages.push({
            role: 'user',
            content: [
              {
                type: 'tool_result',
                tool_use_id: callId,
                content: JSON.stringify(toolResult)
              }
            ]
          });
        }

        if (shouldPauseForRetry) {
          res.json({ messages: finalMessages });
          return;
        }

        // Send all results back to Gemini
        const toolResponse = await chat.sendMessage(functionResponses);
        response = toolResponse.response;
      } else {
        // No more tool calls, add final text to messages
        finalMessages.push({
          role: 'assistant',
          content: response.text()
        });
        break;
      }
    }

    res.json({ messages: finalMessages });

  } catch (error: any) {
    console.error('Chat API error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

export default router;
