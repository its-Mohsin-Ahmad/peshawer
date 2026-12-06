import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Footer } from '../components/common/Footer';
import { InquiryModal } from '../components/common/InquiryModal';
import { AppointmentModal } from '../components/common/AppointmentModal';
import { WhatsAppFloatingButton } from '../components/common/WhatsAppFloatingButton';
import { LaunchPosterModal } from '../components/common/LaunchPosterModal';

export const PublicLayout: React.FC = () => {
  const location = useLocation();
  const [showPoster, setShowPoster] = useState(false);
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);
  const [appointmentModalOpen, setAppointmentModalOpen] = useState(false);

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // Show announcement poster smoothly after first paint without blocking initial render
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowPoster(true);
    }, 350);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#003D25] text-white w-full max-w-full overflow-x-hidden">
      {/* Launch / Special Announcement Poster Overlay */}
      <LaunchPosterModal
        isOpen={showPoster}
        onClose={() => setShowPoster(false)}
      />

      <Navbar
        onOpenInquiry={() => setInquiryModalOpen(true)}
        onOpenAppointment={() => setAppointmentModalOpen(true)}
      />

      <main className="flex-1 w-full max-w-full overflow-x-hidden">
        <Outlet
          context={{
            onOpenInquiry: (title?: string, id?: string) => setInquiryModalOpen(true),
            onOpenAppointment: (projectName?: string) => setAppointmentModalOpen(true),
          }}
        />
      </main>

      <Footer />

      {/* Global Inquiries & Appointments */}
      <InquiryModal
        isOpen={inquiryModalOpen}
        onClose={() => setInquiryModalOpen(false)}
      />

      <AppointmentModal
        isOpen={appointmentModalOpen}
        onClose={() => setAppointmentModalOpen(false)}
      />

      {/* Permanently Visible Floating WhatsApp Button */}
      <WhatsAppFloatingButton />
    </div>
  );
};

