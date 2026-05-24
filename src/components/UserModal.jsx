import { useState, useEffect } from 'react';
import './UserModal.css';

const EMPTY = {
  firstName: '', lastName: '', email: '', phone: '', age: '',
  gender: '', role: '', image: '', address: { address: '', city: '', state: '', country: '' },
  company: { name: '', department: '', title: '' }
};

function getField(user, path) {
  return path.split('.').reduce((o, k) => o?.[k] ?? '', user);
}

export default function UserModal({ user, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
        age: user.age || '',
        gender: user.gender || '',
        role: user.role || '',
        image: user.image || '',
        address: {
          address: user.address?.address || '',
          city: user.address?.city || '',
          state: user.address?.state || '',
          country: user.address?.country || '',
        },
        company: {
          name: user.company?.name || '',
          department: user.company?.department || '',
          title: user.company?.title || '',
        }
      });
    } else {
      setForm(EMPTY);
    }
    setErrors({});
  }, [user]);

  const set = (key, val) => setForm(prev => {
    const parts = key.split('.');
    if (parts.length === 1) return { ...prev, [key]: val };
    return { ...prev, [parts[0]]: { ...prev[parts[0]], [parts[1]]: val } };
  });

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = 'Required';
    if (!form.lastName.trim()) e.lastName = 'Required';
    if (!form.email.trim()) e.email = 'Required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email';
    if (!form.phone.trim()) e.phone = 'Required';
    if (!form.age || isNaN(Number(form.age)) || Number(form.age) < 1) e.age = 'Valid age required';
    if (!form.gender) e.gender = 'Required';
    if (!form.role.trim()) e.role = 'Required';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const isEdit = !!user?.id;

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal__header">
          <h2 className="modal__title">{isEdit ? 'Edit User' : 'Add New User'}</h2>
          <button className="modal__close" onClick={onClose} aria-label="Close">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <form className="modal__form" onSubmit={handleSubmit} noValidate>
          <div className="modal__scroll">
            <section className="modal__section">
              <h3 className="modal__section-title">Personal Info</h3>
              <div className="modal__grid">
                <Field label="First Name *" error={errors.firstName}>
                  <input type="text" value={form.firstName} onChange={e => set('firstName', e.target.value)} className={errors.firstName ? 'error' : ''} placeholder="John" />
                </Field>
                <Field label="Last Name *" error={errors.lastName}>
                  <input type="text" value={form.lastName} onChange={e => set('lastName', e.target.value)} className={errors.lastName ? 'error' : ''} placeholder="Doe" />
                </Field>
                <Field label="Email *" error={errors.email}>
                  <input type="email" value={form.email} onChange={e => set('email', e.target.value)} className={errors.email ? 'error' : ''} placeholder="john@example.com" />
                </Field>
                <Field label="Phone *" error={errors.phone}>
                  <input type="text" value={form.phone} onChange={e => set('phone', e.target.value)} className={errors.phone ? 'error' : ''} placeholder="+1 999-888-7777" />
                </Field>
                <Field label="Age *" error={errors.age}>
                  <input type="number" min="1" max="120" value={form.age} onChange={e => set('age', e.target.value)} className={errors.age ? 'error' : ''} placeholder="28" />
                </Field>
                <Field label="Gender *" error={errors.gender}>
                  <select value={form.gender} onChange={e => set('gender', e.target.value)} className={errors.gender ? 'error' : ''}>
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </Field>
                <Field label="Role *" error={errors.role}>
                  <input type="text" value={form.role} onChange={e => set('role', e.target.value)} className={errors.role ? 'error' : ''} placeholder="e.g. admin, moderator" />
                </Field>
                <Field label="Profile Image URL">
                  <input type="url" value={form.image} onChange={e => set('image', e.target.value)} placeholder="https://..." />
                </Field>
              </div>
            </section>

            <section className="modal__section">
              <h3 className="modal__section-title">Address</h3>
              <div className="modal__grid">
                <Field label="Address Line" span>
                  <input type="text" value={form.address.address} onChange={e => set('address.address', e.target.value)} placeholder="123 Main St" />
                </Field>
                <Field label="City">
                  <input type="text" value={form.address.city} onChange={e => set('address.city', e.target.value)} placeholder="New York" />
                </Field>
                <Field label="State">
                  <input type="text" value={form.address.state} onChange={e => set('address.state', e.target.value)} placeholder="NY" />
                </Field>
                <Field label="Country">
                  <input type="text" value={form.address.country} onChange={e => set('address.country', e.target.value)} placeholder="United States" />
                </Field>
              </div>
            </section>

            <section className="modal__section">
              <h3 className="modal__section-title">Company</h3>
              <div className="modal__grid">
                <Field label="Company Name">
                  <input type="text" value={form.company.name} onChange={e => set('company.name', e.target.value)} placeholder="Acme Corp" />
                </Field>
                <Field label="Department">
                  <input type="text" value={form.company.department} onChange={e => set('company.department', e.target.value)} placeholder="Engineering" />
                </Field>
                <Field label="Title">
                  <input type="text" value={form.company.title} onChange={e => set('company.title', e.target.value)} placeholder="Senior Developer" />
                </Field>
              </div>
            </section>
          </div>

          <div className="modal__footer">
            <button type="button" className="btn btn--ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? <span className="btn__spinner" /> : null}
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, error, children, span }) {
  return (
    <div className={`field${span ? ' field--span' : ''}${error ? ' field--error' : ''}`}>
      <label className="field__label">{label}</label>
      {children}
      {error && <span className="field__error">{error}</span>}
    </div>
  );
}
