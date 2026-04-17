import Sidebar from './Sidebar';
import Navbar from './Navbar';

function DashboardLayout({ links, children }) {
  return (
    <div className="flex min-h-screen gap-4 p-4 dark:bg-slate-950">
      <Sidebar links={links} />
      <main className="flex-1 space-y-4">
        <Navbar />
        {children}
      </main>
    </div>
  );
}

export default DashboardLayout;
