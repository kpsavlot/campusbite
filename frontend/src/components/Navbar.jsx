import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { NAV_LINKS } from "../utils/roles.js";
import { useCart } from "../context/CartContext.jsx";

function Navbar() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const [open, setOpen] = useState(false);

  if (!user) {
    return null;
  }

  const links = NAV_LINKS[user.role];

  return (
    <nav className="navbar">
      <div className="navbar-top">
        <span className="brand">CampusBite</span>
        <button className="menu-toggle" onClick={() => setOpen(!open)}>
          Menu
        </button>
      </div>

      <div className={open ? "nav-menu open" : "nav-menu"}>
        <div className="nav-links">
          {links.map((link) => {
            let label = link.label;
            if (link.to === "/cart" && itemCount > 0) {
              label = "Cart (" + itemCount + ")";
            }
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end
                onClick={() => setOpen(false)}
              >
                {label}
              </NavLink>
            );
          })}
        </div>

        <div className="nav-user">
          <span>{user.name}</span>
          <button className="btn btn-inline" onClick={logout}>
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;