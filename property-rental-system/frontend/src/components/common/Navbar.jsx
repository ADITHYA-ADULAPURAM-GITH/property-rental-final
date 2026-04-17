import { Bell, Moon, Sun } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../context/ThemeContext';
import RoleSwitcher from './RoleSwitcher';

function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const onLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-900">
      <Link className="font-semibold text-primary-700" to={user?.activeRole === 'landlord' ? '/landlord/dashboard' : '/tenant/dashboard'}>
        Property Rental System
      </Link>
      <div className="flex items-center gap-3">
        <button onClick={toggleTheme} className="rounded-xl border p-2 dark:border-slate-700" aria-label="Toggle dark mode">
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <RoleSwitcher />
        <Link to={user?.activeRole === 'landlord' ? '/landlord/notifications' : '/tenant/notifications'} className="relative rounded-xl border p-2 dark:border-slate-700">
          <Bell size={16} />
        </Link>
        <img src={user?.avatar} alt="avatar" className="h-8 w-8 rounded-full object-cover" />
        <button onClick={onLogout} className="text-sm text-red-600">Logout</button>
      </div>
    </header>
  );
}

export default Navbar;
