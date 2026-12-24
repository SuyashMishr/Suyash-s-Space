import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen, Boxes, FolderOpen, MessagesSquare } from 'lucide-react';
import { projectSlug } from '../Portfolio';

const illustrations = {
  "Suyash's Space": [Boxes, 'blue'],
  'EduSarathi - AI Teacher Assistant': [BookOpen, 'orange'],
  'File Sharing': [FolderOpen, 'green'],
  AyurvaBot: [MessagesSquare, 'violet']
};

export const projectPath = title => '/projects/' + encodeURIComponent(projectSlug(title));

export function ProjectCard({ project }) {
  const [Icon, color] = illustrations[project.title] || [Boxes, 'blue'];
  return (
    <Link className="work-card" to={projectPath(project.title)}>
      <div className={'work-cover ' + color} aria-hidden="true"><Icon strokeWidth={1.35} /></div>
      <div className="work-copy">
        <div className="meta">{project.category === 'ai' ? 'AI' : project.category} / {project.status.replace('-', ' ')}</div>
        <h3>{project.title}<ArrowUpRight /></h3>
        <p>{project.description}</p>
        <div className="chips">{project.technologies.slice(0, 3).map(tech => <span key={tech}>{tech}</span>)}</div>
      </div>
    </Link>
  );
}

export function PageTitle({ label, children }) {
  return <header className="page-title"><div className="meta">{label}</div><h1>{children}</h1></header>;
}
