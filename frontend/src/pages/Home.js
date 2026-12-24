import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, MessageCircle } from 'lucide-react';
import { usePortfolio } from '../Portfolio';
import { ProjectCard } from '../components/Work';
import ChatBot from '../components/ChatBot/ChatBot';

export default function Home() {
  const { general, projects } = usePortfolio();
  const [chat, setChat] = useState(false);
  const selected = projects.filter(project => project.featured).slice(0, 3);
  return (
    <div className="wrap">
      <section className="intro">
        <div>
          <div className="availability"><span />{general.availability}</div>
          <h1>{general.name}<span>{general.title}</span></h1>
          <p>{general.summary}</p>
          <div className="actions">
            <Link className="button primary" to="/projects">Explore projects <ArrowRight /></Link>
            <Link className="button" to="/resume">View résumé</Link>
          </div>
        </div>
        <img className="hero-art" src="/summit.webp" alt="" width="1448" height="1086" />
      </section>
      {selected.length > 0 && <section className="work">
        <div className="row"><h2>Selected work</h2><Link to="/projects">All projects <ArrowUpRight /></Link></div>
        <div className="work-grid">{selected.map(project => <ProjectCard key={project.title} project={project} />)}</div>
      </section>}
      <section className="contact-band">
        <h2>Let’s work together.</h2>
        <div className="actions">
          <Link className="button primary" to="/contact">Get in touch <ArrowUpRight /></Link>
          <button className="button" onClick={() => setChat(true)}><MessageCircle /> Ask about my work</button>
        </div>
      </section>
      {chat && <ChatBot onClose={() => setChat(false)} />}
    </div>
  );
}
