import { useState, useEffect } from 'react';

const ProfilePage = () => {
  const userRole = localStorage.getItem('tanksathi-user-role');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  // Initialize form from localStorage or defaults
  useEffect(() => {
    const savedName = localStorage.getItem('tanksathi-user-name');
    const savedEmail = localStorage.getItem('tanksathi-user-email');
    if (savedName) setName(savedName);
    if (savedEmail) setEmail(savedEmail);
  }, []);

  // Save on change
  useEffect(() => {
    if (name) localStorage.setItem('tanksathi-user-name', name);
    if (email) localStorage.setItem('tanksathi-user-email', email);
  }, [name, email]);

  return (
    <section className="py-12">
      <div className="max-w-xl mx-auto p-4">
        <NavbarDashboard />

        <div className="bg-light-surface-container-lowest rounded-2xl border border-light-outline-variant p-6">
          <h2 className="font-headline text-2xl font-bold text-brand-navy mb-4">
            Profile
          </h2>

          {error && (
            <div className="bg-warning-container border-warning/20 text-warning/60 rounded p-3 mb-4">
              <p className="text-warning text-sm">{error}</p>
            </div>
          )}

          <form className="space-y-4">
            <div>
              <label className="block text-light-on-surface-variant mb-2">
                Full Name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                type="text"
                required
                className="w-full border rounded p-2 focus:border-brand-navy"
              />
            </div>
            <div>
              <label className="block text-light-on-surface-variant mb-2">
                Email
              </label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                required
                className="w-full border rounded p-2 focus:border-brand-navy"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                className="flex-1 bg-brand-navy text-light-on-primary px-4 py-2 rounded-md font-medium transition-colors hover:bg-brand-navy/90">
                Update Profile
              </button>
              <button
                type="button"
                className="flex-1 text-light-on-surface-variant rounded-md px-4 py-2 border border-light-outline-variant hover:border-brand-navy transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};