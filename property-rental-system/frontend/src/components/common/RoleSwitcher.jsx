import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

function RoleSwitcher() {
  const navigate = useNavigate();
  const { user, switchRole } = useAuth();

  const onSwitch = async () => {
    const nextRole = user?.activeRole === 'tenant' ? 'landlord' : 'tenant';
    if (!window.confirm(`Switch to ${nextRole} mode?`)) return;
    const updated = await switchRole();
    navigate(updated.activeRole === 'landlord' ? '/landlord/dashboard' : '/tenant/dashboard');
  };

  return (
    <button onClick={onSwitch} className="rounded-full border px-3 py-1 text-xs dark:border-slate-700">
      {user?.activeRole === 'landlord' ? 'Landlord' : 'Tenant'}
    </button>
  );
}

export default RoleSwitcher;
