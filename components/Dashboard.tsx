
import React from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell
} from 'recharts';
import { Zap, Clock, Trophy, Target, ChevronRight } from 'lucide-react';
import { StudySession, SubjectMastery } from '../types';

const data = [
  { name: 'Mon', hours: 2.5 },
  { name: 'Tue', hours: 4.2 },
  { name: 'Wed', hours: 3.8 },
  { name: 'Thu', hours: 5.1 },
  { name: 'Fri', hours: 2.9 },
  { name: 'Sat', hours: 6.4 },
  { name: 'Sun', hours: 3.1 },
];

const masteries: SubjectMastery[] = [
  { subject: 'Advanced Math', level: 'Intermediate', percentage: 65 },
  { subject: 'World History', level: 'Expert', percentage: 92 },
  { subject: 'Molecular Biology', level: 'Beginner', percentage: 28 },
  { subject: 'Computer Science', level: 'Advanced', percentage: 84 },
];

const Dashboard: React.FC = () => {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-heading font-bold">Good morning!</h2>
          <p className="text-[var(--text-dim)]">You've reached 85% of your weekly study goal. Keep pushing!</p>
        </div>
        <button className="bg-[var(--accent-primary)] text-white px-6 py-3 rounded-2xl font-semibold shadow-lg hover:opacity-90 transition-all flex items-center gap-2">
          Start Session <ChevronRight size={18} />
        </button>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { icon: <Zap className="text-amber-500" />, label: 'Study Streak', value: '12 Days', sub: 'Top 5% of users' },
          { icon: <Clock className="text-blue-500" />, label: 'Focus Hours', value: '28.5 hrs', sub: 'This week' },
          { icon: <Trophy className="text-emerald-500" />, label: 'Milestones', value: '14 Earned', sub: '2 new this month' },
          { icon: <Target className="text-rose-500" />, label: 'Daily Goal', value: '85%', sub: '3.4 / 4 hours' },
        ].map((stat, i) => (
          <div key={i} className="bg-[var(--bg-card)] p-6 rounded-3xl border border-[var(--border)] shadow-sm">
            <div className="flex items-center gap-4 mb-3">
              <div className="p-3 bg-gray-50 rounded-2xl">{stat.icon}</div>
              <span className="text-sm font-medium text-[var(--text-dim)]">{stat.label}</span>
            </div>
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-xs text-[var(--text-dim)] mt-1">{stat.sub}</p>
          </div>
        ))}
      </div>

      {/* Main Stats Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Line Chart: Study Hours */}
        <div className="bg-[var(--bg-card)] p-8 rounded-3xl border border-[var(--border)] shadow-sm">
          <h3 className="text-xl font-heading font-bold mb-6">Study Activity</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} 
                />
                <Line 
                  type="monotone" 
                  dataKey="hours" 
                  stroke="var(--accent-primary)" 
                  strokeWidth={4} 
                  dot={{ r: 6, fill: 'var(--accent-primary)', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Mastery Grid */}
        <div className="bg-[var(--bg-card)] p-8 rounded-3xl border border-[var(--border)] shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-heading font-bold">Subject Mastery</h3>
            <button className="text-sm text-[var(--accent-primary)] font-semibold">View All</button>
          </div>
          <div className="space-y-6">
            {masteries.map((m) => (
              <div key={m.subject}>
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium">{m.subject}</span>
                  <span className="text-xs font-bold text-[var(--accent-primary)] bg-indigo-50 px-2 py-1 rounded-full uppercase tracking-wider">{m.level}</span>
                </div>
                <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[var(--accent-primary)] transition-all duration-1000" 
                    style={{ width: `${m.percentage}%` }}
                  />
                </div>
                <div className="flex justify-end mt-1">
                  <span className="text-[10px] text-[var(--text-dim)]">{m.percentage}% to Master</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
