import { useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDesk } from '../context/desk';
import { TOOLS } from '../lib/tools';
import Logo from './Logo';
import './AppFrame.css';

const PLACES = [{ path: '/dashboard', name: 'Desk' }, ...TOOLS, { path: '/resumes', name: 'Resumes' }, { path: '/history', name: 'History' }];

// A tool carries on while you're on another page, so its tab says when it's working and when it's done.
function Place({ place, run }) {
  const news = run?.status === 'busy' ? 'busy' : run && !run.seen && (run.status === 'done' || run.status === 'failed') ? 'ready' : undefined;
  return (
    <NavLink to={place.path}>
      <span data-news={news}>{place.name}</span>
      {news && <span className="sr">{news === 'busy' ? ' (working)' : ' (finished)'}</span>}
    </NavLink>
  );
}

// The desk around every page you see once you're signed in: index tabs on top, the page on a white sheet below.
export default function AppFrame() {
  const { user, logout } = useAuth();
  const { runs } = useDesk();
  const { pathname, search } = useLocation();
  const address = pathname + search;
  const menu = useRef(null);
  const main = useRef(null);
  const last = useRef(address);

  // A new page: close the menu, and start reading from the top
  useEffect(() => {
    if (last.current === address) return;
    last.current = address;
    menu.current?.close();
    main.current?.focus({ preventScroll: true });
  }, [address]);

  const here = PLACES.find((p) => p.path === pathname)?.name;
  const links = PLACES.map((p) => <li key={p.path}><Place place={p} run={runs[p.id]} /></li>);

  return (
    <div className="app">
      <a className="skip" href="#main">Skip to content</a>
      <header className="frame">
        <Link className="logo" to="/dashboard"><Logo /></Link>
        <nav className="tabs" aria-label="Main"><ul>{links}</ul></nav>
        {here && <p className="frame__here" aria-hidden="true">{here}</p>}
        <button type="button" className="link frame__out" id="logout-btn" onClick={logout}>Log out</button>
        <button type="button" className="link frame__menu" aria-haspopup="dialog" onClick={() => menu.current.showModal()}>Menu</button>
      </header>

      <main id="main" className="sheet" ref={main} tabIndex={-1} key={pathname}>
        <Outlet />
      </main>

      <dialog className="menu" ref={menu} aria-label="Menu" onClick={(e) => { if (e.target === menu.current) menu.current.close(); }}>
        <div className="menu__in">
          <div className="menu__top">
            <p>{user?.fullName}</p>
            <button type="button" className="link" onClick={() => menu.current.close()}>Close</button>
          </div>
          <nav aria-label="Menu"><ul>{links}</ul></nav>
          <button type="button" className="link" id="mobile-logout-btn" onClick={logout}>Log out</button>
        </div>
      </dialog>
    </div>
  );
}
