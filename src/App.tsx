import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, query, where, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './lib/firebase';
import { HealthData, HealthRecord } from './types';
import { predictRisk } from './lib/ml';
import { getHealthRecommendations } from './lib/recommendations';
import Auth from './components/Auth';
import RiskForm from './components/RiskForm';
import RiskDashboard from './components/RiskDashboard';
import ModelPerformance from './components/ModelPerformance';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Activity, History, LayoutDashboard, Loader2, BarChart2 } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeTab, setActiveTab] = useState<'assess' | 'dashboard' | 'history' | 'performance'>('assess');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'healthRecords'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as HealthRecord[];
      setRecords(data);
    });

    return () => unsubscribe();
  }, [user]);

  const handleAssessment = async (data: HealthData) => {
    if (!user) return;
    setIsAnalyzing(true);
    setError(null);
    
    try {
      // 1. Local Prediction (Fast)
      const { risk } = predictRisk(data);
      
      // 2. AI Recommendations (Gemini)
      const recommendations = await getHealthRecommendations(data, risk);
      
      // 3. Save to Firestore
      await addDoc(collection(db, 'healthRecords'), {
        ...data,
        userId: user.uid,
        prediction: risk,
        recommendations,
        createdAt: new Date().toISOString()
      });

      setActiveTab('dashboard');
    } catch (err) {
      console.error("Assessment failed:", err);
      const message = err instanceof Error ? err.message : "An unexpected error occurred during assessment.";
      setError(message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-12 h-12 text-red-500 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Auth />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-red-500 rounded-xl">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-black tracking-tight">HeartPulse AI</span>
          </div>

          <div className="hidden md:flex items-center gap-1 bg-gray-100 p-1 rounded-2xl">
            <button
              onClick={() => setActiveTab('assess')}
              className={`px-6 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
                activeTab === 'assess' ? 'bg-white text-red-500 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Activity className="w-4 h-4" /> Assess
            </button>
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-6 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
                activeTab === 'dashboard' ? 'bg-white text-red-500 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" /> Dashboard
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-6 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
                activeTab === 'history' ? 'bg-white text-red-500 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <History className="w-4 h-4" /> History
            </button>
            <button
              onClick={() => setActiveTab('performance')}
              className={`px-6 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
                activeTab === 'performance' ? 'bg-white text-red-500 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <BarChart2 className="w-4 h-4" /> Performance
            </button>
          </div>

          <Auth />
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-12">
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center justify-between"
            >
              <div className="flex items-center gap-3 text-red-600">
                <Activity className="w-5 h-5" />
                <p className="font-bold text-sm">{error}</p>
              </div>
              <button 
                onClick={() => setError(null)}
                className="text-red-400 hover:text-red-600 transition-colors"
              >
                <Loader2 className="w-5 h-5 rotate-45" />
              </button>
            </motion.div>
          )}

          {activeTab === 'assess' && (
            <motion.div
              key="assess"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <RiskForm onSubmit={handleAssessment} isLoading={isAnalyzing} />
            </motion.div>
          )}

          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {records.length > 0 ? (
                <RiskDashboard record={records[0]} history={records} />
              ) : (
                <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                  <Activity className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                  <h2 className="text-xl font-bold text-gray-900 mb-2">No Data Yet</h2>
                  <p className="text-gray-500 mb-8">Complete your first assessment to see your dashboard.</p>
                  <button
                    onClick={() => setActiveTab('assess')}
                    className="bg-red-500 text-white px-8 py-3 rounded-2xl font-bold shadow-lg shadow-red-100"
                  >
                    Start Assessment
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-8">Assessment History</h2>
              {records.map((record) => (
                <div key={record.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl ${
                      record.prediction > 70 ? 'bg-red-50 text-red-500' : 'bg-green-50 text-green-500'
                    }`}>
                      <Activity className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">{record.prediction}% Risk</p>
                      <p className="text-sm text-gray-500">{new Date(record.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      // In a real app, we'd set this as the "active" record for the dashboard
                      setActiveTab('dashboard');
                    }}
                    className="text-red-500 font-bold text-sm hover:underline"
                  >
                    View Details
                  </button>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === 'performance' && (
            <motion.div
              key="performance"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <ModelPerformance />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-4 py-12 border-t border-gray-100 mt-20 text-center">
        <p className="text-sm text-gray-400">
          &copy; 2026 HeartPulse AI. This is an AI-powered prediction tool and not a medical diagnosis.
        </p>
      </footer>
    </div>
  );
}
