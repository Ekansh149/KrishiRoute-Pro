import React, { useEffect, useState } from 'react';
import { useUser } from '@clerk/clerk-react';
import { motion } from 'framer-motion';
import {
  Truck,
  MapPin,
  Scale,
  IndianRupee,
  Users,
  Plus,
  CheckCircle2,
  Calendar,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import Navbar from '../components/Navbar';

interface Participant {
  farmerId: string;
  farmerName: string;
  spaceBooked: number;
}

interface Ride {
  _id: string;
  transporterId: string;
  transporterName: string;
  source: string;
  destination: string;
  capacity: number;
  availableSpace: number;
  cost: number;
  participants: Participant[];
  status: 'active' | 'completed' | 'cancelled';
  createdAt: string;
}

export default function LogisticsDashboard() {
  const { user, isLoaded } = useUser();
  const [role, setRole] = useState<'Farmer' | 'Transporter' | null>(null);
  const [dbUser, setDbUser] = useState<any>(null);

  // Lists
  const [myRides, setMyRides] = useState<Ride[]>([]);
  const [activeRides, setActiveRides] = useState<Ride[]>([]);

  // Forms
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [capacity, setCapacity] = useState(50);
  const [cost, setCost] = useState(3000);
  const [joinQuantity, setJoinQuantity] = useState<Record<string, number>>({});

  // States
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Fetch initial profile, my rides, and active rides
  useEffect(() => {
    if (isLoaded && user) {
      fetchData();
    }
  }, [isLoaded, user]);

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      // 1. Fetch Profile
      const profileRes = await fetch(`http://localhost:3001/api/auth/profile/${user.id}`);
      const profileData = await profileRes.json();
      if (!profileRes.ok || !profileData.success) {
        throw new Error(profileData.error || 'Failed to fetch user profile');
      }
      setRole(profileData.user.role);
      setDbUser(profileData.user);

      // 2. Fetch User-specific Rides (Created for transporters, Joined for farmers)
      const myRidesRes = await fetch(`http://localhost:3001/api/rides/user/${user.id}`);
      const myRidesData = await myRidesRes.json();
      if (myRidesRes.ok && myRidesData.success) {
        setMyRides(myRidesData.rides);
      }

      // 3. Fetch Active Available Rides (For Farmers to join)
      if (profileData.user.role === 'Farmer') {
        const activeRes = await fetch('http://localhost:3001/api/rides/active');
        const activeData = await activeRes.json();
        if (activeRes.ok && activeData.success) {
          setActiveRides(activeData.rides);
        }
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err instanceof Error ? err.message : 'Something went wrong while fetching data');
    } finally {
      setLoading(false);
    }
  };

  // Transporter: Create a new ride
  const handleCreateRide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || role !== 'Transporter') return;
    setActionLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await fetch('http://localhost:3001/api/rides/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transporterId: user.id,
          transporterName: user.fullName || user.username || 'Transporter',
          source,
          destination,
          capacity,
          cost,
        }),
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setMessage('Ride published successfully!');
        setSource('');
        setDestination('');
        // Refresh rides lists
        await fetchData();
      } else {
        throw new Error(data.error || 'Failed to publish ride');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error publishing ride');
    } finally {
      setActionLoading(false);
    }
  };

  // Farmer: Join a ride
  const handleJoinRide = async (rideId: string) => {
    if (!user || role !== 'Farmer') return;
    const spaceBooked = joinQuantity[rideId] || 10;
    setActionLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await fetch('http://localhost:3001/api/rides/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rideId,
          farmerId: user.id,
          farmerName: user.fullName || user.username || 'Farmer',
          spaceBooked,
        }),
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setMessage('Successfully joined the ride-share!');
        // Refresh lists
        await fetchData();
      } else {
        throw new Error(data.error || 'Failed to join ride');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error joining ride');
    } finally {
      setActionLoading(false);
    }
  };

  if (!isLoaded || loading) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
            <p className="text-slate-600 font-semibold">Loading logistics dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-6 mb-8">
          <div>
            <h1 className="font-heading text-3xl font-bold text-slate-900">
              🚜 Smart logistics & Ride-sharing
            </h1>
            <p className="text-slate-600 mt-1">
              Cooperative transportation. Publish vehicle routes, share capacity, and split costs equally.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl px-4 py-2 flex items-center gap-2 self-start md:self-auto shadow-sm">
            <span className="w-2.5 h-2.5 rounded-full bg-green-500"></span>
            <span className="text-sm font-bold text-slate-700">
              Role: {role === 'Farmer' ? 'Farmer (किसान)' : 'Transporter (परिवहन संचालक)'}
            </span>
          </div>
        </div>

        {/* Global Notifications */}
        {message && (
          <div className="mb-6 p-4 rounded-xl bg-green-50 border border-green-200 text-green-700 font-medium flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            {message}
          </div>
        )}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 font-medium flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            {error}
          </div>
        )}

        {/* =====================================================================
            TRANSPORTER WORKFLOW
            ===================================================================== */}
        {role === 'Transporter' && (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Create Ride Card Form */}
            <div className="lg:col-span-1">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm sticky top-24">
                <h3 className="font-heading font-bold text-slate-800 text-xl mb-5 flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Plus className="w-5 h-5 text-primary" />
                  Publish new ride
                </h3>

                <form onSubmit={handleCreateRide} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Source location</label>
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        required
                        value={source}
                        onChange={(e) => setSource(e.target.value)}
                        placeholder="Village, Town, or Warehouse"
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-primary transition text-slate-800 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Destination location</label>
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        required
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        placeholder="Mandi or Distribution Hub"
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-primary transition text-slate-800 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Vehicle Capacity (quintals)</label>
                    <div className="relative">
                      <Scale className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                      <input
                        type="number"
                        required
                        min={1}
                        value={capacity}
                        onChange={(e) => setCapacity(Number(e.target.value))}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-primary transition text-slate-800 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Total ride cost (₹)</label>
                    <div className="relative">
                      <IndianRupee className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                      <input
                        type="number"
                        required
                        min={100}
                        value={cost}
                        onChange={(e) => setCost(Number(e.target.value))}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-primary transition text-slate-800 text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="w-full py-3.5 rounded-xl font-semibold text-white bg-primary hover:bg-primary-hover transition shadow-md flex items-center justify-center gap-2 disabled:opacity-50 mt-4"
                  >
                    {actionLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    Publish ride offer
                  </button>
                </form>
              </div>
            </div>

            {/* List Created Rides */}
            <div className="lg:col-span-2 space-y-6">
              <h3 className="font-heading font-bold text-slate-800 text-2xl flex items-center gap-2">
                <Truck className="w-6 h-6 text-primary" />
                Your published rides ({myRides.length})
              </h3>

              {myRides.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-sm">
                  <Truck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <h4 className="font-semibold text-slate-800 text-lg">No rides published yet</h4>
                  <p className="text-slate-500 text-sm mt-1">
                    Fill the form on the left to offer transportation slots to regional farmers.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {myRides.map((ride) => (
                    <div key={ride._id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-lg font-bold text-slate-800">{ride.source}</span>
                            <span className="text-slate-400">➔</span>
                            <span className="text-lg font-bold text-slate-800">{ride.destination}</span>
                          </div>
                          <span className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                            <Calendar className="w-3.5 h-3.5" />
                            Created on: {new Date(ride.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="bg-slate-100 rounded-full px-3.5 py-1.5 text-xs font-bold text-slate-700">
                          Total cost: ₹{ride.cost.toLocaleString('en-IN')}
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-3 gap-4 mb-4">
                        <div className="p-3 bg-slate-50 rounded-xl">
                          <span className="text-xs text-slate-500 block">Total capacity</span>
                          <span className="text-base font-bold text-slate-800">{ride.capacity} quintals</span>
                        </div>
                        <div className="p-3 bg-slate-50 rounded-xl">
                          <span className="text-xs text-slate-500 block">Available space</span>
                          <span className="text-base font-bold text-slate-800">{ride.availableSpace} quintals</span>
                        </div>
                        <div className="p-3 bg-slate-50 rounded-xl">
                          <span className="text-xs text-slate-500 block">Split cost/Farmer</span>
                          <span className="text-base font-bold text-green-600">
                            {ride.participants.length > 0
                              ? `₹${Math.round(ride.cost / ride.participants.length).toLocaleString('en-IN')} each`
                              : 'No bookings yet'}
                          </span>
                        </div>
                      </div>

                      {/* Participants details */}
                      <div>
                        <h4 className="text-sm font-semibold text-slate-800 mb-2.5 flex items-center gap-1.5">
                          <Users className="w-4 h-4 text-primary" />
                          Joined Farmers ({ride.participants.length})
                        </h4>
                        {ride.participants.length === 0 ? (
                          <p className="text-xs text-slate-400 italic">No farmers joined this ride-share yet.</p>
                        ) : (
                          <div className="grid sm:grid-cols-2 gap-2">
                            {ride.participants.map((p, idx) => (
                              <div key={idx} className="p-2.5 rounded-lg border border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs">
                                <span className="font-semibold text-slate-700">{p.farmerName}</span>
                                <span className="text-slate-500">Booked: {p.spaceBooked} qtl</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* =====================================================================
            FARMER WORKFLOW
            ===================================================================== */}
        {role === 'Farmer' && (
          <div className="space-y-10">
            {/* Joined Rides section */}
            <div>
              <h3 className="font-heading font-bold text-slate-800 text-2xl flex items-center gap-2 mb-5">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
                Your joined ride-shares ({myRides.length})
              </h3>

              {myRides.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-sm">
                  <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <h4 className="font-semibold text-slate-800 text-lg">No joined rides yet</h4>
                  <p className="text-slate-500 text-sm mt-1">
                    Check the available transporter rides below to book a slot for your crop.
                  </p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  {myRides.map((ride) => {
                    const myBooking = ride.participants.find(p => p.farmerId === user?.id);
                    const costPerFarmer = Math.round(ride.cost / ride.participants.length);

                    return (
                      <div key={ride._id} className="bg-white border-2 border-green-500/20 rounded-2xl p-6 shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 right-0 bg-green-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-lg uppercase tracking-wide">
                          Joined
                        </div>

                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-lg font-bold text-slate-800">{ride.source}</span>
                          <span className="text-slate-400">➔</span>
                          <span className="text-lg font-bold text-slate-800">{ride.destination}</span>
                        </div>
                        
                        <p className="text-xs text-slate-500 mb-4">
                          Transporter: <strong className="text-slate-700">{ride.transporterName}</strong>
                        </p>

                        <div className="grid grid-cols-2 gap-3 mb-4 bg-slate-50 p-3 rounded-xl text-xs">
                          <div>
                            <span className="text-slate-500 block">Your booked space</span>
                            <span className="font-bold text-slate-800">{myBooking?.spaceBooked} quintals</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block">Your shared cost</span>
                            <span className="font-bold text-green-600 text-sm">₹{costPerFarmer.toLocaleString('en-IN')}</span>
                          </div>
                        </div>

                        <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-primary" />
                          <span>Total split: <strong>₹{ride.cost.toLocaleString('en-IN')}</strong> split equally among <strong>{ride.participants.length}</strong> farmers.</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Available Rides section */}
            <div>
              <h3 className="font-heading font-bold text-slate-800 text-2xl flex items-center gap-2 mb-5">
                <Truck className="w-6 h-6 text-primary" />
                Available transporter rides ({activeRides.length})
              </h3>

              {activeRides.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-sm">
                  <Truck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <h4 className="font-semibold text-slate-800 text-lg">No active rides available</h4>
                  <p className="text-slate-500 text-sm mt-1">
                    There are currently no active transport rides published for your region. Check back later!
                  </p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  {activeRides.map((ride) => {
                    // Check if farmer already joined this ride
                    const hasJoined = ride.participants.some(p => p.farmerId === user?.id);
                    // Cost splitting calculations
                    const currentParticipants = ride.participants.length;
                    const potentialParticipants = currentParticipants + 1;
                    const costIfJoined = Math.round(ride.cost / potentialParticipants);

                    return (
                      <div key={ride._id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-base font-bold text-slate-800">{ride.source}</span>
                                <span className="text-slate-400 text-xs">➔</span>
                                <span className="text-base font-bold text-slate-800">{ride.destination}</span>
                              </div>
                              <span className="text-xs text-slate-500 block mt-0.5">
                                Transporter: <strong>{ride.transporterName}</strong>
                              </span>
                            </div>
                            <span className="bg-slate-100 rounded-full px-3 py-1 text-xs font-bold text-slate-700">
                              Total: ₹{ride.cost.toLocaleString('en-IN')}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-3 mb-4 text-xs">
                            <div className="p-2.5 bg-slate-50 rounded-xl">
                              <span className="text-slate-500 block">Available space</span>
                              <span className="font-bold text-slate-800">{ride.availableSpace} quintals</span>
                            </div>
                            <div className="p-2.5 bg-slate-50 rounded-xl">
                              <span className="text-slate-500 block">Cost if you join</span>
                              <span className="font-bold text-green-600 text-sm">₹{costIfJoined.toLocaleString('en-IN')}</span>
                            </div>
                          </div>

                          <div className="text-[11px] text-slate-500 mb-4 flex items-center gap-1 border border-slate-100 bg-slate-50/50 p-2 rounded-lg">
                            <Users className="w-3.5 h-3.5 text-primary" />
                            <span>
                              Current split: {currentParticipants > 0 
                                ? `₹${Math.round(ride.cost / currentParticipants).toLocaleString('en-IN')} split among ${currentParticipants} farmers.` 
                                : 'No farmers joined yet.'}
                            </span>
                          </div>
                        </div>

                        {hasJoined ? (
                          <div className="text-center py-2.5 bg-green-50 text-green-700 font-semibold text-sm rounded-xl border border-green-200">
                            Already joined
                          </div>
                        ) : (
                          <div className="space-y-2.5 mt-3 pt-3 border-t border-slate-100">
                            <div className="flex items-center justify-between gap-4">
                              <label className="text-xs font-bold text-slate-700">Space needed (quintals):</label>
                              <input
                                type="number"
                                min={1}
                                max={ride.availableSpace}
                                value={joinQuantity[ride._id] || 10}
                                onChange={(e) => setJoinQuantity({
                                  ...joinQuantity,
                                  [ride._id]: Math.min(Number(e.target.value), ride.availableSpace)
                                })}
                                className="w-20 px-2.5 py-1.5 text-center text-xs font-bold text-slate-800 border border-slate-200 rounded-lg outline-none"
                              />
                            </div>
                            <button
                              disabled={actionLoading}
                              onClick={() => handleJoinRide(ride._id)}
                              className="w-full py-3 rounded-xl font-semibold text-white bg-primary hover:bg-primary-hover transition shadow-sm text-sm flex items-center justify-center gap-2"
                            >
                              {actionLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                              Book space & join ride-share
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
