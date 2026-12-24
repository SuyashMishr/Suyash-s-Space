import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Briefcase, Inbox, Star, UserRound } from 'lucide-react';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setFailed(false);
    axios.get('/api/admin/dashboard', { signal: controller.signal })
      .then(response => setData(response.data))
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [retry]);

  if (failed) return <div className="overview" role="alert">
    <h1>Couldn’t load your dashboard</h1>
    <button onClick={() => setRetry(retry + 1)}>Try again</button>
  </div>;
  if (!data) return <p className="overview" role="status">Loading dashboard…</p>;

  const { projects, unreadMessages } = data.statistics;
  return (
    <div className="overview">
      <div className="overview-title">
        <h1>Overview</h1>
        <a href="https://suyashspace.netlify.app/">View portfolio <ArrowUpRight size={17} /></a>
      </div>
      <div className="metric-grid">
        {[
          ['Projects', projects.total, Briefcase, '/projects'],
          ['Featured', projects.featured, Star, '/projects'],
          ['New messages', unreadMessages, Inbox, '/messages']
        ].map(([label, count, Icon, path]) => <Link className="metric" key={label} to={path}>
          <span><Icon size={20} />{label}</span><strong>{count}</strong>
        </Link>)}
      </div>
      <div className="overview-title"><h2>Recent projects</h2><Link to="/projects">Manage projects <ArrowUpRight size={17} /></Link></div>
      <div className="recent">
        {data.recentProjects.map(project => <div key={project._id}>
          <strong>{project.title}</strong><span>{project.status.replace('-', ' ')}</span>
        </div>)}
        {!data.recentProjects.length && <p>No projects yet.</p>}
      </div>
      <Link to="/profile"><UserRound size={18} />Edit profile</Link>
    </div>
  );
}
