const AdminUsersPage = () => {
  return (
    <section className="py-12">
      <div className="max-w-2xl mx-auto p-4">
        <NavbarDashboard />
        <h2 className="font-headline text-2xl font-bold text-brand-navy mb-4">
          User Management
        </h2>
        <p className="text-light-on-surface-variant mb-4">
          Manage customer and provider accounts.
        </p>

        <div className="bg-light-surface-container-lowest rounded-2xl p-4 border border-light-outline-variant">
          <div className="flex items-start gap-3">
            <div className="bg-brand-navy/10 rounded border border-brand-navy p-3 flex-shrink-0">
              <ShieldCheck className="w-5 h-5 text-brand-navy" />
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-light-primary">Customers</h4>
              <p className="text-light-on-surface-variant text-sm">1,247 registered</p>
            </div>
          </div>
          <div className="flex items-start gap-3 mt-3">
            <div className="bg-teal-600/10 rounded border border-teal-400 p-3 flex-shrink-0">
              <Star className="w-5 h-5 text-teal-400" />
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-light-primary">Providers</h4>
              <p className="text-light-on-surface-variant text-sm">38 verified</p>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <h4 className="font-headline text-sm font-bold text-brand-navy mb-2">
            Recent Signups
          </h4>
          <div className="space-y-2">
            <div className="px-3 py-2 bg-light-surface rounded hover:bg-brand-navy/5 transition-colors">
              <span className="text-light-on-surface-variant text-sm">2 hours ago</span>
              <span className="font-medium text-light-primary">New customer registered</span>
            </div>
            <div className="px-3 py-2 bg-light-surface rounded hover:bg-brand-navy/5 transition-colors">
              <span className="text-light-on-surface-variant text-sm">Yesterday</span>
              <span className="font-medium text-light-primary">Provider application submitted</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AdminUsersPage;