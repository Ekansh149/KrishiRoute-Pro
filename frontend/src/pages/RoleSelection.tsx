import React, { useState } from 'react';
import { useUser } from '@clerk/clerk-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sprout, Truck, ChevronRight } from 'lucide-react';

export default function RoleSelection() {
  const { user, isLoaded } = useUser();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const selectRole = async (role: 'Farmer' | 'Transporter') => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const response = await fetch('http://localhost:3001/api/auth/role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clerkId: user.id,
          role,
        }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        // Redirect based on role selection
        navigate(role === 'Farmer' ? '/' : '/logistics');
      } else {
        throw new Error(data.error || 'Failed to assign role');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error registering role');
    } finally {
      setLoading(false);
    }
  };

  if (!isLoaded) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col items-center justify-center p-4">
      <div className="max-w-xl w-full text-center">
        <span className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary text-white text-3xl shadow-xl shadow-primary/20 mb-6">
          🚜
        </span>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
          Welcome to Krishi-Route!
        </h1>
        <p className="mt-3 text-slate-600 text-lg">
          Please select your role to customize your experience. This cannot be changed later.
        </p>

        {error && (
          <div className="mt-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <div className="mt-8 grid sm:grid-cols-2 gap-6">
          {/* Farmer Card */}
          <motion.button
            whileHover={!loading ? { scale: 1.03, y: -4 } : {}}
            whileTap={!loading ? { scale: 0.98 } : {}}
            disabled={loading}
            onClick={() => selectRole('Farmer')}
            className="p-6 rounded-2xl border-2 border-slate-200 bg-white hover:border-primary text-left transition shadow-md flex flex-col justify-between h-64 outline-none disabled:opacity-50"
          >
            <div className="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-slate-800 text-xl">Farmer</h3>
              <p className="mt-2 text-sm text-slate-500">
                Compare mandi prices, calculate transport cost, and join logistics ride-shares with other farmers.
              </p>
            </div>
            <span className="flex items-center gap-1.5 text-xs font-semibold text-primary">
              Select Farmer
              <ChevronRight className="w-4 h-4" />
            </span>
          </motion.button>

          {/* Transporter Card */}
          <motion.button
            whileHover={!loading ? { scale: 1.03, y: -4 } : {}}
            whileTap={!loading ? { scale: 0.98 } : {}}
            disabled={loading}
            onClick={() => selectRole('Transporter')}
            className="p-6 rounded-2xl border-2 border-slate-200 bg-white hover:border-primary text-left transition shadow-md flex flex-col justify-between h-64 outline-none disabled:opacity-50"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-slate-800 text-xl">Transporter</h3>
              <p className="mt-2 text-sm text-slate-500">
                Publish transport routes, manage vehicle space, and coordinate sharing logistics for local farmers.
              </p>
            </div>
            <span className="flex items-center gap-1.5 text-xs font-semibold text-primary">
              Select Transporter
              <ChevronRight className="w-4 h-4" />
            </span>
          </motion.button>
        </div>
      </div>
    </div>
  );
}
