import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import MapView from './pages/MapView';
import RoleSelection from './pages/RoleSelection';
import LogisticsDashboard from './pages/LogisticsDashboard';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Route */}
        <Route path="/" element={<Landing />} />

        {/* Protected Onboarding Route */}
        <Route
          path="/select-role"
          element={
            <ProtectedRoute>
              <RoleSelection />
            </ProtectedRoute>
          }
        />

        {/* Protected Logistics/Ride Sharing Dashboard (Farmers + Transporters) */}
        <Route
          path="/logistics"
          element={
            <ProtectedRoute allowedRoles={['Farmer', 'Transporter']}>
              <LogisticsDashboard />
            </ProtectedRoute>
          }
        />

        {/* Protected Farmer-specific analysis routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={['Farmer']}>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/map"
          element={
            <ProtectedRoute allowedRoles={['Farmer']}>
              <MapView />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
