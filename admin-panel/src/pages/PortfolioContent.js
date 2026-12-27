import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Check, AlertCircle, Code2, FileText, RefreshCw, Save, Sparkles } from 'lucide-react';

const sections = [
  { id: 'general', label: 'Profile', icon: FileText, title: 'Profile and portfolio copy', hint: 'Edit the text shown across Home, About, Contact, and Resume. Keep the existing field names so the public site can use them.' },
  { id: 'skills', label: 'Skills', icon: Sparkles, title: 'Skills and languages', hint: 'Keep the current shape: technical groups, soft skills, and languages.' },
  { id: 'experience', label: 'Experience', icon: Code2, title: 'Experience', hint: 'Edit the experience entries shown on your portfolio. Set confidential to true to keep an entry out of public pages.' }
];

const apiUrl = process.env.REACT_APP_API_URL || (process.env.NODE_ENV === 'production' ? 'https://suyash-s-space-1.onrender.com' : 'http://localhost:4000');
const pretty = value => JSON.stringify(value, null, 2);

export default function PortfolioContent() {
  const [content, setContent] = useState(null);
  const [drafts, setDrafts] = useState({});
  const [active, setActive] = useState('general');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [savedAt, setSavedAt] = useState(null);

  const load = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const response = await axios.get(`${apiUrl}/api/admin/portfolio`);
      setContent(response.data);
      setDrafts(Object.fromEntries(sections.map(section => [section.id, pretty(response.data[section.id])])));
    } catch (error) {
      setLoadError(error.response?.data?.error || 'Could not load portfolio content. Check the API connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const dirty = useMemo(() => content && sections.some(section => drafts[section.id] !== pretty(content[section.id])), [content, drafts]);
  const selected = sections.find(section => section.id === active);
  const parsed = useMemo(() => {
    if (!drafts[active]) return { valid: false, error: 'Content is still loading.' };
    try {
      const value = JSON.parse(drafts[active]);
      const valid = active === 'experience' ? Array.isArray(value) : value && typeof value === 'object' && !Array.isArray(value);
      return valid ? { valid: true, value } : { valid: false, error: active === 'experience' ? 'Experience must be a JSON list.' : 'This section must be a JSON object.' };
    } catch (error) {
      return { valid: false, error: error.message };
    }
  }, [active, drafts]);

  const save = async () => {
    setSaveError('');
    const changes = {};
    for (const section of sections) {
      if (drafts[section.id] === pretty(content[section.id])) continue;
      try {
        const value = JSON.parse(drafts[section.id]);
        if (section.id === 'experience' ? !Array.isArray(value) : !value || typeof value !== 'object' || Array.isArray(value)) {
          throw new Error(section.id === 'experience' ? 'Experience must be a JSON list.' : `${section.label} must be a JSON object.`);
        }
        changes[section.id] = value;
      } catch (error) {
        setActive(section.id);
        setSaveError(`${section.label}: ${error.message}`);
        return;
      }
    }
    if (!Object.keys(changes).length) return;
    setSaving(true);
    try {
      const response = await axios.put(`${apiUrl}/api/admin/portfolio`, changes);
      setContent(response.data);
      setDrafts(Object.fromEntries(sections.map(section => [section.id, pretty(response.data[section.id])])));
      setSavedAt(new Date());
      toast.success('Portfolio updated');
    } catch (error) {
      setSaveError(error.response?.data?.error || 'Could not save your changes. Try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="content-page"><p role="status">Loading portfolio content…</p></div>;
  if (loadError) return <div className="content-page"><div className="content-error" role="alert"><AlertCircle size={19} />{loadError}</div><button className="content-button" onClick={load}><RefreshCw size={17} /> Try again</button></div>;

  return <div className="content-page">
    <div className="overview-title content-heading">
      <div><p className="content-eyebrow">YOUR WEBSITE</p><h1>Portfolio content</h1><p>Edit what visitors see without touching database records or running migrations.</p></div>
      <a href="https://suyashspace.netlify.app/" target="_blank" rel="noreferrer">View live portfolio ↗</a>
    </div>

    <div className="content-card">
      <div className="content-tabs" role="tablist" aria-label="Portfolio sections">
        {sections.map(section => <button key={section.id} role="tab" aria-selected={active === section.id} className={active === section.id ? 'active' : ''} onClick={() => setActive(section.id)}><section.icon size={17} />{section.label}</button>)}
      </div>
      <div className="content-editor">
        <div className="content-editor-heading"><div><h2>{selected.title}</h2><p>{selected.hint}</p></div><span className={dirty ? 'content-state unsaved' : 'content-state'}>{dirty ? 'Unsaved changes' : savedAt ? <><Check size={15} /> Saved just now</> : <><Check size={15} /> Up to date</>}</span></div>
        <label htmlFor="portfolio-json">Content (JSON)</label>
        <textarea id="portfolio-json" className="content-json" spellCheck="false" value={drafts[active] || ''} onChange={event => setDrafts(current => ({ ...current, [active]: event.target.value }))} aria-describedby="content-json-help" />
        <div id="content-json-help" className="content-helper">Use double quotes for text. Keep commas between entries. Your changes appear on the public site after saving.</div>
        {saveError && <div className="content-error" role="alert"><AlertCircle size={18} />{saveError}</div>}
        {!parsed.valid && drafts[active] && !saveError && <div className="content-validation" role="status">JSON needs attention: {parsed.error}</div>}
        <div className="content-actions"><button className="content-button secondary" disabled={!dirty || saving} onClick={() => { setDrafts(Object.fromEntries(sections.map(section => [section.id, pretty(content[section.id])]))); setSaveError(''); }}>Discard edits</button><button className="content-button" disabled={!dirty || !parsed.valid || saving} onClick={save}>{saving ? <span className="content-spinner" /> : <Save size={17} />}{saving ? 'Saving…' : 'Save changes'}</button></div>
      </div>
    </div>
    <p className="content-footnote">Saved directly to your portfolio content in MongoDB. No database migration is needed to edit these fields.</p>
  </div>;
}
