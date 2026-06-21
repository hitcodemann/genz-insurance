import { useEffect, useState } from 'react';
import { Trophy, Flame, Star, CheckCircle, HelpCircle } from 'lucide-react';
import api from '../api/client';

export default function Gamification() {
  const [challenges, setChallenges] = useState([]);
  const [badges, setBadges] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [stats, setStats] = useState(null);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [quizResult, setQuizResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('challenges');

  const fetchAll = () => {
    Promise.all([
      api.get('/gamification/challenges'),
      api.get('/gamification/badges'),
      api.get('/gamification/quizzes'),
      api.get('/gamification/stats'),
    ]).then(([c, b, q, s]) => {
      setChallenges(c.data);
      setBadges(b.data);
      setQuizzes(q.data);
      setStats(s.data);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { fetchAll(); }, []);

  const completeChallenge = async (id) => {
    try {
      const res = await api.post(`/gamification/challenges/${id}/complete`);
      alert(`Challenge completed! +${res.data.xpEarned} XP`);
      fetchAll();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to complete challenge');
    }
  };

  const startQuiz = async (id) => {
    const res = await api.get(`/gamification/quizzes/${id}`);
    setActiveQuiz(res.data);
    setAnswers(new Array(res.data.questions.length).fill(null));
    setQuizResult(null);
    setTab('quiz');
  };

  const submitQuiz = async () => {
    const res = await api.post(`/gamification/quizzes/${activeQuiz.id}/submit`, { answers });
    setQuizResult(res.data);
    fetchAll();
  };

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Gamification Hub</h1>
        <p className="text-gray-500 mt-1">Complete challenges, take quizzes, and earn badges</p>
      </div>

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="stat-card">
            <Star className="w-5 h-5 text-amber-500" />
            <span className="text-2xl font-bold">{stats.xp} XP</span>
            <span className="text-xs text-gray-500">Level {stats.level}</span>
          </div>
          <div className="stat-card">
            <Flame className="w-5 h-5 text-orange-500" />
            <span className="text-2xl font-bold">{stats.streak} days</span>
            <span className="text-xs text-gray-500">Current streak</span>
          </div>
          <div className="stat-card">
            <Trophy className="w-5 h-5 text-brand-500" />
            <span className="text-2xl font-bold">{stats.badgesEarned}</span>
            <span className="text-xs text-gray-500">Badges earned</span>
          </div>
          <div className="stat-card">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <span className="text-2xl font-bold">{stats.challengesCompleted}</span>
            <span className="text-xs text-gray-500">Challenges done</span>
          </div>
        </div>
      )}

      <div className="flex gap-2 border-b border-gray-200 dark:border-gray-800">
        {['challenges', 'quizzes', 'badges'].map((t) => (
          <button key={t} onClick={() => { setTab(t); setActiveQuiz(null); setQuizResult(null); }}
            className={`px-4 py-2.5 text-sm font-medium capitalize border-b-2 transition ${tab === t ? 'border-brand-500 text-brand-600' : 'border-transparent text-gray-500'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'challenges' && (
        <div className="grid md:grid-cols-2 gap-4">
          {challenges.map((c) => (
            <div key={c.id} className={`card p-5 ${c.completed ? 'opacity-60' : ''}`}>
              <div className="flex items-start justify-between mb-2">
                <span className={`badge-pill ${c.challenge_type === 'daily' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>{c.challenge_type}</span>
                <span className="text-sm font-semibold text-amber-600">+{c.xp_reward} XP</span>
              </div>
              <h3 className="font-semibold mb-1">{c.title}</h3>
              <p className="text-sm text-gray-500 mb-3">{c.description}</p>
              {c.completed ? (
                <span className="flex items-center gap-1 text-sm text-green-600"><CheckCircle className="w-4 h-4" /> Completed today</span>
              ) : (
                <button onClick={() => completeChallenge(c.id)} className="btn-primary text-sm">Complete Challenge</button>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'quizzes' && !activeQuiz && (
        <div className="grid md:grid-cols-2 gap-4">
          {quizzes.map((q) => (
            <div key={q.id} className="card p-5">
              <div className="flex items-center gap-2 mb-2">
                <HelpCircle className="w-5 h-5 text-brand-500" />
                <span className="text-sm font-semibold text-amber-600">+{q.xp_reward} XP</span>
              </div>
              <h3 className="font-semibold mb-1">{q.title}</h3>
              <p className="text-sm text-gray-500 mb-3">{q.description}</p>
              <p className="text-xs text-gray-400 mb-3">{q.questionCount} questions</p>
              <button onClick={() => startQuiz(q.id)} className="btn-primary text-sm">Start Quiz</button>
            </div>
          ))}
        </div>
      )}

      {tab === 'quiz' && activeQuiz && !quizResult && (
        <div className="card p-6 max-w-2xl mx-auto">
          <h2 className="text-xl font-bold mb-6">{activeQuiz.title}</h2>
          <div className="space-y-6">
            {activeQuiz.questions.map((q, qi) => (
              <div key={qi}>
                <p className="font-medium mb-3">{qi + 1}. {q.q}</p>
                <div className="space-y-2">
                  {q.options.map((opt, oi) => (
                    <button key={oi} onClick={() => { const a = [...answers]; a[qi] = oi; setAnswers(a); }}
                      className={`w-full text-left px-4 py-2.5 rounded-xl border text-sm transition ${
                        answers[qi] === oi ? 'border-brand-500 bg-brand-50 dark:bg-brand-950' : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
                      }`}>
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <button onClick={submitQuiz} disabled={answers.includes(null)} className="btn-primary mt-6 w-full">Submit Quiz</button>
        </div>
      )}

      {tab === 'quiz' && quizResult && (
        <div className="card p-8 max-w-md mx-auto text-center">
          <div className="text-5xl mb-4">{quizResult.percentage >= 80 ? '🏆' : quizResult.percentage >= 60 ? '👍' : '📚'}</div>
          <h2 className="text-2xl font-bold mb-2">{quizResult.score}/{quizResult.total} Correct</h2>
          <p className="text-gray-500 mb-2">{quizResult.percentage}% score</p>
          <p className="text-amber-600 font-semibold mb-6">+{quizResult.xpEarned} XP earned!</p>
          <button onClick={() => { setActiveQuiz(null); setQuizResult(null); setTab('quizzes'); }} className="btn-primary">Back to Quizzes</button>
        </div>
      )}

      {tab === 'badges' && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {badges.map((b) => (
            <div key={b.id} className={`card p-5 text-center ${b.earned ? '' : 'opacity-40 grayscale'}`}>
              <div className="text-4xl mb-2">{b.icon}</div>
              <h3 className="font-semibold text-sm">{b.name}</h3>
              <p className="text-xs text-gray-500 mt-1">{b.description}</p>
              {b.earned && <span className="badge-pill bg-green-100 text-green-700 mt-2">Earned</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
