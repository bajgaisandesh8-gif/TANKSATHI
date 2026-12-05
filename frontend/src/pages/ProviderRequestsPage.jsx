const ProviderRequestsPage = () => {
  return (
    <section className="py-12">
      <div className="max-w-2xl mx-auto p-4">
        <NavbarDashboard />
        <h2 className="font-headline text-2xl font-bold text-brand-navy mb-4">
          Booking Requests
        </h2>
        <p className="text-light-on-surface-variant mb-4">
          Pending booking requests awaiting your response.
        </p>
        <div className="space-y-3">
          {/* Request card placeholder */}
          <div className="bg-light-surface-container-lowest rounded-2xl p-4 border border-light-outline-variant">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-brand-navy flex-shrink-0 mt-1" />
              <div>
                <p className="font-medium text-light-primary">New booking request received</p>
                <p className="text-light-on-surface-variant text-sm">
                  Review details and accept or reject the request.
                </p>
              </div>
            </div>
          </div>
          {/* More requests would be listed here */}
          {/* <div className="mt-3 text-center text-light-on-surface-variant small">
            No pending requests
          </div> */}
        </div>
      </div>
    </section>
  );
};

export default ProviderRequestsPage;