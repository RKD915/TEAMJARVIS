import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  API_BASE_URL,
  formatMemberId,
  formatYearLabel,
  getMemberImageSrc
} from '../utils/memberUtils';

function MemberDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchMember = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/members/${id}`);
        setMember(response.data);
        setLoading(false);
      } catch (err) {
        setError('Failed to load member details. They might have been removed.');
        setLoading(false);
      }
    };

    fetchMember();
  }, [id]);

  const handleDelete = async () => {
    if (!member) {
      return;
    }

    const shouldDelete = window.confirm(`Delete ${member.name}'s profile from TEAMJARVIS? This action cannot be undone.`);

    if (!shouldDelete) {
      return;
    }

    try {
      setDeleting(true);
      setActionError('');
      await axios.delete(`${API_BASE_URL}/api/members/${member._id}`);
      navigate('/view-members');
    } catch (err) {
      setActionError('Failed to delete member profile. Please try again.');
      setDeleting(false);
    }
  };

  if (loading) return <div className="loader">Loading member dossier...</div>;
  if (error) return <div className="page-shell error-message details-error">{error}</div>;
  if (!member) return <div className="page-shell error-message details-error">Member not found.</div>;

  return (
    <div className="page-shell details-wrapper">
      <Link to="/view-members" className="back-link">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
        Back
      </Link>

      <div className="details-banner-container">
        <div className="details-banner"></div>
        <div className="details-profile-wrapper">
          <img 
            src={getMemberImageSrc(member)}
            alt={member.name} 
            className="details-profile-image" 
            onError={(e) => { e.currentTarget.src = getMemberImageSrc({ name: member.name }); }}
          />
        </div>
      </div>

      <div className="details-header">
        <h2 className="details-name">{member.name}</h2>
        <div className="details-role">{member.role}</div>
        <div className="details-active-badge">
          <svg className="icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
          ACTIVE
        </div>
      </div>

      <div className="details-cards-grid">
        <div className="detail-info-card">
          <div className="detail-icon-box">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
          </div>
          <div className="detail-content">
            <div className="detail-label">Email Address</div>
            <div className="detail-value">{member.email}</div>
          </div>
        </div>

        {member.contactNumber && (
          <div className="detail-info-card">
            <div className="detail-icon-box" style={{ color: '#b388ff', backgroundColor: 'rgba(179, 136, 255, 0.05)' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
            </div>
            <div className="detail-content">
              <div className="detail-label">Contact Number</div>
              <div className="detail-value">{member.contactNumber}</div>
            </div>
          </div>
        )}

        <div className="detail-info-card">
          <div className="detail-icon-box" style={{ color: '#b388ff', backgroundColor: 'rgba(179, 136, 255, 0.05)' }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>
          </div>
          <div className="detail-content">
            <div className="detail-label">Position</div>
            <div className="detail-value">{member.role}</div>
          </div>
        </div>

        {member.rollNumber && (
          <div className="detail-info-card">
            <div className="detail-icon-box">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16"></path><path d="M7 4v16"></path><path d="M17 4v16"></path><path d="M4 17h16"></path></svg>
            </div>
            <div className="detail-content">
              <div className="detail-label">Roll Number</div>
              <div className="detail-value">{member.rollNumber}</div>
            </div>
          </div>
        )}

        {member.department && (
          <div className="detail-info-card">
            <div className="detail-icon-box">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 1 9l11 6 9-4.91V17h2V9L12 3z"></path><path d="m5 12.54 7 3.82 7-3.82"></path><path d="M12 21V9"></path></svg>
            </div>
            <div className="detail-content">
              <div className="detail-label">Department</div>
              <div className="detail-value">{member.department}</div>
            </div>
          </div>
        )}

        {member.year && (
          <div className="detail-info-card">
            <div className="detail-icon-box" style={{ color: '#b388ff', backgroundColor: 'rgba(179, 136, 255, 0.05)' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2v4"></path><path d="M16 2v4"></path><rect x="3" y="4" width="18" height="18" rx="2"></rect><path d="M3 10h18"></path></svg>
            </div>
            <div className="detail-content">
              <div className="detail-label">Year / Semester</div>
              <div className="detail-value">{formatYearLabel(member.year)}</div>
            </div>
          </div>
        )}

        <div className="detail-info-card">
          <div className="detail-icon-box">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
          </div>
          <div className="detail-content">
            <div className="detail-label">Additional Information</div>
            <div className="detail-value">{member.additionalDetails || 'No additional details provided.'}</div>
          </div>
        </div>

        <div className="detail-info-card">
          <div className="detail-icon-box">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
          </div>
          <div className="detail-content">
            <div className="detail-label">Member ID</div>
            <div className="detail-value">{formatMemberId(member._id)}</div>
          </div>
        </div>
      </div>

      {actionError && <div className="error-message details-inline-error">{actionError}</div>}

      <div className="details-actions">
        <Link to="/view-members" className="btn">
          View All Members
        </Link>
        <Link to={`/edit-member/${member._id}`} className="btn btn-primary">
          Edit Profile
        </Link>
        <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
          {deleting ? 'Deleting...' : 'Delete Profile'}
        </button>
      </div>
    </div>
  );
}

export default MemberDetails;
