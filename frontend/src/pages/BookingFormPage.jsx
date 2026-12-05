import { useState, useEffect } from 'react';
import { useParams, useNavigate, useRouter } from 'react-router-dom';
import { Droplets, Calendar, Clock, MapPin, Shield, CheckCircle, Loader2 } from 'lucide-react';

const BookingFormPage = () => {
  const { id } = useParams(); // service slug
  const navigate = useNavigate();
  const router = useRouter();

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

  // Available services data
  const [service, setService] = useState({
    name: 'Water Tank Cleaning',
    pricingType: 'quotation',
    duration: '2-4 hours',
  });

  // Address data - in real app, fetch from Supabase user profiles
  const [addresses, setAddresses] = useState([]);
  const [newAddress, setNewAddress] = useState({
    addressTitle: '',
    addressDetail: '',
    city: 'Biratnagar',
    ward: '',
  });

  // Loading states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Initialize service and addresses
  useEffect(() => {
    // Set default service based on ID
    if (id === 'water-tank-cleaning') {
      setService({ name: 'Water Tank Cleaning', pricingType: 'quotation', duration: '2-4 hours' });
    } else if (id === 'septic-tank-maintenance') {
      setService({ name: 'Septic Tank Maintenance', pricingType: 'starting_from', duration: '3-6 hours' });
    }

    // Load saved addresses from localStorage (mock)
    const saved = localStorage.getItem('tanksathi-user-addresses');
    if (saved) {
      setAddresses(JSON.parse(saved));
    }
  }, [id]);

  // Load addresses on mount
  useEffect(() => {
    const saved = localStorage.getItem('tanksathi-user-addresses');
    if (saved) {
      setAddresses(JSON.parse(saved));
    }
  }, []);

  // Save addresses on change
  useEffect(() => {
    localStorage.setItem('tanksathi-user-addresses', JSON.stringify(addresses));
  }, [addresses]);

  // Handle input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // Handle ward change
  const handleWardChange = (e) => {
    const ward = parseInt(e.target.value, 10);
    if (!isNaN(ward) && ward > 0 && ward <= 50) {
      setForm((prev) => ({ ...prev, ward: ward }));
    }
  };

  // Handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    setLoading(true);

    try {
      // Validate required fields
      if (!form.address || !form.scheduledDate || !form.scheduledTime) {
        setError('Please fill in all required fields (address, date, time).');
        setLoading(false);
        return;
      }

      // In a real app, this would create a booking via the Supabase backend
      // For now, simulate booking creation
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
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Navigate to booking confirmation / payment page
      setLoading(false);
      navigate('/payment/demo', {
        state: {
          booking: mockBooking,
          fromServiceDetail: true,
        },
      });
    } catch (err) {
      console.error(err);
      setError('Failed to create booking. Please try again.');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="min-h-screen bg-light-surface py-12">
        <div className="max-w-3xl mx-auto p-4">
          <Loader2 className="w-16 h-16 mx-auto mb-4 text-brand-navy" />
          <h2 className="font-headline text-2xl font-bold text-brand-navy mb-2">Booking</h2>
          <p className="text-light-on-surface-variant">Creating your booking...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12">
      <div className="max-w-4xl mx-auto px-4">
        <NavbarDashboard />

        <div className="p-6 bg-light-surface-container-lowest rounded-2xl border border-light-outline-variant">
          <h2 className="font-headline text-2xl font-bold text-brand-navy mb-6">
            Book Service
          </h2>

          {/* Service Summary */}
          {service && (
            <div className="mb-6 p-4 bg-brand-navy/5 rounded rounded-br-0">
              <div className="flex items-baseline gap-2">
                <Droplets className="w-4 h-4 text-brand-navy" />
                <span className="font-medium text-light-primary">
                  {service.name}
                </span>
                <span className="text-xs text-light-on-surface-variant">
                  {service.pricingType === 'quotation' ? 'Quotation-based' : service.priceRange || 'NPR'}
                </span>
              </div>
              <p className="text-light-on-surface-variant text-sm mt-1">
                Estimated duration: {service.duration}
              </p>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-warning-container border-warning/20 text-warning/60 rounded p-3 mb-4">
              <p className="text-warning text-sm">{error}</p>
            </div>
          )}

          {/* Step 1: Select Address */}
          <div className="mb-6">
            <h3 className="font-headline text-lg font-bold text-brand-navy mb-4">
              Select Address
            </h2>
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
                      onClick={() => setForm((prev) => ({ ...prev, address: addr.addressTitle }))}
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
              <Droplets className="w-4 h-4 text-brand-navy mb-2 flex-shrink-0" />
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
                  setForm((prev) => ({ ...prev, address: addressTitle }));
                  // Hide the form and show the selected address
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
                  id="addressTitle"
                  value={newAddress.addressTitle}
                  onChange={(e) => setNewAddress({ ...newAddress, addressTitle: e.target.value })}
                  required
                  className="w-full border rounded p-2 focus:border-brand-navy"
                />
              </div>
              <div>
                <label className="block text-light-on-surface-variant mb-1">Address Detail</label>
                <textarea
                  name="addressDetail"
                  id="addressDetail"
                  value={newAddress.addressDetail}
                  onChange={(e) => setNewAddress({ ...newAddress, addressDetail: e.target.value })}
                  rows={2}
                  required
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
                    id="ward"
                    value={newAddress.ward || ''}
                    onChange={handleWardChange}
                    min="1"
                    max="50"
                    required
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

          {/* Step 2: Booking Details */}
          <form
            onSubmit={handleSubmit}
            className="space-y-4"
            style={{ display: form.address ? 'block' : 'none' }}
          >
            <input type="hidden" name="serviceId" value={form.serviceId} />

            <div>
              <label className="block text-light-on-surface-variant mb-2">
                Booking Address
              </label>
              <p className="font-medium text-light-primary">{form.address || 'Select or add an address above'}</p>
            </div>

            <div>
              <label className="block text-light-on-surface-variant mb-2">
                Scheduled Date
              </label>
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
              <label className="block text-light-on-surface-variant mb-2">
                Time Slot
              </label>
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
                value={form.customerRequirements}
                onChange={handleInputChange}
                rows={3}
                className="w-full border rounded p-2 focus:border-brand-naby"
                placeholder="Any specific requirements (tank size, access instructions, etc.)"
              ></textarea>
            </div>

            <button
              type="submit"
              className="w-full bg-brand-navy text-light-on-primary px-6 py-3 rounded-md font-medium transition-colors hover:bg-brand-navy/90"
            >
              {loading ? 'Creating Booking...' : 'Submit Booking Request'}
            </button>
          </form>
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

export default BookingFormPage;