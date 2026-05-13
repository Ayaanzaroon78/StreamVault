import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import LoadingScreen from './components/LoadingScreen.jsx';
import { useAuth } from './hooks/useAuth.js';

const SignIn = lazy(() => import('./pages/SignIn.jsx'));
const Browse = lazy(() => import('./pages/Browse.jsx'));
const MovieDetail = lazy(() => import('./pages/MovieDetail.jsx'));

const ProtectedRoute = ({ children }) => {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  return currentUser ? children : <Navigate to="/signin" replace />;
};

const PublicOnlyRoute = ({ children }) => {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  return currentUser ? <Navigate to="/browse" replace /> : children;
};

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          <Route path="/" element={<Navigate to="/browse" replace />} />
          <Route
            path="/signin"
            element={
              <PublicOnlyRoute>
                <SignIn />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/browse"
            element={
              <ProtectedRoute>
                <Browse />
              </ProtectedRoute>
            }
          />
          <Route
            path="/movie/:id"
            element={
              <ProtectedRoute>
                <MovieDetail />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/browse" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

