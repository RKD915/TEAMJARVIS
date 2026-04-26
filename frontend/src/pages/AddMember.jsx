import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import {
  API_BASE_URL,
  buildAvatarFallback,
  getMemberImageSrc
} from '../utils/memberUtils';

const EMPTY_FORM_DATA = {
  name: '',
  role: '',
  email: '',
  contactNumber: '',
  rollNumber: '',
  department: '',
  year: '',
  additionalDetails: ''
};

function AddMember() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState(EMPTY_FORM_DATA);
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [existingImagePreview, setExistingImagePreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(isEditMode);
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (!image) {
      setImagePreview('');
      return undefined;
    }

    const previewUrl = URL.createObjectURL(image);
    setImagePreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [image]);

  useEffect(() => {
    if (!isEditMode) {
      setPageLoading(false);
      setLoadError('');
      setFormData(EMPTY_FORM_DATA);
      setImage(null);
      setImagePreview('');
      setExistingImagePreview('');
      setStep(1);
      return undefined;
    }

    let isMounted = true;

    const fetchMember = async () => {
      try {
        setPageLoading(true);
        setLoadError('');
        setImage(null);
        setImagePreview('');
        setExistingImagePreview('');
        setStep(1);

        const response = await axios.get(`${API_BASE_URL}/api/members/${id}`);
        const member = response.data;

        if (!isMounted) {
          return;
        }

        setFormData({
          name: member.name || '',
          role: member.role || '',
          email: member.email || '',
          contactNumber: member.contactNumber || '',
          rollNumber: member.rollNumber || '',
          department: member.department || '',
          year: member.year || '',
          additionalDetails: member.additionalDetails || ''
        });
        setExistingImagePreview(getMemberImageSrc(member));
      } catch (err) {
        if (isMounted) {
          setLoadError('Failed to load member data for editing. Please return to the members page and try again.');
        }
      } finally {
        if (isMounted) {
          setPageLoading(false);
        }
      }
    };

    fetchMember();

    return () => {
      isMounted = false;
    };
  }, [id, isEditMode]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setImage(e.target.files[0]);
      setError('');
    }
  };

  const validateStep1 = () => {
    if (!formData.name || !formData.role) {
      setError('Please fill in both name and role.');
      return false;
    }
    setError('');
    return true;
  };

  const validateStep2 = () => {
    if (!formData.email || !formData.rollNumber) {
      setError('Please provide email and roll number.');
      return false;
    }
    setError('');
    return true;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
    } else if (step === 2 && validateStep2()) {
      setStep(3);
    }
  };

  const handlePrevious = () => {
    if (step > 1) {
      setStep(step - 1);
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (step === 3 && !image && !isEditMode) {
      setError('Please upload a profile image.');
      return;
    }

    setLoading(true);
    setError('');

    const data = new FormData();
    data.append('name', formData.name);
    data.append('role', formData.role);
    data.append('email', formData.email);
    data.append('contactNumber', formData.contactNumber);
    data.append('rollNumber', formData.rollNumber);
    data.append('department', formData.department);
    data.append('year', formData.year);
    data.append('additionalDetails', formData.additionalDetails);

    if (image) {
      data.append('image', image);
    }

    try {
      if (isEditMode) {
        await axios.put(`${API_BASE_URL}/api/members/${id}`, data, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
        navigate(`/member/${id}`);
      } else {
        await axios.post(`${API_BASE_URL}/api/members`, data, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
        navigate('/view-members');
      }
    } catch (err) {
      setError(err.response?.data?.message || `Error ${isEditMode ? 'updating' : 'adding'} member. Please try again.`);
      setLoading(false);
    }
  };

  if (pageLoading) {
    return <div className="loader">Loading member record...</div>;
  }

  if (loadError) {
    return (
      <div className="page-shell add-member-page">
        <div className="page-header">
          <h2 className="page-title">PROFILE <span>UPDATE</span> PANEL</h2>
          <p className="page-subtitle">Member record could not be loaded.</p>
        </div>
        <div className="form-container">
          <div className="error-message">{loadError}</div>
          <div className="form-actions single">
            <button type="button" className="btn btn-primary" onClick={() => navigate('/view-members')}>
              Back to Members
            </button>
          </div>
        </div>
      </div>
    );
  }

  const previewSrc = imagePreview || existingImagePreview || buildAvatarFallback(formData.name || 'Member');
  const pageTitle = isEditMode ? 'PROFILE' : 'SYSTEM';
  const pageTitleAccent = isEditMode ? 'UPDATE' : 'INPUT';
  const pageTitleSuffix = isEditMode ? ' PANEL' : ' PANEL';
  const pageSubtitle = isEditMode
    ? 'Modify any member field and synchronize the updated profile to TEAMJARVIS.'
    : 'Register new team member into TEAMJARVIS database';

  return (
    <div className="page-shell add-member-page">
      <div className="page-header">
        <h2 className="page-title">{pageTitle} <span>{pageTitleAccent}</span>{pageTitleSuffix}</h2>
        <p className="page-subtitle">{pageSubtitle}</p>
      </div>

      <div className="step-indicator-container">
        <div className="step-item">
          <div className={`step-circle ${step >= 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}`}>
            {step > 1 ? <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> : 1}
          </div>
          <div className={`step-line ${step >= 2 ? 'active' : ''}`}></div>
        </div>
        <div className="step-item">
          <div className={`step-circle ${step >= 2 ? 'active' : ''} ${step > 2 ? 'completed' : ''}`}>
            {step > 2 ? <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> : 2}
          </div>
          <div className={`step-line ${step >= 3 ? 'active' : ''}`}></div>
        </div>
        <div className="step-item">
          <div className={`step-circle ${step === 3 ? 'active' : ''}`}>3</div>
        </div>
      </div>

      <div className="form-container">
        {isEditMode && <div className="form-mode-note">Editing existing member profile. Update the fields you want to change, then save.</div>}
        {error && <div className="error-message">{error}</div>}

        {step === 1 && (
          <div>
            <div className="form-grid">
              <div className="form-group form-group-span-2">
                <label className="form-label">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  className="form-input"
                  placeholder="Enter full name..."
                  value={formData.name}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group form-group-span-2">
                <label className="form-label">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>
                  Role
                </label>
                <input
                  type="text"
                  name="role"
                  className="form-input"
                  placeholder="e.g., Frontend Developer, Designer..."
                  value={formData.role}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-actions single">
              <button type="button" className="btn btn-primary btn-full" onClick={handleNext}>
                Next
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  className="form-input"
                  placeholder="email@teamjarvis.ai"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                  Contact Number
                </label>
                <input
                  type="tel"
                  name="contactNumber"
                  className="form-input"
                  placeholder="Phone details"
                  value={formData.contactNumber}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>
                  Roll Number
                </label>
                <input
                  type="text"
                  name="rollNumber"
                  className="form-input"
                  placeholder="Enter roll number..."
                  value={formData.rollNumber}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3h18v18H3z"></path><path d="M3 9h18"></path><path d="M9 21V9"></path></svg>
                  Department
                </label>
                <input
                  type="text"
                  name="department"
                  className="form-input"
                  placeholder="e.g., CSE, AIML, Design..."
                  value={formData.department}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2v4"></path><path d="M16 2v4"></path><rect x="3" y="4" width="18" height="18" rx="2"></rect><path d="M3 10h18"></path></svg>
                  Year / Semester
                </label>
                <input
                  type="text"
                  name="year"
                  className="form-input"
                  placeholder="e.g., 2nd Year / Sem 6"
                  value={formData.year}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group form-group-span-2">
                <label className="form-label">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                  Additional Details
                </label>
                <textarea
                  name="additionalDetails"
                  className="form-textarea"
                  placeholder="Skills, projects, experience, specialization..."
                  value={formData.additionalDetails}
                  onChange={handleChange}
                ></textarea>
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-stretch" onClick={handlePrevious}>
                Previous
              </button>
              <button type="button" className="btn btn-primary btn-stretch" onClick={handleNext}>
                Next
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <form onSubmit={handleSubmit}>
            <div className="upload-stage">
              <div className="form-group">
                <label className="form-label">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                  Profile Image
                </label>
                <label className="image-upload-box">
                  <div className="upload-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                  </div>
                  <div className="upload-text">
                    {image ? image.name : (isEditMode ? 'Current profile image loaded' : 'Drop image here')}
                  </div>
                  <div className="upload-subtext">
                    {image ? 'Click to change' : (isEditMode ? 'Upload a new file only if you want to replace the current image' : 'or click to browse')}
                  </div>
                  <input
                    type="file"
                    className="file-input"
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                </label>
              </div>

              <div className="upload-preview-card">
                <div className="member-image-wrapper member-image-wrapper-large">
                  <img
                    src={previewSrc}
                    alt={formData.name || 'Member preview'}
                    className="member-image"
                  />
                  <div className="status-indicator"></div>
                </div>

                <h3 className="member-name upload-preview-name">
                  {formData.name || 'Member Preview'}
                </h3>
                <p className="member-role upload-preview-role">
                  {formData.role || 'Role will appear here'}
                </p>
                <div className="upload-preview-meta">
                  {formData.rollNumber || 'Roll number pending'} | {formData.department || 'Department pending'}
                </div>
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-stretch" onClick={handlePrevious} disabled={loading}>
                Previous
              </button>
              <button type="submit" className="btn btn-primary btn-stretch" disabled={loading}>
                {loading ? (isEditMode ? 'Updating...' : 'Processing...') : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                    {isEditMode ? 'Save Profile Changes' : 'Complete Registration'}
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default AddMember;
