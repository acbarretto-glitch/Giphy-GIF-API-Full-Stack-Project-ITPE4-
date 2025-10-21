import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminLogin from './AdminLogin';
import AdminDashboard from './AdminDashboard';

const AdminPortal = () => {
  const [currentAdmin, setCurrentAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    verifyAdminToken();
  }, []);

  const verifyAdminToken = async () => {
    const token = localStorage.getItem('adminToken');
    
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      // Verify token with backend
      const response = await axios.get('http://localhost:5005/api/admin/auth/profile', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      setCurrentAdmin(response.data.admin);
    } catch (error) {
      // Token is invalid, remove it
      localStorage.removeItem('adminToken');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminLogin = (admin) => {
    setCurrentAdmin(admin);
  };

  const handleAdminLogout = () => {
    localStorage.removeItem('adminToken');
    setCurrentAdmin(null);
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <div style={{
          width: '50px',
          height: '50px',
          border: '4px solid rgba(255, 255, 255, 0.3)',
          borderTopColor: 'white',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
      </div>
    );
  }

  return (
    <>
      {!currentAdmin ? (
        <AdminLogin onAdminLogin={handleAdminLogin} />
      ) : (
        <AdminDashboard admin={currentAdmin} onLogout={handleAdminLogout} />
      )}
    </>
  );
};

export default AdminPortal;
