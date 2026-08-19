import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './auth/AuthProvider';
import { FaUser, FaMapMarkerAlt, FaCheckCircle, FaExclamationCircle, FaPlus, FaSpinner, FaArrowLeft } from 'react-icons/fa';
import { API_ENDPOINTS } from '../config/api.config';
import './auth.css';
import './profile.css';

const inputStyle = (hasError) => ({
  width: '100%',
  padding: '9px 12px',
  border: `1.5px solid ${hasError ? '#ef4444' : '#e2e8f0'}`,
  borderRadius: '8px',
  fontSize: '0.875rem',
  outline: 'none',
  boxSizing: 'border-box',
  background: '#f8fafc',
  color: '#1e293b',
  transition: 'border-color 0.2s',
});

const labelStyle = {
  display: 'block',
  fontSize: '0.75rem',
  fontWeight: '600',
  color: '#64748b',
  marginBottom: '4px',
  textTransform: 'uppercase',
  letterSpacing: '0.4px',
};

function Profile_Info() {
  const { currentUser, completeProfile, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    role: 'customer',
    profileImage: '',
    addresses: [{ label: '', street: '', city: '', state: '', pincode: '' }],
  });

  // Pre-fill existing profile data if available in currentUser
  React.useEffect(() => {
    if (currentUser) {
      setFormData({
        name: currentUser.name || '',
        phone: currentUser.phone && currentUser.phone !== '0000000000' ? currentUser.phone : '',
        role: currentUser.role || 'customer',
        profileImage: currentUser.profileImage || '',
        addresses: currentUser.addresses?.length > 0
          ? currentUser.addresses
          : [{ label: '', street: '', city: '', state: '', pincode: '' }]
      });
    }
  }, [currentUser]);

  const [toast, setToast] = useState({ show: false, message: '', type: 'error' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [fetchingLocation, setFetchingLocation] = useState([]);

  const triggerToast = (message, type = 'error') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast(prev => ({ ...prev, show: false })), 4000);
  };

  const avatarOptions = [
    'https://res.cloudinary.com/dyd2gm5m6/image/upload/v1751571914/jzuuccvnf18ilcdfky4p.jpg',
    'https://res.cloudinary.com/dyd2gm5m6/image/upload/v1751571971/jj94opfti4fkmt3uvcqk.jpg',
    'https://res.cloudinary.com/dyd2gm5m6/image/upload/v1751571989/sasfddrph4a7dyghqxwo.jpg'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleAddressChange = (index, field, value) => {
    const updated = [...formData.addresses];
    updated[index][field] = value;
    setFormData(prev => ({ ...prev, addresses: updated }));
    setErrors(prev => ({ ...prev, [`addr_${index}_${field}`]: '' }));
  };

  const addAddress = () => {
    setFormData(prev => ({
      ...prev,
      addresses: [...prev.addresses, { label: '', street: '', city: '', state: '', pincode: '' }]
    }));
  };

  const fetchLocation = (index) => {
    if (!navigator.geolocation) {
      triggerToast('Geolocation is not supported by your browser.', 'error');
      return;
    }
    setFetchingLocation(prev => { const n = [...prev]; n[index] = true; return n; });
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          if (response.ok) {
            const data = await response.json();
            const a = data.address || {};
            const road = a.road || a.suburb || '';
            const house = a.house_number || '';
            const neighbourhood = a.neighbourhood || '';
            const street = [house, road, neighbourhood].filter(Boolean).join(', ') || data.display_name.split(',').slice(0, 3).join(',');
            const city = a.city || a.town || a.village || '';
            const state = a.state || '';
            const pincode = a.postcode || '';
            const updated = [...formData.addresses];
            updated[index] = { ...updated[index], street, city, state, pincode };
            setFormData(prev => ({ ...prev, addresses: updated }));
            // Clear errors for auto-filled fields
            setErrors(prev => ({
              ...prev,
              [`addr_${index}_street`]: '',
              [`addr_${index}_city`]: '',
              [`addr_${index}_state`]: '',
              [`addr_${index}_pincode`]: ''
            }));
            triggerToast('Location detected successfully!', 'success');
          } else {
            triggerToast('Could not retrieve address from coordinates.', 'error');
          }
        } catch {
          triggerToast('Failed to resolve address location.', 'error');
        } finally {
          setFetchingLocation(prev => { const n = [...prev]; n[index] = false; return n; });
        }
      },
      (err) => {
        console.error('Geolocation error:', err);
        triggerToast('Failed to get your location. Please allow location access.', 'error');
        setFetchingLocation(prev => { const n = [...prev]; n[index] = false; return n; });
      }
    );
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Required';
    if (!formData.phone.trim()) newErrors.phone = 'Required';
    else if (!/^[0-9+\-\s()]{8,15}$/.test(formData.phone)) newErrors.phone = 'Invalid number';
    if (!formData.profileImage) newErrors.profileImage = 'Please select an avatar';
    formData.addresses.forEach((addr, i) => {
      if (!addr.label.trim()) newErrors[`addr_${i}_label`] = 'Required';
      if (!addr.street.trim()) newErrors[`addr_${i}_street`] = 'Required';
      if (!addr.city.trim()) newErrors[`addr_${i}_city`] = 'Required';
      if (!addr.state.trim()) newErrors[`addr_${i}_state`] = 'Required';
      if (!addr.pincode.trim()) newErrors[`addr_${i}_pincode`] = 'Required';
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) { triggerToast('Please fill in all required fields.', 'error'); return; }
    setLoading(true);
    const payload = { ...formData, email: currentUser.email };
    try {
      const res = await fetch(`${API_ENDPOINTS.USER_ADD}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        triggerToast('Profile saved! Redirecting to profile...', 'success');
        completeProfile();
        await refreshUser();
        setTimeout(() => navigate('/Profile'), 1500);
      } else {
        const result = await res.text();
        triggerToast(`Failed: ${result}`, 'error');
      }
    } catch {
      triggerToast('Server connection failed. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f0fdf4 0%, #eff6ff 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '80px 1rem 2rem',
    }}>
      {/* Toast */}
      {toast.show && (
        <div className={`auth-toast auth-toast-${toast.type}`} style={{
          position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999,
          display: 'flex', alignItems: 'center', gap: '8px'
        }}>
          <span>{toast.type === 'success' ? <FaCheckCircle /> : <FaExclamationCircle />}</span>
          <span>{toast.message}</span>
        </div>
      )}

      {/* Main Card */}
      <div style={{
        width: '100%',
        maxWidth: '980px',
        background: 'white',
        borderRadius: '20px',
        boxShadow: '0 8px 40px rgba(0,0,0,0.10)',
        overflow: 'hidden',
      }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexWrap: 'wrap', minHeight: '600px' }}>

          {/* ── LEFT PANEL ── */}
          <div style={{
            flex: '1 1 280px',
            background: 'linear-gradient(160deg, #10b981 0%, #059669 100%)',
            padding: '2.5rem 2rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '2rem',
          }}>
            {/* Back Button & Branding */}
            <div>
              <button
                type="button"
                onClick={() => navigate('/Profile')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  border: 'none',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  fontSize: '0.8rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  marginBottom: '1rem',
                  transition: 'background 0.2s'
                }}
              >
                <FaArrowLeft /> Back to Profile
              </button>
              <h2 style={{ color: 'white', fontSize: '1.5rem', fontWeight: '800', margin: 0 }}>NutriGo</h2>
              <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.85rem', margin: '4px 0 0' }}>Complete your profile to continue</p>
            </div>

            {/* Avatar Picker */}
            <div>
              <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px' }}>
                Choose Avatar <span style={{ color: '#fca5a5' }}>*</span>
              </p>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                {avatarOptions.map((url, index) => (
                  <div
                    key={index}
                    onClick={() => { setFormData(p => ({ ...p, profileImage: url })); setErrors(p => ({ ...p, profileImage: '' })); }}
                    style={{
                      cursor: 'pointer',
                      borderRadius: '50%',
                      padding: '3px',
                      border: `3px solid ${formData.profileImage === url ? 'white' : 'rgba(255,255,255,0.3)'}`,
                      transition: 'border-color 0.2s, transform 0.2s',
                      transform: formData.profileImage === url ? 'scale(1.1)' : 'scale(1)',
                    }}
                  >
                    <img src={url} alt={`avatar-${index}`} style={{ width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover', display: 'block' }} />
                  </div>
                ))}
              </div>
              {errors.profileImage && <p style={{ color: '#fca5a5', fontSize: '0.75rem', marginTop: '6px' }}>{errors.profileImage}</p>}
            </div>

            {/* Personal Info */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', margin: 0 }}>
                <FaUser style={{ marginRight: '6px' }} /> Personal Info
              </p>
              <div>
                <label style={{ ...labelStyle, color: 'rgba(255,255,255,0.75)' }}>Full Name <span style={{ color: '#fca5a5' }}>*</span></label>
                <input
                  name="name" type="text" placeholder="e.g. John Doe"
                  value={formData.name} onChange={handleChange}
                  style={{ ...inputStyle(errors.name), background: 'rgba(255,255,255,0.15)', color: 'white', border: `1.5px solid ${errors.name ? '#fca5a5' : 'rgba(255,255,255,0.3)'}` }}
                />
                {errors.name && <span style={{ color: '#fca5a5', fontSize: '0.73rem' }}>{errors.name}</span>}
              </div>
              <div>
                <label style={{ ...labelStyle, color: 'rgba(255,255,255,0.75)' }}>Phone <span style={{ color: '#fca5a5' }}>*</span></label>
                <input
                  name="phone" type="tel" placeholder="e.g. 9876543210"
                  value={formData.phone} onChange={handleChange}
                  style={{ ...inputStyle(errors.phone), background: 'rgba(255,255,255,0.15)', color: 'white', border: `1.5px solid ${errors.phone ? '#fca5a5' : 'rgba(255,255,255,0.3)'}` }}
                />
                {errors.phone && <span style={{ color: '#fca5a5', fontSize: '0.73rem' }}>{errors.phone}</span>}
              </div>
            </div>
          </div>

          {/* ── RIGHT PANEL ── */}
          <div style={{ flex: 1, padding: '2.5rem 2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', overflowY: 'auto' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FaMapMarkerAlt style={{ color: '#10b981' }} /> Delivery Address
              </h3>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', margin: '4px 0 0' }}>Where should we deliver your food? <span style={{ color: '#ef4444' }}>*</span></p>
            </div>

            {formData.addresses.map((addr, index) => (
              <div key={index} style={{
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '1.25rem',
                background: '#f8fafc',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  {formData.addresses.length > 1 ? (
                    <p style={{ fontSize: '0.78rem', color: '#10b981', fontWeight: '700', margin: 0, textTransform: 'uppercase' }}>Address {index + 1}</p>
                  ) : <div />}
                  <button
                    type="button"
                    onClick={() => fetchLocation(index)}
                    disabled={fetchingLocation[index]}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      background: '#0284c7',
                      color: 'white',
                      border: 'none',
                      padding: '6px 12px',
                      borderRadius: '6px',
                      fontSize: '0.78rem',
                      fontWeight: '600',
                      cursor: 'pointer',
                      boxShadow: '0 2px 4px rgba(2, 132, 199, 0.2)',
                    }}
                  >
                    {fetchingLocation[index] ? (
                      <FaSpinner style={{ animation: 'spin 1s linear infinite' }} />
                    ) : (
                      <FaMapMarkerAlt />
                    )}
                    {fetchingLocation[index] ? 'Detecting...' : 'Detect My Location'}
                  </button>
                </div>
                {/* Row 1: Label full width */}
                <div style={{ marginBottom: '0.75rem' }}>
                  <label style={labelStyle}>Label <span style={{ color: '#ef4444' }}>*</span></label>
                  <input
                    placeholder="e.g. Home, Office, Parents"
                    value={addr.label}
                    onChange={e => handleAddressChange(index, 'label', e.target.value)}
                    style={inputStyle(errors[`addr_${index}_label`])}
                  />
                  {errors[`addr_${index}_label`] && <span style={{ color: '#ef4444', fontSize: '0.73rem' }}>{errors[`addr_${index}_label`]}</span>}
                </div>
                {/* Row 2: Street full width */}
                <div style={{ marginBottom: '0.75rem' }}>
                  <label style={labelStyle}>Street Address <span style={{ color: '#ef4444' }}>*</span></label>
                  <input
                    placeholder="e.g. 12, Gandhi Street, Anna Nagar"
                    value={addr.street}
                    onChange={e => handleAddressChange(index, 'street', e.target.value)}
                    style={inputStyle(errors[`addr_${index}_street`])}
                  />
                  {errors[`addr_${index}_street`] && <span style={{ color: '#ef4444', fontSize: '0.73rem' }}>{errors[`addr_${index}_street`]}</span>}
                </div>
                {/* Row 3: City | State | Pincode */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
                  <div>
                    <label style={labelStyle}>City <span style={{ color: '#ef4444' }}>*</span></label>
                    <input placeholder="Chennai" value={addr.city} onChange={e => handleAddressChange(index, 'city', e.target.value)} style={inputStyle(errors[`addr_${index}_city`])} />
                    {errors[`addr_${index}_city`] && <span style={{ color: '#ef4444', fontSize: '0.73rem' }}>{errors[`addr_${index}_city`]}</span>}
                  </div>
                  <div>
                    <label style={labelStyle}>State <span style={{ color: '#ef4444' }}>*</span></label>
                    <input placeholder="Tamil Nadu" value={addr.state} onChange={e => handleAddressChange(index, 'state', e.target.value)} style={inputStyle(errors[`addr_${index}_state`])} />
                    {errors[`addr_${index}_state`] && <span style={{ color: '#ef4444', fontSize: '0.73rem' }}>{errors[`addr_${index}_state`]}</span>}
                  </div>
                  <div>
                    <label style={labelStyle}>Pincode <span style={{ color: '#ef4444' }}>*</span></label>
                    <input placeholder="600001" value={addr.pincode} onChange={e => handleAddressChange(index, 'pincode', e.target.value)} style={inputStyle(errors[`addr_${index}_pincode`])} />
                    {errors[`addr_${index}_pincode`] && <span style={{ color: '#ef4444', fontSize: '0.73rem' }}>{errors[`addr_${index}_pincode`]}</span>}
                  </div>
                </div>
              </div>
            ))}

            {/* Add address button — max 2 addresses */}
            {formData.addresses.length < 2 && (
              <button
                type="button" onClick={addAddress}
                style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: '1.5px dashed #10b981', color: '#10b981', padding: '7px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.82rem' }}
              >
                <FaPlus size={11} /> Add Another Address
              </button>
            )}

            {/* Submit — pinned to bottom of right panel */}
            <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
              <button
                type="submit" disabled={loading}
                style={{
                  width: '100%', padding: '13px',
                  background: loading ? '#94a3b8' : '#10b981',
                  color: 'white', border: 'none', borderRadius: '10px',
                  fontWeight: '700', fontSize: '1rem',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  transition: 'background 0.2s',
                  boxShadow: '0 4px 14px rgba(16, 185, 129, 0.3)',
                }}
              >
                {loading ? 'Saving...' : 'Save & Continue →'}
              </button>
            </div>
          </div>

        </form>
      </div>
    </div>
  );
}

export default Profile_Info;
