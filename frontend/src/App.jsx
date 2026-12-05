import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
  useParams,
} from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Droplets,
  ShieldCheck,
  Loader2,
  Mail,
  Search,
  Calendar,
  Clock,
  QrCode,
  CreditCard,
  Info,
  Clock as ClockIcon,
  CheckCircle as CheckIcon,
} from 'lucide-react';
import { isSupabaseConfigured, supabase, supabaseConfigError } from './lib/supabase.js';

let isAuthChecked = false;

/**
 * Initialize auth check once on first render
 */
useEffect(() => {
  if (isAuthChecked) return;
  isAuthChecked = true;

  if (!isSupabaseConfigured || !supabase) return;

  supabase.auth.getUser().then(({ data, error }) => {
    if (data?.user) {
      localStorage.setItem('tanksathi-user-role', data.user.role);
      // Redirect to role-appropriate dashboard
      const redirectMap = { customer: '/customer', provider: '/provider', admin: '/admin' };
      const target = redirectMap[data.user.role] || '/login';
      setTimeout(() => (window.location.href = target), 100);
    }
  }).catch(() => {});
}, []);

export default function App() {
  // If auth not yet checked, show foundation status page
  if (!isAuthChecked) {
    return (
      <main className="min-h-screen bg-light-surface flex items-center justify-center p-page-margin">
        <section className="max-w-lg w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl shadow-sm space-y-gutter-md">
          <div className="flex items-center gap-gutter-sm text-light-primary">
            <Droplets className="w-5 h-5 text-accent" />
            <div>
              <h1 className="font-headline text-headline-sm text-light-primary">TankSathi</h1>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Biratnagar, Nepal
              </p>
            </div>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Phase 2 foundation: React, Vite, Tailwind CSS design tokens, and Supabase client integration.
          </p>
          <div className="inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md">
            <ShieldCheck className="w-4 h-4" />
            <span>Design System Ready</span>
          </div>
        </section>
      </main>
    );
  }

  // Auth checked - show app shell with routing
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/about" element={<AboutPage />} />

        {/* Customer routes */}
        <Route path="/customer" element={<CustomerDashboard />} />
        <Route path="/bookings" element={<BookingHistory />} />
        <Route path "/profile" element={<ProfilePage />} />
        <Route path "/booking/:id" element={<BookingDetailPage />} />
        <Route path "/payment/demo" element={<DemoPaymentPage />} />
        <Route path "/service/:id" element={<ServiceDetailPage />} />

        {/* Provider routes */}
        <Route path "/provider" element={<ProviderDashboard />} />
        <Route path "/provider/requests" element={<ProviderRequestsPage />} />
        <Route path "/provider/services" element={<ProviderServicesPage />} />
        <Route path "/provider/earnings" element={<ProviderEarningsPage />} />
        <Route path "/provider/profile" element={<ProviderProfilePage />} />

        {/* Admin routes */}
        <Route path "/admin" element={<AdminDashboard />} />
        <Route path "/admin/users" element={<AdminUsersPage />} />
        <Route path "/admin/providers" element={<AdminProvidersPage />} />
        <Route path "/admin/bookings" element={<AdminBookingsPage />} />
        <Route path "/admin/payments" element={<AdminPaymentsPage />} />
        <Route path "/admin/services" element={<AdminServicesPage />} />
      </Routes>
    </BrowserRouter>
  );
}

/** Navbar component used across all pages */
const Navbar = () => {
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

/* ============================================================
   PUBLIC PAGES
   ==========================================================*/

const HomePage = () => {
  return (
    <section className="min-h-screen bg-gradient-to-b from-brand-navy to-teal-100">
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <Droplets className="w-12 h-12 text-brand-navy mx-auto mb-6" />
        <h1 className="font-headline text-3xl font-bold text-brand-navy mb-2">TankSathi</h1>
        <p className="text-light-on-surface-variant text-lg mb-8">
          Professional water tank cleaning and septic tank maintenance services in Biratnagar.
        </p>
        <Link
          to="/login"
          className="inline-block bg-brand-navy text-light-on-primary px-6 py-3 rounded-md font-medium transition-colors hover:bg-brand-navy/90"
        >
          Get Started
        </Link>
      </div>
    </section>
  );
};

const AboutPage = () => (
  <section className="py-12">
    <div className="max-w-2xl mx-auto text-center">
      <h2 className="font-headline text-2xl font-bold text-brand-navy mb-4">About TankSathi</h2>
      <p className="text-light-on-surface-variant mb-6">
        Connecting households and businesses with reliable service providers for water tank cleaning and septic tank maintenance.
      </p>
      <p className="text-light-on-surface-variant">
        Based in Biratnagar, Nepal, serving the local community with professional maintenance services.
      </p>
    </div>
  </section>
);

/* ============================================================
   AUTH PAGES
   ==========================================================*/

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  return (
    <section className="max-w-md mx-auto p-4">
      <h2 className="font-headline text-2xl font-bold text-brand-navy mb-6">Login</h2>
      {error && (
        <div className="bg-warning-container border-warning/20 text-warning/60 rounded p-3 mb-4">
          <p className="text-warning text-sm">{error}</p>
        </div>
      )}
      <form>
        <div>
          <label className="block text-light-on-surface-variant mb-2">Email</label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            required
            className="w-full border rounded p-2 focus:border-brand-navy"
          />
        </div>
        <div>
          <label className="block text-light-on-surface-variant mb-2">Password</label>
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            required
            className="w-full border rounded p-2 focus:border-brand-navy"
          />
        </div>
        <button
          type="submit"
          className="w-full bg-brand-navy text-light-on-primary px-4 py-2 rounded-md font-medium transition-colors hover:bg-brand-navy/90"
        >
          Sign In
        </button>
      </form>
      <p className="text-light-on-surface-variant text-center mt-4">
        <Link to="/register" className="text-brand-navy underline">Create account</Link>
      </p>
    </section>
  );
};

const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('customer');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  return (
    <section className="max-w-md mx-auto p-4">
      <h2 className="font-headline text-2xl font-bold text-brand-navy mb-6">Register</h2>
      {error && (
        <div className="bg-warning-container border-warning/20 text-warning/60 rounded p-3 mb-4">
          <p className="text-warning text-sm">{error}</p>
        </div>
      )}
      <form>
        <div className="space-y-3">
          <div>
            <label className="block text-light-on-surface-variant mb-2">Full Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              type="text"
              required
              className="w-full border rounded p-2 focus:border-brand-navy"
            />
          </div>
          <div>
            <label className="block text-light-on-surface-variant mb-2">Email</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              required
              className="w-full border rounded p-2 focus:border-brand-navy"
            />
          </div>
          <div className="flex gap-2">
            <label className="flex-1 block text-light-on-surface-variant mb-2">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="border rounded p-2 flex-1 focus:border-brand-navy"
            >
              <option value="customer">Customer</option>
              <option value="provider">Provider</option>
            </select>
          </div>
        </div>
        <button
          type="submit"
          className="w-full bg-brand-navy text-light-on-primary px-4 py-2 rounded-md font-medium transition-colors hover:bg-brand-navy/90"
        >
          Create Account
        </button>
        <p className="text-light-on-surface-variant text-center mt-3">
          <Link to="/login" className="text-brand-navy underline">Already have account?</Link>
        </p>
      </form>
    </section>
  );
};

/* ============================================================
   SERVICE PAGES
   ==========================================================*/

const ServiceDetailPage = () => {
  const { id } = useParams();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const demoServices = {
      'water-tank-cleaning': {
        id: 'water-tank-cleaning',
        name: 'Water Tank Cleaning',
        description:
          'Professional cleaning, sludge removal, high-pressure washing, and sanitization for overhead and underground residential or commercial water storage tanks in Biratnagar and surrounding areas.',
        is_active: true,
        pricingType: 'quotation',
        duration: '2-4 hours',
        features: [
          'Overhead and underground tanks',
          'Sludge removal',
          'High-pressure washing',
          'Sanitization and disinfection',
        ],
        eligibility: ['Residential properties', 'Commercial buildings', 'Hotels and restaurants'],
      },
      'septic-tank-maintenance': {
        id: 'septic-tank-maintenance',
        name: 'Septic Tank Maintenance',
        description:
          'Safe septic tank desludging, vacuum pumping, blockage inspection, and hygienic waste disposal services for households, hotels, hostels, schools, and commercial buildings.',
        is_active: true,
        pricingType: 'starting_from',
        duration: '3-6 hours',
        features: [
          'Vacuum pumping',
          'Blockage inspection',
          'Hygienic waste disposal',
          'Commercial and household',
        ],
        eligibility: ['Households', 'Hotels and hostels', 'Schools and colleges'],
      },
    };

    const s = demoServices[id];
    if (s) {
      setService(s);
    }
    setLoading(false);
  }, [id]);

  if (loading || !service) {
    return (
      <section className="py-12">
        <div className="max-w-2xl mx-auto text-center">
          <Loader2 className="w-16 h-16 mx-auto mb-4 text-brand-navy" />
          <p className="text-light-on-surface-variant">Loading service details...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12">
      <div className="max-w-4xl mx-auto px-4">
        <NavbarDashboard />

        {/* Service Header */}
        <div className="bg-gradient-to-b from-brand-navy to-teal-100 rounded-2xl overflow-hidden mb-8">
          <div className="p-6">
            <h1 className="font-headline text-3xl font-bold text-brand-navy mb-2">
              {service.name}
            </h1>
            <p className="text-light-on-surface-variant text-sm mb-4">
              {service.service_area || 'Biratnagar'} Province
            </p>
            <div className="flex items-baseline gap-3">
              {service.rating && (
                <>
                  {[...Array(5)].map((_, i) => (
                    <AlertCircle
                      key={i}
                      className={i < service.rating
                        ? 'text-brand-navy'
                        : 'text-light-on-surface-variant/60'}
                    />
                  ))}
                  <span className="text-light-on-surface-variant text-sm mx-1">
                    {service.rating?.toFixed(1)} ({service.totalReviews || 0})
                  </span>
                </>
              )}
              {service.pricingType === 'quotation' && (
                <span className="bg-brand-navy/10 text-brand-navy text-xs rounded px-2 py-1 ml-2">
                  Quotation
                </span>
              )}
              {service.pricingType === 'starting_from' && (
                <span className="bg-teal-600/10 text-teal-400 text-xs rounded px-2 py-1 ml-2">
                  {service.pricingType} NPR
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="mb-6">
          <h3 className="font-headline text-xl font-bold text-brand-navy mb-4">
            Service Description
          </h3>
          <p className="text-light-on-surface-variant leading-relaxed">
            {service.description}
          </p>
        </div>

        {/* Features */}
        {service.features && (
          <div className="mb-6">
            <h3 className="font-headline text-xl font-bold text-brand-navy mb-3">Key Features</h3>
            <div className="grid grid-cols-2 gap-3">
              {service.features.map((feature, i) => (
                <div key={i} className="bg-light-surface-container-lowest rounded p-3 flex items-start">
                  <Mail className="w-4 h-4 text-brand-navy flex-shrink-0 mt-0.5" />
                  <span className="text-light-on-surface-variant flex-1">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Eligibility */}
        {service.eligibility && (
          <div className="mb-6">
            <h3 className="font-headline text-xl font-bold text-brand-navy mb-3">Eligible For</h3>
            <div className="grid grid-cols-2 gap-2">
              {service.eligibility.map((elig, i) => (
                <span key={i} className="bg-brand-navy/10 text-brand-navy text-xs rounded px-3 py-1">
                  {elig}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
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
      </div>
    </section>
  );
};

/* ============================================================
   CUSTOMER JOURNEY PAGES
   ==========================================================*/

const CustomerDashboard = () => (
  <section className="py-12">
    <div className="max-w-2xl mx-auto text-center">
      <h2 className="font-headline text-2xl font-bold text-brand-navy mb-4">Welcome</h2>
      <p className="text-light-on-surface-variant">
        Use the menu above to navigate your dashboard.
      </p>
    </div>
  </section>
);

const BookingFormPage = () => {
  const { id } = useParams(); // service slug
  const navigate = useNavigate();

  // Form state
  const [form, setForm] = useState({
    serviceId: id || '',
    address: '',
    addressDetail: '',
    city: 'Biratnagar',
    ward: '',
    scheduledDate: '',
    scheduledTime: '',
    customerRequirements: '',
  });

  // Available service
  const [service, setService] = useState({
    name: 'Water Tank Cleaning',
    pricingType: 'quotation',
    duration: '2-4 hours',
  });

  // Addresses from localStorage
  const [addresses, setAddresses] = useState([]);
  const [newAddress, setNewAddress] = useState({
    addressTitle: '',
    addressDetail: '',
    city: 'Biratnagar',
    ward: '',
  });

  useEffect(() => {
    if (id === 'water-tank-cleaning') {
      setService({ name: 'Water Tank Cleaning', pricingType: 'quotation', duration: '2-4 hours' });
    } else if (id === 'septic-tank-maintenance') {
      setService({ name: 'Septic Tank Maintenance', pricingType: 'starting_from', duration: '3-6 hours' });
    }
    const saved = localStorage.getItem('tanksathi-user-addresses');
    if (saved) setAddresses(JSON.parse(saved));
  }, [id]);

  useEffect(() => {
    localStorage.setItem('tanksathi-user-addresses', JSON.stringify(addresses));
  }, [addresses]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleWardChange = (e) => {
    const ward = parseInt(e.target.value, 10);
    if (!isNaN(ward) && ward > 0 && ward <= 50) {
      setForm({ ...form, ward });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.address || !form.scheduledDate || !form.scheduledTime) {
      setError('Please fill in all required fields (address, date, time).');
      return;
    }
    setError('');

    const mockBooking = {
      id: `TS-${Date.now().toString(36).slice(1).toUpperCase()}`,
      bookingCode: `TS-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      status: 'Pending',
      createdAt: new Date().toISOString(),
      service: form.serviceId,
      address: form.address,
      ...form,
    };

    // Simulate API delay
    setTimeout(() => {
      navigate('/payment/demo', {
        state: { booking: mockBooking },
      });
    }, 1000);
  };

  if (form.address === '') {
    return null; // Will render after address selection
  }

  return (
    <section className="py-12">
      <div className="max-w-4xl mx-auto px-4">
        <NavbarDashboard />
        <div className="p-6 bg-light-surface-container-lowest rounded-2xl border border-light-outline-variant">
          <h2 className="font-headline text-2xl font-bold text-brand-navy mb-6">Book Service</h2>

          {/* Service Summary */}
          {service && (
            <div className="mb-6 p-4 bg-brand-navy/5 rounded rounded-br-0">
              <div className="flex items-baseline gap-2">
                <Droplets className="w-4 h-4 text-brand-navy" />
                <span className="font-medium text-light-primary">{service.name}</span>
                <span className="text-xs text-light-on-surface-variant">
                  {service.pricingType === 'quotation' ? 'Quotation-based' : 'NPR'}
                </span>
              </div>
              <p className="text-light-on-surface-variant text-sm mt-1">
                Estimated duration: {service.duration}
              </p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="bg-warning-container border-warning/20 text-warning/60 rounded p-3 mb-4">
              <p className="text-warning text-sm">{error}</p>
            </div>
          )}

          {/* Address Selection */}
          <div className="mb-6">
            <h3 className="font-headline text-lg font-bold text-brand-navy mb-4">
              Select Address
            </h3>
            <p className="text-light-on-surface-variant text-sm mb-3">
              Choose an existing address or add a new one.
            </p>

            {/* Existing Addresses */}
            {addresses.length > 0 && (
              <div className="mb-4">
                <p className="text-light-on-surface-variant text-sm mb-2">Saved Addresses:</p>
                <div className="space-y-1">
                  {addresses.map((addr, idx) => (
                    <div
                      key={idx}
                      className={
                        form.address === addr.addressTitle
                          ? 'bg-brand-navy/10 text-brand-navy border border-brand-navy rounded p-2'
                          : 'text-light-on-surface-variant hover:text-brand-navy cursor-pointer rounded p-2 transition-colors'
                      }
                      onClick={() => setForm({ ...form, address: addr.addressTitle })}
                    >
                      <span className="font-medium">{addr.addressTitle}</span>
                      <span className="text-xs text-light-on-surface-variant">
                        {addr.ward ? `Ward ${addr.ward}` : ''}
                        {addr.city && addr.city !== 'Biratnagar' && `, ${addr.city}`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Add New Address */}
            <div className="mt-4 p-3 bg-light-surface rounded border-dashed border-light-outline-variant hover:border-brand-navy cursor-pointer transition-colors">
              <Mail className="w-4 h-4 text-brand-navy mb-2 flex-shrink-0" />
              <span className="text-light-on-surface-variant text-sm flex-1">
                Add new address
              </span>
            </div>

            {/* New Address Form */}
            <form
              className="mt-4 space-y-3 hidden"
              id="newAddressForm"
              onSubmit={(e) => {
                e.preventDefault();
                const { addressTitle, addressDetail, city, ward } = {
                  addressTitle: e.target.addressTitle.value,
                  addressDetail: e.target.addressDetail.value,
                  city: e.target.city.value,
                  ward: parseInt(e.target.ward.value, 10),
                };
                if (addressTitle && addressDetail && !isNaN(ward) && ward > 0 && ward <= 50) {
                  setAddresses((prev) => [...prev, { addressTitle, addressDetail, city: city || 'Biratnagar', ward }]);
                  setForm({ ...form, address: addressTitle });
                  const forms = document.querySelectorAll('#newAddressForm');
                  forms.forEach((f) => (f.style.display = 'none'));
                }
              }}
            >
              <div>
                <label className="block text-light-on-surface-variant mb-1">Address Title</label>
                <input
                  type="text"
                  name="addressTitle"
                  required
                  value={newAddress.addressTitle}
                  onChange={(e) => setNewAddress({ ...newAddress, addressTitle: e.target.value })}
                  className="w-full border rounded p-2 focus:border-brand-navy"
                />
              </div>
              <div>
                <label className="block text-light-on-surface-variant mb-1">Address Detail</label>
                <textarea
                  name="addressDetail"
                  rows={2}
                  required
                  value={newAddress.addressDetail}
                  onChange={(e) => setNewAddress({ ...newAddress, addressDetail: e.target.value })}
                  className="w-full border rounded p-2 focus:border-brand-navy"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-light-on-surface-variant mb-1">City</label>
                  <select
                    name="city"
                    value={newAddress.city}
                    onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                    className="w-full border rounded p-2 focus:border-brand-navy"
                  >
                    <option value="Biratnagar">Biratnagar</option>
                    <option value="Kathmandu">Kathmandu</option>
                    <option value="Pokhara">Pokhara</option>
                  </select>
                </div>
                <div>
                  <label className="block text-light-on-surface-variant mb-1">Ward</label>
                  <input
                    type="number"
                    name="ward"
                    min="1"
                    max="50"
                    required
                    value={newAddress.ward || ''}
                    onChange={handleWardChange}
                    className="w-full border rounded p-2 focus:border-brand-navy"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const forms = document.querySelectorAll('#newAddressForm');
                    forms.forEach((f) => (f.style.display = 'none'));
                  }}
                  className="text-light-on-surface-variant cancel"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-full bg-brand-navy text-light-on-primary px-4 py-2 rounded-md font-medium transition-colors hover:bg-brand-navy/90"
                >
                  Save Address
                </button>
              </div>
            </form>
          </div>

          {/* Booking Details Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <input type="hidden" name="serviceId" value={form.serviceId} />

            <div>
              <label className="block text-light-on-surface-variant mb-2">Booking Address</label>
              <p className="font-medium text-light-primary">{form.address || 'Select or add an address above'}</p>
            </div>

            <div>
              <label className="block text-light-on-surface-variant mb-2">Scheduled Date</label>
              <input
                type="date"
                name="scheduledDate"
                value={form.scheduledDate}
                onChange={handleInputChange}
                required
                className="w-full border rounded p-2 focus:border-brand-navy"
                min={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div>
              <label className="block text-light-on-surface-variant mb-2">Time Slot</label>
              <select
                name="scheduledTime"
                value={form.scheduledTime}
                onChange={handleInputChange}
                required
                className="w-full border rounded p-2 focus:border-brand-navy"
              >
                <option value="" disabled>
                  Select time slot
                </option>
                <option value="09:00-11:00">9:00 AM - 11:00 AM</option>
                <option value="11:00-13:00">11:00 AM - 1:00 PM</option>
                <option value="13:00-15:00">1:00 PM - 3:00 PM</option>
                <option value="15:00-17:00">3:00 PM - 5:00 PM</option>
              </select>
            </div>

            <div>
              <label className="block text-light-on-surface-variant mb-2">
                Customer Requirements
              </label>
              <textarea
                name="customerRequirements"
                rows={3}
                value={form.customerRequirements}
                onChange={handleInputChange}
                className="w-full border rounded p-2 focus:border-brand-navy"
                placeholder="Any specific requirements (tank size, access instructions, etc.)"
              ></textarea>
            </div>

            <button
              type="submit"
              className="w-full bg-brand-navy text-light-on-primary px-6 py-3 rounded-md font-medium transition-colors hover:bg-brand-navy/90"
            >
              {true ? 'Submit Booking Request' : 'Creating...'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

const BookingHistory = () => {
  const [bookings, setBookings] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const saved = localStorage.getItem('tanksathi-bookings');
    if (saved) {
      setBookings(JSON.parse(saved).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    localStorage.setItem('tanksathi-bookings', JSON.stringify(bookings));
  }, [bookings]);

  if (bookings.length === 0) {
    return (
      <section className="py-12">
        <div className="max-w-2xl mx-auto p-4 text-center">
          <Loader2 className="w-16 h-16 mx-auto mb-4 text-brand-navy" />
          <h2 className="font-headline text-2xl font-bold text-brand-navy mb-2">No Bookings Yet</h2>
          <p className="text-light-on-surface-variant mb-6">Create your first booking to see it here.</p>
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
            <h2 className="font-headline text-2xl font-bold text-brand-navy">Booking History</h2>
            <Link to="/bookings/new" className="bg-brand-navy text-light-on-primary px-4 py-2 rounded-md font-medium">
              New Booking
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full bg-light-surface-container-lowest rounded-2xl overflow-hidden">
              <thead>
                <tr className="border-b border-light-outline-variant">
                  <th className="p-3 text-left text-light-primary font-medium text-sm">Booking Code</th>
                  <th className="p-3 text-left text-light-primary font-medium text-sm">Service</th>
                  <th className="p-3 text-left text-light-primary font-medium text-sm">Address</th>
                  <th className="p-3 text-left text-light-primary font-medium text-sm">Status</th>
                  <th className="p-3 text-left text-light-primary font-medium text-sm">Date</th>
                  <th className="p-3 text-left text-light-primary font-medium text-sm">Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id} className="border-b border-light-outline-variant">
                    <td className="p-3 font-medium">{b.bookingCode}</td>
                    <td className="p-3">
                      {b.service === 'water-tank-cleaning' ? 'Water Tank Cleaning' : b.service === 'septic-tank-maintenance' ? 'Septic Tank Maintenance' : b.service}
                    </td>
                    <td className="p-3">{b.address || 'Address not specified'}</td>
                    <td className="p-3">
                      <span className={b.status === 'Completed' ? 'bg-green-100 text-green-800 text-xs px-2 rounded' : b.status === 'Pending' ? 'bg-brand-navy/10 text-brand-navy text-xs px-2 rounded' : 'bg-teal-100 text-teal-800 text-xs px-2 rounded'}>
                        {b.status}
                      </span>
                    </td>
                    <td className="p-3">{b.scheduledDate ? new Date(b.scheduledDate).toLocaleDateString('en-NP') : 'Not set'}</td>
                    <td className="p-3"><Link to={`/booking/${b.id}`} className="text-brand-navy text-sm underline">View</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ============================================================
   PROVIDER PAGES (skeleton)
   ==========================================================*/

const ProviderDashboard = () => (
  <section className="py-12">
    <div className="max-w-2xl mx-auto text-center">
      <h2 className="font-headline text-2xl font-bold text-brand-navy mb-4">Provider Dashboard</h2>
      <p className="text-light-on-surface-variant">Provider features coming soon.</p>
    </div>
  </section>
);

const ProviderRequestsPage = () => (
  <section className="py-12">
    <div className="max-w-2xl mx-auto text-center">
      <h2 className="font-headline text-2xl font-bold text-brand-navy mb-4">Booking Requests</h2>
      <p className="text-light-on-surface-variant">Pending provider requests.</p>
    </div>
  </section>
);

const ProviderServicesPage = () => (
  <section className="py-12">
    <div className="max-w-2xl mx-auto text-center">
      <h2 className="font-headline text-2xl font-bold text-brand-navy mb-4">My Services</h2>
      <p className="text-light-on-surface-variant">Manage your service offerings.</p>
    </div>
  </section>
);

const ProviderEarningsPage = () => (
  <section className="py-12">
    <div className="max-w-2xl mx-auto text-center">
      <h2 className="font-headline text-2xl font-bold text-brand-navy mb-4">Earnings Overview</h2>
      <p className="text-light-on-surface-variant">Earnings tracking coming soon.</p>
    </div>
  </section>
);

const ProviderProfilePage = () => (
  <section className="py-12">
    <div className="max-w-2xl mx-auto text-center">
      <h2 className="font-headline text-2xl font-bold text-brand-navy mb-4">Provider Profile</h2>
      <p className="text-light-on-surface-variant">Profile management coming soon.</p>
    </div>
  </section>
);

/* ============================================================
   ADMIN PAGES (skeleton)
   ==========================================================*/

const AdminDashboard = () => (
  <section className="py-12">
    <div className="max-w-2xl mx-auto text-center">
      <h2 className="font-headline text-2xl font-bold text-brand-navy mb-4">Admin Dashboard</h2>
      <p className="text-light-on-surface-variant">Admin features coming soon.</p>
    </div>
  </section>
);

const AdminUsersPage = () => (
  <section className="py-12">
    <div className="max-w-2xl mx-auto text-center">
      <h2 className="font-headline text-2xl font-bold text-brand-navy mb-4">User Management</h2>
      <p className="text-light-on-surface-variant">User management coming soon.</p>
    </div>
  </section>
);

const AdminProvidersPage = () => (
  <section className="py-12">
    <div className="max-w-2xl mx-auto text-center">
      <h2 className="font-headline text-2xl font-bold text-brand-navy mb-4">Provider Verification</h2>
      <p className="text-light-on-surface-variant">Provider verification coming soon.</p>
    </div>
  </section>
);

const AdminBookingsPage = () => (
  <section className="py-12">
    <div className="max-w-2xl mx-auto text-center">
      <h2 className="font-headline text-2xl font-bold text-brand-navy mb-4">Booking Monitoring</h2>
      <p className="text-light-on-surface-variant">Booking monitoring coming soon.</p>
    </div>
  </section>
);

const AdminPaymentsPage = () => (
  <section className="py-12">
    <div className="max-w-2xl mx-auto text-center">
      <h2 className="font-headline text-2xl font-bold text-brand-navy mb-4">Payment Monitoring</h2>
      <p className="text-light-on-surface-variant">Payment monitoring coming soon.</p>
    </div>
  </section>
);

const AdminServicesPage = () => (
  <section className="py-12">
    <div className="max-w-2xl mx-auto text-center">
      <h2 className="font-headline text-2xl font-bold text-brand-navy mb-4">Service Management</h2>
      <p className="text-light-on-surface-variant">Service management coming soon.</p>
    </div>
  </section>
);

/* ============================================================
   DUMMY ERROR STATE FOR undefined routes
   ==========================================================*/

const NotFoundPage = () => (
  <section className="min-h-screen bg-light-surface py-12">
    <div className="max-w-2xl mx-auto p-4 text-center">
      <h2 className="font-headline text-3xl font-bold text-brand-navy mb-4">Page Not Found</h2>
      <p className="text-light-on-surface-variant">The page you are looking for does not exist.</p>
      <Link to="/" className="bg-brand-navy text-light-on-primary px-4 py-2 rounded-md font-medium">
        Go to Home
      </Link>
    </div>
  </section>
);