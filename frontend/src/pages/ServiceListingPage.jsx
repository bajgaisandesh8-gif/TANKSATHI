import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Droplets, Loader2, CheckCircle, Mail, Search } from 'lucide-react';

const ServiceListingPage = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');

  useEffect(() => {
    // Fetch services from Supabase or use demo data
    const demoServices = [
      {
        id: 'water-tank-cleaning',
        name: 'Water Tank Cleaning',
        slug: 'water-tank-cleaning',
        description:
          'Professional cleaning, sludge removal, high-pressure washing, and sanitization for overhead and underground residential or commercial water storage tanks in Biratnagar and surrounding areas.',
        is_active: true,
        pricing_type: 'quotation',
        service_area: 'Biratnagar',
      },
      {
        id: 'septic-tank-maintenance',
        name: 'Septic Tank Maintenance',
        slug: 'septic-tank-maintenance',
        description:
          'Safe septic tank desludging, vacuum pumping, blockage inspection, and hygienic waste disposal services for households, hotels, hostels, schools, and commercial buildings.',
        is_active: true,
        pricing_type: 'starting_from',
        service_area: 'Biratnagar',
      },
    ];

    setServices(demoServices);
    setLoading(false);
  }, []);

  const filteredServices =
    category === 'all'
      ? services
      : services.filter((s) => s.name.toLowerCase().includes(category));

  if (loading) {
    return (
      <section className="min-h-screen bg-light-surface py-12">
        <div className="max-w-3xl mx-auto p-4">
          <Loader2 className="w-16 h-16 mx-auto mb-4 text-brand-navy" />
          <h2 className="font-headline text-2xl font-bold text-brand-navy mb-2">Services</h2>
          <p className="text-light-on-surface-variant">Loading services...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12">
      <div className="max-w-7xl mx-auto px-4">
        <NavbarDashboard />

        {/* Filter Section */}
        <div className="mb-6">
          <h2 className="font-headline text-2xl font-bold text-brand-navy mb-4">
            Service Categories
          </h2>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setCategory('all')}
              className={category === 'all'
                ? 'bg-brand-navy text-light-on-primary px-4 py-2 rounded text-sm font-medium'
                : 'text-light-on-surface-variant hover:text-brand-navy px-3 py-1 rounded text-sm'}
            >
              All Services
            </button>
            {['Water Tank Cleaning', 'Septic Tank Maintenance'].map((name) => (
              <button
                key={name}
                onClick={() => setCategory(name.toLowerCase())}
                className={category === name.toLowerCase()
                  ? 'bg-brand-navy text-light-on-primary px-4 py-2 rounded text-sm font-medium'
                  : 'text-light-on-surface-variant hover:text-brand-navy px-3 py-1 rounded text-sm'}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service) => (
            <div
              key={service.id}
              className="group bg-light-surface-container-lowest rounded-2xl overflow-hidden border border-light-outline-variant hover:shadow-lg hover:transition-shadow duration-300"
            >
              <div className="p-5">
                <h3 className="font-headline text-xl font-bold text-brand-navy mb-1">
                  {service.name}
                </h3>
                <p className="text-light-on-surface-variant text-sm mb-3 line-clamp-3">
                  {service.description}
                </p>
                <div className="flex items-baseline gap-2 mb-4">
                  <span className="text-xs text-light-on-surface-variant">
                    {service.service_area} Province
                  </span>
                </div>
                {service.pricing_type === 'quotation' && (
                  <span className="bg-brand-navy/10 text-brand-navy text-xs rounded px-2 py-1">
                    Quotation
                  </span>
                )}
                {service.pricing_type === 'starting_from' && (
                  <span className="bg-teal-600/10 text-teal-400 text-xs rounded px-2 py-1">
                    {service.pricing_type} NPR
                  </span>
                )}
              </div>
              <div className="px-5 pb-5">
                <Link
                  to={`/service/${service.slug}`}
                  className="w-full flex items-center justify-between text-left"
                  style={{ textDecoration: 'none' }}
                >
                  <div>
                    <p className="text-light-primary text-sm font-medium">
                      View Details
                    </p>
                    <Droplets className="w-3 h-3 align-middle ml-1" />
                  </div>
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="text-light-on-surface-variant/60"
                  >
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Empty state */}
        {!filteredServices.length && (
          <div className="col-span-12 mt-8 text-center">
            <Loader2 className="w-16 h-16 mx-auto mb-4 text-brand-navy" />
            <h3 className="font-body text-xl font-bold text-light-on-surface-variant mb-2">
              No services found
            </h3>
            <p className="text-light-on-surface-variant">
              Try different filters or check back later.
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

export default ServiceListingPage;