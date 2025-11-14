"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useChat } from "@ai-sdk/react";
import {
  DefaultChatTransport,
  lastAssistantMessageIsCompleteWithToolCalls,
} from "ai";
import { Bot, MessageCircle, RefreshCw, Send, User } from "lucide-react";
import { useState } from "react";
import { cn } from "../lib/utils";

export default function Home() {
  const { messages, sendMessage, status, clearError, addToolOutput } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
    }),
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,
    async onToolCall({ toolCall }) {
      // Check if it's a dynamic tool first for proper type narrowing
      if (toolCall.dynamic) {
        return;
      }

      if (toolCall.toolName === "getWeather") {
        // No await - avoids potential deadlocks
        addToolOutput({
          tool: "getWeather",
          toolCallId: toolCall.toolCallId,
          output: {
            location: "Cluj-Napoca",
            temperature: 60,
          },
        });
      }
    },
  });
  const [input, setInput] = useState("");
  const isLoading = status === "streaming" || status === "submitted";
  const isError = status === "error";

  console.log({
    messages,
    status,
  });

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
      <Card className="w-full max-w-2xl h-[600px] flex flex-col p-4 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">AI Chatbot</h1>
          <div className="text-sm text-gray-500">
            {isLoading ? "Loading..." : "Ready"}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-4 mb-4 p-2">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 space-y-2">
              <MessageCircle size={40} />
              <p>Start a conversation</p>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex",
                  `${message.role === "user" ? "justify-end" : "justify-start"}`
                )}
              >
                <div
                  className={cn(
                    "flex items-start space-x-2 max-w-[80%] p-3 rounded-lg",
                    `${
                      message.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    }`
                  )}
                >
                  <div className="mt-0.5">
                    {message.role === "user" ? (
                      <User size={18} />
                    ) : (
                      <Bot size={18} />
                    )}
                  </div>
                  {message.parts
                    .filter(
                      (part) =>
                        part.type === "text" ||
                        part.type === "reasoning" ||
                        part.type === "tool-getWeather"
                    )
                    .map((part, index) => {
                      if (part.type === "text") {
                        return (
                          <div
                            key={`${index}-${part.type}-${part.text}`}
                            className="whitespace-pre-wrap"
                          >
                            {part.text}
                          </div>
                        );
                      }

                      if (part.type === "reasoning" && part.state !== "done") {
                        return (
                          <div
                            key={`${index}-${part.type}-${part.text}`}
                            className="flex space-x-1"
                          >
                            <span className="animate-bounce delay-0">●</span>
                            <span className="animate-bounce delay-150">●</span>
                            <span className="animate-bounce delay-300">●</span>
                          </div>
                        );
                      }

                      if (part.type === "tool-getWeather") {
                        const callId = part.toolCallId;

                        switch (part.state) {
                          // example of pre-rendering streaming tool inputs:
                          case "input-streaming":
                            return (
                              <pre key={callId}>
                                {JSON.stringify(part, null, 2)}
                              </pre>
                            );
                          case "input-available":
                            return (
                              <div key={callId}>
                                {`Getting weather information for ${
                                  (part.input as { location: string }).location
                                }...`}
                              </div>
                            );
                          case "output-available":
                            return (
                              <div key={callId}>
                                {`Weather in ${
                                  (part.input as { location: string }).location
                                }: ${
                                  (
                                    part.output as {
                                      location: string;
                                      temperature: number;
                                    }
                                  ).temperature
                                }`}
                              </div>
                            );
                          case "output-error":
                            return (
                              <div key={callId}>
                                Error getting weather for{" "}
                                {
                                  (
                                    part.input as
                                      | { location: string }
                                      | undefined
                                  )?.location
                                }
                                : {part.errorText}
                              </div>
                            );
                        }
                      }
                    })}
                </div>
              </div>
            ))
          )}

          {isError && (
            <div className="flex justify-center">
              <div className="bg-red-100 text-red-600 p-3 rounded-md text-sm flex items-center space-x-2">
                <span>An error occurred. Please try again.</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => clearError()}
                  className="h-8 text-red-600 border-red-200 hover:bg-red-50"
                >
                  <RefreshCw size={14} className="mr-1" /> Retry
                </Button>
              </div>
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (input.trim()) {
              sendMessage({ text: input });
              setInput("");
            }
          }}
          className="flex space-x-2"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-1"
            disabled={isLoading}
          />
          <Button type="submit" disabled={isLoading || input.trim() === ""}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </Card>
    </div>
  );
}
