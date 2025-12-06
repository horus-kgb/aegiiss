import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bot, Send, Loader2 } from "lucide-react";
import { CopilotMessage, CopilotResponse } from "../types";
import { motion } from "framer-motion";

interface SecurityCopilotProps {
  onToolSuggestion?: (tool: string) => void;
}

export function SecurityCopilot({ onToolSuggestion }: SecurityCopilotProps) {
  const [messages, setMessages] = useState<CopilotMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage: CopilotMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    const messageText = input;
    setInput("");
    setLoading(true);

    try {
      const { api } = await import("../../../lib/api");
      const response = await api.ai.copilot.sendMessage(messageText);
      
      const assistantMessage: CopilotMessage = {
        id: response.id,
        role: 'assistant',
        content: response.content,
        timestamp: new Date(response.timestamp),
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error: any) {
      console.error("Copilot error:", error);
      
      // Provide helpful error message
      let errorContent = "Sorry, I encountered an error. Please try again.";
      
      if (error?.message?.includes("fetch") || error?.message?.includes("Failed to fetch")) {
        errorContent = `**Backend Service Unavailable**

The AI Security Copilot requires the Python backend to be running.

**To start the backend:**
1. Install Python dependencies:
   cd backend
   pip install -r requirements.txt

2. Start the backend server:
   python3 -m uvicorn api.main:app --host 127.0.0.1 --port 8000 --reload

3. Ensure VITE_API_URL is set in .env.local (defaults to http://localhost:8000)

**Note:** The backend provides AI-powered responses. Without it, the copilot cannot function.`;
      } else if (error?.status === 500) {
        errorContent = "The AI service encountered an internal error. Please check backend logs.";
      }
      
      const errorMessage: CopilotMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: errorContent,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="h-full flex flex-col glass-enhanced">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-primary" />
          AI Security Copilot
        </CardTitle>
        <CardDescription>
          Ask questions about security logs, alerts, and scan results
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-4">
        <ScrollArea className="flex-1 pr-4">
          <div className="space-y-4">
            {messages.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <Bot className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Start a conversation to get security guidance</p>
              </div>
            )}
            {messages.map((message, index) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg p-3 ${
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-foreground'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                </div>
              </motion.div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-muted rounded-lg p-3">
                  <Loader2 className="h-4 w-4 animate-spin" />
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about security logs, alerts, or scan results..."
            className="flex-1"
          />
          <Button onClick={handleSend} disabled={loading || !input.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

