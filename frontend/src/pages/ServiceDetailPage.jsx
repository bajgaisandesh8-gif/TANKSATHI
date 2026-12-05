import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Droplets, Loader2, CheckCircle, Mail, Heart, Star } from 'lucide-react';

const ServiceDetailPage = () => {
  const { slug } = useParams();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [similarServices, setSimilarServices] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Demo service data based on slug
    const demoServices = {
      'water-tank-cleaning': {
        id: 'water-tank-cleaning',
        name: 'Water Tank Cleaning',
        slug: 'water-tank-cleaning',
        description:
          'Professional cleaning, sludge removal, high-pressure washing, and sanitization for overhead and underground residential or commercial water storage tanks in Biratnagar and surrounding areas.',
        is_active: true,
        pricing_type: 'quotation',
        service_area: 'Biratnagar',
        price_range: 'NPR 3,000 - 8,000 per tank',
        duration: '2-4 hours',
        rating: 4.8,
        totalReviews: 124,
        features: [
          'Overhead and underground tanks',
          'Sludge removal',
          'High-pressure washing',
          'Sanitization and disinfection',
        ],
        eligibility: [
          'Residential properties',
          'Commercial buildings',
          'Hotels and restaurants',
        ],
      },
      'septic-tank-maintenance': {
        id: 'septic-tank-maintenance',
        name: 'Septic Tank Maintenance',
        slug: 'septic-tank-maintenance',
        description:
          'Safe septic tank desludging, vacuum pumping, blockage inspection, and hygienic waste disposal services for households, hotels, hostels, schools, and commercial buildings.',
        is_active: true,
        pricing_type: 'starting_from',
        service_area: 'Biratnagar',
        price_range: 'Starting from NPR 5,000',
        duration: '3-6 hours',
        rating: 4.9,
        totalReviews: 89,
        features: [
          'Vacuum pumping',
          'Blockage inspection',
          'Hygienic waste disposal',
          'Commercial and household',
        ],
        eligibility: [
          'Households',
          'Hotels and hostels',
          'Schools and colleges',
        ],
      },
    };

    const service = demoServices[slug];
    if (service) {
      setService(service);

      // Generate similar services (other category)
      const otherKey = Object.keys(demoServices).find(
        (k) => k !== slug
      );
      if (otherKey) {
        setSimilarServices([demoServices[otherKey]]);
      }
    }
    setLoading(false);
  }, [slug]);

  if (loading) {
    return (
      <section className="min-h-screen bg-light-surface py-12">
        <div className="max-w-3xl mx-auto p-4">
          <Loader2 className="w-16 h-16 mx-auto mb-4 text-brand-navy" />
          <h2 className="font-headline text-2xl font-bold text-brand-navy mb-2">
            {slug ? slug.replace(/-/g, ' ') : 'Service'}
          </h2>
          <p className="text-light-on-surface-variant">Loading service details...</p>
        </div>
      </section>
    );
  }

  if (!service) {
    return (
      <section className="min-h-screen bg-light-surface py-12">
        <div className="max-w-3xl mx-auto p-4">
          <h2 className="font-headline text-2xl font-bold text-brand-navy mb-2">
            Service not found
          </h2>
          <p className="text-light-on-surface-variant">
            The service you are looking for does not exist.
          </p>
          <Link to="/services" className="bg-brand-navy text-light-on-primary px-4 py-2 rounded-md font-medium">
            Go Back to Services
          </Link>
        </div>
      </section>
    );
  }

  // Add to bookings mock state
  const handleBookNow = () => {
    // Navigate to booking form - in real app, would create booking
    navigate('/bookings');
  };

  return (
    <section className="py-12">
      <div className="max-w-4xl mx-auto px-4">
        <NavbarDashboard />

        {/* Service Header */}
        {service && (
          <div className="bg-gradient-to-b from-brand-navy to-teal-100 rounded-2xl overflow-hidden mb-8">
            <div className="p-6">
              <h1 className="font-headline text-3xl font-bold text-brand-navy mb-2">
                {service.name}
              </h1>
              <p className="text-light-on-surface-variant text-sm mb-4">
                {service.service_area} Province
              </p>
              <div className="flex items-baseline gap-3">
                {service.rating && (
                  <>
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={i < service.rating
                          ? 'text-brand-navy fill-current'
                          : 'text-light-on-surface-variant/60'}
                      />
                    ))}
                  />}
                  <span className="text-light-on-surface-variant text-sm mx-1">
                    {service.rating?.toFixed(1)} ({service.totalReviews})
                  </span>
                </>
              </div>
              {service.pricing_type === 'quotation' && (
                <span className="bg-brand-navy/10 text-brand-navy text-xs rounded px-2 py-1 ml-2">
                  Quotation
                </span>
              )}
              {service.pricing_type === 'starting_from' && (
                <span className="bg-teal-600/10 text-teal-400 text-xs rounded px-2 py-1 ml-2">
                  {service.price_range}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Service Description */}
        {service && (
          <div className="mb-6">
            <h2 className="font-headline text-2xl font-bold text-brand-navy mb-4">
              Service Description
            </h2>
            <p className="text-light-on-surface-variant leading-relaxed">
              {service.description}
            </p>
          </div>
        )}

        {/* Features */}
        {service && service.features && (
          <div className="mb-6">
            <h3 className="font-headline text-xl font-bold text-brand-navy mb-3">
              Key Features
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {service.features.map((feature, i) => (
                <div
                  key={i}
                  className="bg-light-surface-container-lowest rounded p-3 flex items-start"
                >
                  <Mail className="w-4 h-4 text-brand-navy flex-shrink-0 mt-0.5" />
                  <span className="text-light-on-surface-variant flex-1">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Eligibility */}
        {service && service.eligibility && (
          <div className="mb-6">
            <h3 className="font-headline text-xl font-bold text-brand-navy mb-3">
              Eligible For
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {service.eligibility.map((elig, i) => (
                <span
                  key={i}
                  className="bg-brand-navy/10 text-brand-navy text-xs rounded px-3 py-1"
                >
                  {elig}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* CTA / Booking Button */}
        {service && (
          <div className="pt-6 border-t border-light-outline-variant">
            <h3 className="font-headline text-xl font-bold text-brand-navy mb-4">
              Book This Service
            </h3>
            <p className="text-light-on-surface-variant mb-4">
              Select your address, preferred date & time, and submit your request.
            </p>
            <Link
              to="/bookings"
              className="w-full bg-brand-navy text-light-on-primary px-6 py-3 rounded-md font-medium transition-colors hover:bg-brand-navy/90"
            >
              Book Now
            </Link>
          </div>
        )}

        {/* Similar Services */}
        {service && similarServices.length > 0 && (
          <div className="mt-8 pt-8 border-t border-light-outline-variant">
            <h3 className="font-headline text-xl font-bold text-brand-navy mb-3">
              Related Services
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {similarServices.map((s) => (
                <div
                  key={s.id}
                  className="group bg-light-surface-container-lowest rounded-2xl overflow-hidden border border-light-outline-variant hover:shadow-lg hover:transition-shadow duration-300"
                >
                  <div className="p-4">
                    <h4 className="font-headline text-lg font-bold text-brand-navy mb-1">
                      {s.name}
                    </h4>
                    <p className="text-light-on-surface-variant text-sm line-clamp-2">
                      {s.description.substring(0, 80)}...
                    </p>
                  </div>
                  <div className="px-4 pb-4">
                    <Link
                      to={`/service/${s.slug}`}
                      className="w-full flex items-center justify-between text-left"
                      style={{ textDecoration: 'none' }}
                    >
                      <p className="text-light-primary text-sm font-medium">
                        View Details
                      </p>
                      <Droplets className="w-3 h-3 ml-1 align-middle" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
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

export default ServiceDetailPage;