import { useState, useEffect } from 'react';
import { questions } from './data/questions';
import { calculateCatType, calculateDimensionPercentages, type ScoreType } from './data/catTypes';
import './App.css';

type Page = 'home' | 'test' | 'result';

function getPage(): Page {
  const hash = window.location.hash.replace('#', '');
  if (hash === 'test') return 'test';
  if (hash === 'result') return 'result';
  return 'home';
}

function setPage(page: Page) {
  window.location.hash = page;
}

function Home() {
  return (
    <div className="page home-page">
      <div className="hero-section">
        <div className="floating-cats">
          <div className="cat-icon cat-1">🐱</div>
          <div className="cat-icon cat-2">😺</div>
          <div className="cat-icon cat-3">😸</div>
          <div className="cat-icon cat-4">🐈</div>
          <div className="cat-icon cat-5">🐱</div>
        </div>
        <h1 className="title">
          <span className="title-icon">🐱</span>
          MMTI
          <span className="title-sub">猫猫性格测试</span>
        </h1>
        <p className="subtitle">
          18道题 · 找到你灵魂深处的猫<br />
          发现你性格中隐藏的喵星人特质
        </p>
        <button className="start-btn" onClick={() => setPage('test')}>
          <span className="btn-icon">🐾</span>
          开始测试
          <span className="btn-icon">🐾</span>
        </button>
        <div className="stats-row">
          <div className="stat"><span className="stat-num">16</span><span className="stat-label">种猫咪</span></div>
          <div className="stat-divider" />
          <div className="stat"><span className="stat-num">18</span><span className="stat-label">道题目</span></div>
          <div className="stat-divider" />
          <div className="stat"><span className="stat-num">5</span><span className="stat-label">分钟</span></div>
        </div>
      </div>
      <div className="features-section">
        <div className="feature-card">
          <div className="feature-icon">🎯</div>
          <h3>精准分析</h3>
          <p>基于科学性格维度，深度解析你的喵星人特质</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">😺</div>
          <h3>16种性格</h3>
          <p>从傲娇狮子猫到暖心布偶，总有一款属于你</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">💡</div>
          <h3>深度洞察</h3>
          <p>详细性格报告，发现你未知的自己</p>
        </div>
      </div>
    </div>
  );
}

function Test() {
  const [current, setCurrent] = useState(0);
  const [scores, setScores] = useState<ScoreType>({ activity: 0, social: 0, curiosity: 0, emotion: 0, territory: 0, adapt: 0 });
  const [animating, setAnimating] = useState(false);

  const q = questions[current];
  const progress = ((current) / questions.length) * 100;

  const selectOption = (scores_delta: ScoreType) => {
    if (animating) return;
    setAnimating(true);
    setScores(prev => ({
      activity: prev.activity + scores_delta.activity,
      social: prev.social + scores_delta.social,
      curiosity: prev.curiosity + scores_delta.curiosity,
      emotion: prev.emotion + scores_delta.emotion,
      territory: prev.territory + scores_delta.territory,
      adapt: prev.adapt + scores_delta.adapt,
    }));
    setTimeout(() => {
      if (current < questions.length - 1) {
        setCurrent(prev => prev + 1);
      } else {
        sessionStorage.setItem('mmbt_scores', JSON.stringify(scores));
        const newScores = {
          activity: scores.activity + scores_delta.activity,
          social: scores.social + scores_delta.social,
          curiosity: scores.curiosity + scores_delta.curiosity,
          emotion: scores.emotion + scores_delta.emotion,
          territory: scores.territory + scores_delta.territory,
          adapt: scores.adapt + scores_delta.adapt,
        };
        sessionStorage.setItem('mmbt_scores', JSON.stringify(newScores));
        setPage('result');
      }
      setAnimating(false);
    }, 300);
  };

  return (
    <div className="page test-page">
      <div className="test-header">
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="progress-text">
          <span>第 {current + 1} / {questions.length} 题</span>
          <span className="progress-dim">猫猫正在思考...</span>
        </div>
      </div>
      <div className="question-area">
        <div className="question-cat">{current % 3 === 0 ? '😺' : current % 3 === 1 ? '🐱' : '😸'}</div>
        <h2 className="question-text">{q.text}</h2>
        <div className="options-list">
          {q.options.map((opt, i) => (
            <button
              key={i}
              className={`option-btn ${animating ? 'disabled' : ''}`}
              onClick={() => selectOption(opt.scores)}
            >
              <span className="option-letter">{String.fromCharCode(65 + i)}</span>
              <span className="option-text">{opt.text}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="floating-cats-mini">
        <div className="cat-mini">🐱</div>
        <div className="cat-mini">🐈</div>
        <div className="cat-mini">😺</div>
      </div>
    </div>
  );
}

function Result() {
  const [catType, setCatType] = useState<ReturnType<typeof calculateCatType> | null>(null);
  const [percentages, setPercentages] = useState<Record<string, number>>({});
  const [scores, setScores] = useState<ScoreType | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem('mmbt_scores');
    if (stored) {
      const s: ScoreType = JSON.parse(stored);
      setScores(s);
      setCatType(calculateCatType(s));
      setPercentages(calculateDimensionPercentages(s));
    }
    setTimeout(() => setVisible(true), 100);
  }, []);

  if (!catType || !scores) {
    return <div className="page result-page"><div className="loading">正在分析你的灵魂...</div></div>;
  }

  const dimensionLabels: Record<string, string> = {
    activity: '活力充沛',
    social: '社交能力',
    curiosity: '好奇心',
    emotion: '情感丰富',
    territory: '领地意识',
    adapt: '适应能力',
  };

  return (
    <div className={`page result-page ${visible ? 'visible' : ''}`}>
      <div className="result-hero">
        <div className="result-cat-avatar">{catType.tags[0] === '高冷' ? '🦁' : catType.tags[0] === '温柔' ? '🐱' : catType.tags[0] === '霸气' ? '🐯' : '😺'}</div>
        <h1 className="result-title">你是 <span className="cat-name">{catType.name}</span></h1>
        <div className="result-tags">
          {catType.tags.map(tag => <span key={tag} className="result-tag">{tag}</span>)}
        </div>
      </div>

      <div className="result-description">
        <p>{catType.description}</p>
      </div>

      <div className="result-dimensions">
        <h3 className="section-title">📊 性格雷达</h3>
        <div className="dimension-list">
          {Object.entries(percentages).map(([key, pct]) => (
            <div key={key} className="dimension-item">
              <div className="dimension-header">
                <span className="dimension-label">{dimensionLabels[key]}</span>
                <span className="dimension-pct">{pct}%</span>
              </div>
              <div className="dimension-bar">
                <div className="dimension-fill" style={{ width: `${pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="result-sections">
        <div className="result-section">
          <h3 className="section-title">🎭 性格特点</h3>
          <ul className="result-list">
            {catType.personality.map((p, i) => <li key={i}>{p}</li>)}
          </ul>
        </div>
        <div className="result-section">
          <h3 className="section-title">💪 优势 & 短板</h3>
          <div className="strengths-weaknesses">
            <div className="strengths">
              <div className="sw-icon">✨</div>
              <div className="sw-title">优势</div>
              {catType.strengths.map((s, i) => <div key={i} className="sw-item">{s}</div>)}
            </div>
            <div className="weaknesses">
              <div className="sw-icon">🌙</div>
              <div className="sw-title">短板</div>
              {catType.weaknesses.map((w, i) => <div key={i} className="sw-item">{w}</div>)}
            </div>
          </div>
        </div>
        <div className="result-section">
          <h3 className="section-title">💝 生活方式</h3>
          <ul className="result-list">
            {catType.lifestyle.map((l, i) => <li key={i}>{l}</li>)}
          </ul>
        </div>
        <div className="result-section">
          <h3 className="section-title">💕 社交关系</h3>
          <ul className="result-list">
            {catType.relationships.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        </div>
      </div>

      <div className="result-compatibility">
        <h3 className="section-title">🔗 最佳猫伴</h3>
        <p className="compat-reason">{catType.compatibleReason}</p>
      </div>

      <div className="result-actions">
        <button className="restart-btn" onClick={() => { sessionStorage.removeItem('mmbt_scores'); setPage('home'); }}>
          🔄 重新测试
        </button>
      </div>
    </div>
  );
}

function App() {
  const [page, setPageState] = useState<Page>('home');

  useEffect(() => {
    setPageState(getPage());
    const handler = () => setPageState(getPage());
    window.addEventListener('hashchange', handler);
    return () => window.removeEventListener('hashchange', handler);
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <button className="header-logo" onClick={() => setPage('home')}>
          🐱 MMTI
        </button>
        <nav className="header-nav">
          <button onClick={() => setPage('home')} className={page === 'home' ? 'active' : ''}>首页</button>
          <button onClick={() => setPage('test')} className={page === 'test' ? 'active' : ''}>测试</button>
          <button onClick={() => setPage('result')} className={page === 'result' ? 'active' : ''}>结果</button>
        </nav>
      </header>
      <main className="app-main">
        {page === 'home' && <Home />}
        {page === 'test' && <Test />}
        {page === 'result' && <Result />}
      </main>
      <footer className="app-footer">
        <p>🐱 MMTI 猫猫性格测试 · 仅供娱乐 · {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
}

export default App;
