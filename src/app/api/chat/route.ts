import { GoogleGenAI } from '@google/genai';
import { env } from "../../../env";

// Initialize Gemini with API key
const ai = new GoogleGenAI({
  apiKey: env.GEMINI_API_KEY
});

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    
    // Convert messages to Gemini format
    const contents = messages.map((message: any) => ({
      role: message.role === 'assistant' ? 'model' : message.role,
      parts: [{ text: message.content }]
    }));

    // Create a chat session
    const chat = ai.chats.create({
      model: 'gemini-2.0-flash-exp',
      config: {
        systemInstruction: "You are an interviewer conducting a job interview. Keep your responses professional and engaging. You will ask me a question and I will respond. First introduce yourself and ask me a question."
      }
    });

    // Get the last message to send
    const lastMessage = messages[messages.length - 1];
    
    // Send message and get streaming response
    const responseStream = await chat.sendMessageStream({
      message: lastMessage.content
    });

    // Create a readable stream for the response
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of responseStream) {
            const text = chunk.text || '';
            if (text) {
              // Format the response as Server-Sent Events
              const data = `data: ${JSON.stringify({ choices: [{ delta: { content: text } }] })}\n\n`;
              controller.enqueue(new TextEncoder().encode(data));
            }
          }
          // Signal end of stream
          controller.enqueue(new TextEncoder().encode('data: [DONE]\n\n'));
          controller.close();
        } catch (error) {
          console.error('Streaming error:', error);
          controller.error(error);
        }
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}