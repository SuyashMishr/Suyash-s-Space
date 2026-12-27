import React from 'react';
import { NavLink } from 'react-router-dom';
import { Briefcase, FileText, Inbox, LayoutDashboard, LogOut, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const links = [
  ['Overview', 'dashboard', LayoutDashboard],
  ['Content', 'content', FileText],
  ['Projects', 'projects', Briefcase],
  ['Messages', 'messages', Inbox],
  ['Profile', 'profile', UserRound]
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  return (
    <div className="workspace">
      <header className="workspace-header">
        <div className="workspace-brand"><b>SM</b> Portfolio admin</div>
        <nav aria-label="Admin">
          {links.map(([label, path, Icon]) => <NavLink key={path} to={'/' + path}><Icon size={18} />{label}</NavLink>)}
        </nav>
        <button type="button" onClick={logout} aria-label="Sign out"><span>{user.username}</span><LogOut size={18} /></button>
      </header>
      <main>{children}</main>
    </div>
  );
}
