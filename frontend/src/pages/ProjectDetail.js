import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { usePortfolio, projectSlug } from '../Portfolio';
import { PageTitle } from '../components/Work';
import NotFound from './NotFound';

const sections = [
  ['challenges', 'Challenges'], ['currentProgress', 'Built so far'],
  ['solutions', 'Approach'], ['upcomingFeatures', 'Planned work'], ['learnings', 'What I learned']
];

export default function ProjectDetail() {
  const { id } = useParams();
  const project = usePortfolio().projects.find(item => projectSlug(item.title) === id);
  if (!project) return <NotFound />;
  return (
    <article className="wrap page">
      <Link className="back" to="/projects"><ArrowLeft /> All projects</Link>
      <PageTitle label={project.category + ' / ' + project.status.replace('-', ' ')}>{project.title}</PageTitle>
      <div className="split">
        <div className="reading">
          <p className="lead">{project.description}</p>
          <p>{project.longDescription}</p>
          {sections.map(([field, label]) => project[field]?.length > 0 && (
            <section key={field}><h2>{label}</h2><ul>{project[field].map(item => <li key={item}>{item}</li>)}</ul></section>
          ))}
        </div>
        <aside>
          <h2>Technologies</h2>
          <div className="chips">{project.technologies.map(tech => <span key={tech}>{tech}</span>)}</div>
          {project.github && <a className="button" href={project.github}>Source code <ArrowUpRight /></a>}
          {project.demo && <a className="button primary" href={project.demo}>Live demo <ArrowUpRight /></a>}
        </aside>
      </div>
    </article>
  );
}
