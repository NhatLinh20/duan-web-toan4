import React from 'react';
import { Users, BookOpen, GraduationCap, TrendingUp, Clock } from 'lucide-react';

const AdminDashboard = () => {
  const stats = [
    { label: 'Tổng người dùng', value: '1,284', icon: Users, color: 'bg-blue-500', trend: '+12%' },
    { label: 'Đề thi đã tạo', value: '156', icon: BookOpen, color: 'bg-emerald-500', trend: '+5%' },
    { label: 'Lượt làm bài', value: '4,892', icon: GraduationCap, color: 'bg-amber-500', trend: '+28%' },
    { label: 'Thời gian TB', value: '42m', icon: Clock, color: 'bg-purple-500', trend: '-2%' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Tổng quan hệ thống</h1>
        <p className="text-slate-500 text-sm">Chào mừng trở lại, đây là những gì đang diễn ra hôm nay.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className={`${stat.color} w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg shadow-current/20`}>
                <stat.icon size={24} />
              </div>
              <span className={`text-xs font-bold px-2 py-1 rounded-full ${stat.trend.startsWith('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                {stat.trend}
              </span>
            </div>
            <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">{stat.label}</p>
            <p className="text-3xl font-bold text-slate-800 mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm min-h-[300px] flex items-center justify-center text-slate-400 italic">
          Biểu đồ tăng trưởng (Đang phát triển...)
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-4">Hoạt động gần đây</h3>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((_, i) => (
              <div key={i} className="flex items-center gap-3 py-3 border-b border-slate-50 last:border-0">
                <div className="w-8 h-8 bg-slate-100 rounded-full" />
                <div className="flex-1">
                  <p className="text-sm text-slate-700"><span className="font-bold">Người dùng {i+1}</span> vừa hoàn thành bài thi thử THPT QG.</p>
                  <p className="text-[10px] text-slate-400">2 phút trước</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
