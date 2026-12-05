const AdminProvidersPage = () => {
  return (
    <section className="py-12">
      <div className="max-w-2xl mx-auto p-4">
        <NavbarDashboard />
        <h2 className="font-headline text-2xl font-bold text-brand-navy mb-4">
          Provider Verification
        </h2>
        <p className="text-light-on-surface-variant mb-4">
          Review and approve provider applications.
        </p>

        <div className="bg-light-surface-container-lowest rounded-2xl p-4 border border-light-outline-variant">
          <div className="flex items-start gap-3">
            <div className="bg-green-600/10 rounded border border-green-400 p-3 flex-shrink-0">
              <CheckCircle className="w-5 h-5 text-green-400" />
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-light-primary">Approved Providers</h4>
              <p className="text-light-on-surface-variant text-sm">24 approved</p>
            </div>
          </div>
          <div className="flex items-start gap-3 mt-3">
            <div className="bg-red-600/10 rounded border border-red-400 p-3 flex-shrink-0">
              <AlertCircle className="w-5 h-5 text-red-400" />
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-light-primary">Pending Review</h4>
              <p className="text-light-on-surface-variant text-sm">14 pending</p>
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          {/* Provider cards would be listed here */}
          <div className="px-3 py-2 bg-light-surface rounded hover:bg-brand-navy/5 transition-colors">
            <div className="flex items-center gap-3">
              <Droplets className="w-4 h-4 text-brand-navy flex-shrink-0" />
              <div>
                <span className="font-medium text-light-primary">New Provider</span>
                <span className="text-light-on-surface-variant text-sm">- applied for verification</span>
              </div>
            </div>
          </div>
          <div className="px-3 py-2 bg-light-surface rounded hover:bg-brand-navy/5 transition-colors">
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-brand-navy flex-shrink-0" />
              <div>
                <span className="font-medium text-light-primary">Contact Provider</span>
                <span className="text-light-on-surface-variant text-sm">- verification pending</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AdminProvidersPage;