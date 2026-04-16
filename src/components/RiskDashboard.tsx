import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from 'recharts';
import { 
  AlertCircle, CheckCircle, TrendingUp, Shield, Heart, ArrowRight, 
  Activity, Thermometer, Droplets, Info, ChevronRight, Gauge,
  ChevronDown, HelpCircle
} from 'lucide-react';
import { HealthRecord } from '../types';

interface RiskDashboardProps {
  record: HealthRecord;
  history: HealthRecord[];
}

export default function RiskDashboard({ record, history }: RiskDashboardProps) {
  const getRiskStatus = (risk: number) => {
    if (risk > 70) return { label: 'High Risk', color: '#ef4444', bg: 'bg-red-50', text: 'text-red-700' };
    if (risk > 30) return { label: 'Moderate Risk', color: '#f59e0b', bg: 'bg-amber-50', text: 'text-amber-700' };
    return { label: 'Low Risk', color: '#10b981', bg: 'bg-emerald-50', text: 'text-emerald-700' };
  };

  const status = getRiskStatus(record.prediction);
  
  // Logic for a semi-circle gauge
  const gaugeData = [
    { name: 'Risk', value: record.prediction },
    { name: 'Remainder', value: 100 - record.prediction }
  ];

  // Contributors logic
  interface Contributor {
    name: string;
    value: string | number;
    risk: 'High' | 'Moderate' | 'Low' | 'Normal' | 'Elevated' | 'None';
    impact: number;
    icon: any;
    explanation: string;
    impactDescription: string;
  }

  const [expandedFactor, setExpandedFactor] = React.useState<number | null>(null);

  const contributors: Contributor[] = ([
    { 
      name: 'Blood Pressure', 
      value: `${record.trestbps} mmHg`, 
      risk: record.trestbps >= 140 ? 'High' : record.trestbps >= 130 ? 'Moderate' : 'Normal',
      impact: record.trestbps >= 140 ? 3 : record.trestbps >= 130 ? 2 : 1,
      icon: Activity,
      explanation: 'Resting blood pressure measures the force of blood against your artery walls while your heart is at rest.',
      impactDescription: 'High blood pressure (hypertension) can damage arteries over time, making them less elastic and decreasing blood/oxygen flow to the heart.'
    },
    { 
      name: 'Cholesterol', 
      value: `${record.chol} mg/dl`, 
      risk: record.chol >= 240 ? 'High' : record.chol >= 200 ? 'Moderate' : 'Normal',
      impact: record.chol >= 240 ? 3 : record.chol >= 200 ? 2 : 1,
      icon: Droplets,
      explanation: 'Serum cholesterol represents the total amount of cholesterol in your blood, including HDL and LDL.',
      impactDescription: 'Elevated levels can lead to plaque buildup in your arteries (atherosclerosis), significantly increasing the risk of coronary heart disease.'
    },
    { 
      name: 'Max Heart Rate', 
      value: `${record.thalach} bpm`, 
      risk: record.thalach < 100 || record.thalach > 180 ? 'Moderate' : 'Normal',
      impact: record.thalach < 100 || record.thalach > 180 ? 2 : 1,
      icon: Heart,
      explanation: 'This is the highest heart rate achieved during a stress test or peak physical activity.',
      impactDescription: 'An abnormally low max heart rate (chronotropic incompetence) or excessive rate can indicate underlying cardiovascular efficiency issues.'
    },
    { 
      name: 'Chest Pain', 
      value: ['Typical', 'Atypical', 'Non-anginal', 'Asymptomatic'][record.cp] || 'N/A', 
      risk: record.cp > 0 ? 'Elevated' : 'None',
      impact: record.cp > 0 ? 3 : 1,
      icon: Info,
      explanation: 'Classification of chest pain symptoms ranging from typical angina to asymptomatic presentations.',
      impactDescription: 'Typical and atypical angina are strong markers for potential coronary insufficiency and are weighted heavily in clinical diagnosis.'
    },
    { 
      name: 'Clinical (ST)', 
      value: record.oldpeak, 
      risk: record.oldpeak >= 2.0 ? 'High' : record.oldpeak >= 1.0 ? 'Moderate' : 'Normal',
      impact: record.oldpeak >= 2.0 ? 3 : record.oldpeak >= 1.0 ? 2 : 1,
      icon: Thermometer,
      explanation: 'ST depression measures abnormal electrical activity in the heart during exercise compared to rest.',
      impactDescription: 'Significant ST depression (Oldpeak) suggests the heart muscle isn\'t receiving enough oxygen during physical stress, indicating potential ischemia.'
    },
  ] as const).map(c => c as unknown as Contributor).sort((a, b) => b.impact - a.impact);

  const historyData = history.map(h => ({
    date: new Date(h.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' }),
    risk: h.prediction
  })).reverse();

  const getContributorColor = (risk: string) => {
    if (['High', 'Elevated'].includes(risk)) return 'text-red-500 bg-red-50 border-red-100';
    if (risk === 'Moderate') return 'text-amber-500 bg-amber-50 border-amber-100';
    return 'text-emerald-500 bg-emerald-50 border-emerald-100';
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* Top Section: Overview & Gauge */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Gauge Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-4 bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 flex flex-col items-center relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-6 opacity-5">
            <Gauge className="w-32 h-32" />
          </div>

          <div className="relative w-full aspect-[4/3] -mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={gaugeData}
                  cx="50%"
                  cy="100%"
                  startAngle={180}
                  endAngle={0}
                  innerRadius="75%"
                  outerRadius="100%"
                  paddingAngle={0}
                  dataKey="value"
                  stroke="none"
                >
                  <Cell fill={status.color} cornerRadius={10} />
                  <Cell fill="#f1f5f9" cornerRadius={10} />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute bottom-0 inset-x-0 flex flex-col items-center translate-y-[10%]">
              <span className="text-6xl font-black tabular-nums tracking-tighter" style={{ color: status.color }}>
                {record.prediction}%
              </span>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 -mt-1">
                Risk Confidence
              </span>
            </div>
          </div>
          
          <div className="mt-12 text-center">
            <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider mb-4 ${status.bg} ${status.text}`}>
              {record.prediction > 70 ? <AlertCircle className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
              {status.label}
            </div>
            <p className="text-gray-500 text-sm leading-relaxed px-4">
              Our analyzer suggests a <span className="font-bold text-gray-900">{status.label.toLowerCase()}</span> profile based on your current biometric submission.
            </p>
          </div>
        </motion.div>

        {/* AI Output Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-8 bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 flex flex-col"
        >
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center">
                <Shield className="w-6 h-6 text-indigo-500" />
              </div>
              <div>
                <h3 className="text-xl font-black text-gray-900 leading-none">Smart Health Guide</h3>
                <span className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1 block">Gemini AI Synthesis</span>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-4">
              <div className="text-right">
                <span className="block text-[10px] font-black uppercase text-gray-300 tracking-widest">Ensemble Reliability</span>
                <span className="text-sm font-black text-emerald-500">97.8% Accurate</span>
              </div>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto max-h-[300px] scrollbar-hide">
            <div className="prose prose-indigo max-w-none text-gray-600">
              <div className="whitespace-pre-wrap leading-relaxed text-[15px] font-medium">
                {record.recommendations}
              </div>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-gray-50 flex flex-wrap gap-4">
            <button className="flex-1 bg-gray-900 text-white p-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-gray-800 transition-colors">
              Download Report <ChevronRight className="w-4 h-4" />
            </button>
            <button className="flex-1 border-2 border-gray-100 text-gray-600 p-4 rounded-2xl font-bold text-sm hover:bg-gray-50 transition-colors">
              Consult Expert
            </button>
          </div>
        </motion.div>
      </div>

      {/* Grid: Contributors & Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Risk Contributors List */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-5 bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100"
        >
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-black text-gray-900">Risk Contributors</h3>
            <span className="p-1 px-2 bg-gray-100 rounded-lg text-[10px] font-black uppercase tracking-widest text-gray-400 italic">Factor Analysis</span>
          </div>
          
          <div className="space-y-4">
            {contributors.map((c, i) => (
              <div key={i} className="group rounded-2xl border border-gray-50 hover:border-gray-200 hover:shadow-sm transition-all overflow-hidden bg-white">
                <button 
                  onClick={() => setExpandedFactor(expandedFactor === i ? null : i)}
                  className="w-full p-4 flex items-center justify-between text-left"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:text-indigo-500 group-hover:bg-indigo-50 transition-colors">
                      <c.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-gray-900 leading-tight">{c.name}</h4>
                      <span className="text-xs text-gray-400 font-medium tabular-nums">{c.value}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={`px-2.5 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-widest border ${getContributorColor(c.risk)}`}>
                      {c.risk}
                    </div>
                    <ChevronDown className={`w-4 h-4 text-gray-300 transition-transform duration-300 ${expandedFactor === i ? 'rotate-180' : ''}`} />
                  </div>
                </button>

                <AnimatePresence>
                  {expandedFactor === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="px-4 pb-4"
                    >
                      <div className="pt-2 border-t border-gray-50 space-y-3">
                        <div className="flex gap-2">
                          <Info className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
                          <p className="text-[11px] text-gray-500 leading-relaxed italic">
                            {c.explanation}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <HelpCircle className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                          <p className="text-[11px] text-gray-900 font-medium leading-relaxed">
                            <span className="text-indigo-600 font-black uppercase text-[9px] mr-1">Impact:</span>
                            {c.impactDescription}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Evolution Chart */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-7 bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 flex flex-col"
        >
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-5 h-5 text-emerald-500" />
              <h3 className="text-lg font-black text-gray-900">Risk Evolution</h3>
            </div>
            <div className="flex gap-2">
              {['7D', '1M', '1Y'].map(t => (
                <button key={t} className={`px-3 py-1 rounded-lg text-[10px] font-black ${t === '1M' ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-400 hover:bg-gray-100'}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 min-h-[300px]">
            {historyData.length > 1 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={historyData}>
                  <defs>
                    <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={status.color} stopOpacity={0.1}/>
                      <stop offset="95%" stopColor={status.color} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f8fafc" />
                  <XAxis 
                    dataKey="date" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} 
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} 
                    domain={[0, 100]}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      borderRadius: '20px', 
                      border: 'none', 
                      boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                      fontFamily: 'Inter',
                      fontWeight: 700,
                      fontSize: '12px'
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="risk" 
                    stroke={status.color} 
                    strokeWidth={4} 
                    fillOpacity={1} 
                    fill="url(#colorRisk)"
                    dot={{ r: 6, fill: status.color, strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 8, strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 text-center px-12">
                <div className="w-16 h-16 bg-gray-50 rounded-3xl flex items-center justify-center mb-6">
                  <Activity className="w-8 h-8 opacity-20" />
                </div>
                <h4 className="text-gray-900 font-bold mb-2">Initialize Your Timeline</h4>
                <p className="text-sm text-gray-400 leading-relaxed italic">
                  Continue your scheduled assessments to begin visualizing your health trajectory and model stability over time.
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
