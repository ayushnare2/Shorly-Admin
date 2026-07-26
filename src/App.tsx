import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { ToastContainer } from './components/ToastContainer';
import { LoginPage } from './components/LoginPage';
import { PublicReviewFunnel } from './components/PublicReviewFunnel';

// Pages
import { DashboardPage } from './components/DashboardPage';
import { OrdersPage } from './components/OrdersPage';
import { BusinessesPage } from './components/BusinessesPage';
import { QRNfcPage } from './components/QRNfcPage';
import { ReviewFunnelPage } from './components/ReviewFunnelPage';
import { FeedbackPage } from './components/FeedbackPage';
import { ReputationAutomationPage } from './components/ReputationAutomationPage';
import { SeoOptimizerPage } from './components/SeoOptimizerPage';
import { GmbAuditPage } from './components/GmbAuditPage';
import { SubscriptionsPage } from './components/SubscriptionsPage';
import { PaymentsPage } from './components/PaymentsPage';
import { AdminPage } from './components/AdminPage';

const AppContent: React.FC = () => {
  const { isLoggedIn, authLoading, activePage } = useApp();
  const [publicSlug, setPublicSlug] = useState<string | null>(null);

  useEffect(() => {
    const checkPath = () => {
      const path = window.location.pathname;
      if (path.startsWith('/f/')) {
        const slug = path.split('/f/')[1]?.split('/')[0] || '';
        setPublicSlug(slug);
      } else {
        setPublicSlug(null);
      }
    };

    checkPath();
    window.addEventListener('popstate', checkPath);
    return () => window.removeEventListener('popstate', checkPath);
  }, []);

  // Standalone Public Funnel Route /f/[slug]
  if (publicSlug !== null) {
    return (
      <>
        <PublicReviewFunnel
          businessSlug={publicSlug}
          onClosePreview={() => {
            window.history.pushState({}, '', '/');
            setPublicSlug(null);
          }}
        />
        <ToastContainer />
      </>
    );
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F1F3F4] flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-[#1A73E8] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isLoggedIn) {
    return <LoginPage />;
  }

  const renderActivePage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'orders':
        return <OrdersPage />;
      case 'businesses':
        return <BusinessesPage />;
      case 'qr-nfc':
        return <QRNfcPage />;
      case 'review-funnel':
        return <ReviewFunnelPage />;
      case 'feedback':
        return <FeedbackPage />;
      case 'reputation':
        return <ReputationAutomationPage />;
      case 'seo-optimizer':
        return <SeoOptimizerPage />;
      case 'gmb-audit':
        return <GmbAuditPage />;
      case 'subscriptions':
        return <SubscriptionsPage />;
      case 'payments':
        return <PaymentsPage />;
      case 'admin':
        return <AdminPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F3F4] flex text-[#202124] font-sans antialiased">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {renderActivePage()}
        </main>
      </div>

      {/* Global Toast Container */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}