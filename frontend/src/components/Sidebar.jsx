import { NavLink } from "react-router-dom";
import { UtensilsCrossed } from "lucide-react";

export default function Sidebar({ links }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <UtensilsCrossed size={20} />
        Canteen
      </div>
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          className={({ isActive }) => `sidebar-link${isActive ? " active" : ""}`}
        >
          <link.icon size={16} />
          {link.label}
        </NavLink>
      ))}
    </aside>
  );
}
