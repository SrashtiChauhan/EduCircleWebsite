import NoteItem from "./NoteItem";

export default function NoteList({ notes, onDelete }) {
  return (
    <div className="w-full max-w-2xl">
      {notes && notes.length > 0 ? notes.map((note) => (
        <NoteItem key={note.id || note.filename || note.title} note={note} onDelete={() => onDelete(note.id)} />
      )) : (
        <p className="text-gray-500 text-center">No notes available</p>
      )}
    </div>
  );
}