import React from 'react';

export const Card = ({ children, className = '' }) => (
  <div className={`card ${className}`}>{children}</div>
);

export const Button = ({ children, onClick, variant = 'primary', disabled, className = '', type = 'button' }) => (
  <button type={type} onClick={onClick} disabled={disabled} className={`btn btn-${variant} ${className}`}>
    {children}
  </button>
);

export const Input = ({ label, type = 'text', value, onChange, required, placeholder }) => (
  <div className="flex-col mb-4">
    {label && <label className="label">{label}</label>}
    <input type={type} value={value} onChange={onChange} required={required} className="input" placeholder={placeholder} />
  </div>
);

export const Spinner = () => (
  <div className="flex justify-center mt-6 mb-6">
    <div className="spinner"></div>
  </div>
);

export const ErrorAlert = ({ message }) => (
  <div className="card mt-4 mb-4" style={{ borderColor: 'var(--error)', backgroundColor: '#fef2f2', padding: '1rem' }}>
    <p className="error-text">{message}</p>
  </div>
);