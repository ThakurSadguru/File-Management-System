import { useState } from "react";
import { Pencil } from "lucide-react";

// ✅ Mock user (your demo credentials)
const MOCK_USER = {
  name: "Demo User",
  email: "demo@gmail.com",
  password: "1234",
};

export default function Account() {
  const [user, setUser] = useState(() => {
    try {
      // ✅ Try sessionStorage first
      const stored = JSON.parse(sessionStorage.getItem("user"));

      // ✅ If not found, use mock user
      return stored || MOCK_USER;
    } catch (e) {
      return MOCK_USER;
    }
  });

  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState(user);

  const openModal = () => {
    setForm(user);
    setIsOpen(true);
  };

  const save = () => {
    setUser(form);

    // ✅ Save updated user to session
    sessionStorage.setItem("user", JSON.stringify(form));

    setIsOpen(false);
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="page-title">Account</div>
          <div className="page-sub">Manage your profile</div>
        </div>
      </div>

      <div className="card">
        <div className="kv">
          <div className="kv-row">
            <div className="kv-k">User</div>
            <div className="kv-v">{user.name}</div>
          </div>

          <div className="kv-row">
            <div className="kv-k">Email</div>
            <div className="kv-v">{user.email}</div>
          </div>

          <div className="kv-row">
            <div className="kv-k">Password</div>
            <div className="kv-v">{user.password}</div>
          </div>
        </div>

        <button className="icon-btn" onClick={openModal}>
          <Pencil size={18} />
        </button>
      </div>

      {/* Modal */}
      {isOpen && (
        <div className="modal-backdrop" onClick={() => setIsOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Edit Account</div>
            </div>

            <div className="modal-body">
              <div className="form">
                <input
                  className="input"
                  placeholder="Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />

                <input
                  className="input"
                  placeholder="Email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />

                <input
                  className="input"
                  placeholder="Password"
                  type="password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn" onClick={() => setIsOpen(false)}>
                Cancel
              </button>
              <button className="btn primary" onClick={save}>
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

{
  /*import { useState } from "react";
import { Pencil } from "lucide-react";

export default function Account() {
  const [user, setUser] = useState(() => {
    try {
      return (
        JSON.parse(sessionStorage.getItem("user")) || {
          name: "",
          email: "",
          password: "",
        }
      );
    } catch (e) {
      return {
        name: "",
        email: "",
        password: "",
      };
    }
  });

  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState(user);

  const openModal = () => {
    setForm(user);
    setIsOpen(true);
  };

  const save = () => {
    setUser(form);

    // ✅ update session storage properly
    sessionStorage.setItem("user", JSON.stringify(form));

    setIsOpen(false);
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="page-title">Account</div>
          <div className="page-sub">Manage your profile</div>
        </div>
      </div>

      <div className="card">
        <div className="kv">
          <div className="kv-row">
            <div className="kv-k">User</div>
            <div className="kv-v">{user.name}</div>
          </div>

          <div className="kv-row">
            <div className="kv-k">Email</div>
            <div className="kv-v">{user.email}</div>
          </div>

          <div className="kv-row">
            <div className="kv-k">Password</div>
            <div className="kv-v">{user.password}</div>
          </div>
        </div>

        <button className="icon-btn" onClick={openModal}>
          <Pencil size={18} />
        </button>
      </div>

      {/* Modal }
      {isOpen && (
        <div className="modal-backdrop" onClick={() => setIsOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Edit Account</div>
            </div>

            <div className="modal-body">
              <div className="form">
                <input
                  className="input"
                  placeholder="Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />

                <input
                  className="input"
                  placeholder="Email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />

                <input
                  className="input"
                  placeholder="Password"
                  type="password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn" onClick={() => setIsOpen(false)}>
                Cancel
              </button>
              <button className="btn primary" onClick={save}>
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
*/
}
