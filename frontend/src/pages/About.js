import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { usePortfolio, apiUrl } from '../Portfolio';
import { PageTitle } from '../components/Work';

export default function About() {
  const { general, skills, profilePhoto } = usePortfolio();
  const [failed, setFailed] = useState(false);
  return (
    <div className="wrap page">
      <PageTitle label="About">{general.name}</PageTitle>
      <div className="split">
        <div className="reading">
          <p className="lead">{general.summary}</p>
          <section><h2>Technical skills</h2>
            {Object.entries(skills.technical).map(([category, list]) => (
              <div className="skill-row" key={category}>
                <h3>{category.replace('_', ' & ')}</h3>
                <div className="chips">{list.map(skill => <span key={skill.name}>{skill.name}</span>)}</div>
              </div>
            ))}
          </section>
          <section><h2>Beyond work</h2><ul>{general.fun_facts.map(fact => <li key={fact}>{fact}</li>)}</ul></section>
        </div>
        <aside>
          {profilePhoto && !failed && <img className="portrait" src={apiUrl + profilePhoto} onError={() => setFailed(true)} alt={general.name} />}
          <h2>{general.location}</h2>
          <p>{general.education.university}</p>
          <p>Class of {general.education.graduation_year}</p>
          <p>{skills.languages.map(item => item.language).join(' · ')}</p>
          <Link to="/resume" className="button">View résumé <ArrowRight /></Link>
        </aside>
      </div>
    </div>
  );
}
