import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUsers, searchUsers, getAllUsers, addUser, updateUser, deleteUser } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { SkeletonRow } from '../components/Skeleton';
import UserModal from '../components/UserModal';
import ConfirmDialog from '../components/ConfirmDialog';
import './UsersPage.css';

const PAGE_SIZE = 10;

function RoleBadge({ role }) {
  const color = role === 'admin' ? 'purple' : role === 'moderator' ? 'blue' : 'green';
  return <span className={`role-badge role-badge--${color}`}>{role || 'user'}</span>;
}

function Avatar({ src, name }) {
  const [err, setErr] = useState(false);
  const initials = name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?';
  if (err || !src) return <div className="avatar avatar--fallback">{initials}</div>;
  return <img className="avatar" src={src} alt={name} onError={() => setErr(true)} loading="lazy" />;
}

export default function UsersPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);

  // filters
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [genderFilter, setGenderFilter] = useState('');
  const [sortKey, setSortKey] = useState('');
  const [sortDir, setSortDir] = useState('asc');

  // modals
  const [modalUser, setModalUser] = useState(undefined); // undefined = closed, null = create, obj = edit
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const searchTimeout = useRef(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let data;
      if (search.trim()) {
        data = await searchUsers(search.trim());
      } else {
        data = await getAllUsers();
      }

      let list = data.users || [];

      // filter
      if (roleFilter) list = list.filter(u => u.role === roleFilter);
      if (genderFilter) list = list.filter(u => u.gender === genderFilter);

      // sort
      if (sortKey === 'name') {
        list = [...list].sort((a, b) => {
          const na = `${a.firstName} ${a.lastName}`.toLowerCase();
          const nb = `${b.firstName} ${b.lastName}`.toLowerCase();
          return sortDir === 'asc' ? na.localeCompare(nb) : nb.localeCompare(na);
        });
      } else if (sortKey === 'age') {
        list = [...list].sort((a, b) => sortDir === 'asc' ? a.age - b.age : b.age - a.age);
      }

      setTotal(list.length);
      setUsers(list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, genderFilter, sortKey, sortDir, page]);

  useEffect(() => {
    clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => load(), 300);
    return () => clearTimeout(searchTimeout.current);
  }, [load]);

  const handleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
    setPage(1);
  };

  const handleSearch = (val) => { setSearch(val); setPage(1); };
  const handleRoleFilter = (val) => { setRoleFilter(val); setPage(1); };
  const handleGenderFilter = (val) => { setGenderFilter(val); setPage(1); };

  const handleSave = async (formData) => {
    if (modalUser?.id) {
      const updated = await updateUser(modalUser.id, formData);
      setUsers(prev => prev.map(u => u.id === modalUser.id ? { ...u, ...updated } : u));
      showToast('User updated successfully', 'success');
    } else {
      const created = await addUser(formData);
      showToast('User created successfully', 'success');
      load();
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteUser(deleteTarget.id);
      setUsers(prev => prev.filter(u => u.id !== deleteTarget.id));
      setTotal(t => t - 1);
      showToast(`${deleteTarget.firstName} ${deleteTarget.lastName} deleted`, 'success');
    } catch {
      showToast('Failed to delete user', 'error');
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const totalPages = Math.ceil(total / PAGE_SIZE);
  const SortIcon = ({ k }) => {
    if (sortKey !== k) return <svg className="sort-icon sort-icon--inactive" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4"/></svg>;
    return sortDir === 'asc'
      ? <svg className="sort-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 4l-8 8h16z"/></svg>
      : <svg className="sort-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 20l8-8H4z"/></svg>;
  };

  return (
    <div className="users-page">
      <div className="users-page__inner">
        {/* Page Header */}
        <div className="page-header">
          <div>
            <h1 className="page-title">User Management</h1>
            <p className="page-subtitle">{total} users total</p>
          </div>
          <button className="btn btn--primary" onClick={() => setModalUser(null)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Add User
          </button>
        </div>

        {/* Filters */}
        <div className="filters">
          <div className="filter-search">
            <svg className="filter-search__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input
              type="text"
              className="filter-search__input"
              placeholder="Search by name or email..."
              value={search}
              onChange={e => handleSearch(e.target.value)}
            />
            {search && (
              <button className="filter-search__clear" onClick={() => handleSearch('')}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            )}
          </div>

          <div className="filter-selects">
            <select value={roleFilter} onChange={e => handleRoleFilter(e.target.value)} className="filter-select">
              <option value="">All Roles</option>
              <option value="admin">Admin</option>
              <option value="moderator">Moderator</option>
              <option value="user">User</option>
            </select>

            <select value={genderFilter} onChange={e => handleGenderFilter(e.target.value)} className="filter-select">
              <option value="">All Genders</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>

            {(roleFilter || genderFilter || search || sortKey) && (
              <button className="filter-clear-btn" onClick={() => { setRoleFilter(''); setGenderFilter(''); setSearch(''); setSortKey(''); setSortDir('asc'); setPage(1); }}>
                Clear all
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="table-wrapper">
          {error ? (
            <div className="error-state">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              <p>{error}</p>
              <button className="btn btn--ghost" onClick={load}>Retry</button>
            </div>
          ) : (
            <table className="users-table">
              <thead>
                <tr>
                  <th style={{ width: 48 }}></th>
                  <th>
                    <button className="sort-btn" onClick={() => handleSort('name')}>
                      Name <SortIcon k="name" />
                    </button>
                  </th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Company</th>
                  <th>
                    <button className="sort-btn" onClick={() => handleSort('age')}>
                      Age <SortIcon k="age" />
                    </button>
                  </th>
                  <th>Role</th>
                  <th style={{ width: 130 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading
                  ? Array.from({ length: 10 }).map((_, i) => <SkeletonRow key={i} />)
                  : users.length === 0
                  ? (
                    <tr>
                      <td colSpan={8}>
                        <div className="empty-state">
                          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>
                          <p>No users found</p>
                        </div>
                      </td>
                    </tr>
                  )
                  : users.map(user => (
                    <tr key={user.id} className="user-row">
                      <td>
                        <Avatar src={user.image} name={`${user.firstName} ${user.lastName}`} />
                      </td>
                      <td>
                        <div className="user-name">{user.firstName} {user.lastName}</div>
                      </td>
                      <td className="text-muted">{user.email}</td>
                      <td className="text-muted">{user.phone}</td>
                      <td className="text-muted">{user.company?.name || '—'}</td>
                      <td className="text-muted">{user.age}</td>
                      <td><RoleBadge role={user.role} /></td>
                      <td>
                        <div className="action-btns">
                          <button className="action-btn action-btn--view" title="View" onClick={() => navigate(`/users/${user.id}`)}>
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                          </button>
                          <button className="action-btn action-btn--edit" title="Edit" onClick={() => setModalUser(user)}>
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                          </button>
                          <button className="action-btn action-btn--delete" title="Delete" onClick={() => setDeleteTarget(user)}>
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                }
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="pagination">
            <span className="pagination__info">
              Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total}
            </span>
            <div className="pagination__btns">
              <button
                className="pagination__btn"
                onClick={() => setPage(1)}
                disabled={page === 1}
                aria-label="First page"
              >«</button>
              <button
                className="pagination__btn"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >‹</button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let p;
                if (totalPages <= 5) p = i + 1;
                else if (page <= 3) p = i + 1;
                else if (page >= totalPages - 2) p = totalPages - 4 + i;
                else p = page - 2 + i;
                return (
                  <button
                    key={p}
                    className={`pagination__btn${page === p ? ' pagination__btn--active' : ''}`}
                    onClick={() => setPage(p)}
                  >{p}</button>
                );
              })}
              <button
                className="pagination__btn"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >›</button>
              <button
                className="pagination__btn"
                onClick={() => setPage(totalPages)}
                disabled={page === totalPages}
                aria-label="Last page"
              >»</button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {modalUser !== undefined && (
        <UserModal
          user={modalUser}
          onClose={() => setModalUser(undefined)}
          onSave={handleSave}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete User"
          message={`Are you sure you want to delete ${deleteTarget.firstName} ${deleteTarget.lastName}? This action cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}
    </div>
  );
}
