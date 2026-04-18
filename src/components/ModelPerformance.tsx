import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { evaluateModels } from '../lib/ml';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Shield, Target, Zap, Activity } from 'lucide-react';

export default function ModelPerformance() {
  const [metrics, setMetrics] = useState<any>(null);

  useEffect(() => {
    const results = evaluateModels();
    setMetrics(results);
  }, []);

  if (!metrics) return null;

  const chartData = [
    { name: 'Logistic Regression', m: metrics.logisticRegression },
    { name: 'Random Forest', m: metrics.randomForest },
    { name: 'SVM', m: metrics.svm },
    { name: 'Ensemble', m: metrics.ensemble },
  ].filter(item => item.m !== null)
   .map(item => ({
    name: item.name,
    Accuracy: (item.m.accuracy * 100).toFixed(1),
    Precision: (item.m.precision * 100).toFixed(1),
    Recall: (item.m.recall * 100).toFixed(1),
    F1: (item.m.f1 * 100).toFixed(1),
    AUC: (item.m.auc * 100).toFixed(1),
  }));

  const MetricCard = ({ title, value, icon: Icon, color }: any) => (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
      <div className="flex items-center gap-3 mb-2">
        <div className={`p-2 rounded-xl ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
        <span className="text-sm font-bold text-gray-500 uppercase tracking-wider">{title}</span>
      </div>
      <p className="text-2xl font-black text-gray-900">{value}</p>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <MetricCard 
          title="Ensemble Accuracy" 
          value={`${(metrics.ensemble.accuracy * 100).toFixed(1)}%`} 
          icon={Target} 
          color="bg-green-50 text-green-500" 
        />
        <MetricCard 
          title="Ensemble F1-Score" 
          value={`${(metrics.ensemble.f1 * 100).toFixed(1)}%`} 
          icon={Zap} 
          color="bg-blue-50 text-blue-500" 
        />
        <MetricCard 
          title="Ensemble AUC" 
          value={`${(metrics.ensemble.auc * 100).toFixed(1)}%`} 
          icon={Shield} 
          color="bg-purple-50 text-purple-500" 
        />
        <MetricCard 
          title="Total Samples" 
          value="30" 
          icon={Activity} 
          color="bg-red-50 text-red-500" 
        />
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100">
        <h3 className="text-xl font-bold text-gray-900 mb-8">Model Comparison Metrics</h3>
        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} domain={[0, 100]} />
              <Tooltip 
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              />
              <Legend verticalAlign="top" height={36}/>
              <Bar dataKey="Accuracy" fill="#ef4444" radius={[4, 4, 0, 0]} />
              <Bar dataKey="F1" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="AUC" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {Object.entries(metrics).map(([key, m]: any) => {
          if (!m) return null;
          return (
            <div key={key} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
              <h4 className="text-lg font-bold text-gray-900 mb-4 capitalize">
                {key.replace(/([A-Z])/g, ' $1').trim()}
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-2xl">
                  <p className="text-xs text-gray-400 font-bold uppercase mb-1">Confusion Matrix</p>
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="bg-white p-2 rounded-lg border border-gray-100">
                      <p className="text-[10px] text-gray-400 uppercase">TP</p>
                      <p className="font-bold">{m.confusionMatrix.tp}</p>
                    </div>
                    <div className="bg-white p-2 rounded-lg border border-gray-100">
                      <p className="text-[10px] text-gray-400 uppercase">FP</p>
                      <p className="font-bold">{m.confusionMatrix.fp}</p>
                    </div>
                    <div className="bg-white p-2 rounded-lg border border-gray-100">
                      <p className="text-[10px] text-gray-400 uppercase">FN</p>
                      <p className="font-bold">{m.confusionMatrix.fn}</p>
                    </div>
                    <div className="bg-white p-2 rounded-lg border border-gray-100">
                      <p className="text-[10px] text-gray-400 uppercase">TN</p>
                      <p className="font-bold">{m.confusionMatrix.tn}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Precision</span>
                    <span className="text-sm font-bold">{(m.precision * 100).toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Recall</span>
                    <span className="text-sm font-bold">{(m.recall * 100).toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">F1-Score</span>
                    <span className="text-sm font-bold">{(m.f1 * 100).toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">AUC</span>
                    <span className="text-sm font-bold">{(m.auc * 100).toFixed(1)}%</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
