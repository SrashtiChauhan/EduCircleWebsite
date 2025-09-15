import { useState } from "react";
import { API_BASE } from "../api"; // make sure API_BASE is exported from api.js

export default function NoteItem({ note, onDelete }) {
  const fileUrl =
    note.file_url ||
    (note.filename ? `${API_BASE}/uploads/${note.filename}` : null);

  const [copied, setCopied] = useState(false);

  const shareNote = () => {
    if (navigator.share) {
      // Use Web Share API if supported
      navigator
        .share({
          title: note.title,
          text: note.details,
          url: fileUrl,
        })
        .catch((error) => console.log("Error sharing", error));
    } else {
      // Fallback: copy to clipboard
      if (fileUrl) {
        navigator.clipboard
          .writeText(fileUrl)
          .then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          })
          .catch((err) => console.error("Could not copy text: ", err));
      }
    }
  };

  return (
    <div className="bg-white shadow-md p-5 rounded-xl flex flex-col gap-3 mb-4 border border-gray-200">
      <h3 className="text-lg font-bold text-gray-800">{note.title}</h3>
      <p className="text-gray-700">{note.details}</p>
      {fileUrl && (
        <a
          href={fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 underline"
        >
          📄 View PDF
        </a>
      )}
      <div className="flex gap-2 mt-2">
        <button
          onClick={onDelete}
          className="bg-red-500 text-white px-4 py-1 rounded-lg hover:bg-red-600"
        >
          🗑 Delete
        </button>
        <button
          onClick={shareNote}
          className="bg-green-500 text-white px-4 py-1 rounded-lg hover:bg-green-600"
        >
          📤 Share
        </button>
      </div>
      {copied && (
        <div className="text-sm text-green-600 mt-1">Link copied!</div>
      )}
    </div>
  );
}
