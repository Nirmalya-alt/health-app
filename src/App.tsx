import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, query, where, orderBy, onSnapshot, addDoc, doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, handleFirestoreError } from './lib/firebase';
import { HealthData, HealthRecord } from './types';
import { predictRisk } from './lib/ml';
import { getHealthRecommendations } from './lib/recommendations';
import Auth from './components/Auth';
import RiskForm from './components/RiskForm';
import RiskDashboard from './components/RiskDashboard';
import ModelPerformance from './components/ModelPerformance';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Activity, History, LayoutDashboard, Loader2, BarChart2, AlertCircle } from 'lucide-react';
import { Toaster, toast } from 'sonner';

// Simple Error Boundary Component
class GlobalErrorBoundary extends React.Component<any, any> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(_: any) {
    return { hasError: true };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
          <div className="bg-white p-8 rounded-3xl shadow-xl max-w-md w-full text-center border border-red-50">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-black text-gray-900 mb-2">Something went wrong</h1>
            <p className="text-gray-500 mb-8">An unexpected error occurred. Please refresh the page to try again.</p>
            <button
              onClick={() => window.location.reload()}
              className="w-full bg-red-500 text-white py-4 rounded-2xl font-black shadow-lg shadow-red-100 hover:bg-red-600 transition-colors"
            >
              Refresh Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'assess' | 'dashboard' | 'history' | 'performance'>('assess');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      if (u) {
        // Ensure user profile exists for rules
        try {
          const userDoc = await getDoc(doc(db, 'users', u.uid));
          if (!userDoc.exists()) {
            await setDoc(doc(db, 'users', u.uid), {
              uid: u.uid,
              email: u.email,
              displayName: u.displayName || 'User',
              createdAt: new Date().toISOString()
            });
          }
        } catch (err) {
          console.error("Profile sync error:", err);
        }
      }
      setUser(u);
      setLoading(false);
    }, (err) => {
      console.error("Auth state error:", err);
      toast.error("Cloud not connect to authentication service.");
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

    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as HealthRecord[];
        setRecords(data);
      },
      (err) => {
        console.error("Records sync error:", err);
        toast.error("Failed to sync your health records.");
      }
    );

    return () => unsubscribe();
  }, [user]);

  const handleAssessment = async (data: HealthData) => {
    if (!user) return;
    setIsAnalyzing(true);
    setError(null);
    
    try {
      // 1. Local Prediction (Fast)
      setAnalysisStep('Performing ML Analysis...');
      const { risk } = predictRisk(data);
      
      // 2. AI Recommendations (Gemini)
      setAnalysisStep('Generating AI Advice...');
      const recommendations = await getHealthRecommendations(data, risk);
      
      // 3. Save to Firestore
      setAnalysisStep('Saving secure record...');
      try {
        await addDoc(collection(db, 'healthRecords'), {
          ...data,
          userId: user.uid,
          prediction: risk,
          recommendations,
          createdAt: new Date().toISOString()
        });
      } catch (fsErr) {
        handleFirestoreError(fsErr, 'create', 'healthRecords');
      }

      toast.success("Health assessment completed successfully!");
      setActiveTab('dashboard');
    } catch (err: any) {
      console.error("Assessment failed:", err);
      
      let message = "An unexpected error occurred during assessment.";
      
      try {
        // Try to parse FirestoreErrorInfo
        const parsed = JSON.parse(err.message);
        if (parsed.error && parsed.operationType) {
          message = `Storage Error: ${parsed.error}`;
        }
      } catch {
        if (err instanceof Error) message = err.message;
      }

      setError(message);
      toast.error(message);
    } finally {
      setIsAnalyzing(false);
      setAnalysisStep('');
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
    <GlobalErrorBoundary>
      <Toaster position="top-right" expand={false} richColors />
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
              className="relative"
            >
              {isAnalyzing && (
                <div className="absolute inset-x-0 -top-8 flex justify-center">
                  <motion.div 
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-white px-4 py-2 rounded-full shadow-md border border-gray-100 flex items-center gap-2"
                  >
                    <Loader2 className="w-4 h-4 text-red-500 animate-spin" />
                    <span className="text-xs font-bold text-gray-600">{analysisStep}</span>
                  </motion.div>
                </div>
              )}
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
    </GlobalErrorBoundary>
  );
}
