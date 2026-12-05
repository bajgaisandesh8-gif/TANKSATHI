const ProviderServicesPage = () => {
  return (
    <section className="py-12">
      <div className="max-w-2xl mx-auto p-4">
        <NavbarDashboard />
        <h2 className="font-headline text-2xl font-bold text-brand-navy mb-4">
          My Services
        </h2>
        <p className="text-light-on-surface-variant mb-6">
          Manage your service offerings and pricing.
        </p>

        {/* Add Service Form */}
        <div className="bg-light-surface-container-lowest rounded-2xl p-4 border border-light-outline-variant mb-6">
          <h3 className="font-headline text-xl font-bold text-brand-navy mb-3">
            Add New Service
          </h3>
          <form className="space-y-4">
            <div>
              <label className="block text-light-on-surface-variant mb-2">
                Service Name
              </label>
              <input
                type="text"
                required
                className="w-full border rounded p-2 focus:border-brand-navy"
                placeholder="e.g., Water Tank Cleaning"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-light-on-surface-variant mb-2">
                  Pricing Type
                </label>
                <select
                  className="w-full border rounded p-2 focus:border-brand-navy"
                >
                  <option value="quotation">Quotation-based</option>
                  <option value="starting_from">Starting from NPR</option>
                  <option value="per_liter">Per Liter</option>
                  <option value="quotation">Quotation</option>
                </select>
              </div>
              <div>
                <label className="block text-light-on-surface-variant mb-2">
                  Starting Price (NPR)
                </label>
                <input
                  type="number"
                  required
                  className="w-full border rounded p-2 focus:border-brand-navy"
                  placeholder="e.g., 3000"
                />
              </div>
            </div>
            <div>
              <label className="block text-light-on-surface-variant mb-2">
                Description
              </label>
              <textarea
                rows={3}
                required
                className="w-full border rounded p-2 focus:border-brand-navy"
                placeholder="Describe your service..."
              ></textarea>
            </div>
            <button
              type="submit"
              className="w-full bg-brand-navy text-light-on-primary px-4 py-2 rounded-md font-medium transition-colors hover:bg-brand-navy/90"
            >
              Add Service
            </button>
          </form>
        </div>

        {/* Existing Services */}
        <div>
          <h3 className="font-headline text-xl font-bold text-brand-navy mb-3">
            My Services
          </h3>
          {/* Services would be listed here */}
          <p className="text-light-on-surface-variant text-sm">
            No services added yet. Add your first service above.
          </p>
        </div>
      </div>
    </section>
  );
};

export default ProviderServicesPage;