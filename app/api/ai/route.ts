import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

/**
 * NORTEX INTEGRATED AI - PRE-CONFIGURED NEXT.js API ROUTE
 * Handles Text and Image / Vision with Streaming
 */
export async function POST(req: NextRequest) {
  try {
    const { prompt, images, history, stream = true } = await req.body.json();

    const apiKey = process.env.GEMINI_API_KEY || "";
    if (!apiKey) {
      return NextResponse.json({ error: "Missing GEMINI_API_KEY in environment" }, { status: 401 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const modelId = "gemini-1.5-flash"; // Speed + Vision
    const model = genAI.getGenerativeModel({ model: modelId });

    // Multi-Modal Pattern (Image Analysis)
    if (images && images.length > 0) {
      const parts = [
        prompt,
        ...images.map((img: { data: string; mimeType: string }) => ({
          inlineData: { data: img.data, mimeType: img.mimeType },
        })),
      ];

      const result = await model.generateContentStream(parts);
      
      const encoder = new TextEncoder();
      const st = new ReadableStream({
        async start(controller) {
          for await (const chunk of result.stream) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: chunk.text() })}\n\n`));
          }
          controller.close();
        },
      });

      return new Response(st, {
        headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" },
      });
    }

    // Default Streaming Chat Pattern
    const chatHistory = (history || []).map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content || m.text }],
    }));

    const chat = model.startChat({ history: chatHistory });
    const result = await chat.sendMessageStream(prompt);

    const encoder = new TextEncoder();
    const st = new ReadableStream({
      async start(controller) {
        for await (const chunk of result.stream) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: chunk.text() })}\n\n`));
        }
        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        controller.close();
      },
    });

    return new Response(st, {
      headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" },
    });

  } catch (err: any) {
    console.error("[AI_ROUTE_ERROR]", err.message);
    return NextResponse.json({ error: "Integrated AI processing failed" }, { status: 500 });
  }
}
