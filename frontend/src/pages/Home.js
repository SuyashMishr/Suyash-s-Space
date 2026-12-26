import { usePortfolio, projectSlug } from '../Portfolio';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, MessageCircle } from 'lucide-react';
import './Home.css';
import ChatBot from '../components/ChatBot/ChatBot';

const Home = () => {
  const { general: generalInfo, projects } = usePortfolio();
  const [showChatBot, setShowChatBot] = useState(false);


  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <section className="identity">
        <h1>{generalInfo.name}<span>{generalInfo.title}</span></h1>
        <div className="disciplines">
          <div>
            <h2>AI</h2>
            <p>I designed Prism to classify customer messages for Stitch Fix and trained a document classifier for Honorlock.</p>
          </div>
          <img className="hero-fox" src="/fox.svg" alt="" width="440" height="400" />
          <div>
            <h2>Full stack</h2>
            <p>I build React interfaces and Python APIs. My MCP server gives AI agents access to tools based on user roles.</p>
          </div>
        </div>
        <div className="home-actions">
          <Link to="/projects">View my work <ArrowRight size={18} /></Link>
          <Link to="/resume"><Download size={18} /> View résumé</Link>
        </div>
      </section>

      <section className="selected-work">
        <div className="work-heading">
          <h2>Selected work</h2>
          <Link to="/projects">All projects →</Link>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {projects.filter(project => project.featured).slice(0, 3).map(project => (
            <Link key={project.title} to={'/projects/' + encodeURIComponent(projectSlug(project.title))}
              className="work-item">
              <span>{project.technologies.slice(0, 3).join(' · ')}</span>
              <h3>{project.title}</h3>
              <p>{project.description}</p>
              <ArrowRight size={20} />
            </Link>
          ))}
        </div>
      </section>
      <section className="home-actions pb-16">
        <Link to="/contact">Get in touch <ArrowRight size={18} /></Link>
        <button onClick={() => setShowChatBot(true)}><MessageCircle size={18} /> Ask AI Assistant</button>
      </section>

      {/* ChatBot */}
      {showChatBot && (
        <ChatBot onClose={() => setShowChatBot(false)} />
      )}
    </div>
  );
};

export default Home;
