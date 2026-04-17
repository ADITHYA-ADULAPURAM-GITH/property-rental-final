import { useCallback, useEffect, useMemo, useState } from 'react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { landlordLinks } from '../../utils/navLinks';
import { getConversations, getConversationWithUser, sendMessage } from '../../api/messageAPI';
import { getUsers } from '../../api/userAPI';
import usePolling from '../../hooks/usePolling';
import { useAuth } from '../../hooks/useAuth';

function Messages() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [active, setActive] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const loadUsers = useCallback(async () => {
    try {
      setError('');
      const { data } = await getUsers(user.activeRole === 'tenant' ? 'landlord' : 'tenant');
      setUsers(data.data.filter((u) => u._id !== user._id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load users');
    }
  }, [user]);

  const loadMessages = useCallback(async () => {
    if (!active) return;
    try {
      const { data } = await getConversationWithUser(active._id);
      setMessages(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load messages');
    }
  }, [active]);

  useEffect(() => { loadUsers(); }, [loadUsers]);
  usePolling(loadMessages, 2500, Boolean(active));
  usePolling(async () => { await getConversations(); }, 3000, true);

  const send = async (e) => {
    e.preventDefault();
    if (!active || !text.trim()) return;
    try {
      await sendMessage({ receiver: active._id, content: text });
      setText('');
      await loadMessages();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send message');
    }
  };

  const convo = useMemo(() => messages, [messages]);

  return (
    <DashboardLayout links={landlordLinks}>
      <div className="grid h-[70vh] grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white p-3 shadow-sm dark:bg-slate-900">{users.map((u) => <button key={u._id} onClick={() => setActive(u)} className="mb-2 block w-full rounded-lg border p-2 text-left dark:border-slate-700">{u.name}</button>)}</div>
        <div className="col-span-2 rounded-2xl bg-white p-3 shadow-sm dark:bg-slate-900">
          {error && <p className="mb-2 rounded-lg bg-red-50 p-2 text-sm text-red-600">{error}</p>}
          <div className="h-[80%] overflow-auto space-y-2">{convo.map((m) => <div key={m._id} className={`max-w-[70%] rounded-lg p-2 ${m.sender === user._id ? 'ml-auto bg-primary-600 text-white' : 'bg-slate-200 text-slate-900'}`}>{m.content}</div>)}</div>
          <form onSubmit={send} className="mt-3 flex gap-2"><input className="w-full rounded-xl border p-2 dark:border-slate-700 dark:bg-slate-800" value={text} onChange={(e) => setText(e.target.value)} /><button className="rounded-xl bg-primary-600 px-4 py-2 text-white">Send</button></form>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Messages;
