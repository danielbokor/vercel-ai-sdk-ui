"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MessageCircle, Send } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
      <Card className="w-full max-w-2xl h-[600px] flex flex-col p-4 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">AI Chatbot</h1>
          <div className="text-sm text-gray-500">{"Ready"}</div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-4 mb-4 p-2">
          <div className="flex flex-col items-center justify-center h-full text-gray-400 space-y-2">
            <MessageCircle size={40} />
            <p>Start a conversation</p>
          </div>
        </div>

        <form onSubmit={() => {}} className="flex space-x-2">
          <Input
            value=""
            onChange={() => {}}
            placeholder="Type your message..."
            className="flex-1"
            disabled={false}
          />
          <Button type="submit" disabled={false}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </Card>
    </div>
  );
}
