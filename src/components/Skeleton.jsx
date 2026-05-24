import './Skeleton.css';

export function SkeletonRow() {
  return (
    <tr className="skeleton-row">
      <td><div className="skeleton skeleton--avatar" /></td>
      <td><div className="skeleton skeleton--text" /></td>
      <td><div className="skeleton skeleton--text skeleton--short" /></td>
      <td><div className="skeleton skeleton--text skeleton--medium" /></td>
      <td><div className="skeleton skeleton--text skeleton--short" /></td>
      <td><div className="skeleton skeleton--badge" /></td>
      <td><div className="skeleton skeleton--actions" /></td>
    </tr>
  );
}

export function SkeletonCard() {
  return (
    <div className="skeleton-card">
      <div className="skeleton skeleton--circle" />
      <div className="skeleton-card__body">
        <div className="skeleton skeleton--text" />
        <div className="skeleton skeleton--text skeleton--short" />
        <div className="skeleton skeleton--text skeleton--medium" />
      </div>
    </div>
  );
}

export function SkeletonDetail() {
  return (
    <div className="skeleton-detail">
      {[1,2,3,4].map(i => (
        <div key={i} className="skeleton-detail__section">
          <div className="skeleton skeleton--title" />
          {[1,2,3].map(j => (
            <div key={j} className="skeleton skeleton--text" style={{ animationDelay: `${(i+j)*0.05}s` }} />
          ))}
        </div>
      ))}
    </div>
  );
}
