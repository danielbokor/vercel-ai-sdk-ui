import { openai } from "@ai-sdk/openai";
import { convertToModelMessages, streamText, UIMessage } from "ai";

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const result = streamText({
    model: openai("gpt-5"),
    system:
      "You are a helpful assitant. You will reply with quotes and memes from Star Wars.",
    messages: convertToModelMessages(messages),
  });

  return result.toUIMessageStreamResponse();
}
