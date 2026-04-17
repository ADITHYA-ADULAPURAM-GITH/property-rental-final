import { NavLink } from 'react-router-dom';

function Sidebar({ links }) {
  return (
    <aside className="w-64 shrink-0 rounded-2xl bg-slate-900 p-4 text-slate-100">
      <nav className="space-y-1">
        {links.map((link) => (
          <NavLink key={link.to} to={link.to} className="block rounded-xl px-3 py-2 text-sm hover:bg-slate-800">
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
