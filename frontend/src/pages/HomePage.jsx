import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Droplets, Search, CheckCircle, Loader2, Mail } from 'lucide-react';

const HomePage = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Demo services - in real app, fetch from Supabase
    const demoServices = [
      {
        id: 'water-tank-cleaning',
        name: 'Water Tank Cleaning',
        slug: 'water-tank-cleaning',
        description: 'Professional cleaning, sludge removal, high-pressure washing, and sanitization for overhead and underground residential or commercial water storage tanks in Biratnagar and surrounding areas.',
        is_active: true,
        pricing_type: 'quotation',
      },
      {
        id: 'septic-tank-maintenance',
        name: 'Septic Tank Maintenance',
        slug: 'septic-tank-maintenance',
        description: 'Safe septic tank desludging, vacuum pumping, blockage inspection, and hygienic waste disposal services for households, hotels, hostels, schools, and commercial buildings.',
        is_active: true,
        pricing_type: 'starting_from',
      },
    ];

    setServices(demoServices);
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <section className="min-h-screen bg-light-surface py-12">
        <div className="max-w-3xl mx-auto p-4 text-center">
          <Loader2 className="w-16 h-16 mx-auto mb-4 text-brand-navy" />
          <h1 className="font-headline text-2xl font-bold text-brand-navy mb-2">TankSathi</h1>
          <p className="text-light-on-surface-variant">Loading services...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12">
      <div className="max-w-7xl mx-auto px-4">
        <NavbarDashboard />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service) => (
            <div
              key={service.id}
              className="group bg-light-surface-container-lowest rounded-2xl overflow-hidden border border-light-outline-variant hover:shadow-lg hover:transition-shadow duration-300"
            >
              <div className="p-6">
                <h3 className="font-headline text-xl font-bold text-brand-navy mb-1">
                  {service.name}
                </h3>
                <p className="text-light-on-surface-variant text-sm mb-3">
                  {service.description.substring(0, 120)}...
                </p>
                <div className="flex items-baseline gap-2">
                  {service.pricing_type === 'quotation' && (
                    <span className="bg-brand-navy/10 text-brand-navy text-xs rounded px-2 py-1">
                      Quotation
                    </span>
                  )}
                  {service.pricing_type === 'starting_from' && (
                    <span className="bg-teal-600/10 text-teal-400 text-xs rounded px-2 py-1">
                      Starting from
                    </span>
                  )}
                </div>
              </div>
              <div className="px-6 pb-6">
                <Link
                  to={`/service/${service.slug}`}
                  className="w-full text-left"
                  style={{ textDecoration: 'none' }}
                >
                  <p className="text-light-primary text-sm font-medium">
                    View Details
                  </p>
                  <Droplets className="w-4 h-4 ml-1 align-middle" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* CTA Section */}
        <div className="mt-12 p-6 bg-brand-navy/5 rounded-2xl border border-brand-navy/10">
          <h3 className="font-headline text-xl font-bold text-brand-navy mb-3">
            Find the right service for your tank
          </h3>
          <p className="text-light-on-surface-variant mb-6">
            Create an account or login to book a service and track your booking.
          </p>
          <Link
            to="/login"
            className="inline-block bg-brand-navy text-light-on-primary px-6 py-3 rounded-md font-medium transition-colors hover:bg-brand-navy/90"
          >
            Get Started
          </Link>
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

export default HomePage;