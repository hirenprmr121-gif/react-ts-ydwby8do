import * as React from 'react';
import './style.css';

import { useState, useEffect, useCallback } from 'react';

const HABITS_KEY = 'habit_tracker_habits_v2';
const LOGS_KEY = 'habit_tracker_logs_v2';

const ICONS = [
  '💪',
  '📚',
  '🧘',
  '🏃',
  '💧',
  '🥗',
  '😴',
  '✍️',
  '🎯',
  '🌿',
  '🧠',
  '🎵',
];
const COLORS = [
  '#FF6B6B',
  '#FF9F43',
  '#FECA57',
  '#48DBFB',
  '#1DD1A1',
  '#54A0FF',
  '#5F27CD',
  '#FF6B81',
  '#00D2D3',
  '#01CBC6',
];
const FREQUENCIES = ['Daily', 'Weekdays', 'Weekends', 'Weekly'];

function getTodayStr() {
  return new Date().toISOString().split('T')[0];
}

function getLast7Days() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });
}

function getLast30Days() {
  return Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    return d.toISOString().split('T')[0];
  });
}

function computeStreak(logs, habitId) {
  const today = getTodayStr();
  let current = 0,
    longest = 0,
    temp = 0;
  const allDays = [];
  const d = new Date();
  for (let i = 0; i < 365; i++) {
    allDays.unshift(d.toISOString().split('T')[0]);
    d.setDate(d.getDate() - 1);
  }
  for (let i = allDays.length - 1; i >= 0; i--) {
    const done = logs[habitId]?.[allDays[i]];
    if (done) {
      temp++;
      if (temp > longest) longest = temp;
      if (i === allDays.length - 1 || allDays[i + 1] === today) current = temp;
    } else {
      if (allDays[i] < today) temp = 0;
    }
  }
  return { current, longest };
}

function getCompletionRate(logs, habitId, days) {
  const completed = days.filter((d) => logs[habitId]?.[d]).length;
  return days.length ? Math.round((completed / days.length) * 100) : 0;
}

// ── Mini Components ─────────────────────────────────────────────────────────

function StreakFlame({ count }) {
  return (
    <span
      style={{
        fontSize: 13,
        fontWeight: 700,
        color: count > 0 ? '#FF6B35' : '#555',
      }}
    >
      🔥 {count}
    </span>
  );
}

function CircleProgress({ pct, size = 44, color = '#48DBFB', children }) {
  const r = (size - 6) / 2;
  const circ = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="#1e2030"
        strokeWidth={5}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={5}
        strokeDasharray={circ}
        strokeDashoffset={circ - (circ * pct) / 100}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 0.6s ease' }}
      />
      <text
        x={size / 2}
        y={size / 2 + 1}
        textAnchor="middle"
        dominantBaseline="middle"
        fill="#fff"
        fontSize={10}
        fontWeight={700}
        style={{
          transform: 'rotate(90deg)',
          transformOrigin: `${size / 2}px ${size / 2}px`,
        }}
      >
        {children}
      </text>
    </svg>
  );
}

function MiniWeekDots({ logs, habitId }) {
  const days = getLast7Days();
  const labels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  return (
    <div style={{ display: 'flex', gap: 4, marginTop: 6 }}>
      {days.map((d, i) => (
        <div
          key={d}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              background: logs[habitId]?.[d] ? '#48DBFB' : '#1e2030',
              border: '1.5px solid #2a2d42',
            }}
          />
          <span style={{ fontSize: 8, color: '#444', fontFamily: 'monospace' }}>
            {
              labels[
                new Date(d + 'T00:00:00').getDay() === 0
                  ? 6
                  : new Date(d + 'T00:00:00').getDay() - 1
              ]
            }
          </span>
        </div>
      ))}
    </div>
  );
}

// ── Screens ──────────────────────────────────────────────────────────────────

function HomeScreen({ habits, logs, onToggle, onAddHabit }) {
  const today = getTodayStr();
  const completed = habits.filter((h) => logs[h.id]?.[today]).length;
  const total = habits.length;
  const pct = total ? Math.round((completed / total) * 100) : 0;

  return (
    <div style={{ padding: '0 0 80px' }}>
      {/* Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0f1120 0%, #1a1d35 100%)',
          padding: '28px 20px 20px',
          borderBottom: '1px solid #1e2135',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
          }}
        >
          <div>
            <p
              style={{
                color: '#4a5080',
                fontSize: 12,
                margin: 0,
                letterSpacing: 1,
                textTransform: 'uppercase',
              }}
            >
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              })}
            </p>
            <h2
              style={{
                color: '#fff',
                fontSize: 22,
                margin: '4px 0 0',
                fontFamily: "'Syne', sans-serif",
                fontWeight: 800,
              }}
            >
              Today's Habits
            </h2>
          </div>
          <CircleProgress pct={pct} size={52} color="#48DBFB">
            {pct}%
          </CircleProgress>
        </div>
        <div
          style={{
            marginTop: 14,
            background: '#1e2135',
            borderRadius: 8,
            height: 6,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              borderRadius: 8,
              background: 'linear-gradient(90deg, #48DBFB, #1DD1A1)',
              width: `${pct}%`,
              transition: 'width 0.6s ease',
            }}
          />
        </div>
        <p style={{ color: '#4a5080', fontSize: 12, marginTop: 6 }}>
          {completed} of {total} completed
        </p>
      </div>

      {/* Habit Cards */}
      <div style={{ padding: '16px 16px 0' }}>
        {habits.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '60px 20px',
              color: '#4a5080',
            }}
          >
            <div style={{ fontSize: 48 }}>🌱</div>
            <p style={{ marginTop: 12, fontSize: 15 }}>
              No habits yet.
              <br />
              Start building your streak!
            </p>
          </div>
        ) : (
          habits.map((h) => {
            const done = !!logs[h.id]?.[today];
            const { current } = computeStreak(logs, h.id);
            const rate = getCompletionRate(logs, h.id, getLast7Days());
            return (
              <div
                key={h.id}
                style={{
                  background: done
                    ? `linear-gradient(135deg, ${h.color}22, ${h.color}11)`
                    : 'linear-gradient(135deg, #12142280, #0d0f1e80)',
                  border: `1.5px solid ${done ? h.color + '55' : '#1e2135'}`,
                  borderRadius: 16,
                  padding: '14px 16px',
                  marginBottom: 12,
                  transition: 'all 0.3s ease',
                  backdropFilter: 'blur(10px)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <button
                    onClick={() => onToggle(h.id)}
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: 14,
                      background: done ? h.color : '#1e2135',
                      border: `2px solid ${done ? h.color : '#2a2d42'}`,
                      cursor: 'pointer',
                      fontSize: 20,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.25s ease',
                      transform: done ? 'scale(1.05)' : 'scale(1)',
                    }}
                  >
                    {done ? '✓' : h.icon}
                  </button>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span
                        style={{
                          color: done ? '#fff' : '#ccc',
                          fontWeight: 700,
                          fontSize: 15,
                          fontFamily: "'Syne', sans-serif",
                          textDecoration: done ? 'line-through' : 'none',
                          textDecorationColor: '#555',
                        }}
                      >
                        {h.name}
                      </span>
                      <StreakFlame count={current} />
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        marginTop: 2,
                      }}
                    >
                      <span style={{ color: '#4a5080', fontSize: 11 }}>
                        {h.frequency}
                      </span>
                      <span style={{ color: '#2a2d42' }}>·</span>
                      <span style={{ color: '#4a5080', fontSize: 11 }}>
                        {rate}% this week
                      </span>
                    </div>
                    <MiniWeekDots logs={logs} habitId={h.id} />
                  </div>
                </div>
              </div>
            );
          })
        )}

        <button
          onClick={onAddHabit}
          style={{
            width: '100%',
            padding: '14px',
            borderRadius: 14,
            background: 'transparent',
            border: '1.5px dashed #2a2d42',
            color: '#4a5080',
            fontSize: 14,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            fontFamily: "'Syne', sans-serif",
            fontWeight: 600,
            transition: 'all 0.2s',
          }}
          onMouseOver={(e) => (e.currentTarget.style.borderColor = '#48DBFB')}
          onMouseOut={(e) => (e.currentTarget.style.borderColor = '#2a2d42')}
        >
          <span style={{ fontSize: 18 }}>+</span> Add New Habit
        </button>
      </div>
    </div>
  );
}

function CreateHabitScreen({ onSave, onBack, editHabit = null }) {
  const [name, setName] = useState(editHabit?.name || '');
  const [icon, setIcon] = useState(editHabit?.icon || ICONS[0]);
  const [color, setColor] = useState(editHabit?.color || COLORS[0]);
  const [frequency, setFrequency] = useState(editHabit?.frequency || 'Daily');
  const [reminder, setReminder] = useState(editHabit?.reminder || '08:00');
  const [stack, setStack] = useState(editHabit?.stack || '');

  const handleSave = () => {
    if (!name.trim()) return;
    onSave({ name: name.trim(), icon, color, frequency, reminder, stack });
  };

  return (
    <div style={{ padding: '24px 20px 80px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          marginBottom: 24,
        }}
      >
        <button
          onClick={onBack}
          style={{
            background: '#1e2135',
            border: 'none',
            color: '#fff',
            borderRadius: 10,
            width: 36,
            height: 36,
            cursor: 'pointer',
            fontSize: 16,
          }}
        >
          ←
        </button>
        <h2
          style={{
            color: '#fff',
            margin: 0,
            fontFamily: "'Syne', sans-serif",
            fontWeight: 800,
            fontSize: 20,
          }}
        >
          {editHabit ? 'Edit Habit' : 'New Habit'}
        </h2>
      </div>

      {/* Preview Card */}
      <div
        style={{
          background: `linear-gradient(135deg, ${color}33, ${color}11)`,
          border: `1.5px solid ${color}55`,
          borderRadius: 16,
          padding: '16px',
          marginBottom: 24,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: 14,
            background: color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 24,
          }}
        >
          {icon}
        </div>
        <div>
          <div
            style={{
              color: '#fff',
              fontWeight: 700,
              fontFamily: "'Syne', sans-serif",
              fontSize: 16,
            }}
          >
            {name || 'Habit Name'}
          </div>
          <div style={{ color: '#4a5080', fontSize: 12, marginTop: 2 }}>
            {frequency} · Reminder {reminder}
          </div>
        </div>
      </div>

      <Label>Habit Name</Label>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="e.g. Morning Run"
        style={inputStyle}
      />

      <Label>Icon</Label>
      <div
        style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}
      >
        {ICONS.map((ic) => (
          <button
            key={ic}
            onClick={() => setIcon(ic)}
            style={{
              width: 42,
              height: 42,
              borderRadius: 10,
              fontSize: 20,
              cursor: 'pointer',
              background: icon === ic ? color : '#1e2135',
              border: `2px solid ${icon === ic ? color : '#2a2d42'}`,
              transition: 'all 0.2s',
            }}
          >
            {ic}
          </button>
        ))}
      </div>

      <Label>Color</Label>
      <div
        style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}
      >
        {COLORS.map((c) => (
          <button
            key={c}
            onClick={() => setColor(c)}
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: c,
              cursor: 'pointer',
              border: color === c ? `3px solid #fff` : '3px solid transparent',
              transition: 'all 0.2s',
            }}
          />
        ))}
      </div>

      <Label>Frequency</Label>
      <div
        style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}
      >
        {FREQUENCIES.map((f) => (
          <button
            key={f}
            onClick={() => setFrequency(f)}
            style={{
              padding: '8px 16px',
              borderRadius: 10,
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: 600,
              background: frequency === f ? color : '#1e2135',
              border: `1.5px solid ${frequency === f ? color : '#2a2d42'}`,
              color: '#fff',
              transition: 'all 0.2s',
            }}
          >
            {f}
          </button>
        ))}
      </div>

      <Label>Reminder Time</Label>
      <input
        type="time"
        value={reminder}
        onChange={(e) => setReminder(e.target.value)}
        style={inputStyle}
      />

      <Label>Habit Stacking (optional)</Label>
      <input
        value={stack}
        onChange={(e) => setStack(e.target.value)}
        placeholder="After I... I will do this habit"
        style={inputStyle}
      />

      <button
        onClick={handleSave}
        style={{
          width: '100%',
          padding: '16px',
          borderRadius: 14,
          marginTop: 8,
          background: `linear-gradient(135deg, ${color}, ${color}bb)`,
          border: 'none',
          color: '#fff',
          fontSize: 16,
          fontWeight: 700,
          fontFamily: "'Syne', sans-serif",
          cursor: 'pointer',
          boxShadow: `0 8px 24px ${color}44`,
        }}
      >
        {editHabit ? 'Save Changes' : 'Create Habit 🚀'}
      </button>
    </div>
  );
}

function AnalyticsScreen({ habits, logs }) {
  const [range, setRange] = useState('week');
  const days = range === 'week' ? getLast7Days() : getLast30Days();
  const dayLabels = days.map((d) => {
    const dt = new Date(d + 'T00:00:00');
    return range === 'week'
      ? ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][dt.getDay()]
      : dt.getDate();
  });

  const totalPerDay = days.map(
    (d) => habits.filter((h) => logs[h.id]?.[d]).length
  );
  const maxVal = Math.max(...totalPerDay, 1);

  return (
    <div style={{ padding: '24px 20px 80px' }}>
      <h2
        style={{
          color: '#fff',
          fontFamily: "'Syne', sans-serif",
          fontWeight: 800,
          fontSize: 20,
          marginBottom: 20,
        }}
      >
        Analytics 📊
      </h2>

      {/* Range toggle */}
      <div
        style={{
          display: 'flex',
          gap: 8,
          marginBottom: 24,
          background: '#1e2135',
          borderRadius: 12,
          padding: 4,
        }}
      >
        {['week', 'month'].map((r) => (
          <button
            key={r}
            onClick={() => setRange(r)}
            style={{
              flex: 1,
              padding: '8px',
              borderRadius: 8,
              cursor: 'pointer',
              fontWeight: 700,
              background: range === r ? '#48DBFB' : 'transparent',
              border: 'none',
              color: range === r ? '#000' : '#4a5080',
              fontSize: 13,
              transition: 'all 0.2s',
              fontFamily: "'Syne', sans-serif",
            }}
          >
            {r === 'week' ? '7 Days' : '30 Days'}
          </button>
        ))}
      </div>

      {/* Bar Chart */}
      <div
        style={{
          background: '#0d0f1e',
          borderRadius: 16,
          padding: '16px',
          marginBottom: 20,
        }}
      >
        <p
          style={{
            color: '#4a5080',
            fontSize: 12,
            margin: '0 0 12px',
            textTransform: 'uppercase',
            letterSpacing: 1,
          }}
        >
          Completions Per Day
        </p>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            gap: range === 'week' ? 10 : 4,
            height: 80,
          }}
        >
          {totalPerDay.map((val, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <div
                style={{
                  width: '100%',
                  borderRadius: '4px 4px 0 0',
                  height: `${(val / maxVal) * 70}px`,
                  background:
                    val > 0
                      ? 'linear-gradient(180deg, #48DBFB, #1DD1A1)'
                      : '#1e2135',
                  minHeight: 4,
                  transition: 'height 0.4s ease',
                }}
              />
              <span
                style={{
                  color: '#3a3f60',
                  fontSize: range === 'week' ? 10 : 8,
                }}
              >
                {dayLabels[i]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Per-Habit Stats */}
      <p
        style={{
          color: '#4a5080',
          fontSize: 12,
          textTransform: 'uppercase',
          letterSpacing: 1,
          marginBottom: 12,
        }}
      >
        Per Habit
      </p>
      {habits.map((h) => {
        const { current, longest } = computeStreak(logs, h.id);
        const rate = getCompletionRate(logs, h.id, days);
        return (
          <div
            key={h.id}
            style={{
              background: '#0d0f1e',
              borderRadius: 14,
              padding: '14px 16px',
              marginBottom: 10,
              border: '1.5px solid #1e2135',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                marginBottom: 10,
              }}
            >
              <span style={{ fontSize: 20 }}>{h.icon}</span>
              <span
                style={{
                  color: '#fff',
                  fontWeight: 700,
                  fontFamily: "'Syne', sans-serif",
                  flex: 1,
                }}
              >
                {h.name}
              </span>
              <span style={{ color: '#4a5080', fontSize: 12 }}>{rate}%</span>
            </div>
            <div style={{ display: 'flex', gap: 16 }}>
              <Stat label="Current Streak" value={`🔥 ${current}`} />
              <Stat label="Longest Streak" value={`⭐ ${longest}`} />
              <Stat label="Completion" value={`${rate}%`} color={h.color} />
            </div>
            {/* Rate bar */}
            <div
              style={{
                marginTop: 10,
                background: '#1e2135',
                borderRadius: 6,
                height: 5,
              }}
            >
              <div
                style={{
                  height: '100%',
                  borderRadius: 6,
                  background: `linear-gradient(90deg, ${h.color}, ${h.color}88)`,
                  width: `${rate}%`,
                  transition: 'width 0.5s ease',
                }}
              />
            </div>
          </div>
        );
      })}

      {habits.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px', color: '#4a5080' }}>
          <div style={{ fontSize: 40 }}>📈</div>
          <p>Create habits to see analytics.</p>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, color }) {
  return (
    <div style={{ flex: 1 }}>
      <div style={{ color: color || '#fff', fontWeight: 700, fontSize: 13 }}>
        {value}
      </div>
      <div style={{ color: '#3a3f60', fontSize: 10, marginTop: 2 }}>
        {label}
      </div>
    </div>
  );
}

const inputStyle = {
  width: '100%',
  padding: '12px 14px',
  borderRadius: 10,
  background: '#1e2135',
  border: '1.5px solid #2a2d42',
  color: '#fff',
  fontSize: 14,
  outline: 'none',
  marginBottom: 16,
  boxSizing: 'border-box',
  fontFamily: 'inherit',
};

function Label({ children }) {
  return (
    <p
      style={{
        color: '#4a5080',
        fontSize: 12,
        margin: '0 0 8px',
        textTransform: 'uppercase',
        letterSpacing: 1,
      }}
    >
      {children}
    </p>
  );
}

// ── Main App ─────────────────────────────────────────────────────────────────

export default function HabitTracker() {
  const [habits, setHabits] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(HABITS_KEY)) || [];
    } catch {
      return [];
    }
  });
  const [logs, setLogs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(LOGS_KEY)) || {};
    } catch {
      return {};
    }
  });
  const [screen, setScreen] = useState('home'); // home | create | analytics | edit
  const [editHabit, setEditHabit] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(HABITS_KEY, JSON.stringify(habits));
    } catch {}
  }, [habits]);
  useEffect(() => {
    try {
      localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
    } catch {}
  }, [logs]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const handleToggle = useCallback((id) => {
    const today = getTodayStr();
    setLogs((prev) => {
      const updated = {
        ...prev,
        [id]: { ...(prev[id] || {}), [today]: !prev[id]?.[today] },
      };
      return updated;
    });
  }, []);

  const handleSaveHabit = (data) => {
    if (editHabit) {
      setHabits((prev) =>
        prev.map((h) => (h.id === editHabit.id ? { ...h, ...data } : h))
      );
      showToast('Habit updated ✅');
    } else {
      const newHabit = { ...data, id: Date.now().toString() };
      setHabits((prev) => [...prev, newHabit]);
      showToast('Habit created 🚀');
    }
    setEditHabit(null);
    setScreen('home');
  };

  const today = getTodayStr();
  const completedToday = habits.filter((h) => logs[h.id]?.[today]).length;

  return (
    <div
      style={{
        background: '#080a12',
        minHeight: '100vh',
        maxWidth: 390,
        margin: '0 auto',
        position: 'relative',
        fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif",
        color: '#fff',
        overflowX: 'hidden',
      }}
    >
      {/* Google Fonts */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600&display=swap');
        * { box-sizing: border-box; }
        input[type="time"]::-webkit-calendar-picker-indicator { filter: invert(1); }
        ::-webkit-scrollbar { width: 0; }
        button:active { transform: scale(0.96) !important; }
      `}</style>

      {/* Toast */}
      {toast && (
        <div
          style={{
            position: 'fixed',
            top: 16,
            left: '50%',
            transform: 'translateX(-50%)',
            background: '#1DD1A1',
            color: '#000',
            padding: '10px 20px',
            borderRadius: 100,
            fontSize: 13,
            fontWeight: 700,
            zIndex: 999,
            animation: 'fadeIn 0.2s ease',
            boxShadow: '0 4px 20px #1DD1A188',
          }}
        >
          {toast}
        </div>
      )}

      {/* Screens */}
      <div style={{ overflowY: 'auto', maxHeight: 'calc(100vh - 64px)' }}>
        {screen === 'home' && (
          <HomeScreen
            habits={habits}
            logs={logs}
            onToggle={handleToggle}
            onAddHabit={() => setScreen('create')}
          />
        )}
        {(screen === 'create' || screen === 'edit') && (
          <CreateHabitScreen
            editHabit={editHabit}
            onSave={handleSaveHabit}
            onBack={() => {
              setEditHabit(null);
              setScreen('home');
            }}
          />
        )}
        {screen === 'analytics' && (
          <AnalyticsScreen habits={habits} logs={logs} />
        )}
      </div>

      {/* Bottom Nav */}
      <div
        style={{
          position: 'fixed',
          bottom: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '100%',
          maxWidth: 390,
          background: 'rgba(8, 10, 18, 0.95)',
          borderTop: '1px solid #1e2135',
          display: 'flex',
          padding: '10px 0 16px',
          backdropFilter: 'blur(20px)',
        }}
      >
        {[
          { id: 'home', icon: '🏠', label: 'Today' },
          { id: 'create', icon: '＋', label: 'Add' },
          { id: 'analytics', icon: '📊', label: 'Stats' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setEditHabit(null);
              setScreen(tab.id);
            }}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 3,
              transition: 'all 0.2s',
            }}
          >
            <span
              style={{
                fontSize: tab.id === 'create' ? 22 : 18,
                background:
                  screen === tab.id
                    ? tab.id === 'create'
                      ? 'linear-gradient(135deg, #48DBFB, #1DD1A1)'
                      : 'none'
                    : 'none',
                WebkitBackgroundClip:
                  screen === tab.id && tab.id === 'create' ? 'text' : 'initial',
                WebkitTextFillColor:
                  screen === tab.id && tab.id === 'create'
                    ? 'transparent'
                    : 'initial',
                filter:
                  screen === tab.id ? 'none' : 'grayscale(1) opacity(0.4)',
                transition: 'all 0.2s',
              }}
            >
              {tab.icon}
            </span>
            <span
              style={{
                fontSize: 10,
                fontWeight: 700,
                color: screen === tab.id ? '#48DBFB' : '#3a3f60',
                fontFamily: "'Syne', sans-serif",
              }}
            >
              {tab.label}
            </span>
          </button>
        ))}
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateX(-50%) translateY(-8px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }
      `}</style>
    </div>
  );
}
