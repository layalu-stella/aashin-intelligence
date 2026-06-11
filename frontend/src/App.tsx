import { useState } from "react";
import axios from "axios";

function App() {

  const [message, setMessage] = useState("");
  const [response, setResponse] = useState("");

  const sendMessage = async () => {

    if (!message) return;

    const res = await axios.post(
      "http://localhost:8000/chat",
      {
        message,
      }
    );

    setResponse(res.data.response);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-8">

      <h1 className="text-4xl font-bold mb-8">
        Aashin Intelligence
      </h1>

      <textarea
        className="w-full h-40 p-4 rounded-xl bg-slate-800"
        placeholder="Ask Aashin..."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />

      <button
        onClick={sendMessage}
        className="mt-4 px-6 py-3 bg-blue-600 rounded-xl"
      >
        Send
      </button>

      <div className="mt-8 bg-slate-900 p-6 rounded-xl whitespace-pre-wrap">
        {response}
      </div>

    </div>
  );
}

export default App;