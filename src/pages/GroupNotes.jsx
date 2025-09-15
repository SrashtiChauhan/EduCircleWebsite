import { useEffect, useState } from "react";
import NoteForm from "../components/NoteForm";
import NoteList from "../components/NoteList";
import GroupChat from "../components/GroupChat";
import { apiPost, apiGet, apiDelete } from "../api";

export default function GroupNotes({ groupId, user, onBack, onGroupUpdated }) {
  const [group, setGroup] = useState(null);
  const [notes, setNotes] = useState([]);
  const [members, setMembers] = useState([]);
  const [activeSection, setActiveSection] = useState("group"); // "group", "chat", "members", "notes"

  async function loadGroup() {
    const res = await apiGet(`/groups/${groupId}`);
    if (res.group) {
      setGroup(res.group);
      setNotes(res.group.notes || []);
      setMembers(res.group.members || []);
    } else {
      alert(res.error || "Could not load group");
    }
  }

  useEffect(() => {
    loadGroup();
  }, [groupId]);

  const addNote = async ({ title, details, file }) => {
    if (!title || !file) {
      alert("Please provide a title and attach a file");
      return;
    }
    const form = new FormData();
    form.append("title", title);
    form.append("details", details);
    form.append("file", file);

    const res = await apiPost(`/groups/${groupId}/notes`, form, true);
    if (res.success) {
      await loadGroup();
      if (onGroupUpdated) onGroupUpdated(groupId);
    } else {
      alert(res.error || "Upload failed");
    }
  };

  const deleteNote = async (noteId) => {
    const res = await apiDelete(`/groups/${groupId}/notes/${noteId}`);
    if (res.success) {
      setNotes((s) => s.filter((n) => n.id !== noteId));
      if (onGroupUpdated) onGroupUpdated(groupId);
    } else alert(res.error || "Delete note failed");
  };

  const removeMember = async (memberId) => {
    const res = await apiPost(`/groups/${groupId}/remove-member`, {
      user_id: user.id,
      member_id: memberId,
    });
    if (res.success) {
      await loadGroup();
      if (onGroupUpdated) onGroupUpdated(groupId);
    } else alert(res.error || "Remove failed");
  };

  const deleteGroup = async () => {
    if (!window.confirm("Delete this group? This action cannot be undone.")) return;
    const res = await apiDelete(`/groups/${groupId}`, { user_id: user.id });
    if (res.success) {
      if (onGroupUpdated) onGroupUpdated({ id: groupId, deleted: true });
      onBack();
    } else alert(res.error || "Could not delete group");
  };

  if (!group)
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-gray-500 animate-pulse">Loading group...</div>
      </div>
    );

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-indigo-50 via-white to-indigo-50">
      {/* Sidebar */}
      <div className="w-64 bg-indigo-700 text-white flex flex-col">
        <div
          className="p-4 font-bold text-lg cursor-pointer hover:bg-indigo-600 transition"
          onClick={onBack}
        >
          ⬅ Back
        </div>
        <div className="p-4 border-b border-indigo-600 text-center text-xl font-bold">
          {group.name}
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <button
            onClick={() => setActiveSection("group")}
            className={`w-full text-left px-4 py-2 rounded hover:bg-indigo-600 transition ${
              activeSection === "group" ? "bg-indigo-600" : ""
            }`}
          >
            Group Info
          </button>
          <button
            onClick={() => setActiveSection("notes")}
            className={`w-full text-left px-4 py-2 rounded hover:bg-indigo-600 transition ${
              activeSection === "notes" ? "bg-indigo-600" : ""
            }`}
          >
            Notes
          </button>
          <button
            onClick={() => setActiveSection("chat")}
            className={`w-full text-left px-4 py-2 rounded hover:bg-indigo-600 transition ${
              activeSection === "chat" ? "bg-indigo-600" : ""
            }`}
          >
            Chat
          </button>
          <button
            onClick={() => setActiveSection("members")}
            className={`w-full text-left px-4 py-2 rounded hover:bg-indigo-600 transition ${
              activeSection === "members" ? "bg-indigo-600" : ""
            }`}
          >
            Members
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6 overflow-y-auto">
        {activeSection === "group" && (
          <div className="bg-gradient-to-br from-indigo-100 via-indigo-50 to-indigo-100 p-6 rounded-xl shadow-md border border-indigo-200 transition hover:shadow-lg">
            <h2 className="text-2xl font-bold text-indigo-700 mb-4">About Group</h2>
            <p className="text-gray-700 mb-2">{group.description}</p>
            <p className="text-sm text-indigo-600">Group ID: {group.id}</p>
          </div>
        )}

        {activeSection === "notes" && (
          <div className="bg-gradient-to-br from-green-100 via-green-50 to-green-100 p-6 rounded-xl shadow-md border border-green-200 transition hover:shadow-lg">
            <h2 className="text-2xl font-bold text-green-700 mb-4">Notes</h2>
            <NoteForm addNote={addNote} />
            <NoteList
              notes={notes}
              onDelete={deleteNote}
              onShare={(note) => alert("Share: " + note.title)}
            />
          </div>
        )}

        {activeSection === "chat" && (
          <div className="bg-gradient-to-br from-blue-100 via-blue-50 to-blue-100 p-6 rounded-xl shadow-md border border-blue-200 transition hover:shadow-lg h-[800px] overflow-y-auto">
            <h2 className="text-2xl font-bold text-blue-700 mb-4">Group Chat</h2>
            <GroupChat groupId={groupId} user={user} />
          </div>
        )}

        {activeSection === "members" && (
          <div className="bg-gradient-to-br from-yellow-100 via-yellow-50 to-yellow-100 p-6 rounded-xl shadow-md border border-yellow-200 transition hover:shadow-lg">
            <h2 className="text-2xl font-bold text-yellow-700 mb-4">Members</h2>
            <div className="space-y-3">
              {members.map((m) => (
                <div
                  key={m.id}
                  className="flex justify-between items-center p-3 bg-yellow-50 rounded-md hover:bg-yellow-100 transition"
                >
                  <span>
                    {m.username}{" "}
                    {m.id === group.owner_id && (
                      <span className="text-yellow-600">(Owner)</span>
                    )}
                  </span>
                  {group.owner_id === user.id && m.id !== user.id && (
                    <button
                      onClick={() => removeMember(m.id)}
                      className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded-lg transition"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>
            {group.owner_id === user.id && (
              <div className="mt-6 text-center">
                <button
                  onClick={deleteGroup}
                  className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition"
                >
                  Delete Group
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
