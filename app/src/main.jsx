import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { GlassCard } from './components/liquid-glass/glass-card';
import './style.css';

const cardOptics = {
  tintColor: '#10272e',
  bendMode: 'bezel',
  bendDepth: 0.27,
  refraction: 2.35,
  zoom: 1.045,
  dispersion: 0.55,
  rimShine: 1,
  borderColor: '#e5f8ff',
  borderAlpha: 0.28,
  borderWidth: 1.1,
  frostMix: 0.38,
  saturation: 1.18,
};
const modes = { focus: ['集中', 25], short: ['小休憩', 5], long: ['長休憩', 15] };
const scenes = [
  ['lake', '夕暮れの湖'],
  ['dawn', '朝焼けの湖'],
  ['night', '月明かりの湖'],
];
const icons = {
  window: <><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M12 3v18M3 10h18"/></>,
  image: <><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="9" r="1"/><path d="m4 17 5-4 4 3 3-5 5 6"/></>,
  timer: <><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M10 2h4"/></>,
  list: <><path d="M9 6h11M9 12h11M9 18h11m-16-12h.01m-.01 6h.01m-.01 6h.01"/></>,
  play: <path d="m9 5 11 7-11 7z" fill="currentColor" stroke="none"/>,
  pause: <path d="M9 5v14m6-14v14"/>,
  reset: <><path d="M3 11a9 9 0 1 1 2.5 7M3 5v6h6"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  pin: <><path d="M19 10c0 5-7 10-7 10s-7-5-7-10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2"/></>,
};
function Icon({ name }) {
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</svg>;
}
function useStored(key, fallback) {
  const [value, setValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch { /* The current page still works when storage is unavailable. */ }
  }, [key, value]);
  return [value, setValue];
}
function newTimer(mode) {
  return { mode, remaining: modes[mode][1] * 60, deadline: null };
}
function dayKey(date) {
  return new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short' }).format(date);
}
function App() {
  const [sceneIndex, setSceneIndex] = useStored('madobe.scene', 0);
  const [days, setDays] = useStored('madobe.tasks', {});
  const [timer, setTimer] = useStored('madobe.timer', newTimer('focus'));
  const [now, setNow] = useState(Date.now);
  const [draft, setDraft] = useState('');
  const [showScenes, setShowScenes] = useState(false);
  const [scene, sceneName] = scenes[sceneIndex] ?? scenes[0];
  const date = new Date(now);
  const today = dayKey(date);
  const tasks = days[today] ?? [];
  const done = tasks.filter(task => task.done).length;
  const running = timer.deadline !== null;
  const remaining = running ? Math.max(0, Math.ceil((timer.deadline - now) / 1000)) : timer.remaining;
  const total = modes[timer.mode][1] * 60;
  const display = [Math.floor(remaining / 60), remaining % 60].map(n => String(n).padStart(2, '0')).join(':');

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (running && !remaining) setTimer(previous => ({ ...previous, remaining: 0, deadline: null }));
  }, [running, remaining, setTimer]);

  function toggleTimer() {
    const timestamp = Date.now();
    setNow(timestamp);
    if (running) {
      setTimer({ ...timer, remaining: Math.max(0, Math.ceil((timer.deadline - timestamp) / 1000)), deadline: null });
    } else {
      const seconds = remaining || total;
      setTimer({ ...timer, remaining: seconds, deadline: timestamp + seconds * 1000 });
    }
  }
  function updateTasks(change) {
    setDays(previous => ({ ...previous, [today]: change(previous[today] ?? []) }));
  }
  function addTask(event) {
    event.preventDefault();
    const name = draft.trim();
    if (!name) return;
    const task = { id: crypto.randomUUID(), name, done: false };
    updateTasks(previous => [...previous, task]);
    setDraft('');
  }

  return <div className="app" data-scene={scene}>
    <div className="landscape" aria-hidden="true">
      <img src={`${import.meta.env.BASE_URL}alpine-lake.webp`} alt="" fetchPriority="high"/>
      <div className="scene-shade"/>
    </div>
    <header className="topbar">
      <div className="brand"><span className="brand-mark"><Icon name="window"/></span><span>窓辺<small>MADOBE</small></span></div>
      <div className="wallpaper">
        <button type="button" className="scene-toggle" onClick={() => setShowScenes(!showScenes)} aria-expanded={showScenes} aria-controls="scene-menu"><Icon name="image"/> 背景を変える</button>
        <div className="scene-menu" id="scene-menu" hidden={!showScenes}>
          {scenes.map(([key, label], index) => <button key={key} type="button" aria-pressed={scene === key} onClick={() => { setSceneIndex(index); setShowScenes(false); document.querySelector('.scene-toggle').focus(); }}>{label}</button>)}
        </div>
      </div>
    </header>
    <main>
      <div className="intro">
        <time dateTime={today}>{new Intl.DateTimeFormat('ja-JP', { month: 'long', day: 'numeric', weekday: 'long' }).format(date)}</time>
        <h1>今日の窓辺</h1>
        <p>ひと息ついて、今日のひとつを始めよう。</p>
      </div>
      <div className="dashboard">
        <GlassCard className="panel rounded-madobe timer-panel" tint={0.20} blur={7} optics={cardOptics} role="region" aria-labelledby="timer-title">
          <h2 id="timer-title"><span className="heading-icon"><Icon name="timer"/></span> 集中タイマー</h2>
          <div className="modes" role="group" aria-label="タイマーのモード">
            {Object.entries(modes).map(([key, [label]]) => <button key={key} type="button" aria-pressed={timer.mode === key} onClick={() => { if (key !== timer.mode) setTimer(newTimer(key)); }}>{label}</button>)}
          </div>
          <div className="clock">
            <svg viewBox="0 0 192 192" aria-hidden="true"><circle className="track" cx="96" cy="96" r="91"/><circle className="progress" cx="96" cy="96" r="91" pathLength="100" strokeDasharray={`${remaining / total * 100} 100`}/></svg>
            <div className="clock-center"><span role="timer" aria-label="残り時間">{display}</span><small role="status">{remaining === 0 ? '終了' : running ? '計測中' : remaining === total ? '準備完了' : '一時停止中'}</small></div>
          </div>
          <div className="timer-actions">
            <button className="primary" type="button" onClick={toggleTimer}><Icon name={running ? 'pause' : 'play'}/>{running ? '一時停止' : remaining > 0 && remaining < total ? '再開' : 'スタート'}</button>
            <button className="icon-button" type="button" onClick={() => setTimer(newTimer(timer.mode))} aria-label="タイマーをリセット"><Icon name="reset"/></button>
          </div>
        </GlassCard>
        <GlassCard className="panel rounded-madobe tasks-panel" tint={0.20} blur={7} optics={cardOptics} role="region" aria-labelledby="tasks-title">
          <div className="tasks-header">
            <h2 id="tasks-title"><span className="heading-icon"><Icon name="list"/></span> 今日のタスク</h2>
            <span className="count" aria-label={`${tasks.length}件中${done}件完了`}>{done} / {tasks.length}</span>
          </div>
          <form className="task-form" onSubmit={addTask}>
            <input aria-label="新しいタスク" placeholder="新しいタスクを追加" maxLength={100} value={draft} onChange={event => setDraft(event.target.value)}/>
            <button type="submit" className="icon-button" aria-label="タスクを追加" disabled={!draft.trim()}><Icon name="plus"/></button>
          </form>
          {tasks.length ? <ul className="task-list">
            {tasks.map(task => <li key={task.id}>
              <label><input type="checkbox" checked={task.done} onChange={() => updateTasks(previous => previous.map(item => item.id === task.id ? { ...item, done: !item.done } : item))}/><span>{task.name}</span></label>
              <button type="button" className="delete" aria-label={`${task.name}を削除`} onClick={() => updateTasks(previous => previous.filter(item => item.id !== task.id))}><Icon name="close"/></button>
            </li>)}
          </ul> : <div className="empty"><Icon name="list"/><p>今日のタスクはまだありません</p></div>}
          <p className="saved">タスクはこのブラウザに保存されます</p>
        </GlassCard>
      </div>
    </main>
    <footer><Icon name="pin"/><span>{sceneName}</span></footer>
  </div>;
}
createRoot(document.getElementById('root')).render(<App/>);
