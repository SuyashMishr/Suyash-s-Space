import React, { createContext, useContext, useEffect, useState } from 'react';

export const apiUrl = (process.env.REACT_APP_API_URL ||
  (process.env.NODE_ENV === 'production'
    ? 'https://suyash-s-space-1.onrender.com'
    : 'http://localhost:4000')).replace(/\/+$/, '');
const Portfolio = createContext(null);
export const usePortfolio = () => useContext(Portfolio);

async function readJson(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error('Portfolio unavailable');
  return response.json();
}

async function loadLivePortfolio(timeoutMs) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const data = await readJson(apiUrl + '/api/portfolio', controller.signal);
    if (!data.general || !data.skills || !Array.isArray(data.projects) || !Array.isArray(data.experience)) {
      throw new Error('Incomplete portfolio');
    }
    return data;
  } finally {
    clearTimeout(timeout);
  }
}

export function PortfolioProvider({ children }) {
  const [portfolio, setPortfolio] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    async function load() {
      const live = await loadLivePortfolio(3500).catch(() => null);
      if (!active) return;
      if (live) {
        setPortfolio(live);
        return;
      }

      // Show bundled content while Render wakes up, then apply any admin edits.
      try {
        const [general, skills, experience, projects] = await Promise.all(
          ['general_info', 'skills', 'experience', 'projects'].map(file => readJson('/data/' + file + '.json'))
        );
        if (active) setPortfolio({ general, skills, experience, projects, offline: true });
      } catch {
        if (active) setFailed(true);
      }
      if (!active) return;
      try {
        const data = await loadLivePortfolio(65000);
        if (active) {
          setPortfolio(data);
          setFailed(false);
        }
      } catch {
        // Keep the bundled content or the retry button visible.
      }
    }
    load();
    return () => { active = false; };
  }, []);
  if (failed) return (
    <div role="alert" className="p-12 text-center dark:text-white">
      <p>We couldn’t load the portfolio.</p>
      <button className="mt-4 rounded-lg bg-blue-700 px-5 py-3 text-white" onClick={() => window.location.reload()}>Try again</button>
    </div>
  );
  if (!portfolio) return <p role="status" className="p-12 text-center dark:text-white">Loading portfolio…</p>;
  return <Portfolio.Provider value={portfolio}>{children}</Portfolio.Provider>;
}

export const projectSlug = title => title.toLowerCase().replace(/\s+/g, '-');
