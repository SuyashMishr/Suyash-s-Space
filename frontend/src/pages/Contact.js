import React, { useState } from 'react';
import { ArrowUpRight, Send } from 'lucide-react';
import axios from 'axios';
import { usePortfolio, apiUrl } from '../Portfolio';
import { PageTitle } from '../components/Work';

export default function Contact() {
  const { general, offline } = usePortfolio();
  const [state, setState] = useState('idle');
  const [draft, setDraft] = useState('');
  const email = 'mailto:' + general.email;
  const submit = async event => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    setState('sending');
    setDraft('?subject=' + encodeURIComponent(form.subject) + '&body=' + encodeURIComponent(form.message));
    try {
      const { data } = await axios.post(apiUrl + '/api/contact', form, { timeout: 15000 });
      setState(data.success ? 'sent' : 'failed');
    } catch {
      setState('failed');
    }
  };
  return (
    <div className="wrap page">
      <PageTitle label="Contact">Let’s talk.</PageTitle>
      <div className="contact-grid">
        <div className="reading">
          <p className="lead">Have a project in mind or a role to discuss?</p>
          <a className="email" href={email}>{general.email} <ArrowUpRight /></a>
          <p>{general.location}</p><div className="availability"><span />{general.availability}</div>
        </div>
        {offline ? <div className="panel">
          <h2>Contact by email</h2>
          <p>The message form is temporarily unavailable. You can reach me directly by email.</p>
          <a href={email} className="button primary">Open email <ArrowUpRight /></a>
        </div> : state === 'sent' ? <div className="panel" role="status"><h2>Message received</h2><p>Thanks for getting in touch.</p></div> :
          <form onSubmit={submit} className="panel contact-form">
            <label>Name<input name="name" required minLength={2} maxLength={100} autoComplete="name" /></label>
            <label>Email<input name="email" type="email" required autoComplete="email" /></label>
            <label>Subject<input name="subject" required maxLength={200} /></label>
            <label>Message<textarea name="message" rows="5" required minLength={10} maxLength={2000} /></label>
            {state === 'failed' && <p role="alert">Your message couldn’t be confirmed. <a href={email + draft}>Open it in your email app</a> or try again.</p>}
            <button className="button primary" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send message'}<Send /></button>
          </form>}
      </div>
    </div>
  );
}
