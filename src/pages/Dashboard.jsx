import { useState } from "react";

export default function Dashboard({ user, groups, onJoinGroup, onCreateGroup, onLogout, onOpenGroup }) {
  const [groupCode, setGroupCode] = useState("");
  const [groupName, setGroupName] = useState("");
  const [groupDesc, setGroupDesc] = useState("");
  const [createdGroupId, setCreatedGroupId] = useState(null);

  const handleJoin = () => {
    if (!groupCode.trim()) return alert("Enter group code");
    onJoinGroup(groupCode.trim().toUpperCase()).then((ok) => {
      if (ok) setGroupCode("");
    });
  };

  const handleCreate = () => {
    if (!groupName.trim()) return alert("Enter group name");
    onCreateGroup({ name: groupName.trim(), description: groupDesc }).then((newId) => {
      if (newId) {
        setCreatedGroupId(newId);
        setGroupName("");
        setGroupDesc("");
      }
    });
  };

  return (
    <div
      className="min-h-screen font-sans relative overflow-hidden"
      style={{
        backgroundImage: `url('https://plus.unsplash.com/premium_vector-1720980470238-1c88b2456c74?w=1000&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTB8fHN0dWR5fGVufDB8fDB8fHww')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Gradient overlay for readability */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/60 via-purple-800/50 to-blue-900/60"></div>

      {/* Animated circles */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse-slow"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse-slow delay-2000"></div>

      {/* Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 py-10 space-y-10">
        {/* Navbar */}
        <nav className="flex justify-between items-center px-4 py-4 bg-white/70 backdrop-blur-md shadow sticky top-0 rounded-xl">
          <h1 className="text-2xl font-extrabold text-black tracking-tight">EduCircle</h1>
          <div className="flex items-center gap-6">
            <span className="text-blue-400 text-1xl font-medium">Hi, {user.username} 👋</span>
            <button
              onClick={onLogout}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg shadow transition-all duration-300 transform hover:scale-105"
            >
              Logout
            </button>
          </div>
        </nav>

        {/* Actions */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Create Group */}
          <div className="bg-white/80 backdrop-blur-lg p-6 rounded-2xl shadow-xl hover:shadow-2xl transition transform hover:-translate-y-1">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">➕ Create New Group</h3>
            <input
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Group name"
              className="border border-gray-300 px-4 py-2 rounded-lg w-full focus:ring-2 focus:ring-purple-400 focus:outline-none transition mb-3"
            />
            <textarea
              value={groupDesc}
              onChange={(e) => setGroupDesc(e.target.value)}
              placeholder="Description"
              className="border border-gray-300 px-4 py-2 rounded-lg w-full focus:ring-2 focus:ring-purple-400 focus:outline-none transition mb-3"
            />
            <button
              onClick={handleCreate}
              className="w-full bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg shadow-md transition transform hover:scale-105"
            >
              Create Group
            </button>

            {createdGroupId && (
              <div className="mt-5 p-4 bg-green-50 rounded-lg border border-green-200 animate-fade-in">
                <p className="font-semibold text-green-700">✅ Group created! Code:</p>
                <div className="mt-2 font-mono text-lg bg-gray-100 inline-block px-4 py-2 rounded">
                  {createdGroupId}
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  Only the owner sees this code. Share it to invite others.
                </p>
              </div>
            )}
          </div>

          {/* Join Group */}
          <div className="bg-white/80 backdrop-blur-lg p-6 rounded-2xl shadow-xl hover:shadow-2xl transition transform hover:-translate-y-1">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">👥 Join Group</h3>
            <div className="flex gap-3">
              <input
                value={groupCode}
                onChange={(e) => setGroupCode(e.target.value)}
                placeholder="Enter group code"
                className="border border-gray-300 px-4 py-2 rounded-lg flex-1 focus:ring-2 focus:ring-blue-400 focus:outline-none transition"
              />
              <button
                onClick={handleJoin}
                className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg shadow-md transition transform hover:scale-105"
              >
                Join
              </button>
            </div>
          </div>
        </div>

        {/* Groups */}
        <div>
          <h2 className="text-xl font-semibold mb-6 text-white">Your Groups</h2>
          {groups && groups.length > 0 ? (
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {groups.map((g) => (
                <li
                  key={g.id}
                  className="p-6 bg-white/80 backdrop-blur-lg rounded-2xl shadow-md hover:shadow-xl transition transform hover:-translate-y-1 flex flex-col justify-between border border-gray-100"
                >
                  <div>
                    <div className="font-semibold text-gray-900 text-lg flex items-center gap-2">
                      {g.name}
                      <span className="text-xs font-medium text-indigo-600 bg-indigo-100 px-2 py-0.5 rounded-full">
                        {g.id}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-2 line-clamp-2">{g.description}</p>
                  </div>
                  <button
                    onClick={() => onOpenGroup(g.id)}
                    className="mt-5 bg-indigo-500 hover:bg-indigo-600 text-white px-5 py-2 rounded-lg shadow-md transition transform hover:scale-105"
                  >
                    Open Group
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-200 mt-3">No groups yet. Create one or join with a code.</p>
          )}
        </div>
      </div>

      {/* Tailwind Animations */}
      <style>
        {`
          @keyframes pulse-slow {
            0%, 100% { transform: scale(1); opacity: 0.3; }
            50% { transform: scale(1.2); opacity: 0.4; }
          }
          .animate-pulse-slow { animation: pulse-slow 8s ease-in-out infinite; }
          @keyframes fade-in {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in { animation: fade-in 0.5s ease-out forwards; }
        `}
      </style>
    </div>
  );
}
