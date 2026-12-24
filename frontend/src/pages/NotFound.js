import React from 'react';
import { Link } from 'react-router-dom';
export default function NotFound() {
  return <div className="wrap page"><h1>Page not found</h1><Link className="button primary" to="/projects">Browse projects</Link></div>;
}
