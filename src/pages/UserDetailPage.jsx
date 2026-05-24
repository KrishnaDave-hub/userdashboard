import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getUserById } from '../utils/api';
import { SkeletonDetail } from '../components/Skeleton';
import './UserDetailPage.css';

function InfoRow({ label, value }) {
  if (!value) return null;
  return (
    <div className="info-row">
      <span className="info-row__label">{label}</span>
      <span className="info-row__value">{value}</span>
    </div>
  );
}

function Section({ title, icon, children }) {
  return (
    <div className="detail-section">
      <div className="detail-section__header">
        <span className="detail-section__icon">{icon}</span>
        <h3 className="detail-section__title">{title}</h3>
      </div>
      <div className="detail-section__body">{children}</div>
    </div>
  );
}

function Avatar({ src, name }) {
  const [err, setErr] = useState(false);
  const initials = name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?';
  if (err || !src) return <div className="detail-avatar detail-avatar--fallback">{initials}</div>;
  return <img className="detail-avatar" src={src} alt={name} onError={() => setErr(true)} />;
}

function RoleBadge({ role }) {
  const color = role === 'admin' ? 'purple' : role === 'moderator' ? 'blue' : 'green';
  return <span className={`role-badge role-badge--${color} role-badge--lg`}>{role || 'user'}</span>;
}

export default function UserDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getUserById(id)
      .then(setUser)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="detail-page">
      <div className="detail-page__inner">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          Back
        </button>
        <SkeletonDetail />
      </div>
    </div>
  );

  if (error) return (
    <div className="detail-page">
      <div className="detail-page__inner">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          Back
        </button>
        <div className="error-state">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <p>{error}</p>
          <button className="btn btn--ghost" onClick={() => navigate('/')}>Go back</button>
        </div>
      </div>
    </div>
  );

  const fullName = `${user.firstName} ${user.lastName}`;
  const fullAddress = [user.address?.address, user.address?.city, user.address?.state, user.address?.country].filter(Boolean).join(', ');

  return (
    <div className="detail-page">
      <div className="detail-page__inner">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          Back to users
        </button>

        {/* Hero */}
        <div className="detail-hero">
          <div className="detail-hero__bg" />
          <div className="detail-hero__content">
            <Avatar src={user.image} name={fullName} />
            <div className="detail-hero__info">
              <h1 className="detail-hero__name">{fullName}</h1>
              <p className="detail-hero__sub">{user.company?.title} {user.company?.name ? `at ${user.company.name}` : ''}</p>
              <div className="detail-hero__badges">
                <RoleBadge role={user.role} />
                <span className="gender-badge">{user.gender}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="detail-grid">
          <Section
            title="Basic Information"
            icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>}
          >
            <InfoRow label="Full Name" value={fullName} />
            <InfoRow label="Email" value={user.email} />
            <InfoRow label="Phone" value={user.phone} />
            <InfoRow label="Age" value={user.age} />
            <InfoRow label="Gender" value={user.gender} />
            <InfoRow label="Role" value={user.role} />
          </Section>

          <Section
            title="Address"
            icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>}
          >
            <InfoRow label="Address" value={user.address?.address} />
            <InfoRow label="City" value={user.address?.city} />
            <InfoRow label="State" value={user.address?.state} />
            <InfoRow label="Country" value={user.address?.country} />
            <InfoRow label="Postal Code" value={user.address?.postalCode} />
          </Section>

          <Section
            title="Company"
            icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>}
          >
            <InfoRow label="Company" value={user.company?.name} />
            <InfoRow label="Department" value={user.company?.department} />
            <InfoRow label="Title" value={user.company?.title} />
          </Section>

          <Section
            title="Additional"
            icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>}
          >
            <InfoRow label="Birth Date" value={user.birthDate} />
            <InfoRow label="University" value={user.university} />
            <InfoRow label="Blood Group" value={user.bloodGroup} />
            <InfoRow label="Height" value={user.height ? `${user.height} cm` : null} />
            <InfoRow label="Weight" value={user.weight ? `${user.weight} kg` : null} />
            <InfoRow label="Eye Color" value={user.eyeColor} />
          </Section>
        </div>
      </div>
    </div>
  );
}
