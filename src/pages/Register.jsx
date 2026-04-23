import React, { useState } from "react";
import { FiUser, FiMail, FiLock, FiUserPlus } from "react-icons/fi";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const validate = () => {
    if (!name || !email || !password) return "All fields are required";
    if (!email.includes("@")) return "Enter a valid email";
    if (password.length < 4) return "Password must be at least 4 characters";
    return "";
  };

  const handleRegister = (e) => {
    e.preventDefault();

    const err = validate();
    if (err) {
      setError(err);
      return;
    }

    setLoading(true);
    setError("");

    setTimeout(() => {
      const newUser = {
        name: name.trim(),
        email: email.trim(),
        password: password.trim(),
      };

      // ✅ Save user (ONLY source of truth)
      sessionStorage.setItem("user", JSON.stringify(newUser));

      setLoading(false);

      // ✅ Go to dashboard after register
      navigate("/dashboard");
    }, 600);
  };

  return (
    <div className="login-container">
      <motion.div
        className="login-card"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="login-title">Create Account</h1>
        <p className="login-sub">Join FileManager 🚀</p>

        <form onSubmit={handleRegister}>
          {/* NAME */}
          <div className="input-group">
            <FiUser />
            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {/* EMAIL */}
          <div className="input-group">
            <FiMail />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* PASSWORD */}
          <div className="input-group">
            <FiLock />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {/* ERROR */}
          {error && <div className="error">{error}</div>}

          {/* BUTTON */}
          <button className="login-btn" disabled={loading}>
            {loading ? (
              "Creating account..."
            ) : (
              <>
                <FiUserPlus style={{ marginRight: "6px" }} />
                Register
              </>
            )}
          </button>

          {/* LOGIN LINK */}
          <p className="toggle">
            Already have an account?{" "}
            <span onClick={() => navigate("/login")}>Sign in</span>
          </p>
        </form>
      </motion.div>
    </div>
  );
}

export default Register;
