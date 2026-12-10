import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import BookingModal from './components/BookingModal';
import PaymentModal from './components/PaymentModal';

// Customer Views
import HomeView from './views/HomeView';
import CatalogView from './views/CatalogView';
import DestinationsView from './views/DestinationsView';
import PackageDetailView from './views/PackageDetailView';
import MyBookingsView from './views/MyBookingsView';

// Admin Views
import AdminLayout from './views/admin/AdminLayout';
import AdminOverviewView from './views/admin/AdminOverviewView';
import AdminPackagesView from './views/admin/AdminPackagesView';
import AdminDestinationsView from './views/admin/AdminDestinationsView';
import AdminDeparturesView from './views/admin/AdminDeparturesView';
import AdminBookingsView from './views/admin/AdminBookingsView';
import AdminReportsView from './views/admin/AdminReportsView';

import { useAuth } from './context/AuthContext';

export default function App() {
  const { user, isAdmin, isAuthenticated } = useAuth();

  // Navigation state
  const [currentView, setCurrentView] = useState('home');
  const [selectedSlug, setSelectedSlug] = useState(null);
  const [catalogFilters, setCatalogFilters] = useState({});

  // Modals state
  const [authModal, setAuthModal] = useState({ isOpen: false, mode: 'login' });
  const [bookingModal, setBookingModal] = useState({ isOpen: false, tourPackage: null });
  const [paymentModal, setPaymentModal] = useState({ isOpen: false, booking: null });

  // Navigation handler
  const handleNavigate = (view, payload = null) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (view === 'catalog') {
      setCatalogFilters(payload || {});
      setCurrentView('catalog');
    } else if (view === 'package-detail') {
      setSelectedSlug(payload);
      setCurrentView('package-detail');
    } else {
      setCurrentView(view);
    }
  };

  const handleSelectPackage = (slug) => {
    handleNavigate('package-detail', slug);
  };

  const handleOpenBookingModal = (tourPackage) => {
    if (!isAuthenticated) {
      setAuthModal({ isOpen: true, mode: 'login' });
      return;
    }
    setBookingModal({ isOpen: true, tourPackage });
  };

  const handleBookingSuccess = (newBooking) => {
    // Open payment modal right after booking creation!
    setPaymentModal({ isOpen: true, booking: newBooking });
  };

  const handlePayBooking = (booking) => {
    setPaymentModal({ isOpen: true, booking });
  };

  // ADMIN SECTION RENDERER
  if (currentView.startsWith('admin') && isAdmin) {
    const adminTab = currentView.replace('admin-', '') || 'overview';

    return (
      <AdminLayout
        activeTab={adminTab}
        onTabChange={(tab) => handleNavigate(`admin-${tab}`)}
        onExitAdmin={() => handleNavigate('home')}
      >
        {adminTab === 'overview' && (
          <AdminOverviewView onNavigateTab={(tab) => handleNavigate(`admin-${tab}`)} />
        )}
        {adminTab === 'packages' && <AdminPackagesView />}
        {adminTab === 'destinations' && <AdminDestinationsView />}
        {adminTab === 'departures' && <AdminDeparturesView />}
        {adminTab === 'bookings' && <AdminBookingsView />}
        {adminTab === 'reports' && <AdminReportsView />}
      </AdminLayout>
    );
  }

  // PUBLIC CUSTOMER WEBSITE RENDERER
  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      {/* Top Navigation */}
      <Navbar
        currentView={currentView}
        onNavigate={handleNavigate}
        openAuthModal={(mode = 'login') => setAuthModal({ isOpen: true, mode })}
      />

      {/* Main View Area */}
      <main className="flex-1">
        {currentView === 'home' && (
          <HomeView
            onNavigate={handleNavigate}
            onSelectPackage={handleSelectPackage}
          />
        )}

        {currentView === 'catalog' && (
          <CatalogView
            initialFilters={catalogFilters}
            onSelectPackage={handleSelectPackage}
          />
        )}

        {currentView === 'destinations' && (
          <DestinationsView
            onSelectDestination={(slug) => handleNavigate('catalog', { destination: slug })}
          />
        )}

        {currentView === 'package-detail' && (
          <PackageDetailView
            slug={selectedSlug}
            onBack={() => handleNavigate('catalog')}
            onBookNow={handleOpenBookingModal}
          />
        )}

        {currentView === 'my-bookings' && (
          <MyBookingsView
            onPayBooking={handlePayBooking}
            onExploreCatalog={() => handleNavigate('catalog')}
          />
        )}
      </main>

      {/* Footer */}
      <Footer onNavigate={handleNavigate} />

      {/* Modals */}
      <AuthModal
        isOpen={authModal.isOpen}
        initialMode={authModal.mode}
        onClose={() => setAuthModal({ isOpen: false, mode: 'login' })}
      />

      <BookingModal
        isOpen={bookingModal.isOpen}
        tourPackage={bookingModal.tourPackage}
        onClose={() => setBookingModal({ isOpen: false, tourPackage: null })}
        onBookingSuccess={handleBookingSuccess}
        openAuthModal={(mode) => setAuthModal({ isOpen: true, mode })}
      />

      <PaymentModal
        isOpen={paymentModal.isOpen}
        booking={paymentModal.booking}
        onClose={() => setPaymentModal({ isOpen: false, booking: null })}
        onPaymentSuccess={(updatedBooking) => {
          // If on my-bookings, it will refresh
          setPaymentModal({ isOpen: false, booking: null });
          handleNavigate('my-bookings');
        }}
      />
    </div>
  );
}
