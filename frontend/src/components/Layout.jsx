import { Outlet } from 'react-router-dom';

function Layout() {
  return (
    <div className="app-shell">
      <header className="app-header">Campus Canteen</header>
      <main className="app-content">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
