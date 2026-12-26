import React, { useEffect, useRef, useState } from 'react';
import { Send, X, Sparkles } from 'lucide-react';
import axios from 'axios';
import { apiUrl, usePortfolio } from '../../Portfolio';
import './ChatBot.css';

const topics = ['Projects', 'Skills', 'Experience', 'Contact'];

export default function ChatBot() {
  const { general, projects, experience } = usePortfolio();
  const dialog = useRef(null);
  const log = useRef(null);
  const input = useRef(null);
  const [sessionId] = useState(() => 'session_' + Date.now() + '_' + Math.random().toString(36).slice(2));
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [limited, setLimited] = useState(false);

  useEffect(() => {
    log.current.scrollTop = log.current.scrollHeight;
  }, [messages, busy]);

  function publicAnswer(question) {
    if (/who is (he|suyash)|about (him|suyash)|introduce|^hi$|^hello$/i.test(question)) {
      return general.name + ' · ' + general.title + ' · ' + general.location;
    }
    if (/contact|email|reach|hire/i.test(question)) return 'You can reach Suyash at ' + general.email + '.';
    if (/project|portfolio|built/i.test(question)) return projects.slice(0, 3).map(p => p.title + ' — ' + p.description).join('\n\n');
    if (/experience|career|job|work/i.test(question)) return experience.map(job => job.position + ' at ' + job.company).join('\n');
    if (/skill|stack|technology|expertise/i.test(question)) return general.specializations?.join(' · ') || general.summary;
    return 'Live chat is unavailable. Choose a topic below for a quick answer, or email ' + general.email + '.';
  }

  async function send(text) {
    const question = text.trim();
    if (!question || busy) return;
    input.current.value = '';
    input.current.focus();
    setMessages(prev => [...prev, { question }]);
    setBusy(true);
    let answer;
    try {
      if (!topics.includes(question)) {
        const { data } = await axios.post(apiUrl + '/api/chatbot/chat',
          { message: question, sessionId, userIP: 'web-client' }, { timeout: 10000 });
        if (data.fallback || !data.success || typeof data.response !== 'string') throw new Error();
        setLimited(false); answer = data.response;
      }
    } catch {
      setLimited(true);
    } finally {
      setMessages(prev => [...prev, { answer: answer || publicAnswer(question) }]);
      setBusy(false);
    }
  }

  return (
    <>
      <button className="fox-launch" aria-label="Open AI assistant" aria-haspopup="dialog"
        onClick={() => dialog.current.showModal()}>
        <img src="/fox.svg" alt="" width="44" height="40" />
        <span>Ask AI</span><Sparkles size={15} aria-hidden="true" />
      </button>
      <dialog ref={dialog} aria-labelledby="fox-heading" className="fox-chat bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
        onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}>
        <div className="flex flex-col h-full">
          <div className="flex items-center gap-3 p-4 bg-gray-950 text-white">
            <img src="/fox.svg" alt="" width="46" height="42" />
            <div className="flex-1">
              <h2 id="fox-heading" className="font-semibold">Suyash’s AI assistant</h2>
              <p className="text-xs text-blue-200">{limited ? 'AI offline · Quick answers available' : 'Portfolio chat'}</p>
            </div>
            <button aria-label="Close chat" className="p-2 rounded-full hover:bg-gray-700" onClick={() => dialog.current.close()}><X size={20} /></button>
          </div>
          <div role="log" aria-label="Conversation" ref={log} className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-3 text-sm leading-relaxed">
            <p>Hi! What would you like to know about Suyash?</p>
            {messages.map(({question, answer}, index) => (
              <p key={index} className={'rounded-2xl px-4 py-3 whitespace-pre-line break-words ' +
                (question ? 'ml-auto w-fit bg-blue-700 text-white' : 'bg-gray-100 dark:bg-gray-800')}>
                {question || answer}
              </p>
            ))}
            {busy && <p>Thinking…</p>}
          </div>
          <div className="flex flex-wrap gap-1 px-3">
            {topics.map(topic => <button key={topic} disabled={busy} onClick={() => send(topic)}
              className="rounded-full border border-blue-300 text-blue-700 dark:text-blue-200 hover:bg-blue-50 dark:hover:bg-gray-800 px-2 py-2 text-xs">{topic}</button>)}
          </div>
          <form className="flex gap-2 p-3" onSubmit={e => { e.preventDefault(); send(input.current.value); }}>
            <input ref={input} aria-label="Your question" placeholder="Ask about Suyash…" maxLength={500} required
              className="min-w-0 flex-1 rounded-xl p-3 bg-gray-100 dark:bg-gray-800" />
            <button aria-label="Send question" disabled={busy} className="rounded-xl bg-blue-700 text-white px-4 disabled:opacity-50"><Send size={18} /></button>
          </form>
        </div>
      </dialog>
    </>
  );
}
