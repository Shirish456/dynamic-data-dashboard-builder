
import { useState } from "react";
import api from "../services/api";
import "./Login.css";

function Login({ onLoginSuccess, onGoToRegister }) {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await api.post(
        "/api/auth/login",
        formData
      );

      const token = response.data.token;

      localStorage.setItem("token", token);

      setMessage("Login successful!");

      onLoginSuccess();
    } catch (error) {
      setMessage(
        error.response?.data?.error ||
        "Invalid email or password."
      );

      console.error("Login error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <h2>Welcome Back</h2>
        <p>Login to access your dashboard.</p>

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        {message && <p className="message">{message}</p>}

        <button
          type="button"
          className="register-link"
          onClick={onGoToRegister}
        >
          Create New Account
        </button>
      </div>
    </div>
  );
}

export default Login;
