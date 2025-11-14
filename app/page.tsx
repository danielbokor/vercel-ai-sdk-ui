"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { Bot, MessageCircle, Send, User } from "lucide-react";
import { useState } from "react";
import { cn } from "../lib/utils";

export default function Home() {
  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
    }),
  });
  const [input, setInput] = useState("");
  const isLoading = status === "streaming" || status === "submitted";

  console.log({
    messages,
    status,
  });

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
      <Card className="w-full max-w-2xl h-[600px] flex flex-col p-4 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">AI Chatbot</h1>
          <div className="text-sm text-gray-500">{"Ready"}</div>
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
                        part.type === "text" || part.type === "reasoning"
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
                    })}
                </div>
              </div>
            ))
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
            disabled={status !== "ready"}
          />
          <Button type="submit" disabled={false}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </Card>
    </div>
  );
}
