import React, { useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import { Search } from 'lucide-react';
import { usePortfolio } from '../Portfolio';
import { PageTitle, ProjectCard } from '../components/Work';

export default function Projects() {
  const { projects } = usePortfolio();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [category, setCategory] = useState('all');
  const categories = ['all', ...new Set(projects.map(project => project.category))];
  const visible = projects.filter(project =>
    (category === 'all' || category === project.category) &&
    (status === 'all' || status === project.status) &&
    [project.title, project.description, ...project.technologies, ...project.tags]
      .some(value => value.toLowerCase().includes(search.trim().toLowerCase()))
  );
  return (
    <div className="wrap page">
      <PageTitle label="Portfolio">Projects</PageTitle>
      <Tabs.Root value={category} onValueChange={setCategory}>
        <div className="filters">
          <Tabs.List aria-label="Project category" className="categories">
            {categories.map(value => <Tabs.Trigger key={value} value={value}>{value === 'ai' ? 'AI' : value}</Tabs.Trigger>)}
          </Tabs.List>
          <label className="search"><Search /><input type="search" aria-label="Search projects" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search projects or tools" /></label>
          <select aria-label="Project status" value={status} onChange={event => setStatus(event.target.value)}>
            <option value="all">All statuses</option>
            {[...new Set(projects.map(project => project.status))].map(value => <option key={value} value={value}>{value.replace('-', ' ')}</option>)}
          </select>
        </div>
        <Tabs.Content value={category}>
          <div className="work-grid">{visible.map(project => <ProjectCard project={project} key={project.title} />)}</div>
          {!visible.length && <div className="empty" role="status">
            <p>No matching projects.</p>
            <button className="button" onClick={() => { setCategory('all'); setSearch(''); setStatus('all'); }}>Clear filters</button>
          </div>}
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
}
