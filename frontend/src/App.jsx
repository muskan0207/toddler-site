import React, { Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { SignedIn, SignedOut, AuthenticateWithRedirectCallback } from "@clerk/clerk-react";
import ErrorBoundary from "./components/ErrorBoundary";
import Loading from "./components/Loading";
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";

// Lazy load components for better performance
const Home = React.lazy(() => import("./components/Home/home"));
const YouTube = React.lazy(() => import("./components/YouTube/YouTube"));
const Drawing = React.lazy(() => import("./components/drawing/Drawing"));
const Chart = React.lazy(() => import("./components/chart/Chart"));
const Music = React.lazy(() => import("./components/music/Music"));
const Quiz = React.lazy(() => import("./components/quiz/Quiz"));
const ChartDetails = React.lazy(() => import("./components/chart/ChartDetails"));
const MusicPlayer = React.lazy(() => import("./components/music/MusicPlayer"));
const ParentProfile = React.lazy(() => import("./components/parentprofile/ParentProfile"));
const ParentControl = React.lazy(() => import("./components/parentcontrol/ParentControl"));
const MemoryMatch = React.lazy(() => import("./components/gamehub/MemoryMatch"));
const MathBalloons = React.lazy(() => import("./components/gamehub/MathBalloons"));
const Trophies = React.lazy(() => import("./components/trophies/Trophies"));
// Import custom auth components mapping to Clerk hooks
const Login = React.lazy(() => import("./components/auth/Login"));
const Signup = React.lazy(() => import("./components/auth/Signup"));
const ForgotPassword = React.lazy(() => import("./components/auth/ForgotPassword"));

const ProtectedRoute = ({ children }) => (
  <>
    <SignedIn>{children}</SignedIn>
    <SignedOut><Navigate to="/login" replace /></SignedOut>
  </>
);

function App() {
  return (
    <div className="App">
      <ErrorBoundary>
        <BrowserRouter>
          <Suspense fallback={<Loading message="Loading Funbrain..." />}>
            <Routes>
              {/* Custom Authentication Routes via Clerk Hooks */}
              <Route path="/login/*" element={<Login />} />
              <Route path="/signup/*" element={<Signup />} />
              <Route path="/forgot-password/*" element={<ForgotPassword />} />
              <Route path="/sso-callback" element={<AuthenticateWithRedirectCallback />} />

              {/* Protected Routes */}
              <Route path="/" element={<ProtectedRoute><Home/></ProtectedRoute>} />
              <Route path="/youTube" element={<ProtectedRoute><YouTube /></ProtectedRoute>} /> 
              <Route path="/drawing/*" element={<ProtectedRoute><Drawing /></ProtectedRoute>} />
              <Route path="/chart" element={<ProtectedRoute><Chart/></ProtectedRoute>} /> 
              <Route path="/music" element={<ProtectedRoute><Music/></ProtectedRoute>} /> 
              <Route path="/quiz" element={<ProtectedRoute><Quiz/></ProtectedRoute>} />
              <Route path="/chart/:topic" element={<ProtectedRoute><ChartDetails /></ProtectedRoute>} /> 
              <Route path="/player/:id" element={<ProtectedRoute><MusicPlayer /></ProtectedRoute>} />
              <Route path="/parentprofile" element={<ProtectedRoute><ParentProfile /></ProtectedRoute>} />
              <Route path="/parentcontrol" element={<ProtectedRoute><ParentControl /></ProtectedRoute>} />
              <Route path="/memory" element={<ProtectedRoute><MemoryMatch /></ProtectedRoute>} />
              <Route path="/math" element={<ProtectedRoute><MathBalloons /></ProtectedRoute>} />
              <Route path="/trophies" element={<ProtectedRoute><Trophies /></ProtectedRoute>} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </ErrorBoundary>
    </div>
  );
}

export default App;
