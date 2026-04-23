import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/layout/Layout";
import Dashboard from "./pages/Dashboard";
import FolderView from "./pages/FolderView";
import Shareable from "./pages/Shareable";
import Account from "./pages/Account";
import Favorites from "./pages/Favorites";
import Gallery from "./pages/Gallery"; // ← NEW
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProtectedRoute from "./components/ProtectedRoute";

const getUser = () => {
  try {
    return JSON.parse(sessionStorage.getItem("user"));
  } catch {
    return null;
  }
};

export default function App() {
  const user = getUser();

  return (
    <BrowserRouter>
      <Routes>
        {/* ROOT redirect */}
        <Route
          path="/"
          element={
            user?.email ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* PUBLIC */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* PROTECTED */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="files" element={<FolderView />} />
          <Route path="gallery" element={<Gallery />} /> {/* ← NEW */}
          <Route path="favorites" element={<Favorites />} />
          <Route path="shareable" element={<Shareable />} />
          <Route path="account" element={<Account />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

{
  /*import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/layout/Layout";
import Dashboard from "./pages/Dashboard";
import FolderView from "./pages/FolderView";
import Shareable from "./pages/Shareable";
import Account from "./pages/Account";
import Favorites from "./pages/Favorites";
import Login from "./pages/Login";
import ProtectedRoute from "./components/ProtectedRoute";
import Register from "./pages/Register";

const getUser = () => {
  try {
    return JSON.parse(sessionStorage.getItem("user"));
  } catch {
    return null;
  }
};

export default function App() {
  const user = getUser();

  return (
    <BrowserRouter>
      <Routes>
        {/* ROOT redirect }
        <Route
          path="/"
          element={
            user && user.email ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* LOGIN *}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* PROTECTED }
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="files" element={<FolderView />} />
          <Route path="favorites" element={<Favorites />} />
          <Route path="shareable" element={<Shareable />} />
          <Route path="account" element={<Account />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
*/
}
