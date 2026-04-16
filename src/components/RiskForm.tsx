import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'motion/react';
import { Activity, Heart, User, Droplets, Thermometer, Info } from 'lucide-react';
import { HealthData } from '../types';

const healthSchema = z.object({
  age: z.number().min(1).max(120),
  sex: z.number().min(0).max(1),
  cp: z.number().min(0).max(3),
  trestbps: z.number().min(50).max(250),
  chol: z.number().min(100).max(600),
  fbs: z.number().min(0).max(1),
  restecg: z.number().min(0).max(2),
  thalach: z.number().min(50).max(250),
  exang: z.number().min(0).max(1),
  oldpeak: z.number().min(0).max(10),
  slope: z.number().min(0).max(2),
  ca: z.number().min(0).max(4),
  thal: z.number().min(1).max(3),
});

interface RiskFormProps {
  onSubmit: (data: HealthData) => void;
  isLoading: boolean;
}

export default function RiskForm({ onSubmit, isLoading }: RiskFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<HealthData>({
    resolver: zodResolver(healthSchema),
    defaultValues: {
      age: 45,
      sex: 1,
      cp: 0,
      trestbps: 120,
      chol: 200,
      fbs: 0,
      restecg: 0,
      thalach: 150,
      exang: 0,
      oldpeak: 0,
      slope: 1,
      ca: 0,
      thal: 2,
    }
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 max-w-4xl mx-auto"
    >
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-red-50 rounded-2xl">
          <Heart className="w-8 h-8 text-red-500" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Health Assessment</h2>
          <p className="text-gray-500 text-sm">Fill in your details for a smart risk analysis</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Basic Info */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
            <User className="w-4 h-4" /> Basic Information
          </h3>
          
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Age</label>
            <input
              type="number"
              {...register('age', { valueAsNumber: true })}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
            />
            {errors.age && <p className="text-red-500 text-xs">{errors.age.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Sex</label>
            <select
              {...register('sex', { valueAsNumber: true })}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
            >
              <option value={1}>Male</option>
              <option value={0}>Female</option>
            </select>
          </div>
        </div>

        {/* Vital Signs */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
            <Activity className="w-4 h-4" /> Vital Signs
          </h3>
          
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Resting Blood Pressure (mmHg)</label>
            <input
              type="number"
              {...register('trestbps', { valueAsNumber: true })}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Cholesterol (mg/dl)</label>
            <input
              type="number"
              {...register('chol', { valueAsNumber: true })}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
            />
          </div>
        </div>

        {/* Heart Performance */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
            <Activity className="w-4 h-4" /> Heart Performance
          </h3>
          
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Max Heart Rate (bpm)</label>
            <input
              type="number"
              {...register('thalach', { valueAsNumber: true })}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Chest Pain Type</label>
            <select
              {...register('cp', { valueAsNumber: true })}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
            >
              <option value={0}>Typical Angina</option>
              <option value={1}>Atypical Angina</option>
              <option value={2}>Non-anginal Pain</option>
              <option value={3}>Asymptomatic</option>
            </select>
          </div>
        </div>

        {/* Clinical Tests */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
            <Thermometer className="w-4 h-4" /> Clinical Tests
          </h3>
          
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">ST Depression (Oldpeak)</label>
            <input
              type="number"
              step="0.1"
              {...register('oldpeak', { valueAsNumber: true })}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Major Vessels (0-3)</label>
            <input
              type="number"
              {...register('ca', { valueAsNumber: true })}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
            />
          </div>
        </div>

        <div className="md:col-span-2 mt-6">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-red-200 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>Analyze Risk <Activity className="w-5 h-5" /></>
            )}
          </button>
        </div>
      </form>

      <div className="mt-8 p-4 bg-blue-50 rounded-2xl flex gap-3 items-start">
        <Info className="w-5 h-5 text-blue-500 mt-0.5" />
        <p className="text-sm text-blue-700">
          Our Smart AI uses an ensemble of Logistic Regression and Random Forest models to calculate your risk percentage based on clinical data.
        </p>
      </div>
    </motion.div>
  );
}
