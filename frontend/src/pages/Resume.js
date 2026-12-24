import React from 'react';
import { Printer } from 'lucide-react';
import { usePortfolio } from '../Portfolio';
import { PageTitle } from '../components/Work';

const date = value => value ? new Date(value).toLocaleDateString('en', { year:'numeric', month:'short', timeZone:'UTC' }) : 'Present';

export default function Resume() {
  const { general, skills, experience, projects } = usePortfolio();
  const { education } = general;
  return (
    <article className="wrap page resume">
      <div className="row">
        <PageTitle label="Résumé">{general.name}</PageTitle>
        <button className="button" onClick={() => window.print()}><Printer /> Print or save PDF</button>
      </div>
      <p className="lead">{general.title}</p>
      <div className="actions"><a href={'mailto:' + general.email}>{general.email}</a><a href={general.github}>GitHub</a><a href={general.linkedin}>LinkedIn</a></div>
      <div className="split">
        <div className="reading">
          <section><h2>Experience</h2>
            {experience.map(job => <div key={job.company} className="entry">
              <div className="meta">{date(job.startDate)} – {date(job.endDate)}</div>
              <h3>{job.position}</h3><p>{job.company}</p><p>{job.description}</p>
              <ul>{job.achievements.map(item => <li key={item}>{item}</li>)}</ul>
            </div>)}
          </section>
          <section><h2>Selected projects</h2>
            {projects.filter(project => project.featured).map(project => <div key={project.title} className="entry">
              <h3>{project.title}</h3><p>{project.description}</p>
            </div>)}
          </section>
          <section><h2>Achievements</h2><ul>{general.achievements.map(item => <li key={item}>{item}</li>)}</ul></section>
        </div>
        <aside>
          <h2>Education</h2><h3>{education.degree}</h3>
          <p>{education.university}</p><p>Class of {education.graduation_year} · GPA {education.gpa}</p>
          <h2>Skills</h2>
          {Object.entries(skills.technical).map(([key, list]) => <div key={key} className="entry">
            <h3>{key.replace('_', ' & ')}</h3><p>{list.map(item => item.name).join(', ')}</p>
          </div>)}
          <h2>Certifications</h2>{general.certifications.map(item => <p key={item}>{item}</p>)}
        </aside>
      </div>
    </article>
  );
}
