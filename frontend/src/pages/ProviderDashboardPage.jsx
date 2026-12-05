const ProviderDashboardPage = () => {
  return (
    <section className="py-12">
      <div className="max-w-2xl mx-auto text-center">
        <h2 className="font-headline text-2xl font-bold text-brand-navy mb-4">
          Provider Dashboard
        </h2>
        <p className="text-light-on-surface-variant">
          Welcome provider! Manage your services and booking requests here.
        </p>
        <div className="grid grid-cols-2 gap-4 mt-6">
          <div className="bg-light-surface-container-lowest rounded-2xl p-4 border border-light-outline-variant hover:shadow-lg">
            <Droplets className="w-8 h-8 text-brand-navy mb-3" />
            <h3 className="font-headline text-xl font-bold text-brand-navy mb-1">Pending Requests</h3>
            <p className="text-light-on-surface-variant">Review and respond to new booking requests</p>
          </div>
          <div className="bg-light-surface-container-lowest rounded-2xl p-4 border border-light-outline-variant hover:shadow-lg">
            <Star className="w-8 h-8 text-brand-navy mb-3" />
            <h3 className="font-headline text-xl font-bold text-brand-navy mb-1">My Services</h3>
            <p className="text-light-on-surface-variant">Manage your service offerings</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProviderDashboardPage;