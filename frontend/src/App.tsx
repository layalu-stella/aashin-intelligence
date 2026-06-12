import { useEffect, useRef, useState } from "react";
import "./App.css";

type Message = {
  role: "user" | "assistant";
  content: string;
};

function App() {
  const [model, setModel] = useState("gemma4:e4b");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);

  const sendMessage = async () => {
    const userMessage = input.trim();

    if (!userMessage || loading) return;

    setInput("");

    const newMessages: Message[] = [
      ...messages,
      {
        role: "user",
        content: userMessage,
      },
      {
        role: "assistant",
        content: "",
      },
    ];

    setMessages(newMessages);
    setLoading(true);

    try {
      const response = await fetch("http://localhost:8000/chat-stream", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
          model,
        }),
      });

      if (!response.body) {
        throw new Error("No response body");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();

        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.trim()) continue;

          try {
            const parsed = JSON.parse(line);

            if (parsed.token) {
              setMessages((prev) => {
                const updated = [...prev];
                const lastIndex = updated.length - 1;

                updated[lastIndex] = {
                  ...updated[lastIndex],
                  content: updated[lastIndex].content + parsed.token,
                };

                return updated;
              });
            }
          } catch {
            // Ignore incomplete JSON chunks
          }
        }
      }
    } catch (error) {
      console.error(error);

      setMessages((prev) => {
        const updated = [...prev];
        const lastIndex = updated.length - 1;

        updated[lastIndex] = {
          role: "assistant",
          content:
            "Sorry, I could not connect to Aashin Intelligence backend or Ollama.",
        };

        return updated;
      });
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">A</div>
          <div>
            <h1>Aashin</h1>
            <p>Intelligence</p>
          </div>
        </div>

        <button className="new-chat-button" onClick={() => setMessages([])}>
          + New chat
        </button>

        <div className="sidebar-section">
          <p className="sidebar-label">Model</p>

          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="model-select"
          >
            <option value="gemma4:e4b">⚡ Gemma 4 E4B Fast</option>
            <option value="gemma4:12b">🧠 Gemma 4 12B Smart</option>
            <option value="phi3">💻 Phi-3 Dev</option>
            <option value="mistral">🌊 Mistral</option>
          </select>
        </div>

        <div className="sidebar-footer">
          <p>Local AI running with Ollama</p>
        </div>
      </aside>

      <main className="chat-area">
        <header className="chat-header">
          <div>
            <h2>Aashin Intelligence</h2>
            <p>Private local AI assistant</p>
          </div>

          <div className="status-pill">
            <span className="status-dot"></span>
            Local
          </div>
        </header>

        <section className="messages-area">
          {messages.length === 0 ? (
            <div className="welcome-screen">
              <div className="welcome-logo">A</div>
              <h1>How can I help you today?</h1>
              <p>
                Ask anything. Aashin Intelligence uses your local Ollama model.
              </p>

              <div className="suggestions">
                <button onClick={() => setInput("Explain React hooks simply")}>
                  Explain React hooks
                </button>
                <button onClick={() => setInput("Write a FastAPI endpoint")}>
                  Write FastAPI code
                </button>
                <button onClick={() => setInput("Help me improve my project")}>
                  Improve my project
                </button>
              </div>
            </div>
          ) : (
            <div className="messages-list">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`message-row ${
                    message.role === "user" ? "user-row" : "assistant-row"
                  }`}
                >
                  <div
                    className={`avatar ${
                      message.role === "user"
                        ? "user-avatar"
                        : "assistant-avatar"
                    }`}
                  >
                    {message.role === "user" ? "U" : "A"}
                  </div>

                  <div
                    className={`message-bubble ${
                      message.role === "user"
                        ? "user-bubble"
                        : "assistant-bubble"
                    }`}
                  >
                    {message.content || (
                      <span className="typing">Aashin is thinking...</span>
                    )}
                  </div>
                </div>
              ))}

              <div ref={bottomRef} />
            </div>
          )}
        </section>

        <footer className="input-area">
          <div className="input-box">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message Aashin..."
              rows={1}
            />

            <button onClick={sendMessage} disabled={loading || !input.trim()}>
              {loading ? "..." : "Send"}
            </button>
          </div>

          <p className="input-hint">
            Press Enter to send, Shift + Enter for new line
          </p>
        </footer>
      </main>
    </div>
  );
}

export default App;