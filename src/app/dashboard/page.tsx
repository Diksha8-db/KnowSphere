"use client";
import { useState, useEffect, useCallback } from "react";
import { Send, Sparkle } from "lucide-react";
import SideBar from "@/app/components/SideBar";
import Loading from "../components/Loading";
import ChatBubble from "../components/ChatBubble";
import PromptSuggestionRow from "../components/PromptSuggestionRow";
import { ToastContainer, toast } from "react-toast";

interface Message {
  id: string;
  content: string;
  role: string;
}

export default function Dashboard() {
  // state manangement
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [conversations, setConversations] = useState<{ id: string; title: string }[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);

  const noMessage = messages && messages.length === 0;

  // Load chat threads from MongoDB
  const loadThreads = useCallback(async () => {
    try {
      const response = await fetch("/api/history/threads");
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.threads) {
          setConversations(data.threads);
          // If no currentConversationId is active, set it to the most recent conversation
          if (!currentConversationId && data.threads.length > 0) {
            setCurrentConversationId(data.threads[0].id);
          }
        }
      }
    } catch (err) {
      console.error("Error loading threads:", err);
    }
  }, [currentConversationId]);

  useEffect(() => {
    loadThreads();
  }, [loadThreads]);

  // Set default currentConversationId if there are no threads
  useEffect(() => {
    if (!currentConversationId && conversations.length === 0) {
      setCurrentConversationId(crypto.randomUUID());
    }
  }, [conversations, currentConversationId]);

  // Load chat messages for the selected thread
  useEffect(() => {
    if (!currentConversationId) {
      setMessages([]);
      return;
    }
    const loadMessages = async () => {
      try {
        const response = await fetch(`/api/history?conversationId=${currentConversationId}`);
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.messages) {
            setMessages(data.messages);
          }
        }
      } catch (err) {
        console.error("Error loading messages:", err);
      }
    };
    loadMessages();
  }, [currentConversationId]);

  // handling prompt input
  const handlePrompt = async(promptText: string) => {
    const userMessage = {
      id: crypto.randomUUID(),
      content: promptText,
      role: "user",
    };

    setMessages((prevMessages) => [...prevMessages, userMessage]);
    fetchResponse(promptText);
  };

  // handle form submit
  const fetchResponse = async (userMessage: unknown) => {
    try {
      setIsLoading(true);

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [{ role: "user", content: userMessage }],
          conversationId: currentConversationId,
        }),
      });

      if (!response.ok) {
        if (response.status === 429) {
          toast("Exceeded limit of 3 requests per min. Try later!");
        } else {
          toast("Failed to fetch response from backend.");
        }
        throw new Error("Failed to fetch response from backend.");
      }

      const data = await response.json();
      handleResponse(data.text);
      loadThreads();
    } catch (error) {
      console.error("Error fetching response:", error);
      setIsLoading(false);
    }
  };

  // handle response generation
  const handleResponse = (responseText: string) => {
    const assistantMessage = {
      id: crypto.randomUUID(),
      content: responseText,
      role: "assistant",
    };
    setMessages((prevMessages) => [...prevMessages, assistantMessage]);
    setIsLoading(false);
  };

  // Handle form submission
  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!input.trim()) return;

    // Add user prompt and fetch assistant response
    handlePrompt(input);
    setInput(""); // Clear input field after submitting
  };

  const handleSelectConversation = (id: string) => {
    setCurrentConversationId(id);
  };

  const handleNewChat = () => {
    setCurrentConversationId(crypto.randomUUID());
    setMessages([]);
  };

  return (
    <section>
      <div className="flex min-h-screen bg-gradient-to-b bg-[#29071a] via-[#351626] to-[#2a0c1d]">
        <ToastContainer />
        {/* Side bar */}
        <SideBar
          conversations={conversations}
          currentConversationId={currentConversationId}
          onSelectConversation={handleSelectConversation}
          onNewChat={handleNewChat}
        />
        {/* Chat Dashboard */}
        <div className="flex flex-col justify-between w-3/4 mx-auto text-white bg-gradient-to-b bg-[#29071a] via-[#351626] to-[#2a0c1d] px-5">
          {noMessage ? (
            <div className="py-15 text-justify flex flex-col gap-4">
              <Sparkle size={50} color="#E01466" />
              <h1 className="text-3xl font-bold text-pink-100">
                Start a conversation
              </h1>
              <p className="text-gray-400">
                Ask me anything about tech, programming, or the latest
                frameworks
              </p>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto max-h-[80vh] py-5">
              {messages.map((message, index) => (
                <ChatBubble key={`message-${index}`} message={message} />
              ))}
              {isLoading && <Loading />}
            </div>
          )}

          <PromptSuggestionRow onPromptClick={handlePrompt} />

          <form
            onSubmit={handleFormSubmit}
            className="border-t-2 border-pink-950"
          >
            <div className="flex gap-3 px-5 py-3">
              <input
                type="text"
                placeholder="Ask anything about tech...."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="w-full border-2 border-pink-900 rounded-xl px-5"
              />
              <button type="submit" className="bg-pink-900 p-3 rounded-lg">
                <Send size={17} />
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
