import { useEffect, useState } from "react";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import GroupNotes from "./pages/GroupNotes";
import { apiPost, apiGet } from "./api";

function App() {
  const [user, setUser] = useState(null); // {id, username}
  const [groups, setGroups] = useState([]); // list of groups (id, name, description)
  const [activeGroupId, setActiveGroupId] = useState(null);

  // login success callback
  const onLoginSuccess = async (userObj) => {
    setUser(userObj);
    // fetch user groups
    const res = await apiGet(`/users/${userObj.id}/groups`);
    if (res.groups) setGroups(res.groups);
  };

  // register/login are handled inside Login.jsx via API; it calls onLoginSuccess with returned user info

  const handleLogout = () => {
    setUser(null);
    setGroups([]);
    setActiveGroupId(null);
  };

  const handleCreateGroup = async ({ name, description }) => {
    const res = await apiPost("/groups/create", { user_id: user.id, name, description });
    if (res.success) {
      // refresh groups list
      const gRes = await apiGet(`/users/${user.id}/groups`);
      if (gRes.groups) setGroups(gRes.groups);
      return res.group_id;
    } else {
      alert(res.error || "Create failed");
      return null;
    }
  };

  const handleJoinGroup = async (groupCode) => {
    const res = await apiPost("/groups/join", { user_id: user.id, group_id: groupCode });
    if (res.success) {
      // add to list (refresh)
      const gRes = await apiGet(`/users/${user.id}/groups`);
      if (gRes.groups) setGroups(gRes.groups);
      return true;
    } else {
      alert(res.error || "Join failed");
      return false;
    }
  };

  // onGroupUpdated can be called with groupId or with object {id, deleted:true}
  const handleGroupUpdated = async (arg) => {
    if (!user) return;
    // if backend tells deleted
    if (arg && arg.deleted && arg.id) {
      setGroups(g => g.filter(x => x.id !== arg.id));
      return;
    }
    // otherwise refresh full list
    const res = await apiGet(`/users/${user.id}/groups`);
    if (res.groups) setGroups(res.groups);
  };

  if (!user) return <Login onLoginSuccess={onLoginSuccess} />;

  if (activeGroupId) {
    return <GroupNotes
      groupId={activeGroupId}
      user={user}
      onBack={() => setActiveGroupId(null)}
      onGroupUpdated={handleGroupUpdated}
    />;
  }

  return <Dashboard user={user} groups={groups}
    onJoinGroup={handleJoinGroup}
    onCreateGroup={handleCreateGroup}
    onLogout={handleLogout}
    onOpenGroup={(id) => setActiveGroupId(id)}
  />;
}

export default App;
