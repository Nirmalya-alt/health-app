import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'motion/react';
import { Activity, Heart, User, Droplets, Thermometer, Info, Shield } from 'lucide-react';
import { HealthData } from '../types';

const healthSchema = z.object({
  age: z.coerce.number()
    .min(1, 'Please enter a valid age between 1 and 120.')
    .max(120, 'Please enter a valid age between 1 and 120.'),
  sex: z.coerce.number().min(0).max(1),
  cp: z.coerce.number().min(0).max(3),
  trestbps: z.coerce.number()
    .min(50, 'Please enter a valid blood pressure (50-250 mmHg).')
    .max(250, 'Please enter a valid blood pressure (50-250 mmHg).'),
  chol: z.coerce.number()
    .min(100, 'Please enter a valid cholesterol level (100-600 mg/dl).')
    .max(600, 'Please enter a valid cholesterol level (100-600 mg/dl).'),
  fbs: z.coerce.number().min(0).max(1),
  restecg: z.coerce.number().min(0).max(2),
  thalach: z.coerce.number()
    .min(50, 'Please enter a valid maximum heart rate (50-250 bpm).')
    .max(250, 'Please enter a valid maximum heart rate (50-250 bpm).'),
  exang: z.coerce.number().min(0).max(1),
  oldpeak: z.coerce.number()
    .min(0, 'Please enter a valid ST depression value (0-10.0).')
    .max(10, 'Please enter a valid ST depression value (0-10.0).'),
  slope: z.coerce.number().min(0).max(2),
  ca: z.coerce.number().min(0).max(3),
  thal: z.coerce.number()
    .min(1, 'Please select a thallium stress test result.')
    .max(3, 'Please select a thallium stress test result.'),
});

interface RiskFormProps {
  onSubmit: (data: HealthData) => void;
  isLoading: boolean;
}

export default function RiskForm({ onSubmit, isLoading }: RiskFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<HealthData>({
    resolver: zodResolver(healthSchema) as any,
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

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Section 1: Patient Profile */}
          <div className="bg-gray-50/50 p-6 rounded-3xl border border-gray-100 space-y-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-indigo-500 flex items-center gap-2">
              <User className="w-4 h-4" /> Patient Profile
            </h3>
            
            <div className="space-y-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Age</label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    {...register('age', { valueAsNumber: true })}
                    className="w-24 px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-gray-700"
                  />
                  <span className="text-sm text-gray-400 font-medium">years old</span>
                </div>
                {errors.age && <p className="text-red-500 text-[10px] font-bold">{errors.age.message}</p>}
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Gender</label>
                <div className="flex items-center gap-4 bg-white p-1 rounded-xl border border-gray-200 w-fit">
                  {[
                    { label: 'Male', value: 1 },
                    { label: 'Female', value: 0 }
                  ].map((g) => (
                    <label key={g.value} className={`flex items-center gap-2 px-4 py-2 rounded-lg cursor-pointer transition-all ${
                      // Note: We use a hidden input and custom styling
                      'hover:bg-gray-50'
                    }`}>
                      <input 
                        type="radio" 
                        value={g.value} 
                        {...register('sex', { valueAsNumber: true })} 
                        className="w-4 h-4 text-indigo-600 focus:ring-indigo-500" 
                      />
                      <span className="text-sm font-bold text-gray-600">{g.label}</span>
                    </label>
                  ))}
                </div>
                {errors.sex && <p className="text-red-500 text-[10px] font-bold">{errors.sex.message}</p>}
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Fasting Blood Sugar</label>
                <label className="flex items-center gap-3 bg-white p-3 rounded-xl border border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors w-fit">
                  <input
                    type="checkbox"
                    {...register('fbs', { setValueAs: (v) => v ? 1 : 0 })}
                    className="w-5 h-5 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                  />
                  <span className="text-sm font-bold text-gray-600">Blood Sugar {'>'} 120 mg/dl</span>
                </label>
              </div>
            </div>
          </div>

          {/* Section 2: Blood Metrics */}
          <div className="bg-gray-50/50 p-6 rounded-3xl border border-gray-100 space-y-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-emerald-500 flex items-center gap-2">
              <Droplets className="w-4 h-4" /> Cardiovascular Vitals
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Resting BP</label>
                <div className="relative">
                  <input
                    type="number"
                    {...register('trestbps', { valueAsNumber: true })}
                    className="w-full pl-4 pr-16 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-gray-700"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-gray-300 uppercase">mmHg</span>
                </div>
                {errors.trestbps && <p className="text-red-500 text-[10px] font-bold">{errors.trestbps.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Cholesterol</label>
                <div className="relative">
                  <input
                    type="number"
                    {...register('chol', { valueAsNumber: true })}
                    className="w-full pl-4 pr-16 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-gray-700"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-gray-300 uppercase">mg/dl</span>
                </div>
                {errors.chol && <p className="text-red-500 text-[10px] font-bold">{errors.chol.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Max Heart Rate</label>
                <div className="relative">
                  <input
                    type="number"
                    {...register('thalach', { valueAsNumber: true })}
                    className="w-full pl-4 pr-16 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-gray-700"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-gray-300 uppercase">bpm</span>
                </div>
                {errors.thalach && <p className="text-red-500 text-[10px] font-bold">{errors.thalach.message}</p>}
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Induced Angina</label>
                <div className="flex items-center gap-3 bg-white p-1 rounded-xl border border-gray-200 w-fit">
                  {[
                    { label: 'Yes', value: 1 },
                    { label: 'No', value: 0 }
                  ].map((ex) => (
                    <label key={ex.value} className="flex items-center gap-2 px-3 py-1.5 rounded-lg cursor-pointer hover:bg-gray-50 transition-all">
                      <input type="radio" value={ex.value} {...register('exang', { valueAsNumber: true })} className="w-4 h-4 text-emerald-600 focus:ring-emerald-500" />
                      <span className="text-xs font-bold text-gray-600">{ex.label}</span>
                    </label>
                  ))}
                </div>
                {errors.exang && <p className="text-red-500 text-[10px] font-bold">{errors.exang.message}</p>}
              </div>
            </div>
          </div>

          {/* Section 3: Specialized Cardiology */}
          <div className="bg-gray-50/50 p-6 rounded-3xl border border-gray-100 space-y-6 lg:col-span-2">
            <h3 className="text-sm font-black uppercase tracking-widest text-red-500 flex items-center gap-2">
              <Activity className="w-4 h-4" /> Clinical Cardiology Indicators
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {/* Chest Pain */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Chest Pain Type</label>
                <div className="flex flex-col gap-2">
                  {[
                    { label: 'Typical Angina', value: 0 },
                    { label: 'Atypical Angina', value: 1 },
                    { label: 'Non-Anginal Pain', value: 2 },
                    { label: 'Asymptomatic', value: 3 },
                  ].map((op) => (
                    <label key={op.value} className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-xl cursor-pointer hover:border-red-200 transition-all">
                      <input type="radio" value={op.value} {...register('cp', { valueAsNumber: true })} className="w-4 h-4 text-red-600 focus:ring-red-500" />
                      <span className="text-sm font-bold text-gray-600">{op.label}</span>
                    </label>
                  ))}
                </div>
                {errors.cp && <p className="text-red-500 text-[10px] font-bold">{errors.cp.message}</p>}
              </div>

              {/* ECG */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">ECG Results</label>
                <div className="flex flex-col gap-2">
                  {[
                    { label: 'Normal', value: 0 },
                    { label: 'ST-T wave abnormality', value: 1 },
                    { label: 'Hypertrophy', value: 2 },
                  ].map((op) => (
                    <label key={op.value} className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-xl cursor-pointer hover:border-red-200 transition-all">
                      <input type="radio" value={op.value} {...register('restecg', { valueAsNumber: true })} className="w-4 h-4 text-red-600 focus:ring-red-500" />
                      <span className="text-sm font-bold text-gray-600">{op.label}</span>
                    </label>
                  ))}
                </div>
                {errors.restecg && <p className="text-red-500 text-[10px] font-bold">{errors.restecg.message}</p>}
              </div>

              {/* Combined Small Fields */}
              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">ST Slope</label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { label: 'Down', value: 0 },
                      { label: 'Flat', value: 1 },
                      { label: 'Up', value: 2 },
                    ].map((op) => (
                      <label key={op.value} className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-xl cursor-pointer hover:border-red-200 transition-all">
                        <input type="radio" value={op.value} {...register('slope', { valueAsNumber: true })} className="w-4 h-4 text-red-600 focus:ring-red-500" />
                        <span className="text-xs font-bold text-gray-600">{op.label}</span>
                      </label>
                    ))}
                  </div>
                  {errors.slope && <p className="text-red-500 text-[10px] font-bold">{errors.slope.message}</p>}
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">ST Depression (Oldpeak)</label>
                  <input
                    type="number"
                    step="0.1"
                    {...register('oldpeak', { valueAsNumber: true })}
                    className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 outline-none font-bold text-gray-700"
                  />
                  {errors.oldpeak && <p className="text-red-500 text-[10px] font-bold">{errors.oldpeak.message}</p>}
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Major Vessels (CA)</label>
                  <div className="flex gap-2">
                    {[0, 1, 2, 3].map((val) => (
                      <label key={val} className="flex-1 flex flex-col items-center gap-1 p-2 bg-white border border-gray-200 rounded-xl cursor-pointer hover:border-red-200 transition-all">
                        <input type="radio" value={val} {...register('ca', { valueAsNumber: true })} className="w-4 h-4 text-red-600" />
                        <span className="text-xs font-black">{val}</span>
                      </label>
                    ))}
                  </div>
                  {errors.ca && <p className="text-red-500 text-[10px] font-bold">{errors.ca.message}</p>}
                </div>
              </div>
            </div>

            {/* Thallium Stress Test */}
            <div className="mt-8 p-6 bg-white border border-gray-100 rounded-3xl space-y-4">
              <label className="text-xs font-black uppercase bg-gray-900 text-white px-3 py-1 rounded-lg tracking-widest">Thallium Stress Test Result</label>
              <div className="flex flex-wrap gap-4">
                {[
                  { label: 'Fixed Flow', value: 1 },
                  { label: 'Normal', value: 2 },
                  { label: 'Reversable Defect', value: 3 },
                ].map((op) => (
                  <label key={op.value} className="flex items-center gap-2 px-6 py-3 bg-gray-50 border border-gray-100 rounded-2xl cursor-pointer hover:bg-indigo-50 hover:border-indigo-100 transition-all flex-1 min-w-[150px]">
                    <input type="radio" value={op.value} {...register('thal', { valueAsNumber: true })} className="w-5 h-5 text-indigo-600 focus:ring-indigo-500" />
                    <span className="text-sm font-black text-gray-700">{op.label}</span>
                  </label>
                ))}
              </div>
              {errors.thal && <p className="text-red-500 text-[11px] font-bold text-center">{errors.thal.message}</p>}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center">
          <button
            type="submit"
            disabled={isLoading}
            className="group relative px-16 py-5 bg-red-600 hover:bg-red-700 text-white font-black text-xl rounded-full shadow-[0_20px_50px_rgba(220,38,38,0.3)] hover:shadow-[0_20px_50px_rgba(220,38,38,0.5)] transition-all active:scale-95 disabled:opacity-50 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            {isLoading ? (
              <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin mx-auto" />
            ) : (
              'Predict Heart Disease Risk'
            )}
          </button>
          <p className="mt-4 text-[10px] text-gray-400 font-bold uppercase tracking-widest italic flex items-center gap-2">
            <Shield className="w-3 h-3" /> Secure HIPAA-Compliant Data Submission
          </p>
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
