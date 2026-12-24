import React, { createContext, useContext, useEffect, useState } from 'react';

export const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:4000';
const Portfolio = createContext(null);
export const usePortfolio = () => useContext(Portfolio);

async function readJson(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error('Portfolio unavailable');
  return response.json();
}

async function loadPortfolio() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const data = await readJson(apiUrl + '/api/portfolio', controller.signal);
    if (!data.general || !data.skills || !Array.isArray(data.projects) || !Array.isArray(data.experience)) {
      throw new Error('Incomplete portfolio');
    }
    return data;
  } catch {
    const [general, skills, experience, projects] = await Promise.all(
      ['general_info', 'skills', 'experience', 'projects'].map(file => readJson('/data/' + file + '.json'))
    );
    return { general, skills, experience, projects, offline: true };
  } finally {
    clearTimeout(timeout);
  }
}

export function PortfolioProvider({ children }) {
  const [portfolio, setPortfolio] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    loadPortfolio().then(data => {
      if (active) setPortfolio(data);
    }).catch(() => {
      if (active) setFailed(true);
    });
    return () => { active = false; };
  }, []);
  if (failed) return (
    <div role="alert" className="p-12 text-center dark:text-white">
      <p>We couldn’t load the portfolio.</p>
      <button className="mt-4 rounded-lg bg-blue-700 px-5 py-3 text-white" onClick={() => window.location.reload()}>Try again</button>
    </div>
  );
  if (!portfolio) return <div className="wrap intro" role="status">
    <div><h1>Suyash Mishra</h1><p>Loading portfolio…</p></div>
    <img className="hero-art" src="/summit.webp" alt="" />
  </div>;
  return <Portfolio.Provider value={portfolio}>{children}</Portfolio.Provider>;
}

export const projectSlug = title => title.toLowerCase().replace(/\s+/g, '-');
