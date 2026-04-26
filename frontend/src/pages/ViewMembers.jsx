import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL, getMemberImageSrc, getMemberMetaLine } from '../utils/memberUtils';

function ViewMembers() {
  const [members, setMembers] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [deletingId, setDeletingId] = useState('');

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/members`);
        setMembers(response.data);
        setLoading(false);
      } catch (err) {
        setLoadError('Failed to load members. Please try again later.');
        setLoading(false);
      }
    };

    fetchMembers();
  }, []);

  const handleDelete = async (memberId, memberName) => {
    const shouldDelete = window.confirm(`Delete ${memberName}'s profile from TEAMJARVIS? This action cannot be undone.`);

    if (!shouldDelete) {
      return;
    }

    try {
      setDeletingId(memberId);
      setActionError('');
      await axios.delete(`${API_BASE_URL}/api/members/${memberId}`);
      setMembers((currentMembers) => currentMembers.filter((member) => member._id !== memberId));
    } catch (err) {
      setActionError('Failed to delete member. Please try again.');
    } finally {
      setDeletingId('');
    }
  };

  const filteredMembers = members.filter((member) => {
    const haystack = [
      member.name,
      member.role,
      member.email,
      member.rollNumber,
      member.department,
      member.year,
      member.additionalDetails
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return haystack.includes(query.toLowerCase());
  });

  if (loading) return <div className="loader">Loading database records...</div>;
  if (loadError) return <div className="error-message">{loadError}</div>;

  return (
    <div className="page-shell members-grid-wrapper">
      <div className="members-grid-header">
        <h2 className="page-title">DATA <span>GRID</span></h2>
        <p className="page-subtitle">Active team members in the system</p>
        
        <div className="search-container">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="search-icon"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input 
            type="text" 
            className="search-input" 
            placeholder="Search members..." 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {actionError && <div className="error-message">{actionError}</div>}

      {filteredMembers.length === 0 ? (
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>
          {members.length === 0 ? 'No members found in the database.' : 'No members matched your search.'}
        </div>
      ) : (
        <div className="members-grid">
          {filteredMembers.map((member) => (
            <div className="member-card member-card-full" key={member._id}>
              <div className="card-corner-decor card-corner-tl"></div>
              <div className="card-corner-decor card-corner-tr"></div>
              <div className="card-corner-decor card-corner-bl"></div>
              <div className="card-corner-decor card-corner-br"></div>

              <div className="member-image-wrapper">
                <img 
                  src={getMemberImageSrc(member)}
                  alt={member.name} 
                  className="member-image" 
                  onError={(e) => { e.currentTarget.src = getMemberImageSrc({ name: member.name }); }}
                />
                <div className="status-indicator"></div>
              </div>
              
              <h3 className="member-name">{member.name}</h3>
              <p className="member-role">{member.role}</p>
              <p className="member-email">{member.email}</p>
              {member.rollNumber && <p className="member-roll-number">Roll No: {member.rollNumber}</p>}
              <p className="member-meta member-meta-card">{getMemberMetaLine(member) || 'Profile registered in TEAMJARVIS'}</p>
              
              <div className="active-text-label">
                <div className="dot"></div>
                ACTIVE
              </div>

              <Link to={`/member/${member._id}`} className="btn btn-full">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                View Details
              </Link>

              <div className="member-card-secondary-actions">
                <Link to={`/edit-member/${member._id}`} className="btn btn-compact">
                  Edit Profile
                </Link>
                <button
                  type="button"
                  className="btn btn-danger btn-compact"
                  onClick={() => handleDelete(member._id, member.name)}
                  disabled={deletingId === member._id}
                >
                  {deletingId === member._id ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ViewMembers;
