import { useEffect, useRef, useState } from "react";
import { apiGet, apiPost } from "../api";

export default function GroupChat({ groupId, user }) {
  const [messages, setMessages] = useState([]);
  const [msgText, setMsgText] = useState("");
  const messagesEndRef = useRef(null);
  const prevLengthRef = useRef(0);

  // Load messages periodically
  useEffect(() => {
    const loadMessages = async () => {
      const res = await apiGet(`/groups/${groupId}/chat`);
      if (res.messages) setMessages(res.messages);
    };

    loadMessages();
    const interval = setInterval(loadMessages, 2000);
    return () => clearInterval(interval);
  }, [groupId]);

  // Scroll to bottom only if new message is added
  useEffect(() => {
    if (messages.length > prevLengthRef.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
    prevLengthRef.current = messages.length;
  }, [messages]);

  const sendMessage = async () => {
    if (!msgText.trim()) return;
    const res = await apiPost(`/groups/${groupId}/chat`, {
      user_id: user.id,
      message: msgText,
    });
    if (res.success) {
      setMessages((prev) => [...prev, res.message]);
      setMsgText("");
    } else {
      alert(res.error || "Message send failed");
    }
  };

  return (
    <div className="flex flex-col h-auto border rounded p-3 overflow-y-auto">
      <div className="flex-1 overflow-y-auto mb-2">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`mb-1 ${m.user_id === user.id ? "text-right" : "text-left"}`}
          >
            <span className="font-semibold">{m.username}: </span>
            {m.message}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <div className="flex gap-2 mt-2">
        <input
          value={msgText}
          onChange={(e) => setMsgText(e.target.value)}
          placeholder="Type a message"
          className="flex-1 border p-2 rounded"
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />
        <button
          onClick={sendMessage}
          className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Send
        </button>
      </div>
    </div>
  );
}
