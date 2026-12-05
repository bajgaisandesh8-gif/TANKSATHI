const AdminDashboardPage = () => {
  return (
    <section className="py-12">
      <div className="max-w-2xl mx-auto text-center">
        <h2 className="font-headline text-2xl font-bold text-brand-navy mb-4">
          Admin Dashboard
        </h2>
        <p className="text-light-on-surface-variant">
          Platform overview and management.
        </p>
        <div className="grid grid-cols-2 gap-4 mt-6">
          <div className="bg-light-surface-container-lowest rounded-2xl p-4 border border-light-outline-variant hover:shadow-lg">
            <Droplets className="w-8 h-8 text-brand-navy mb-3" />
            <h3 className="font-headline text-xl font-bold text-brand-navy mb-1">Total Customers</h3>
            <p className="text-light-on-surface-variant">542</p>
          </div>
          <div className="bg-light-surface-container-lowest rounded-2xl p-4 border border-light-outline-variant hover:shadow-lg">
            <Star className="w-8 h-8 text-brand-navy mb-3" />
            <h3 className="font-headline text-xl font-bold text-brand-navy mb-1">Active Providers</h3>
            <p className="text-light-on-surface-variant">38</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 mt-6">
          <div className="bg-light-surface-container-lowest rounded-2xl p-4 border border-light-outline-variant hover:shadow-lg">
            <Mail className="w-8 h-8 text-brand-navy mb-3" />
            <h3 className="font-headline text-xl font-bold text-brand-navy mb-1">Total Bookings</h3>
            <p className="text-light-on-surface-variant">128</p>
          </div>
          <div className="bg-light-surface-container-lowest rounded-2xl p-4 border border-light-outline-variant hover:shadow-lg">
            <AlertCircle className="w-8 h-8 text-brand-navy mb-3" />
            <h3 className="font-headline text-xl font-bold text-brand-navy mb-1">Pending Approvals</h3>
            <p className="text-light-on-surface-variant">12</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AdminDashboardPage;