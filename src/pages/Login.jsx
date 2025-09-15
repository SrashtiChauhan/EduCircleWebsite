import { useState, useEffect } from "react";
import { apiPost } from "../api";

function AnimatedHeading() {
  const text = "Welcome to EduCircle";
  const [displayedText, setDisplayedText] = useState("");
  const [index, setIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const speed = deleting ? 50 : 150;
    const timeout = setTimeout(() => {
      if (!deleting) {
        setDisplayedText(text.slice(0, index + 1));
        setIndex(index + 1);
        if (index + 1 === text.length) setDeleting(true);
      } else {
        setDisplayedText(text.slice(0, index - 1));
        setIndex(index - 1);
        if (index - 1 === 0) setDeleting(false);
      }
    }, speed);

    return () => clearTimeout(timeout);
  }, [index, deleting, text]);

  return (
    <h1 className="text-4xl font-extrabold text-center text-white mb-6">
      {displayedText}
      <span className="blinking-cursor">|</span>
    </h1>
  );
}

export default function Login({ onLoginSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!username || !password) return alert("Enter username/password");
    const path = isRegister ? "/register" : "/login";
    const res = await apiPost(path, { username, password });
    if (res.success) {
      onLoginSuccess({ id: res.user_id, username: res.username });
    } else {
      alert(res.error || "Error");
      if (isRegister && res.user_id) {
        onLoginSuccess({ id: res.user_id, username: res.username });
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 font-sans">
      <AnimatedHeading />
      <form className="bg-white/90 backdrop-blur-md shadow-2xl rounded-2xl p-10 w-96 flex flex-col gap-6" onSubmit={submit}>
        <h2 className="text-3xl font-bold text-center text-gray-800">
          {isRegister ? "📝 Register" : "🔑 Login"}
        </h2>
        <input
          value={username}
          onChange={e => setUsername(e.target.value)}
          type="text"
          placeholder="Username"
          className="border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400 transition"
        />
        <input
          value={password}
          onChange={e => setPassword(e.target.value)}
          type="password"
          placeholder="Password"
          className="border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400 transition"
        />
        <button
          type="submit"
          className="bg-purple-600 text-white font-semibold px-4 py-3 rounded-lg hover:bg-purple-700 transition"
        >
          {isRegister ? "Register" : "Login"}
        </button>
        <p
          className="text-center text-sm text-gray-700 cursor-pointer hover:underline"
          onClick={() => setIsRegister(!isRegister)}
        >
          {isRegister ? "Already have an account? Login" : "New user? Register here"}
        </p>
      </form>
      <p className="text-center text-sm text-white mt-8 opacity-80">
        Created by Srashti Chauhan
      </p>
    </div>
  );
}