import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ChromeStudy } from './metal.js';
import './style.css';

const links = [
  { title: 'Telegram', detail: 'Заметки, релизы и то, что не вошло в релизы.', handle: '@wanted4o4', href: 'https://t.me/wanted4o4', icon: 'telegram' },
  { title: 'Sweetie Voice', detail: 'Приватные голосовые комнаты для друзей.', handle: 'Мой проект', href: 'https://sweetie-voice.vercel.app/', icon: 'sound' },
];

function Logo({ small = false }) {
  return <img className={small ? 'logo logo--small' : 'hero-avatar'} src="/avatar.png" width={small ? 36 : 132} height={small ? 36 : 132} alt={small ? '' : 'Маска Wanted 404'} />;
}

function Icon({ name }) {
  if (name === 'telegram') return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 11.5 20.5 4l-3.1 16-5.7-4.9-3.1 3.2-.5-5.1L3 11.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/><path d="m8.1 13.2 8.7-5.7-5.1 7.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 10v4m4-8v12m4-15v18m4-15v12m4-8v4" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round"/></svg>;
}

function Metal() {
  const panel = useRef(null);
  const scene = useRef(null);
  const [enabled, setEnabled] = useState(false);
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const study = ChromeStudy(panel.current);
    if (!study) return;
    scene.current = study;
    setEnabled(true);
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onPreference = (e) => setPaused(e.matches);
    media.addEventListener('change', onPreference);
    return () => { media.removeEventListener('change', onPreference); study.destroy(); };
  }, []);
  useEffect(() => { scene.current?.pause(paused); }, [paused, enabled]);
  return <figure className={'metal' + (enabled ? ' metal--rendered' : '')} ref={panel}>
    <div className="metal__fallback" aria-hidden="true"><i /><i /><i /></div>
    <canvas className="metal__surface" aria-hidden="true" />
    <div className="metal__grain" aria-hidden="true" />
    <figcaption className="metal__caption mono"><span>01 / LIQUID METAL</span></figcaption>
    <div className="metal__avatar"><Logo /></div>
    <div className="metal__bottom mono">
      <span>WANTED<span className="metal__divider">/</span>404</span>
      {enabled && <button className="motion" type="button" onClick={() => setPaused(!paused)} aria-label={paused ? 'Запустить анимацию' : 'Приостановить анимацию'}>
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">{paused ? <path d="m9 6 9 6-9 6Z" fill="currentColor" /> : <path d="M9 7v10m6-10v10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />}</svg>
      </button>}
    </div>
  </figure>;
}

function App() {
  return <div className="site">
    <a className="skip" href="#main">К содержанию</a>
    <header className="header"><span className="header__brand mono"><Logo small /> WANTED<span className="word-divider">/</span>404</span><span className="header__kind mono">ЛИЧНАЯ СТРАНИЦА</span></header>
    <main id="main">
      <div className="hero">
        <section className="hero__copy" aria-labelledby="name">
          <p className="section-index mono"><span aria-hidden="true"></span>01 / ОБО МНЕ</p>
          <h1 id="name">Wanted<span>404</span></h1>
          <p className="lede">Делаю приложения, сайты, ботов и игры.</p>
          <p className="bio">Днём работаю фронтенд-разработчиком. В остальное время собираю свои проекты и делюсь тем, что получается. Иногда вайбкожу. Баги чиню сам.</p>
        </section>
        <Metal />
      </div>
      <section className="links" aria-labelledby="links">
        <div className="links__header"><h2 id="links" className="mono">02 / ССЫЛКИ</h2></div>
        <div className="links__rows">{links.map(({ title, detail, handle, href, icon }, i) =>
          <a className="link" key={title} href={href}>
            <span className="link__icon"><Icon name={icon} /></span>
            <span className="link__copy"><strong>{title}</strong><span>{detail}</span></span>
            <span className="link__handle mono">{handle}</span>
            <svg className="link__arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 18 18 6M8 6h10v10" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </a>
        )}</div>
      </section>
    </main>
    <footer className="footer mono"><span>WANTED / 404</span><span>ПРОЕКТЫ В ПРОЦЕССЕ<span className="blink" aria-hidden="true"></span></span></footer>
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
