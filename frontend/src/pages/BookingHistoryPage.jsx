import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2, FileText, Clock, CheckCircle, AlertCircle, Mail } from 'lucide-react';

const BookingHistoryPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Load bookings from localStorage (mock data for demo)
  useEffect(() => {
    const saved = localStorage.getItem('tanksathi-bookings');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Sort by date, newest first
      setBookings(parsed.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    }
    setLoading(false);
  }, []);

  // Save bookings on state change
  useEffect(() => {
    localStorage.setItem('tanksathi-bookings', JSON.stringify(bookings));
  }, [bookings]);

  if (loading) {
    return (
      <section className="min-h-screen bg-light-surface py-12">
        <div className="max-w-3xl mx-auto p-4">
          <Loader2 className="w-16 h-16 mx-auto mb-4 text-brand-navy" />
          <h2 className="font-headline text-2xl font-bold text-brand-navy mb-2">Booking History</h2>
          <p className="text-light-on-surface-variant">Loading bookings...</p>
        </div>
      </section>
    );
  }

  if (bookings.length === 0) {
    return (
      <section className="min-h-screen bg-light-surface py-12">
        <div className="max-w-2xl mx-auto p-4 text-center">
          <Loader2 className="w-16 h-16 mx-auto mb-4 text-brand-navy" />
          <h2 className="font-headline text-2xl font-bold text-brand-navy mb-2">
            No Bookings Yet
          </h2>
          <p className="text-light-on-surface-variant mb-6">
            Create your first booking to see it here.
          </p>
          <Link to="/services" className="bg-brand-navy text-light-on-primary px-4 py-2 rounded-md font-medium">
            Browse Services
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12">
      <div className="max-w-4xl mx-auto px-4">
        <NavbarDashboard />

        <div className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-headline text-2xl font-bold text-brand-navy">
              Booking History
            </h2>
            <Link to="/bookings/new" className="bg-brand-navy text-light-on-primary px-4 py-2 rounded-md font-medium">
              New Booking
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full bg-light-surface-container-lowest rounded-2xl overflow-hidden">
              <thead>
                <tr className="border-b border-light-outline-variant">
                  <th className="p-3 text-left text-light-primary font-medium text-sm">
                    Booking Code
                  </th>
                  <th className="p-3 text-left text-light-primary font-medium text-sm">
                    Service
                  </th>
                  <th className="p-3 text-left text-light-primary font-medium text-sm">
                    Address
                  </th>
                  <th className="p-3 text-left text-light-primary font-medium text-sm">
                    Status
                  </th>
                  <th className="p-3 text-left text-light-primary font-medium text-sm">
                    Date
                  </th>
                  <th className="p-3 text-left text-light-primary font-medium text-sm">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id} className="border-b border-light-outline-variant hover:bg-light-surface-container-lowest">
                    <td className="p-3 font-medium">
                      {booking.bookingCode}
                    </td>
                    <td className="p-3">
                      {booking.service === 'water-tank-cleaning'
                        ? 'Water Tank Cleaning'
                        : booking.service === 'septic-tank-maintenance'
                        ? 'Septic Tank Maintenance'
                        : booking.service}
                    </td>
                    <td className="p-3">
                      {booking.address || 'Address not specified'}
                    </td>
                    <td className="p-3">
                      <span className={
                        booking.status === 'Completed'
                          ? 'bg-green-100 text-green-800 text-xs px-2 rounded'
                          : booking.status === 'Completed'
                          ? 'bg-teal-100 text-teal-800 text-xs px-2 rounded'
                          : 'bg-brand-navy/10 text-brand-navy text-xs px-2 rounded'
                      }>
                        {booking.status}
                      </span>
                    </td>
                    <td className="p-3">
                      {booking.scheduledDate
                        ? new Date(booking.scheduledDate).toLocaleDateString('en-NP')
                        : 'Not set'}
                    </td>
                    <td className="p-3">
                      <Link
                        to={`/booking/${booking.id}`}
                        className="text-brand-navy text-sm underline"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

 {/* Empty state if no bookings */}
        </div>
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

export default BookingHistoryPage;