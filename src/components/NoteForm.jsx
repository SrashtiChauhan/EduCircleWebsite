import { useState } from "react";

export default function NoteForm({ addNote }) {
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [file, setFile] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title || !file) {
      alert("Please provide a title and attach a file");
      return;
    }
    addNote({ title, details, file });
    setTitle("");
    setDetails("");
    setFile(null);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white shadow-lg p-6 rounded-2xl mb-6 w-full max-w-xl flex flex-col gap-4">
      <input
        value={title}
        onChange={e => setTitle(e.target.value)}
        placeholder="📝 Title"
        className="border p-3 rounded-lg"
      />
      <input
        value={details}
        onChange={e => setDetails(e.target.value)}
        placeholder="🔗 Any Additioinal link"
        className="border p-3 rounded-lg"
      />
      <input
        type="file"
        onChange={(e) => setFile(e.target.files[0])}
        className="border p-3 rounded-lg"
      />
      <button className="bg-blue-500 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-600">
        ➕ Upload File
      </button>
    </form>
  );
}