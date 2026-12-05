const CustomerDashboardPage = () => {
  return (
    <section className="py-12">
      <div className="max-w-2xl mx-auto text-center">
        <h2 className="font-headline text-2xl font-bold text-brand-navy mb-4">
          Customer Dashboard
        </h2>
        <p className="text-light-on-surface-variant">
          Welcome to your customer dashboard. Use the navigation above to manage your bookings.
        </p>
        <div className="grid grid-cols-2 gap-4 mt-6">
          <div className="bg-light-surface-container-lowest rounded-2xl p-4 border border-light-outline-variant hover:shadow-lg hover:transition-shadow duration-300">
            <Droplets className="w-8 h-8 text-brand-navy mb-3" />
            <h3 className="font-headline text-xl font-bold text-brand-navy mb-1">Active Bookings</h3>
            <p className="text-light-on-surface-variant">View and manage current service requests</p>
          </div>
          <div className="bg-light-surface-container-lowest rounded-2xl p-4 border border-light-outline-variant hover:shadow-lg hover:transition-shadow duration-300">
            <Mail className="w-8 h-8 text-brand-navy mb-3" />
            <h3 className="font-headline text-xl font-bold text-brand-navy mb-1">Booking History</h3>
            <p className="text-light-on-surface-variant">Past service records and history</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CustomerDashboardPage;