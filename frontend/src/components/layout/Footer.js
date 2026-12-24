import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '../../Portfolio';

export default function Footer() {
  const { general } = usePortfolio();
  return (
    <footer className="wrap site-footer">
      <span>© {new Date().getFullYear()} {general.name}</span>
      <div className="actions">
        <a href={general.github}>GitHub <ArrowUpRight /></a>
        <a href={general.linkedin}>LinkedIn <ArrowUpRight /></a>
        <Link to="/contact">Contact <ArrowUpRight /></Link>
      </div>
    </footer>
  );
}
