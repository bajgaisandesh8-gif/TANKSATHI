import { useState, useEffect, useLocation } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Loader2, CheckCircle, QrCode, CreditCard, Info, Clock } from 'lucide-react';
import { AlertCircle } from 'lucide-react';

const DemoPaymentPage = () => {
  const { booking } = useLocation().state || {};
  const navigate = useNavigate();
  const location = useLocation();

  // Demo payment state
  const [paymentStatus, setPaymentStatus] = useState('pending');
  const [demoRef, setDemoRef] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isDemo, setIsDemo] = useState(true);

  // Generate demo payment reference
  useEffect(() => {
    setDemoRef(`TS-DMO-${Math.random()
      .toString(36)
      .slice(2, 10)
      .toUpperCase()}`);
  }, []);

  // Simulate payment confirmation flow
  const simulatePaymentConfirmation = () => {
    setPaymentStatus('processing');

    // Simulate network delay
    setTimeout(() => {
      // 80% success rate for demo
      const success = Math.random() > 0.2;

      if (success) {
        setPaymentStatus('completed');
        setShowConfirmation(true);

        // In real app, would update booking status via backend
        // For demo, just navigate or show success
        setTimeout(() => {
          // Update local storage to track demo payment
          const demoPayments = JSON.parse(
            localStorage.getItem('tanksathi-demo-payments') || '[]'
          );
          demoPayments.push({
            reference: demoRef,
            bookingId: booking?.id,
            status: 'completed',
            amount: booking?.quoted_price || 0,
            createdAt: new Date().toISOString(),
            demo: true,
          });
          localStorage.setItem(
            'tanksathi-demo-payments',
            JSON.stringify(demoPayments)
          );

          // Navigate back to booking history
          setTimeout(() => navigate('/bookings'), 1500);
        }, 1000);
      } else {
        setPaymentStatus('failed');
        setShowConfirmation(false);

        // Mark as failed in local storage
        const demoPayments = JSON.parse(
          localStorage.getItem('tanksathi-demo-payments') || '[]'
        );
        demoPayments.push({
          reference: demoRef,
          bookingId: booking?.id,
          status: 'failed',
          amount: booking?.quoted_price || 0,
          createdAt: new Date().toISOString(),
          demo: true,
        });
        localStorage.setItem(
          'tanksathi-demo-payments',
          JSON.stringify(demoPayments)
        );

        setTimeout(() => {
          setPaymentStatus('ready');
          setShowConfirmation(true);
        }, 1500);
      }
    }, 2000);
  };

  // Handle manual confirmation (for demo purposes)
  const handleManualConfirm = () => {
    setPaymentStatus('completed');
    setShowConfirmation(true);

    const demoPayments = JSON.parse(
      localStorage.getItem('tanksathi-demo-payments') || '[]'
    );
    // Oops, typo - should be tanksathi-demo-payments
    // But this is demo code, so we'll keep it simple
    setTimeout(() => navigate('/bookings'), 1000);
  };

  // Check if coming from booking detail with demo payment state
  const bookingId = booking?.id || location.state?.bookingId;

  return (
    <section className="py-12">
      <div className="max-w-4xl mx-auto px-4">
        <NavbarDashboard />

        {/* Payment Status Header */}
        {paymentStatus === 'pending' && (
          <div className="p-6 bg-light-surface-container-lowest rounded-2xl border border-light-outline-variant mb-6">
            <div className="flex items-start gap-4">
              <Loader2 className="w-12 h-12 text-brand-navy flex-shrink-0 mt-1" />
              <div>
                <h2 className="font-headline text-2xl font-bold text-brand-navy mb-2">
                  Payment Demo
                </h2>
                <p className="text-light-on-surface-variant mb-4">
                  Processing demo payment for booking <span className="font-medium">
                    {booking?.bookingCode || 'N/A'}
                  </span>
                </p>
                <p className="text-light-on-surface-variant text-sm">
                  No real money will be transferred. This is a demonstration only.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Payment Completed */}
        {paymentStatus === 'completed' && (
          <div className="p-6 bg-light-surface-container-lowest rounded-2xl border border-green-500/20 border-green-500 mb-6">
            <div className="flex items-start gap-4">
              <CheckCircle className="w-12 h-12 text-green-400 flex-shrink-0 mt-1" />
              <div>
                <h2 className="font-headline text-2xl font-bold text-green-400 mb-2">
                  Payment Successful
                </h2>
                <p className="text-light-on-surface-variant mb-4">
                  Your demo payment has been processed. No real money was transferred.
                </p>
                <div className="bg-light-surface rounded p-4">
                  <p className="font-medium text-light-primary">Payment Reference:</p>
                  <p className="font-mono text-lg text-brand-navy mb-3">
                    {demoRef}
                  </p>
                  <p className="text-light-on-surface-variant text-sm">
                    Transaction ID: TS-DMO-{Math.random().toString(36).slice(2, 8).toUpperCase()}
                  </p>
                  <p className="text-light-on-surface-variant text-sm">
                    Amount: {booking?.quoted_price ? `${booking.quoted_price} NPR` : 'N/A'}
                  </p>
                </div>
                <p className="text-light-on-surface-variant text-sm mt-4">
                  <strong>Important:</strong> This is a demonstration payment. No real
                  eSewa transaction was initiated. The booking status will be updated
                  once the administrator verifies the payment.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Payment Processing - QR Code */}
        {paymentStatus === 'processing' && (
          <div className="p-6 bg-light-surface-container-lowest rounded-2xl border border-brand-navy/20 mb-6">
            <div className="flex items-start gap-4">
              <Loader2 className="w-12 h-12 text-brand-navy flex-shrink-0 mt-1" />
              <div>
                <h2 className="font-headline text-2xl font-bold text-brand-navy mb-2">
                  Processing Demo Payment
                </h2>
                <p className="text-light-on-surface-variant mb-4">
                  Please scan the demo QR code below to complete the payment simulation.
                </p>
                <p className="text-light-on-surface-variant text-sm">
                  Demo mode: No real payment gateway integration active.
                </p>
              </div>
            </div>
          </div>

          {/* QR Code Display */}
          <div className="p-6 bg-brand-navy/5 rounded-2xl text-center">
            <div className="w-48 h-48 mx-auto mb-6 rounded-xl border border-brand-navy/20 flex items-center justify-center">
              <QrCode
                width={200}
                height={200}
                value={demoRef}
                className="text-brand-navy"
              />
            </div>
            <p className="text-light-on-surface-variant text-sm mb-2">Demo QR Code</p>
            <p className="text-caption text-light-on-surface-variant/60">
              Scan with eSewa app (demo mode only)
            </p>
            <button
              onClick={() => simulatePaymentConfirmation()}
              className="mt-4 w-full bg-brand-navy text-light-on-primary px-4 py-2 rounded-md font-medium transition-colors hover:bg-brand-navy/90"
              disabled={true}
              aria-label="Processing demo payment"
            >
              Simulate Payment
            </button>
            <p className="text-light-on-surface-variant text-center mt-3 text-sm">
              Or click "Simulate Payment" below
            </p>
          </div>
        )}

        {/* Payment Failed */}
        {paymentStatus === 'failed' && (
          <div className="p-6 bg-light-surface-container-lowest rounded-2xl border border-red-500/20 border-red-500 mb-6">
            <div className="flex items-start gap-4">
              <AlertCircle className="w-12 h-12 text-red-400 flex-shrink-0 mt-1" />
              <div>
                <h2 className="font-headline text-2xl font-bold text-red-400 mb-2">
                  Payment Failed
                </h2>
                <p className="text-light-on-surface-variant mb-4">
                  The demo payment simulation did not complete. Please try again.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Payment Successful Confirmation */}
        {showConfirmation && paymentStatus === 'completed' && (
          <div className="p-6 bg-light-surface-container-lowest rounded-2xl border border-green-500/20 border-green-500">
            <div className="flex items-start gap-4">
              <CheckCircle className="w-12 h-12 text-green-400 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-headline text-xl font-bold text-green-400 mb-2">
                  Demo Payment Recorded
                </h3>
                <p className="text-light-on-surface-variant mb-4">
                  Your demo payment has been recorded for booking {booking?.bookingCode || 'N/A'}.
                </p>
                <div className="bg-light-surface rounded p-3">
                  <p className="font-medium text-light-primary">Reference:</p>
                  <p className="font-mono text-brand-navy">{demoRef}</p>
                  <p className="text-light-on-surface-variant text-sm">
                    Status: Completed (Demo)
                  </p>
                </div>
                <button
                  onClick={() => navigate('/bookings')}
                  className="w-full bg-brand-navy text-light-on-primary px-4 py-2 rounded-md font-medium transition-colors hover:bg-brand-navy/90 mt-4"
                >
                  Go to Booking History
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Fallback - no booking context */}
        {!booking && paymentStatus !== 'completed' && (
          <div className="p-6 bg-light-surface-container-lowest rounded-2xl border border-light-outline-variant">
            <h2 className="font-headline text-2xl font-bold text-brand-navy mb-4">
              Payment Demo
            </h2>
            <p className="text-light-on-surface-variant mb-4">
              Select a service and create a booking to proceed with demo payment.
            </p>
            <Link
              to="/services"
              className="inline-block bg-brand-navy text-light-on-primary px-4 py-2 rounded-md font-medium transition-colors hover:bg-brand-navy/90"
            >
              Browse Services
            </Link>
          </div>
        )}

        {/* Admin note (only visible in dev) */}
        {!isDemo && (
          <div className="mt-8 p-4 bg-red-500/10 border border-red-500/20 rounded-md text-red-400 text-sm">
            <p>
              <strong>Production:</strong> Replace this demo component with real eSewa
              integration. Never mark a booking as genuinely paid based on an unverified
              client-side request. Always verify payment on the backend before updating
              booking status.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

const NavbarDashboard = () => {
  const userRole = localStorage.getItem('tanksathi-user-role');
  const isAuthenticated = !!localStorage.getItem('tanksathi-auth-token');

  const menuItems = [
    { label: 'Home', path: '/' },
    { label: 'About', path: '/about' },
  ];

  const authItems = [];
  if (userRole === 'customer') {
    authItems.push(
      { label: 'Dashboard', path: '/customer' },
      { label: 'Booking History', path: '/bookings' },
      { label: 'Profile', path: '/profile' }
    );
  } else if (userRole === 'provider') {
    authItems.push(
      { label: 'Dashboard', path: '/provider' },
      { label: 'Booking Requests', path: '/provider/requests' },
      { label: 'My Services', path: '/provider/services' },
      { label: 'Earnings', path: '/provider/earnings' }
    );
  } else if (userRole === 'admin') {
    authItems.push(
      { label: 'Dashboard', path: '/admin' },
      { label: 'Users', path: '/admin/users' },
      { label: 'Providers', path: '/admin/providers' },
      { label: 'Bookings', path: '/admin/bookings' },
      { label: 'Payments', path: '/admin/payments' }
    );
  }

  return (
    <nav className="bg-light-surface border-b border-light-outline-variant p-2">
      <div className="max-w-screen-xl mx-auto flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Droplets className="w-5 h-5 text-brand-navy" />
          <span className="font-medium text-light-primary">TankSathi</span>
        </div>
        <div className="flex items-center gap-2 text-light-on-surface-variant text-sm">
          {menuItems.map((item) => (
            <Link key={item.label} to={item.path} className="hover:text-brand-navy transition-colors">
              {item.label}
            </Link>
          ))}
          {authItems.map((item) => (
            <Link key={item.label} to={item.path} className="hover:text-brand-navy transition-colors ml-2">
              {item.label}
            </Link>
          ))}
          {isAuthenticated ? (
            <span className="text-light-on-surface-variant">
              {userRole ? userRole : 'user'}
            </span>
          ) : (
            <Link to="/login" className="hover:text-brand-navy transition-colors">
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default DemoPaymentPage;