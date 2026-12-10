"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "../../hook/useAuth.js";
import "./login.css";

export default function Login() {
  const { login, isLoggingIn } = useAuth(); // שימוש במוטציה ובמצב הטעינה המובנה
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      // הפעלת פונקציית ההתחברות מה-Hook
      // היא כבר מבצעת את ה-fetch, מנהלת credentials, ומנווטת ל-/crm בהצלחה
      await login({ email, password });
    } catch {
      // The authentication hook reports failures with a toast.
    }
  };

  return (
    <div className="login-container">
      <h1>Login</h1>

      <div className="login-demo">
        <h4>Demo Credentials</h4>
        <div className="login-demo-container">
          <div className="login-demo-user">
            <h3>user</h3>
            <p>email: userSystem@gmail.com</p>
            <p>password: userPassword</p>
          </div>
          <div className="login-demo-admin">
            <h3>admin</h3>
            <p>email: admin@system.com</p>
            <p>password: adminpassword</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button className="login-btn" type="submit" disabled={isLoggingIn}>
          {isLoggingIn ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}
