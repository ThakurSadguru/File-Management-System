{
  /*import React, { useState } from "react";
import { FiUser, FiLock, FiLogIn } from "react-icons/fi";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

// ✅ SAME mock user as Account page (keep consistent)
const MOCK_USER = {
  name: "Demo User",
  email: "demo@gmail.com",
  password: "1234",
};

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const validate = () => {
    if (!email || !password) return "All fields are required";
    if (!email.includes("@")) return "Enter a valid email";
    if (password.length < 4) return "Password must be at least 4 characters";
    return "";
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError("");

    setTimeout(() => {
      // ✅ LOGIN MODE
      if (isLogin) {
        if (email === MOCK_USER.email && password === MOCK_USER.password) {
          sessionStorage.setItem("user", JSON.stringify(MOCK_USER));
          navigate("/dashboard");
        } else {
          setError("Invalid email or password");
        }
      }
      // ✅ SIGNUP MODE (mock)
      else {
        const newUser = {
          name: email.split("@")[0],
          email,
          password,
        };

        sessionStorage.setItem("user", JSON.stringify(newUser));
        navigate("/");
      }

      setLoading(false);
    }, 700);
  };

  return (
    <div className="login-container">
      <motion.div
        className="login-card"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div style={{ marginBottom: "18px" }}>
          <h1 className="login-title">FileManager</h1>
          <p className="login-sub">
            {isLogin ? "Welcome back 👋" : "Create your account"}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <FiUser />
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="input-group">
            <FiLock />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <div className="error">{error}</div>}

          <button className="login-btn" disabled={loading}>
            {loading ? (
              "Please wait..."
            ) : (
              <>
                <FiLogIn style={{ marginRight: "6px" }} />
                {isLogin ? "Sign In" : "Sign Up"}
              </>
            )}
          </button>

          <p className="toggle">
            {isLogin ? "New here?" : "Already have an account?"}
            <span onClick={() => setIsLogin(!isLogin)}>
              {isLogin ? " Sign up" : " Sign in"}
            </span>
          </p>
        </form>
      </motion.div>
    </div>
  );
}

export default Login;
*/
}
import React, { useState } from "react";
import logo from "../assets/logo.png";
import { FiUser, FiLock, FiLogIn, FiEye, FiEyeOff } from "react-icons/fi";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const MOCK_USER = {
  name: "Demo User",
  email: "demo@gmail.com",
  password: "1234",
};

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  const validate = () => {
    if (!email || !password) return "All fields are required";
    if (!email.includes("@")) return "Enter a valid email";
    if (password.length < 4) return "Password must be at least 4 characters";
    return "";
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError("");

    setTimeout(() => {
      let storedUser = null;
      try {
        storedUser = JSON.parse(sessionStorage.getItem("user"));
      } catch {
        storedUser = null;
      }

      const userToCheck = storedUser || MOCK_USER;

      if (email === userToCheck.email && password === userToCheck.password) {
        sessionStorage.setItem("user", JSON.stringify(userToCheck));
        navigate("/dashboard");
      } else {
        setError("Invalid email or password");
      }

      setLoading(false);
    }, 700);
  };

  return (
    <div className="login-container">
      <motion.div
        className="login-card"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="login-brand">
          <img src={logo} alt="FileOrbit" className="login-logo" />
        </div>

        <p className="login-sub">Welcome back 👋</p>
        <form onSubmit={handleSubmit}>
          {/* EMAIL */}
          <div className="field">
            <label>Email</label>
            <div className="input-group">
              <FiUser />
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          {/* PASSWORD */}
          <div className="field">
            <label>Password</label>
            <div className="input-group" style={{ position: "relative" }}>
              <FiLock />

              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <span
                onClick={() => setShowPassword((prev) => !prev)}
                style={{
                  cursor: "pointer",
                  position: "absolute",
                  right: "10px",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </span>
            </div>
          </div>

          {error && <div className="error">{error}</div>}

          <button className="login-btn" disabled={loading}>
            {loading ? (
              "Please wait..."
            ) : (
              <>
                <FiLogIn style={{ marginRight: "6px" }} />
                Sign In
              </>
            )}
          </button>

          <p className="toggle">
            New here?{" "}
            <span onClick={() => navigate("/register")}>Create account</span>
          </p>
        </form>
      </motion.div>
    </div>
  );
}

export default Login;
