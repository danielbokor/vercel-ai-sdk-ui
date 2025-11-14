import { openai } from "@ai-sdk/openai";
import { convertToModelMessages, streamText, UIMessage } from "ai";
import { z } from "zod";

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const result = streamText({
    model: openai("gpt-5"),
    system: "You are a helpful weather assitant.",
    messages: convertToModelMessages(messages),
    tools: {
      getWeather: {
        description: "Get the weather in a location",
        inputSchema: z.object({
          location: z.string().describe("The location to get the weather for"),
        }),
        outputSchema: z.object({
          location: z.string().describe("The location to get the weather for"),
          temperature: z.number().describe("The temperature for the location."),
        }),
        execute: async ({ location }) => ({
          location,
          temperature: Math.floor(Math.random() * 50) - 10,
        }),
      },
    },
  });

  return result.toUIMessageStreamResponse();
}
