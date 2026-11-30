import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AlertTriangle, X } from 'lucide-react';
import { QueueProvider } from './context/QueueContext';
import { useQueue } from './hooks/useQueue';
import { Navbar } from './components/Navbar';
import { ToastContainer } from './components/Toast';
import { HomePage } from './pages/HomePage';
import { GetTokenPage } from './pages/GetTokenPage';
import { LiveQueuePage } from './pages/LiveQueuePage';
import { OperatorPage } from './pages/OperatorPage';
import { BoardPage } from './pages/BoardPage';

function AppShell() {
  const location = useLocation();
  const isBoardRoute = location.pathname.startsWith('/board');
  const { storageWarning, dismissStorageWarning, toasts, dismissToast } =
    useQueue();

  return (
    <div className="min-h-screen flex flex-col">
      {!isBoardRoute && <Navbar />}

      {storageWarning && !isBoardRoute && (
        <div
          className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900"
          role="alert"
        >
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
              <span>{storageWarning}</span>
            </div>
            <button
              type="button"
              onClick={dismissStorageWarning}
              aria-label="Dismiss storage warning"
              className="rounded p-0.5 text-amber-700 hover:bg-amber-100"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/token" element={<GetTokenPage />} />
          <Route path="/queue" element={<LiveQueuePage />} />
          <Route path="/operator" element={<OperatorPage />} />
          <Route path="/board" element={<BoardPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <QueueProvider>
        <AppShell />
      </QueueProvider>
    </BrowserRouter>
  );
}
