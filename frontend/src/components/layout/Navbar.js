import React from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { useTheme } from '../../context/ThemeContext';

const links = ['Home', 'Projects', 'About', 'Resume', 'Contact'];

function Navigation() {
  return links.map(label => (
    <NavLink key={label} to={label === 'Home' ? '/' : '/' + label.toLowerCase()}>
      {label === 'Resume' ? 'Résumé' : label}
    </NavLink>
  ));
}

export default function Navbar() {
  const { isDark, toggleTheme } = useTheme();
  const { pathname } = useLocation();
  return (
    <header className="site-header">
      <div className="wrap header-row">
        <Link className="wordmark" to="/"><span>SM</span>Suyash Mishra</Link>
        <nav className="desktop-nav" aria-label="Main"><Navigation /></nav>
        <button className="icon-button" aria-label={isDark ? 'Use light theme' : 'Use dark theme'} onClick={toggleTheme}>
          {isDark ? <Sun /> : <Moon />}
        </button>
        <Dialog.Root key={pathname}>
          <Dialog.Trigger asChild><button className="icon-button mobile-menu" aria-label="Open navigation"><Menu /></button></Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="overlay" />
            <Dialog.Content className="menu" aria-describedby={undefined}>
              <div className="row"><Dialog.Title>Navigation</Dialog.Title><Dialog.Close className="icon-button" aria-label="Close navigation"><X /></Dialog.Close></div>
              <nav aria-label="Mobile"><Navigation /></nav>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </header>
  );
}
