import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL, getMemberImageSrc, getMemberMetaLine } from '../utils/memberUtils';

const fallbackPreviewMembers = [
  {
    _id: '',
    name: 'Alex Chen',
    role: 'Team Lead & Full Stack Developer',
    rollNumber: '22CS041',
    department: 'Computer Science',
    year: '4th'
  },
  {
    _id: '',
    name: 'Sarah Martinez',
    role: 'UI/UX Designer & Frontend Developer',
    rollNumber: '22CS057',
    department: 'Design Systems',
    year: '4th'
  }
];

function Home() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/members`);
        setMembers(response.data);
      } catch (err) {
        console.error('Error fetching stats', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMembers();
  }, []);

  const previewMembers = members.length > 0 ? members.slice(0, 2) : fallbackPreviewMembers;
  const stats = {
    total: members.length,
    active: members.length
  };
  const homeStageClassName = `home-members-stage ${previewMembers.length === 1 ? 'home-members-stage-single' : ''}`.trim();

  return (
    <div className="page-shell home-container">
      <div className="home-hero-grid">
        <section className="home-hero-content">
          <h1 className="home-title">
            <span className="home-title-highlight">TEAMJARVIS</span>
            <span className="home-title-base">CONTROL SYSTEM</span>
          </h1>

          <p className="home-subtitle">
            Team management interface for seamless collaboration,
            member tracking, and quick access to project-ready profiles.
          </p>

          <div className="home-actions">
            <Link to="/add-member" className="btn btn-hero-primary">
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><line x1="20" y1="8" x2="20" y2="14"></line><line x1="23" y1="11" x2="17" y2="11"></line></svg>
              Add Member
            </Link>

            <Link to="/view-members" className="btn btn-hero-secondary">
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
              View Members
            </Link>
          </div>

          <div className="home-stats-grid">
            <div className="stat-card">
              <div className="stat-value stat-value-cyan">{stats.total}</div>
              <div className="stat-label">Total Members</div>
            </div>

            <div className="stat-card stat-card-purple">
              <div className="stat-value stat-value-purple">{stats.active}</div>
              <div className="stat-label">{loading ? 'Syncing member data' : 'Active Members'}</div>
            </div>
          </div>
        </section>

        <aside className={homeStageClassName} aria-label="Member highlights">
          <div className="home-stage-outline home-stage-outline-left"></div>
          <div className="home-stage-outline home-stage-outline-right"></div>
          <div className="home-stage-dot home-stage-dot-one"></div>
          <div className="home-stage-dot home-stage-dot-two"></div>

          {previewMembers.map((member, index) => {
            const isRealMember = Boolean(member._id);
            const detailLink = isRealMember ? `/member/${member._id}` : '/add-member';
            const metaLine = getMemberMetaLine(member) || 'Profile ready for system sync';

            return (
              <article
                key={member._id || `${member.name}-${index}`}
                className={`member-card member-card-home member-card-home-${index + 1}`}
              >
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
                <p className="member-meta">{metaLine}</p>

                <Link to={detailLink} className="member-inline-link">
                  {isRealMember ? 'View Profile' : 'Add First Member'} <span aria-hidden="true">{'->'}</span>
                </Link>
              </article>
            );
          })}
        </aside>
      </div>
    </div>
  );
}

export default Home;
