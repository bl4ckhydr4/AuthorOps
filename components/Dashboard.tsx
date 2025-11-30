
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Project, ProjectType } from '../types';
import { ArrowUpRight, DollarSign, Book, Users, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// Mock Data
const recentSales = [
  { day: 'Mon', sales: 120 },
  { day: 'Tue', sales: 150 },
  { day: 'Wed', sales: 180 },
  { day: 'Thu', sales: 140 },
  { day: 'Fri', sales: 210 },
  { day: 'Sat', sales: 250 },
  { day: 'Sun', sales: 230 },
];

const royaltyData = [
  { month: 'Jan', amount: 1200 },
  { month: 'Feb', amount: 1400 },
  { month: 'Mar', amount: 1100 },
  { month: 'Apr', amount: 1800 },
  { month: 'May', amount: 2400 },
];

const projects: Project[] = [
  { id: '1', title: 'The Silent Echo', type: ProjectType.BOOK, lastUpdated: '2h ago', wordCount: 45000, status: 'Editing', coverImage: 'https://picsum.photos/100/150?random=1' },
  { id: '2', title: 'Neon Horizon', type: ProjectType.SHORT_STORY, lastUpdated: '1d ago', wordCount: 8500, status: 'Draft', coverImage: 'https://picsum.photos/100/150?random=2' },
  { id: '3', title: 'Cyber Myths Vol 1', type: ProjectType.SERIES, lastUpdated: '3d ago', wordCount: 12000, status: 'Published', coverImage: 'https://picsum.photos/100/150?random=3' },
];

const StatCard = ({ title, value, sub, icon: Icon, trend }: any) => (
  <div className="bg-[#1c1917] p-6 rounded-md border border-stone-800 shadow-sm flex flex-col justify-between hover:border-stone-700 transition-colors duration-300">
    <div className="flex justify-between items-start mb-4">
      <div className="p-2 bg-stone-900 rounded text-stone-400 border border-stone-800">
        <Icon size={18} />
      </div>
      {trend && (
        <span className="flex items-center text-[10px] font-bold tracking-wide text-emerald-400 bg-emerald-950/30 px-2 py-1 rounded-sm border border-emerald-900/50">
          <TrendingUp size={10} className="mr-1" /> {trend}
        </span>
      )}
    </div>
    <div>
      <h3 className="text-stone-500 text-xs font-semibold uppercase tracking-wider mb-1">{title}</h3>
      <p className="text-2xl font-serif font-bold text-stone-100">{value}</p>
      {sub && <p className="text-stone-500 text-xs mt-1 italic">{sub}</p>}
    </div>
  </div>
);

const Dashboard: React.FC = () => {
    const navigate = useNavigate();

  return (
    <div className="p-10 max-w-7xl mx-auto space-y-8 bg-[#0c0a09] min-h-full text-stone-200">
      
      {/* Header */}
      <div className="flex justify-between items-end border-b border-stone-800 pb-6">
        <div>
            <h1 className="text-4xl font-bold text-stone-100 font-serif">Executive Dashboard</h1>
            <p className="text-stone-500 mt-2 font-light">Overview of your publishing metrics and active manuscripts.</p>
        </div>
        <button className="bg-amber-700 hover:bg-amber-600 text-stone-50 px-5 py-2.5 rounded text-sm font-medium transition-colors shadow-sm tracking-wide border border-amber-600">
            + New Project
        </button>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Royalties" value="$12,450" sub="+$1,200 this month" icon={DollarSign} trend="+12%" />
        <StatCard title="Books Sold" value="3,840" sub="Across all platforms" icon={Book} trend="+5%" />
        <StatCard title="Active Readers" value="1,203" sub="Kindle Unlimited Reads" icon={Users} />
        <StatCard title="Avg. Rating" value="4.8" sub="Based on 150 reviews" icon={ArrowUpRight} trend="+0.2" />
      </div>

      {/* Charts & Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-[#1c1917] p-8 rounded-md border border-stone-800 shadow-sm">
          <h2 className="text-lg font-bold text-stone-100 mb-6 font-serif">Sales Performance</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={recentSales}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#292524" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#78716c', fontSize: 12, fontFamily: 'Inter'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#78716c', fontSize: 12, fontFamily: 'Inter'}} />
                <Tooltip 
                    contentStyle={{ backgroundColor: '#0c0a09', border: '1px solid #292524', borderRadius: '4px', color: '#fafaf9', fontFamily: 'Inter', fontSize: '12px' }}
                    itemStyle={{ color: '#fafaf9' }}
                    cursor={{ stroke: '#44403c', strokeWidth: 1 }}
                />
                <Line type="monotone" dataKey="sales" stroke="#a8a29e" strokeWidth={2} dot={{r: 3, fill: '#a8a29e'}} activeDot={{r: 5, fill: '#d97706'}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Projects */}
        <div className="bg-[#1c1917] p-8 rounded-md border border-stone-800 shadow-sm flex flex-col">
          <h2 className="text-lg font-bold text-stone-100 mb-6 font-serif">Active Manuscripts</h2>
          <div className="space-y-4 flex-1">
            {projects.map((project) => (
              <div 
                key={project.id} 
                onClick={() => navigate(`/projects/${project.id}`)}
                className="flex items-center gap-4 p-3 hover:bg-stone-900 rounded cursor-pointer transition-colors border border-transparent hover:border-stone-800 group"
              >
                <div className="w-10 h-14 bg-stone-800 rounded shadow-inner overflow-hidden flex-shrink-0">
                     <img src={project.coverImage} alt={project.title} className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-stone-200 leading-tight truncate group-hover:text-amber-500 transition-colors font-serif">{project.title}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 bg-stone-900 text-stone-500 rounded border border-stone-800">{project.type}</span>
                    <span className="text-[10px] text-stone-500">{project.lastUpdated}</span>
                  </div>
                </div>
                <div className={`w-1.5 h-1.5 rounded-full ${project.status === 'Published' ? 'bg-emerald-500' : project.status === 'Editing' ? 'bg-amber-600' : 'bg-stone-600'}`} />
              </div>
            ))}
          </div>
          <button className="w-full mt-6 py-2.5 text-xs uppercase tracking-widest text-stone-400 font-bold border border-stone-800 hover:border-stone-600 hover:bg-stone-900 rounded transition-colors">
            View All Projects
          </button>
        </div>

      </div>

        {/* Royalty Mini Chart */}
        <div className="bg-[#2c241b] p-8 rounded-md shadow-lg text-stone-100 relative overflow-hidden border border-[#3f3227]">
            <div className="relative z-10 flex justify-between items-end">
                <div>
                    <h2 className="text-lg font-bold mb-1 font-serif text-amber-50">Monthly Royalty Trend</h2>
                    <p className="text-stone-400 text-sm">Financial trajectory for Q2 2024</p>
                </div>
                <div className="text-4xl font-serif font-bold text-white">$2,400 <span className="text-sm font-sans font-normal text-stone-400 tracking-wide uppercase">May</span></div>
            </div>
            <div className="absolute bottom-0 left-0 right-0 h-28 opacity-10 mix-blend-overlay">
                 <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={royaltyData}>
                        <Bar dataKey="amount" fill="#d6d3d1" radius={[2, 2, 0, 0]} />
                    </BarChart>
                 </ResponsiveContainer>
            </div>
        </div>
    </div>
  );
};

export default Dashboard;
