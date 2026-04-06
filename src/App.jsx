import { useState } from "react";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import { ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_BALANCE } from "./constants";

export default function App() {
  const [user, setUser]     = useState(null);
  const [screen, setScreen] = useState("login");

  if (user) return <Dashboard user={user} onLogout={() => { setUser(null); setScreen("login"); }} />;
  if (screen === "signup") return <Signup onSignup={(u) => setUser(u)} onBack={() => setScreen("login")} />;
  return <Login onLogin={(u) => setUser(u)} onSignup={() => setScreen("signup")} />;
}
