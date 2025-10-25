import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './AdminDashboard.css';

const AdminDashboard = ({ admin, onLogout }) => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedUser, setSelectedUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editFormData, setEditFormData] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [reports, setReports] = useState([]);
  const [logs, setLogs] = useState([]);
  const [backups, setBackups] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [performance, setPerformance] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, [activeTab, currentPage, searchTerm]);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('adminToken');
    return {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    };
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      switch (activeTab) {
        case 'overview':
          // Fetch stats
          const statsResponse = await axios.get('http://localhost:5005/api/admin/dashboard/stats', getAuthHeaders());
          setStats(statsResponse.data);
          break;
          
        case 'users':
          // Fetch users with pagination and search
          const usersResponse = await axios.get(
            `http://localhost:5005/api/admin/users?page=${currentPage}&limit=10&search=${searchTerm}`, 
            getAuthHeaders()
          );
          setUsers(usersResponse.data.users);
          setTotalPages(usersResponse.data.pagination?.totalPages || 1);
          break;
          
        case 'reports':
          // Fetch reports
          const reportsResponse = await axios.get('http://localhost:5005/api/admin/reports', getAuthHeaders());
          setReports(reportsResponse.data.reports);
          break;
          
        case 'logs':
          // Fetch logs
          const logsResponse = await axios.get('http://localhost:5005/api/admin/dashboard/logs?type=audit&limit=50', getAuthHeaders());
          setLogs(logsResponse.data.logs);
          break;
          
        case 'backups':
          // Fetch backups
          const backupsResponse = await axios.get('http://localhost:5005/api/admin/dashboard/backups', getAuthHeaders());
          setBackups(backupsResponse.data.backups);
          break;
          
        case 'analytics':
          // Fetch analytics
          const analyticsResponse = await axios.get('http://localhost:5005/api/admin/dashboard/analytics/report?timeRange=30d', getAuthHeaders());
          setAnalytics(analyticsResponse.data.report);
          break;
          
        case 'monitoring':
          // Fetch performance metrics
          const perfResponse = await axios.get('http://localhost:5005/api/admin/dashboard/performance', getAuthHeaders());
          setPerformance(perfResponse.data);
          break;
          
        case 'audit':
          // Fetch audit logs
          const auditResponse = await axios.get('http://localhost:5005/api/admin/audit-logs?limit=50', getAuthHeaders());
          setAuditLogs(auditResponse.data.logs);
          break;
          
        default:
          break;
      }
    } catch (err) {
      console.error('Dashboard data fetch error:', err);
      const errorMessage = err.response?.data?.message || 
                          err.message || 
                          'Failed to load dashboard data';
      setError(errorMessage);
      if (err.response?.status === 401 || err.response?.status === 403) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    onLogout();
  };

  const handleEditUser = (user) => {
    setSelectedUser(user);
    setEditFormData({
      username: user.username,
      email: user.email,
      role: user.role
    });
    setEditMode(true);
  };

  const handleUpdateUser = async () => {
    try {
      await axios.put(
        `http://localhost:5005/api/admin/users/${selectedUser.id}`,
        editFormData,
        getAuthHeaders()
      );
      
      setEditMode(false);
      setSelectedUser(null);
      fetchDashboardData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update user');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) {
      return;
    }

    try {
      await axios.delete(
        `http://localhost:5005/api/admin/users/${userId}`,
        getAuthHeaders()
      );
      
      fetchDashboardData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete user');
    }
  };

  const handleRestoreUser = async (userId) => {
    if (!window.confirm('Are you sure you want to restore this user?')) {
      return;
    }

    try {
      await axios.put(
        `http://localhost:5005/api/admin/users/${userId}/restore`,
        {},
        getAuthHeaders()
      );
      
      fetchDashboardData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to restore user');
    }
  };

  const handlePermanentDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to permanently delete this user? This action cannot be undone.')) {
      return;
    }

    try {
      await axios.delete(
        `http://localhost:5005/api/admin/users/${userId}/permanent`,
        getAuthHeaders()
      );
      
      fetchDashboardData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to permanently delete user');
    }
  };

  const handleResolveReport = async (reportId) => {
    try {
      await axios.put(
        `http://localhost:5005/api/admin/reports/${reportId}/resolve`,
        { resolution_notes: 'Resolved by admin' },
        getAuthHeaders()
      );
      
      fetchDashboardData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to resolve report');
    }
  };

  const handleReopenReport = async (reportId) => {
    try {
      await axios.put(
        `http://localhost:5005/api/admin/reports/${reportId}/reopen`,
        {},
        getAuthHeaders()
      );
      
      fetchDashboardData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to reopen report');
    }
  };

  const handleDeleteReport = async (reportId) => {
    if (!window.confirm('Are you sure you want to delete this report?')) {
      return;
    }

    try {
      await axios.delete(
        `http://localhost:5005/api/admin/reports/${reportId}`,
        getAuthHeaders()
      );
      
      fetchDashboardData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete report');
    }
  };

  const handleCreateBackup = async () => {
    try {
      const backupName = prompt('Enter backup name (optional):');
      await axios.post(
        'http://localhost:5005/api/admin/dashboard/backup',
        { backupName },
        getAuthHeaders()
      );
      
      fetchDashboardData();
      alert('Backup created successfully');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create backup');
    }
  };

  const handleRestoreBackup = async (fileName) => {
    if (!window.confirm(`Are you sure you want to restore from backup "${fileName}"? This will overwrite current data.`)) {
      return;
    }

    try {
      await axios.post(
        `http://localhost:5005/api/admin/dashboard/backups/${fileName}/restore`,
        { confirm: true },
        getAuthHeaders()
      );
      
      alert('Backup restored successfully');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to restore backup');
    }
  };

  const handleDeleteBackup = async (fileName) => {
    if (!window.confirm(`Are you sure you want to delete backup "${fileName}"?`)) {
      return;
    }

    try {
      await axios.delete(
        `http://localhost:5005/api/admin/dashboard/backups/${fileName}`,
        getAuthHeaders()
      );
      
      fetchDashboardData();
      alert('Backup deleted successfully');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete backup');
    }
  };

  const handleExportAnalytics = async (format) => {
    try {
      const response = await axios.get(
        `http://localhost:5005/api/admin/dashboard/analytics/export?format=${format}`,
        { ...getAuthHeaders(), responseType: 'blob' }
      );
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `analytics-report-${new Date().toISOString().split('T')[0]}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to export analytics');
    }
  };

  const formatDate = (dateString) => {
    // Handle different date formats
    if (!dateString) return 'N/A';
    
    try {
      let date;
      
      // If it's already a Date object
      if (dateString instanceof Date) {
        date = dateString;
      } 
      // If it's a string, try to parse it
      else if (typeof dateString === 'string') {
        // Try parsing as ISO string first
        date = new Date(dateString);
        
        // If that fails, try other formats
        if (isNaN(date.getTime())) {
          // Try parsing as timestamp
          const timestamp = Date.parse(dateString);
          if (!isNaN(timestamp)) {
            date = new Date(timestamp);
          } else {
            return 'Invalid Date';
          }
        }
      } 
      // If it's a number (timestamp)
      else if (typeof dateString === 'number') {
        date = new Date(dateString);
      } 
      // If it's already a valid Date object
      else {
        date = new Date(dateString);
      }
      
      // Check if the date is valid
      if (isNaN(date.getTime())) {
        return 'Invalid Date';
      }
      
      // Return formatted date
      return date.toLocaleString();
    } catch (error) {
      console.error('Date formatting error:', error);
      return 'Invalid Date';
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (loading && !stats) {
    return (
      <div className="admin-dashboard-container">
        <div className="admin-loading">
          <div className="admin-spinner-large"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard-container">
      {/* Header */}
      <div className="admin-dashboard-header">
        <div className="admin-dashboard-title">
          <h1>🛡️ Admin Dashboard</h1>
          <p>Welcome back, {admin.username}</p>
        </div>
        <button className="admin-logout-btn" onClick={handleLogout}>
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M9 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M16 17L21 12L16 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M21 12H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Logout
        </button>
      </div>

      {error && <div className="admin-error-banner">{error}</div>}

      {/* Navigation Tabs */}
      <div className="admin-tabs">
        <button 
          className={`admin-tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          📊 Overview
        </button>
        <button 
          className={`admin-tab ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          👥 Users
        </button>
        <button 
          className={`admin-tab ${activeTab === 'reports' ? 'active' : ''}`}
          onClick={() => setActiveTab('reports')}
        >
          🚨 Reports
        </button>
        <button 
          className={`admin-tab ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          📈 Analytics
        </button>
        <button 
          className={`admin-tab ${activeTab === 'backups' ? 'active' : ''}`}
          onClick={() => setActiveTab('backups')}
        >
          💾 Backups
        </button>
        <button 
          className={`admin-tab ${activeTab === 'monitoring' ? 'active' : ''}`}
          onClick={() => setActiveTab('monitoring')}
        >
          🖥️ Monitoring
        </button>
        <button 
          className={`admin-tab ${activeTab === 'audit' ? 'active' : ''}`}
          onClick={() => setActiveTab('audit')}
        >
          📋 Audit Logs
        </button>
        <button 
          className={`admin-tab ${activeTab === 'logs' ? 'active' : ''}`}
          onClick={() => setActiveTab('logs')}
        >
          📜 System Logs
        </button>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && stats && (
        <div className="admin-content">
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M9 11C11.2091 11 13 9.20914 13 7C13 4.79086 11.2091 3 9 3C6.79086 3 5 4.79086 5 7C5 9.20914 6.79086 11 9 11Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89318 18.7122 8.75608 18.1676 9.45769C17.623 10.1593 16.8604 10.6597 16 10.88" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="stat-info">
                <h3>Total Users</h3>
                <p className="stat-value">{stats.users?.total || 0}</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'}}>
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20.84 4.61C20.3292 4.099 19.7228 3.69364 19.0554 3.41708C18.3879 3.14052 17.6725 2.99817 16.95 2.99817C16.2275 2.99817 15.5121 3.14052 14.8446 3.41708C14.1772 3.69364 13.5708 4.099 13.06 4.61L12 5.67L10.94 4.61C9.9083 3.57831 8.50903 2.99871 7.05 2.99871C5.59096 2.99871 4.19169 3.57831 3.16 4.61C2.1283 5.64169 1.54871 7.04097 1.54871 8.5C1.54871 9.95903 2.1283 11.3583 3.16 12.39L4.22 13.45L12 21.23L19.78 13.45L20.84 12.39C21.351 11.8792 21.7563 11.2728 22.0329 10.6053C22.3095 9.93789 22.4518 9.22248 22.4518 8.5C22.4518 7.77752 22.3095 7.06211 22.0329 6.39464C21.7563 5.72718 21.351 5.12075 20.84 4.61V4.61Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="stat-info">
                <h3>Total Favorites</h3>
                <p className="stat-value">{stats.content?.favorites || 0}</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'}}>
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="stat-info">
                <h3>Forum Posts</h3>
                <p className="stat-value">{stats.content?.posts || 0}</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'}}>
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M7 10L12 15L17 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M12 3V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M3 17V19C3 19.5304 3.21071 20.0391 3.58579 20.4142C3.96086 20.7893 4.46957 21 5 21H19C19.5304 21 20.0391 20.7893 20.4142 20.4142C20.7893 20.0391 21 19.5304 21 19V17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="stat-info">
                <h3>New Users (7 days)</h3>
                <p className="stat-value">{stats.growth7d?.newUsers || 0}</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{background: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)'}}>
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18 8C18 6.4087 17.3679 4.88258 16.2426 3.75736C15.1174 2.63214 13.5913 2 12 2C10.4087 2 8.88258 2.63214 7.75736 3.75736C6.63214 4.88258 6 6.4087 6 8C6 15 3 17 3 17H21C21 17 18 15 18 8Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M13.73 21C13.5542 21.3031 13.3019 21.5547 12.9982 21.7295C12.6946 21.9044 12.3504 21.9965 12 21.9965C11.6496 21.9965 11.3054 21.9044 11.0018 21.7295C10.6982 21.5547 10.4458 21.3031 10.27 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="stat-info">
                <h3>Pending Reports</h3>
                <p className="stat-value">{stats.moderation?.pendingReports || 0}</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{background: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)'}}>
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M12 6V12L16 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="stat-info">
                <h3>Active Users (30 days)</h3>
                <p className="stat-value">{stats.users?.active || 0}</p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="quick-actions">
            <h3>Quick Actions</h3>
            <div className="actions-grid">
              <button className="action-card" onClick={() => setActiveTab('users')}>
                <span className="action-icon">👥</span>
                <span>Manage Users</span>
              </button>
              <button className="action-card" onClick={() => setActiveTab('reports')}>
                <span className="action-icon">🚨</span>
                <span>View Reports</span>
              </button>
              <button className="action-card" onClick={handleCreateBackup}>
                <span className="action-icon">💾</span>
                <span>Create Backup</span>
              </button>
              <button className="action-card" onClick={() => setActiveTab('analytics')}>
                <span className="action-icon">📈</span>
                <span>View Analytics</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="admin-content">
          <div className="admin-controls">
            <div className="search-box">
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="admin-input"
              />
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M21 21L15 15M17 10C17 13.866 13.866 17 10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          </div>
          
          <div className="users-table-container">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id} className={user.deletedAt ? 'deleted' : ''}>
                    <td>
                      <div className="user-info">
                        <span className="username">{user.username}</span>
                        {user.deletedAt && <span className="deleted-badge">Deleted</span>}
                      </div>
                    </td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`role-badge ${user.role}`}>
                        {user.role === 'admin' ? '🛡️' : '👤'} {user.role}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${user.status}`}>
                        {user.status}
                      </span>
                    </td>
                    <td>{formatDate(user.createdAt)}</td>
                    <td>
                      <div className="action-buttons">
                        {!user.deletedAt ? (
                          <>
                            <button 
                              className="action-btn edit"
                              onClick={() => handleEditUser(user)}
                              title="Edit User"
                            >
                              ✏️
                            </button>
                            <button 
                              className="action-btn delete"
                              onClick={() => handleDeleteUser(user.id)}
                              title="Soft Delete User"
                            >
                              🗑️
                            </button>
                          </>
                        ) : (
                          <>
                            <button 
                              className="action-btn restore"
                              onClick={() => handleRestoreUser(user.id)}
                              title="Restore User"
                            >
                              🔄
                            </button>
                            <button 
                              className="action-btn delete-permanent"
                              onClick={() => handlePermanentDeleteUser(user.id)}
                              title="Permanently Delete User"
                            >
                              💀
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {/* Pagination */}
            <div className="pagination">
              <button 
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="pagination-btn"
              >
                Previous
              </button>
              <span>Page {currentPage} of {totalPages}</span>
              <button 
                onClick={() => setCurrentPage(prev => prev + 1)}
                disabled={currentPage === totalPages}
                className="pagination-btn"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reports Tab */}
      {activeTab === 'reports' && (
        <div className="admin-content">
          <div className="reports-table-container">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Reporter</th>
                  <th>Target</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports.map(report => (
                  <tr key={report.id}>
                    <td>{report.reporterUsername}</td>
                    <td>{report.type}: {report.entityId}</td>
                    <td>{report.reason}</td>
                    <td>
                      <span className={`status-badge ${report.status}`}>
                        {report.status}
                      </span>
                    </td>
                    <td>{formatDate(report.createdAt)}</td>
                    <td>
                      <div className="action-buttons">
                        {report.status === 'pending' ? (
                          <button 
                            className="action-btn resolve"
                            onClick={() => handleResolveReport(report.id)}
                            title="Resolve Report"
                          >
                            ✅
                          </button>
                        ) : (
                          <button 
                            className="action-btn reopen"
                            onClick={() => handleReopenReport(report.id)}
                            title="Reopen Report"
                          >
                            🔁
                          </button>
                        )}
                        <button 
                          className="action-btn delete"
                          onClick={() => handleDeleteReport(report.id)}
                          title="Delete Report"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && analytics && (
        <div className="admin-content">
          <div className="analytics-header">
            <h2>Analytics Dashboard</h2>
            <div className="analytics-actions">
              <button className="export-btn" onClick={() => handleExportAnalytics('json')}>
                Export JSON
              </button>
              <button className="export-btn" onClick={() => handleExportAnalytics('csv')}>
                Export CSV
              </button>
            </div>
          </div>
          
          <div className="analytics-grid">
            <div className="analytics-card">
              <h3>User Analytics</h3>
              <div className="analytics-content">
                <p><strong>Total Users:</strong> {analytics.userAnalytics?.totalUsers || 0}</p>
                <p><strong>Active Users:</strong> {analytics.userAnalytics?.activeUsers || 0}</p>
                <p><strong>Admin Users:</strong> {analytics.userAnalytics?.adminUsers || 0}</p>
                <p><strong>Suspended Users:</strong> {analytics.userAnalytics?.suspendedUsers || 0}</p>
              </div>
            </div>
            
            <div className="analytics-card">
              <h3>Engagement Analytics</h3>
              <div className="analytics-content">
                <p><strong>Total Interactions:</strong> {analytics.engagementAnalytics?.totalInteractions || 0}</p>
                <p><strong>Total Likes:</strong> {analytics.engagementAnalytics?.totalLikes || 0}</p>
                <p><strong>Total Comments:</strong> {analytics.engagementAnalytics?.totalComments || 0}</p>
                <p><strong>Unique Users:</strong> {analytics.engagementAnalytics?.uniqueUsers || 0}</p>
              </div>
            </div>
            
            <div className="analytics-card">
              <h3>Content Analytics</h3>
              <div className="analytics-content">
                <p><strong>Total Posts:</strong> {analytics.contentAnalytics?.totalPosts || 0}</p>
                <p><strong>Total Likes:</strong> {analytics.contentAnalytics?.totalLikes || 0}</p>
                <p><strong>Total Comments:</strong> {analytics.contentAnalytics?.totalComments || 0}</p>
                <p><strong>Total Views:</strong> {analytics.contentAnalytics?.totalViews || 0}</p>
              </div>
            </div>
            
            <div className="analytics-card">
              <h3>Moderation Analytics</h3>
              <div className="analytics-content">
                <p><strong>Total Reports:</strong> {analytics.moderationAnalytics?.totalReports || 0}</p>
                <p><strong>Pending Reports:</strong> {analytics.moderationAnalytics?.pendingReports || 0}</p>
                <p><strong>Resolved Reports:</strong> {analytics.moderationAnalytics?.resolvedReports || 0}</p>
                <p><strong>Resolution Rate:</strong> {analytics.moderationAnalytics?.resolutionRate || 0}%</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Backups Tab */}
      {activeTab === 'backups' && (
        <div className="admin-content">
          <div className="backup-header">
            <h2>Backup Management</h2>
            <button className="primary-btn" onClick={handleCreateBackup}>
              Create New Backup
            </button>
          </div>
          
          <div className="backups-grid">
            {backups.map(backup => (
              <div key={backup.fileName} className="backup-card">
                <div className="backup-info">
                  <h3>{backup.fileName}</h3>
                  <p>Size: {formatFileSize(backup.size)}</p>
                  <p>Created: {formatDate(backup.createdAt)}</p>
                </div>
                <div className="backup-actions">
                  <button 
                    className="action-btn restore"
                    onClick={() => handleRestoreBackup(backup.fileName)}
                  >
                    Restore
                  </button>
                  <button 
                    className="action-btn delete"
                    onClick={() => handleDeleteBackup(backup.fileName)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            
            {backups.length === 0 && (
              <div className="empty-state">
                <p>No backups found. Create your first backup to get started.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Monitoring Tab */}
      {activeTab === 'monitoring' && performance && (
        <div className="admin-content">
          <div className="monitoring-grid">
            <div className="monitoring-card">
              <h3>System Performance</h3>
              <div className="monitoring-content">
                <p><strong>Memory Usage:</strong> {performance.process?.memory?.rss || 0} MB</p>
                <p><strong>CPU Usage:</strong> {performance.process?.cpu?.user || 0} μs</p>
                <p><strong>Uptime:</strong> {performance.process?.uptime || 0} seconds</p>
                <p><strong>Platform:</strong> {performance.system?.platform || 'Unknown'}</p>
                <p><strong>Node Version:</strong> {performance.system?.nodeVersion || 'Unknown'}</p>
              </div>
            </div>
            
            <div className="monitoring-card">
              <h3>Error Statistics</h3>
              <div className="monitoring-content">
                <p><strong>Errors (Last Hour):</strong> {performance.errorsLastHour || 0}</p>
                <p><strong>Last Check:</strong> {formatDate(performance.timestamp)}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Audit Logs Tab */}
      {activeTab === 'audit' && (
        <div className="admin-content">
          <div className="logs-table-container">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Action</th>
                  <th>Target</th>
                  <th>Admin</th>
                  <th>IP Address</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map(log => (
                  <tr key={log.id}>
                    <td>{log.action}</td>
                    <td>{log.targetType}: {log.targetId}</td>
                    <td>{log.adminUsername}</td>
                    <td>{log.ip}</td>
                    <td>{formatDate(log.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* System Logs Tab */}
      {activeTab === 'logs' && (
        <div className="admin-content">
          <div className="logs-container">
            <h3>Recent System Logs</h3>
            <div className="logs-list">
              {logs.slice(0, 50).map((log, index) => (
                <div key={index} className="log-entry">
                  <pre>{JSON.stringify(log, null, 2)}</pre>
                </div>
              ))}
              
              {logs.length === 0 && (
                <div className="empty-state">
                  <p>No logs found.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editMode && selectedUser && (
        <div className="admin-modal-overlay" onClick={() => setEditMode(false)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Edit User: {selectedUser.username}</h3>
            <div className="admin-form">
              <div className="admin-form-group">
                <label>Username</label>
                <input
                  type="text"
                  value={editFormData.username}
                  onChange={(e) => setEditFormData({...editFormData, username: e.target.value})}
                  className="admin-input"
                />
              </div>
              <div className="admin-form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={editFormData.email}
                  onChange={(e) => setEditFormData({...editFormData, email: e.target.value})}
                  className="admin-input"
                />
              </div>
              <div className="admin-form-group">
                <label>Role</label>
                <select
                  value={editFormData.role}
                  onChange={(e) => setEditFormData({...editFormData, role: e.target.value})}
                  className="admin-input"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="modal-actions">
                <button className="modal-btn cancel" onClick={() => setEditMode(false)}>
                  Cancel
                </button>
                <button className="modal-btn save" onClick={handleUpdateUser}>
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;