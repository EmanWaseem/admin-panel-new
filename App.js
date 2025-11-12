import React, { useState, useEffect } from 'react';
import { Users, Phone, Upload, UserPlus, LogOut, Shield, Package, TrendingUp, Clock, CheckCircle, Truck, Home, BookOpen, Trash2, Edit2, Image, MapPin } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

export default function AdminPanel() {
  const [token, setToken] = useState(localStorage.getItem('adminToken'));
  const [user, setUser] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [agents, setAgents] = useState([]);
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  
  // ORDER BOOK STATES
  const [orderBook, setOrderBook] = useState([]);
  const [editingItem, setEditingItem] = useState(null);
  const [newItem, setNewItem] = useState({
    name: '',
    category: '',
    stock: '',
    unit: 'kg',
    basePrice: '',
    packagingCost: '',
    sellingPrice: '',
    description: '',
    imageUrl: ''
  });

  const [uploadForm, setUploadForm] = useState({
    name: '',
    phone: '',
    address: '',
    city: ''
  });

  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'agent'
  });

  const [orderStatusForm, setOrderStatusForm] = useState({
    status: '',
    trackingNumber: '',
    courierName: ''
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm)
      });
      const data = await res.json();
      // 🆕 Allow admin and delivery_agent roles
      if (res.ok && (data.user.role === 'admin' || data.user.role === 'delivery_agent')) {
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem('adminToken', data.token);
        
        // 🆕 Auto-select Order Book tab for delivery agents
        if (data.user.role === 'delivery_agent') {
          setActiveTab('orderbook');
        }
      } else {
        alert('Admin or Delivery Agent access required!');
      }
    } catch (error) {
      alert('Login failed: ' + error.message);
    }
    setLoading(false);
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('adminToken');
  };

  useEffect(() => {
    if (token) {
      fetchStats();
      fetchCustomers();
      fetchAgents();
      fetchOrders();
      fetchOrderBook();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_URL}/admin/stats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setStats(data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const fetchCustomers = async () => {
    try {
      const res = await fetch(`${API_URL}/admin/customers`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setCustomers(data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const fetchAgents = async () => {
    try {
      const res = await fetch(`${API_URL}/admin/agents`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setAgents(data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await fetch(`${API_URL}/orders/all`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setOrders(data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const fetchOrderBook = async () => {
    try {
      const res = await fetch(`${API_URL}/items`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      console.log('✅ Order Book fetched:', data);
      setOrderBook(data);
    } catch (error) {
      console.error('❌ Error:', error);
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/items`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newItem)
      });
      
      if (res.ok) {
        alert('✅ Item added to Order Book!');
        setNewItem({
          name: '',
          category: '',
          stock: '',
          unit: 'kg',
          basePrice: '',
          packagingCost: '',
          sellingPrice: '',
          description: '',
          imageUrl: ''
        });
        fetchOrderBook();
      } else {
        const data = await res.json();
        alert('❌ Error: ' + data.message);
      }
    } catch (error) {
      alert('❌ Error: ' + error.message);
    }
    setLoading(false);
  };

  const handleUpdateItem = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/items/${editingItem._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editingItem)
      });
      
      if (res.ok) {
        alert('✅ Item updated!');
        setEditingItem(null);
        fetchOrderBook();
      } else {
        alert('❌ Update failed');
      }
    } catch (error) {
      alert('❌ Error: ' + error.message);
    }
    setLoading(false);
  };

  const handleDeleteItem = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    
    try {
      const res = await fetch(`${API_URL}/items/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (res.ok) {
        alert('✅ Item deleted!');
        fetchOrderBook();
      } else {
        alert('❌ Delete failed');
      }
    } catch (error) {
      alert('❌ Error: ' + error.message);
    }
  };

  const handleAddCustomer = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/admin/customers/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ customers: [uploadForm] })
      });
      if (res.ok) {
        alert('✅ Customer added successfully!');
        setUploadForm({ name: '', phone: '', address: '', city: '' });
        fetchCustomers();
        fetchStats();
      }
    } catch (error) {
      alert('Error: ' + error.message);
    }
    setLoading(false);
  };

  const handleBulkUpload = async () => {
    const sampleData = [
      { name: 'Ahmed Khan', phone: '03001234567', city: 'Lahore', address: 'Model Town' },
      { name: 'Sara Ali', phone: '03119876543', city: 'Karachi', address: 'Clifton' },
      { name: 'Hassan Raza', phone: '03217654321', city: 'Islamabad', address: 'F-7' },
      { name: 'Fatima Zahra', phone: '03331122334', city: 'Faisalabad', address: 'Peoples Colony' },
      { name: 'Bilal Ahmed', phone: '03445566778', city: 'Multan', address: 'Cantt' }
    ];

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/admin/customers/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ customers: sampleData })
      });
      if (res.ok) {
        alert('✅ 5 sample customers uploaded!');
        fetchCustomers();
        fetchStats();
      }
    } catch (error) {
      alert('Error: ' + error.message);
    }
    setLoading(false);
  };

  const handleAssignAgent = async (customerId, agentId) => {
    try {
      const res = await fetch(`${API_URL}/admin/customers/assign`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ customerId, agentId })
      });
      if (res.ok) {
        alert('✅ Customer assigned to agent!');
        fetchCustomers();
      }
    } catch (error) {
      alert('Error: ' + error.message);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(userForm)
      });
      if (res.ok) {
        alert('✅ User created successfully!');
        setUserForm({ name: '', email: '', password: '', role: 'agent' });
        fetchAgents();
      }
    } catch (error) {
      alert('Error: ' + error.message);
    }
    setLoading(false);
  };

  const handleCreateOrder = async (customerId) => {
    const products = prompt('Enter product names (comma separated):');
    const totalAmount = prompt('Enter total amount (Rs 1000):');
    
    if (!products || !totalAmount) return;

    setLoading(true);
    try {
      const productList = products.split(',').map(p => p.trim());
      const pricePerItem = Math.floor(parseInt(totalAmount) / productList.length);
      
      const res = await fetch(`${API_URL}/orders/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          customerId,
          products: productList.map(name => ({
            name,
            quantity: 1,
            price: pricePerItem
          })),
          totalAmount: parseInt(totalAmount)
        })
      });
      if (res.ok) {
        alert('✅ Order created successfully!');
        fetchOrders();
        fetchCustomers();
        fetchStats();
      }
    } catch (error) {
      alert('Error: ' + error.message);
    }
    setLoading(false);
  };

  const handleUpdateOrderStatus = async (orderId) => {
    if (!orderStatusForm.status) {
      alert('Please select a status');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(orderStatusForm)
      });
      if (res.ok) {
        alert('✅ Order status updated!');
        setOrderStatusForm({ status: '', trackingNumber: '', courierName: '' });
        setSelectedOrder(null);
        fetchOrders();
        fetchCustomers();
      }
    } catch (error) {
      alert('Error: ' + error.message);
    }
    setLoading(false);
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'warning',
      processing: 'warning',
      confirmed: 'info',
      dispatched: 'primary',
      delivered: 'success',
      cancelled: 'danger',
      no_order: 'secondary'
    };
    return colors[status] || 'secondary';
  };

  const getStatusIcon = (status) => {
    const icons = {
      processing: <Clock size={16} />,
      confirmed: <CheckCircle size={16} />,
      dispatched: <Truck size={16} />,
      delivered: <Home size={16} />
    };
    return icons[status] || null;
  };

  // 🆕 Check if user is delivery agent
  const isDeliveryAgent = user?.role === 'delivery_agent';
  const isAdmin = user?.role === 'admin';

  if (!token) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        padding: '20px',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
      }}>
        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet" />
        <div className="card shadow-lg" style={{ maxWidth: '440px', width: '100%', borderRadius: '20px', overflow: 'hidden' }}>
          <div className="card-body p-5">
            <div className="text-center mb-4">
              <div style={{ 
                width: '80px', 
                height: '80px', 
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px'
              }}>
                <Shield size={40} color="white" />
              </div>
              <h2 className="fw-bold mb-2" style={{ fontSize: '28px' }}>Admin Panel</h2>
              <p className="text-muted">Call Center Management System</p>
            </div>
            
            <form onSubmit={handleLogin}>
              <div className="mb-3">
                <label className="form-label fw-semibold">Email Address</label>
                <input
                  type="email"
                  className="form-control form-control-lg"
                  style={{ borderRadius: '12px', padding: '12px 16px' }}
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({...loginForm, email: e.target.value})}
                  placeholder="admin@example.com"
                  required
                />
              </div>
              
              <div className="mb-4">
                <label className="form-label fw-semibold">Password</label>
                <input
                  type="password"
                  className="form-control form-control-lg"
                  style={{ borderRadius: '12px', padding: '12px 16px' }}
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                  placeholder="••••••••"
                  required
                />
              </div>
              
              <button 
                type="submit" 
                className="btn btn-lg w-100 text-white fw-semibold"
                style={{ 
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  borderRadius: '12px',
                  padding: '14px',
                  border: 'none'
                }}
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Sign In to Dashboard'}
              </button>
            </form>
            
            <div className="text-center mt-4">
              <small className="text-muted">
                Demo: admin@test.com / admin123
              </small>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: '#f8f9fc',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    }}>
      <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet" />
      
      {/* Header */}
      <nav className="navbar navbar-light bg-white shadow-sm" style={{ borderBottom: '2px solid #f0f0f0' }}>
        <div className="container-fluid px-4">
          <div className="d-flex align-items-center">
            <div style={{ 
              width: '48px', 
              height: '48px', 
              background: isDeliveryAgent 
                ? 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)' 
                : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: '16px'
            }}>
              {isDeliveryAgent ? <MapPin size={24} color="white" /> : <Shield size={24} color="white" />}
            </div>
            <div>
              <h5 className="mb-0 fw-bold">
                {isDeliveryAgent ? 'Delivery Agent Dashboard' : 'Admin Dashboard'}
              </h5>
              <small className="text-muted">Welcome back, {user?.name}</small>
            </div>
          </div>
          <button 
            className="btn btn-danger d-flex align-items-center gap-2"
            style={{ borderRadius: '10px', padding: '10px 20px' }}
            onClick={handleLogout}
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </nav>

      <div className="container-fluid px-4 py-4">
        {/* Stats Cards - Only for Admin */}
        {isAdmin && stats && (
          <div className="row mb-4">
            <div className="col-md-3 mb-3">
              <div className="card shadow-sm border-0" style={{ borderRadius: '16px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                <div className="card-body text-white p-4">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <p className="mb-1 opacity-75">Total Customers</p>
                      <h2 className="mb-0 fw-bold">{stats.totalCustomers}</h2>
                    </div>
                    <div style={{ opacity: 0.8 }}>
                      <Users size={48} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-3 mb-3">
              <div className="card shadow-sm border-0" style={{ borderRadius: '16px', background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)' }}>
                <div className="card-body text-white p-4">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <p className="mb-1 opacity-75">Total Calls</p>
                      <h2 className="mb-0 fw-bold">{stats.totalCalls}</h2>
                    </div>
                    <div style={{ opacity: 0.8 }}>
                      <Phone size={48} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-3 mb-3">
              <div className="card shadow-sm border-0" style={{ borderRadius: '16px', background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
                <div className="card-body text-white p-4">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <p className="mb-1 opacity-75">Active Agents</p>
                      <h2 className="mb-0 fw-bold">{stats.activeAgents}</h2>
                    </div>
                    <div style={{ opacity: 0.8 }}>
                      <UserPlus size={48} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-3 mb-3">
              <div className="card shadow-sm border-0" style={{ borderRadius: '16px', background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' }}>
                <div className="card-body text-white p-4">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <p className="mb-1 opacity-75">Total Orders</p>
                      <h2 className="mb-0 fw-bold">{orders.length}</h2>
                    </div>
                    <div style={{ opacity: 0.8 }}>
                      <Package size={48} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 🆕 Delivery Agent Stats */}
        {isDeliveryAgent && (
          <div className="row mb-4">
            <div className="col-md-6 mb-3">
              <div className="card shadow-sm border-0" style={{ borderRadius: '16px', background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)' }}>
                <div className="card-body text-white p-4">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <p className="mb-1 opacity-75">Total Products</p>
                      <h2 className="mb-0 fw-bold">{orderBook.length}</h2>
                    </div>
                    <div style={{ opacity: 0.8 }}>
                      <BookOpen size={48} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-6 mb-3">
              <div className="card shadow-sm border-0" style={{ borderRadius: '16px', background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
                <div className="card-body text-white p-4">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <p className="mb-1 opacity-75">In Stock Items</p>
                      <h2 className="mb-0 fw-bold">
                        {orderBook.filter(item => item.stock > 0).length}
                      </h2>
                    </div>
                    <div style={{ opacity: 0.8 }}>
                      <Package size={48} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Card */}
        <div className="card shadow-sm border-0" style={{ borderRadius: '16px' }}>
          <div className="card-header bg-white" style={{ borderRadius: '16px 16px 0 0', borderBottom: '2px solid #f0f0f0' }}>
            <ul className="nav nav-pills" style={{ gap: '8px' }}>
              {/* 🆕 Show different tabs based on role */}
              {isAdmin && ['dashboard', 'customers', 'agents', 'orders', 'orderbook', 'upload'].map((tab) => (
                <li className="nav-item" key={tab}>
                  <button
                    className={`nav-link ${activeTab === tab ? 'active' : ''}`}
                    style={{
                      borderRadius: '10px',
                      fontWeight: '600',
                      padding: '10px 20px',
                      background: activeTab === tab ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'transparent',
                      color: activeTab === tab ? 'white' : '#6c757d',
                      border: 'none'
                    }}
                    onClick={() => setActiveTab(tab)}
                  >
                    {tab === 'orderbook' ? 'Order Book' : tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                </li>
              ))}
              
              {/* 🆕 Delivery Agent only sees Order Book */}
              {isDeliveryAgent && (
                <li className="nav-item">
                  <button
                    className="nav-link active"
                    style={{
                      borderRadius: '10px',
                      fontWeight: '600',
                      padding: '10px 20px',
                      background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
                      color: 'white',
                      border: 'none'
                    }}
                  >
                    Product Catalog
                  </button>
                </li>
              )}
            </ul>
          </div>

          <div className="card-body p-4">
            {/* Dashboard Tab - Admin Only */}
            {isAdmin && activeTab === 'dashboard' && (
              <div>
                <div className="d-flex align-items-center mb-4">
                  <TrendingUp size={28} className="me-2 text-primary" />
                  <h4 className="mb-0 fw-bold">System Overview</h4>
                </div>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <div className="alert alert-primary d-flex align-items-center" style={{ borderRadius: '12px', border: 'none' }}>
                      <Phone size={24} className="me-3" />
                      <div>
                        <strong>Recent Activity</strong>
                        <p className="mb-0 mt-1">{stats?.totalCalls || 0} calls completed today</p>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6 mb-3">
                    <div className="alert alert-success d-flex align-items-center" style={{ borderRadius: '12px', border: 'none' }}>
                      <CheckCircle size={24} className="me-3" />
                      <div>
                        <strong>System Status</strong>
                        <p className="mb-0 mt-1">All services operational</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Customers Tab - Admin Only */}
            {isAdmin && activeTab === 'customers' && (
              <div>
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h4 className="mb-0 fw-bold">
                    <Users size={28} className="me-2" style={{ verticalAlign: 'middle' }} />
                    All Customers ({customers.length})
                  </h4>
                </div>
                
                <div className="table-responsive">
                  <table className="table table-hover align-middle">
                    <thead style={{ background: '#f8f9fc', borderRadius: '10px' }}>
                      <tr>
                        <th className="fw-semibold">Customer</th>
                        <th className="fw-semibold">Contact</th>
                        <th className="fw-semibold">Location</th>
                        <th className="fw-semibold">Order Status</th>
                        <th className="fw-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customers.map((customer) => (
                        <tr key={customer._id}>
                          <td>
                            <div className="d-flex align-items-center">
                              <div style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '10px',
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'white',
                                fontWeight: 'bold',
                                marginRight: '12px'
                              }}>
                                {customer.name.charAt(0)}
                              </div>
                              <div>
                                <div className="fw-semibold">{customer.name}</div>
                                <small className="text-muted">{customer.status}</small>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="text-muted">{customer.phone}</div>
                          </td>
                          <td>{customer.city || 'N/A'}</td>
                          <td>
                            {customer.orderStatus && customer.orderStatus !== 'no_order' ? (
                              <span className={`badge bg-${getStatusColor(customer.orderStatus)} d-inline-flex align-items-center gap-1`}
                                    style={{ padding: '6px 12px', borderRadius: '8px' }}>
                                {getStatusIcon(customer.orderStatus)}
                                {customer.orderStatus}
                              </span>
                            ) : (
                              <span className="text-muted">No order</span>
                            )}
                          </td>
                          <td>
                            <div className="d-flex gap-2 flex-wrap">
                              <select
                                className="form-select form-select-sm"
                                style={{ width: 'auto', borderRadius: '8px' }}
                                onChange={(e) => handleAssignAgent(customer._id, e.target.value)}
                                defaultValue={customer.assignedTo?._id || ''}
                              >
                                <option value="">Assign Agent</option>
                                {agents.map((agent) => (
                                  <option key={agent._id} value={agent._id}>
                                    {agent.name}
                                  </option>
                                ))}
                              </select>
                              <button
                                className="btn btn-sm btn-success"
                                style={{ borderRadius: '8px' }}
                                onClick={() => handleCreateOrder(customer._id)}
                              >
                                <Package size={14} className="me-1" />
                                Create Order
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

            {/* Agents Tab - Admin Only */}
            {isAdmin && activeTab === 'agents' && (
              <div>
                <h4 className="mb-4 fw-bold">
                  <UserPlus size={28} className="me-2" style={{ verticalAlign: 'middle' }} />
                  Manage Team ({agents.length})
                </h4>
                
                <div className="card mb-4" style={{ borderRadius: '12px', background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', border: 'none' }}>
                  <div className="card-body p-4">
                    <h5 className="fw-bold mb-3">Create New User</h5>
                    <form onSubmit={handleCreateUser}>
                      <div className="row g-3">
                        <div className="col-md-6">
                          <input
                            type="text"
                            className="form-control"
                            style={{ borderRadius: '10px', padding: '12px' }}
                            placeholder="Full Name"
                            value={userForm.name}
                            onChange={(e) => setUserForm({...userForm, name: e.target.value})}
                            required
                          />
                        </div>
                        <div className="col-md-6">
                          <input
                            type="email"
                            className="form-control"
                            style={{ borderRadius: '10px', padding: '12px' }}
                            placeholder="Email Address"
                            value={userForm.email}
                            onChange={(e) => setUserForm({...userForm, email: e.target.value})}
                            required
                          />
                        </div>
                        <div className="col-md-6">
                          <input
                            type="password"
                            className="form-control"
                            style={{ borderRadius: '10px', padding: '12px' }}
                            placeholder="Password"
                            value={userForm.password}
                            onChange={(e) => setUserForm({...userForm, password: e.target.value})}
                            required
                          />
                        </div>
                        <div className="col-md-6">
                          <select
                            className="form-select"
                            style={{ borderRadius: '10px', padding: '12px' }}
                            value={userForm.role}
                            onChange={(e) => setUserForm({...userForm, role: e.target.value})}
                          >
                            <option value="agent">Agent</option>
                            <option value="sales">Sales</option>
                            <option value="manager">Manager</option>
                            <option value="delivery_agent">Delivery Agent</option>
                          </select>
                        </div>
                        <div className="col-12">
                          <button type="submit" className="btn btn-primary" style={{ borderRadius: '10px', padding: '12px 24px' }} disabled={loading}>
                            <UserPlus size={18} className="me-2" />
                            Create User Account
                          </button>
                        </div>
                      </div>
                    </form>
                  </div>
                </div>

                <div className="row">
                  {agents.map((agent) => (
                    <div key={agent._id} className="col-md-6 mb-3">
                      <div className="card border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                        <div className="card-body p-3">
                          <div className="d-flex justify-content-between align-items-center">
                            <div className="d-flex align-items-center">
                              <div style={{
                                width: '48px',
                                height: '48px',
                                borderRadius: '12px',
                                background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'white',
                                fontWeight: 'bold',
                                marginRight: '12px',
                                fontSize: '18px'
                              }}>
                                {agent.name.charAt(0)}
                              </div>
                              <div>
                                <div className="fw-semibold">{agent.name}</div>
                                <small className="text-muted">{agent.email}</small>
                                <div className="mt-1">
                                  <span className={`badge bg-${
                                    agent.role === 'admin' ? 'danger' : 
                                    agent.role === 'sales' ? 'info' : 
                                    agent.role === 'delivery_agent' ? 'success' : 
                                    'primary'
                                  }`}
                                        style={{ borderRadius: '6px', fontSize: '11px' }}>
                                    {agent.role === 'delivery_agent' ? 'Delivery Agent' : agent.role}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div>
                              <div className={`rounded-circle ${agent.isActive ? 'bg-success' : 'bg-secondary'}`}
                                   style={{ width: '12px', height: '12px' }}>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Orders Tab - Admin Only */}
            {isAdmin && activeTab === 'orders' && (
              <div>
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h4 className="mb-0 fw-bold">
                    <Package size={28} className="me-2" style={{ verticalAlign: 'middle' }} />
                    Order Management ({orders.length})
                  </h4>
                </div>

                {orders.length === 0 ? (
                  <div className="text-center py-5">
                    <Package size={64} className="text-muted mb-3" />
                    <h5 className="text-muted">No orders yet</h5>
                    <p className="text-muted">Orders will appear here once created</p>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle">
                      <thead style={{ background: '#f8f9fc' }}>
                        <tr>
                          <th className="fw-semibold">Order Details</th>
                          <th className="fw-semibold">Customer</th>
                          <th className="fw-semibold">Products</th>
                          <th className="fw-semibold">Amount</th>
                          <th className="fw-semibold">Status</th>
                          <th className="fw-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((order) => (
                          <tr key={order._id}>
                            <td>
                              <div>
                                <div className="fw-semibold text-primary">{order.orderNumber}</div>
                                <small className="text-muted">
                                  {new Date(order.createdAt).toLocaleDateString('en-US', { 
                                    year: 'numeric', 
                                    month: 'short', 
                                    day: 'numeric' 
                                  })}
                                </small>
                              </div>
                            </td>
                            <td>
                              <div>
                                <div className="fw-semibold">{order.customer?.name}</div>
                                <small className="text-muted">{order.customer?.city}</small>
                              </div>
                            </td>
                            <td>
                              {order.products?.slice(0, 2).map((p, i) => (
                                <div key={i} className="text-sm">
                                  <span className="badge bg-light text-dark" style={{ borderRadius: '6px' }}>
                                    {p.name} x{p.quantity}
                                  </span>
                                </div>
                              ))}
                              {order.products?.length > 2 && (
                                <small className="text-muted">+{order.products.length - 2} more</small>
                              )}
                            </td>
                            <td>
                              <div className="fw-semibold text-success">Rs. {order.totalAmount?.toLocaleString()}</div>
                            </td>
                            <td>
                              <span className={`badge bg-${getStatusColor(order.status)} d-inline-flex align-items-center gap-1`}
                                    style={{ padding: '8px 14px', borderRadius: '8px', fontSize: '12px' }}>
                                {getStatusIcon(order.status)}
                                {order.status}
                              </span>
                            </td>
                            <td>
                              <button
                                className="btn btn-sm btn-primary"
                                style={{ borderRadius: '8px' }}
                                onClick={() => {
                                  setSelectedOrder(order);
                                  setOrderStatusForm({ 
                                    status: order.status, 
                                    trackingNumber: order.trackingNumber || '', 
                                    courierName: order.courierName || '' 
                                  });
                                }}
                              >
                                Update Status
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {selectedOrder && (
                  <div className="card mt-4 border-0 shadow-lg" style={{ borderRadius: '16px' }}>
                    <div className="card-header text-white" 
                         style={{ 
                           borderRadius: '16px 16px 0 0', 
                           background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                           padding: '20px'
                         }}>
                      <div className="d-flex justify-content-between align-items-center">
                        <h5 className="mb-0 fw-bold">
                          <Package size={24} className="me-2" />
                          Update Order: {selectedOrder.orderNumber}
                        </h5>
                        <button 
                          className="btn btn-sm btn-light"
                          style={{ borderRadius: '8px' }}
                          onClick={() => setSelectedOrder(null)}
                        >
                          Close
                        </button>
                      </div>
                    </div>
                    <div className="card-body p-4">
                      <div className="alert alert-light mb-4" style={{ borderRadius: '12px', border: '1px solid #e0e0e0' }}>
                        <div className="row">
                          <div className="col-md-6">
                            <strong>Customer:</strong> {selectedOrder.customer?.name}
                          </div>
                          <div className="col-md-6">
                            <strong>City:</strong> {selectedOrder.customer?.city}
                          </div>
                        </div>
                      </div>

                      <div className="row mb-4">
                        <div className="col-md-4 mb-3">
                          <label className="form-label fw-semibold">Order Status</label>
                          <select
                            className="form-select"
                            style={{ borderRadius: '10px', padding: '12px' }}
                            value={orderStatusForm.status}
                            onChange={(e) => setOrderStatusForm({...orderStatusForm, status: e.target.value})}
                          >
                            <option value="">Select Status</option>
                            <option value="processing">🔄 Processing</option>
                            <option value="confirmed">✅ Confirmed</option>
                            <option value="dispatched">🚚 Dispatched</option>
                            <option value="delivered">🎉 Delivered</option>
                            <option value="cancelled">❌ Cancelled</option>
                          </select>
                        </div>

                        {orderStatusForm.status === 'dispatched' && (
                          <>
                            <div className="col-md-4 mb-3">
                              <label className="form-label fw-semibold">Tracking Number</label>
                              <input
                                type="text"
                                className="form-control"
                                style={{ borderRadius: '10px', padding: '12px' }}
                                value={orderStatusForm.trackingNumber}
                                onChange={(e) => setOrderStatusForm({...orderStatusForm, trackingNumber: e.target.value})}
                                placeholder="TRK123456789"
                              />
                            </div>
                            <div className="col-md-4 mb-3">
                              <label className="form-label fw-semibold">Courier Service</label>
                              <input
                                type="text"
                                className="form-control"
                                style={{ borderRadius: '10px', padding: '12px' }}
                                value={orderStatusForm.courierName}
                                onChange={(e) => setOrderStatusForm({...orderStatusForm, courierName: e.target.value})}
                                placeholder="TCS, Leopards, etc."
                              />
                            </div>
                          </>
                        )}
                      </div>

                      <div className="d-flex gap-2">
                        <button
                          className="btn btn-success"
                          style={{ borderRadius: '10px', padding: '12px 24px' }}
                          onClick={() => handleUpdateOrderStatus(selectedOrder._id)}
                          disabled={loading || !orderStatusForm.status}
                        >
                          <CheckCircle size={18} className="me-2" />
                          Update Order Status
                        </button>
                        <button
                          className="btn btn-secondary"
                          style={{ borderRadius: '10px', padding: '12px 24px' }}
                          onClick={() => setSelectedOrder(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 🆕 ORDER BOOK TAB - Both Admin & Delivery Agent can see */}
            {(activeTab === 'orderbook' || isDeliveryAgent) && (
              <div>
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h4 className="mb-0 fw-bold">
                    <BookOpen size={28} className="me-2" style={{ verticalAlign: 'middle' }} />
                    {isDeliveryAgent ? 'Product Catalog' : 'Order Book - Inventory Management'} ({orderBook.length} items)
                  </h4>
                </div>

                {/* 🆕 Add New Item Form - Admin Only */}
                {isAdmin && (
                  <div className="card mb-4" style={{ borderRadius: '16px', background: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)', border: 'none' }}>
                    <div className="card-body p-4">
                      <h5 className="fw-bold mb-3">➕ Add New Item to Order Book</h5>
                      <form onSubmit={handleAddItem}>
                        <div className="row g-3">
                          <div className="col-md-4">
                            <label className="form-label fw-semibold">Item Name *</label>
                            <input
                              type="text"
                              className="form-control"
                              style={{ borderRadius: '10px', padding: '12px' }}
                              placeholder="e.g., Badam, Kaju, Pista"
                              value={newItem.name}
                              onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                              required
                            />
                          </div>

                          <div className="col-md-4">
                            <label className="form-label fw-semibold">Category</label>
                            <input
                              type="text"
                              className="form-control"
                              style={{ borderRadius: '10px', padding: '12px' }}
                              placeholder="e.g., Dry Fruits, Nuts"
                              value={newItem.category}
                              onChange={(e) => setNewItem({...newItem, category: e.target.value})}
                            />
                          </div>

                          <div className="col-md-4">
                            <label className="form-label fw-semibold">Unit *</label>
                            <select
                              className="form-select"
                              style={{ borderRadius: '10px', padding: '12px' }}
                              value={newItem.unit}
                              onChange={(e) => setNewItem({...newItem, unit: e.target.value})}
                            >
                              <option value="kg">Kilogram (kg)</option>
                              <option value="gram">Gram (g)</option>
                              <option value="piece">Piece (pc)</option>
                              <option value="box">Box</option>
                              <option value="packet">Packet</option>
                            </select>
                          </div>

                          <div className="col-md-3">
                            <label className="form-label fw-semibold">Stock Quantity *</label>
                            <input
                              type="number"
                              className="form-control"
                              style={{ borderRadius: '10px', padding: '12px' }}
                              placeholder="100"
                              value={newItem.stock}
                              onChange={(e) => setNewItem({...newItem, stock: e.target.value})}
                              min="0"
                              step="0.01"
                              required
                            />
                          </div>

                          <div className="col-md-3">
                            <label className="form-label fw-semibold">Base Price (PKR) *</label>
                            <input
                              type="number"
                              className="form-control"
                              style={{ borderRadius: '10px', padding: '12px' }}
                              placeholder="1000"
                              value={newItem.basePrice}
                              onChange={(e) => setNewItem({...newItem, basePrice: e.target.value})}
                              min="0"
                              step="0.01"
                              required
                            />
                          </div>

                          <div className="col-md-3">
                            <label className="form-label fw-semibold">Packaging Cost (PKR)</label>
                            <input
                              type="number"
                              className="form-control"
                              style={{ borderRadius: '10px', padding: '12px' }}
                              placeholder="50"
                              value={newItem.packagingCost}
                              onChange={(e) => setNewItem({...newItem, packagingCost: e.target.value})}
                              min="0"
                              step="0.01"
                            />
                          </div>

                          <div className="col-md-3">
                            <label className="form-label fw-semibold">Selling Price (PKR)</label>
                            <input
                              type="number"
                              className="form-control"
                              style={{ borderRadius: '10px', padding: '12px' }}
                              placeholder="1200"
                              value={newItem.sellingPrice}
                              onChange={(e) => setNewItem({...newItem, sellingPrice: e.target.value})}
                              min="0"
                              step="0.01"
                            />
                          </div>

                          <div className="col-md-8">
                            <label className="form-label fw-semibold">Description</label>
                            <textarea
                              className="form-control"
                              style={{ borderRadius: '10px', padding: '12px' }}
                              rows="2"
                              placeholder="Describe the item quality, origin, specifications..."
                              value={newItem.description}
                              onChange={(e) => setNewItem({...newItem, description: e.target.value})}
                            />
                          </div>

                          <div className="col-md-4">
                            <label className="form-label fw-semibold">Image URL</label>
                            <input
                              type="url"
                              className="form-control"
                              style={{ borderRadius: '10px', padding: '12px' }}
                              placeholder="https://example.com/image.jpg"
                              value={newItem.imageUrl}
                              onChange={(e) => setNewItem({...newItem, imageUrl: e.target.value})}
                            />
                          </div>

                          <div className="col-12">
                            <button 
                              type="submit" 
                              className="btn btn-success fw-semibold"
                              style={{ borderRadius: '10px', padding: '12px 24px' }}
                              disabled={loading}
                            >
                              <Package size={18} className="me-2" />
                              {loading ? 'Adding Item...' : 'Add Item to Order Book'}
                            </button>
                          </div>
                        </div>
                      </form>
                    </div>
                  </div>
                )}

                {/* Items List - Both Admin & Delivery Agent */}
                {orderBook.length === 0 ? (
                  <div className="text-center py-5">
                    <BookOpen size={64} className="text-muted mb-3" />
                    <h5 className="text-muted">No items in {isDeliveryAgent ? 'catalog' : 'Order Book'}</h5>
                    <p className="text-muted">
                      {isDeliveryAgent ? 'Products will appear here once admin adds them' : 'Add items above to start building your inventory'}
                    </p>
                  </div>
                ) : (
                  <div className="row">
                    {orderBook.map((item) => (
                      <div key={item._id} className="col-md-4 mb-4">
                        <div className="card border-0 shadow-sm h-100" style={{ borderRadius: '16px' }}>
                          {/* Item Image */}
                          {item.imageUrl ? (
                            <div style={{ 
                              height: '200px', 
                              borderRadius: '16px 16px 0 0',
                              background: `url(${item.imageUrl}) center/cover`,
                              position: 'relative'
                            }}>
                              <div style={{
                                position: 'absolute',
                                top: '12px',
                                right: '12px',
                                background: 'rgba(255,255,255,0.9)',
                                padding: '8px 12px',
                                borderRadius: '8px',
                                fontSize: '12px',
                                fontWeight: 'bold'
                              }}>
                                {item.stock} {item.unit}
                              </div>
                            </div>
                          ) : (
                            <div style={{ 
                              height: '200px', 
                              borderRadius: '16px 16px 0 0',
                              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              position: 'relative'
                            }}>
                              <Package size={64} color="white" opacity={0.5} />
                              <div style={{
                                position: 'absolute',
                                top: '12px',
                                right: '12px',
                                background: 'rgba(255,255,255,0.9)',
                                padding: '8px 12px',
                                borderRadius: '8px',
                                fontSize: '12px',
                                fontWeight: 'bold'
                              }}>
                                {item.stock} {item.unit}
                              </div>
                            </div>
                          )}

                          <div className="card-body p-3">
                            <div className="d-flex justify-content-between align-items-start mb-2">
                              <div>
                                <h5 className="fw-bold mb-1">{item.name}</h5>
                                {item.category && (
                                  <span className="badge bg-primary" style={{ borderRadius: '6px', fontSize: '11px' }}>
                                    {item.category}
                                  </span>
                                )}
                              </div>
                              {/* 🆕 Edit/Delete buttons - Admin Only */}
                              {isAdmin && (
                                <div className="d-flex gap-1">
                                  <button
                                    className="btn btn-sm btn-outline-primary"
                                    style={{ borderRadius: '8px', padding: '4px 8px' }}
                                    onClick={() => setEditingItem(item)}
                                  >
                                    <Edit2 size={14} />
                                  </button>
                                  <button
                                    className="btn btn-sm btn-outline-danger"
                                    style={{ borderRadius: '8px', padding: '4px 8px' }}
                                    onClick={() => handleDeleteItem(item._id)}
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              )}
                            </div>

                            {item.description && (
                              <p className="text-muted small mb-3" style={{ fontSize: '13px' }}>
                                {item.description.length > 80 
                                  ? item.description.substring(0, 80) + '...' 
                                  : item.description}
                              </p>
                            )}

                            <div className="row g-2 mb-2">
                              <div className="col-6">
                                <div className="small text-muted">Base Price</div>
                                <div className="fw-semibold">PKR {parseFloat(item.basePrice).toLocaleString()}</div>
                              </div>
                              <div className="col-6">
                                <div className="small text-muted">Selling Price</div>
                                <div className="fw-semibold text-success">
                                  PKR {item.sellingPrice ? parseFloat(item.sellingPrice).toLocaleString() : '-'}
                                </div>
                              </div>
                            </div>

                            {item.packagingCost > 0 && (
                              <div className="small text-muted mb-2">
                                📦 Packaging: PKR {parseFloat(item.packagingCost).toLocaleString()}
                              </div>
                            )}

                            <div className="mt-3 pt-2" style={{ borderTop: '1px solid #e0e0e0' }}>
                              <div className="d-flex justify-content-between align-items-center">
                                <span className="small text-muted">Stock Status</span>
                                <span className={`badge ${item.stock > 10 ? 'bg-success' : item.stock > 0 ? 'bg-warning' : 'bg-danger'}`}
                                      style={{ borderRadius: '6px' }}>
                                  {item.stock > 10 ? 'In Stock' : item.stock > 0 ? 'Low Stock' : 'Out of Stock'}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Edit Item Modal - Admin Only */}
                {isAdmin && editingItem && (
                  <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.7)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 9999,
                    padding: '20px'
                  }}>
                    <div className="card border-0 shadow-lg" style={{ maxWidth: '700px', width: '100%', borderRadius: '16px', maxHeight: '90vh', overflow: 'auto' }}>
                      <div className="card-header text-white" 
                           style={{ 
                             borderRadius: '16px 16px 0 0', 
                             background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                             padding: '20px'
                           }}>
                        <div className="d-flex justify-content-between align-items-center">
                          <h5 className="mb-0 fw-bold">
                            <Edit2 size={24} className="me-2" />
                            Edit Item: {editingItem.name}
                          </h5>
                          <button 
                            className="btn btn-sm btn-light"
                            style={{ borderRadius: '8px' }}
                            onClick={() => setEditingItem(null)}
                          >
                            Close
                          </button>
                        </div>
                      </div>
                      
                      <div className="card-body p-4">
                        <form onSubmit={handleUpdateItem}>
                          <div className="row g-3">
                            <div className="col-md-6">
                              <label className="form-label fw-semibold">Item Name *</label>
                              <input
                                type="text"
                                className="form-control"
                                style={{ borderRadius: '10px', padding: '12px' }}
                                value={editingItem.name}
                                onChange={(e) => setEditingItem({...editingItem, name: e.target.value})}
                                required
                              />
                            </div>

                            <div className="col-md-6">
                              <label className="form-label fw-semibold">Category</label>
                              <input
                                type="text"
                                className="form-control"
                                style={{ borderRadius: '10px', padding: '12px' }}
                                value={editingItem.category}
                                onChange={(e) => setEditingItem({...editingItem, category: e.target.value})}
                              />
                              </div>

                            <div className="col-md-4">
                              <label className="form-label fw-semibold">Stock *</label>
                              <input
                                type="number"
                                className="form-control"
                                style={{ borderRadius: '10px', padding: '12px' }}
                                value={editingItem.stock}
                                onChange={(e) => setEditingItem({...editingItem, stock: e.target.value})}
                                min="0"
                                step="0.01"
                                required
                              />
                            </div>

                            <div className="col-md-4">
                              <label className="form-label fw-semibold">Base Price (PKR) *</label>
                              <input
                                type="number"
                                className="form-control"
                                style={{ borderRadius: '10px', padding: '12px' }}
                                value={editingItem.basePrice}
                                onChange={(e) => setEditingItem({...editingItem, basePrice: e.target.value})}
                                min="0"
                                step="0.01"
                                required
                              />
                            </div>

                            <div className="col-md-4">
                              <label className="form-label fw-semibold">Packaging Cost (PKR)</label>
                              <input
                                type="number"
                                className="form-control"
                                style={{ borderRadius: '10px', padding: '12px' }}
                                value={editingItem.packagingCost || ''}
                                onChange={(e) => setEditingItem({...editingItem, packagingCost: e.target.value})}
                                min="0"
                                step="0.01"
                              />
                            </div>

                            <div className="col-md-12">
                              <label className="form-label fw-semibold">Selling Price (PKR)</label>
                              <input
                                type="number"
                                className="form-control"
                                style={{ borderRadius: '10px', padding: '12px' }}
                                value={editingItem.sellingPrice || ''}
                                onChange={(e) => setEditingItem({...editingItem, sellingPrice: e.target.value})}
                                min="0"
                                step="0.01"
                              />
                            </div>

                            <div className="col-12">
                              <label className="form-label fw-semibold">Description</label>
                              <textarea
                                className="form-control"
                                style={{ borderRadius: '10px', padding: '12px' }}
                                rows="3"
                                value={editingItem.description || ''}
                                onChange={(e) => setEditingItem({...editingItem, description: e.target.value})}
                              />
                            </div>

                            <div className="col-12">
                              <label className="form-label fw-semibold">Image URL</label>
                              <input
                                type="url"
                                className="form-control"
                                style={{ borderRadius: '10px', padding: '12px' }}
                                value={editingItem.imageUrl || ''}
                                onChange={(e) => setEditingItem({...editingItem, imageUrl: e.target.value})}
                              />
                            </div>

                            <div className="col-12">
                              <div className="d-flex gap-2">
                                <button 
                                  type="submit" 
                                  className="btn btn-primary fw-semibold"
                                  style={{ borderRadius: '10px', padding: '12px 24px' }}
                                  disabled={loading}
                                >
                                  <CheckCircle size={18} className="me-2" />
                                  {loading ? 'Updating...' : 'Update Item'}
                                </button>
                                <button 
                                  type="button"
                                  className="btn btn-secondary fw-semibold"
                                  style={{ borderRadius: '10px', padding: '12px 24px' }}
                                  onClick={() => setEditingItem(null)}
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          </div>
                        </form>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Upload Tab - Admin Only */}
            {isAdmin && activeTab === 'upload' && (
              <div>
                <h4 className="mb-4 fw-bold">
                  <Upload size={28} className="me-2" style={{ verticalAlign: 'middle' }} />
                  Upload Customers
                </h4>
                
                <div className="row">
                  <div className="col-md-6 mb-4">
                    <div className="card border-0 shadow-sm" style={{ borderRadius: '16px', background: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)' }}>
                      <div className="card-body p-4">
                        <h5 className="fw-bold mb-3">➕ Add Single Customer</h5>
                        <form onSubmit={handleAddCustomer}>
                          <div className="mb-3">
                            <input
                              type="text"
                              className="form-control"
                              style={{ borderRadius: '10px', padding: '12px', border: 'none' }}
                              placeholder="Customer Name"
                              value={uploadForm.name}
                              onChange={(e) => setUploadForm({...uploadForm, name: e.target.value})}
                              required
                            />
                          </div>
                          <div className="mb-3">
                            <input
                              type="text"
                              className="form-control"
                              style={{ borderRadius: '10px', padding: '12px', border: 'none' }}
                              placeholder="Phone Number (03001234567)"
                              value={uploadForm.phone}
                              onChange={(e) => setUploadForm({...uploadForm, phone: e.target.value})}
                              required
                            />
                          </div>
                          <div className="mb-3">
                            <input
                              type="text"
                              className="form-control"
                              style={{ borderRadius: '10px', padding: '12px', border: 'none' }}
                              placeholder="City"
                              value={uploadForm.city}
                              onChange={(e) => setUploadForm({...uploadForm, city: e.target.value})}
                            />
                          </div>
                          <div className="mb-3">
                            <input
                              type="text"
                              className="form-control"
                              style={{ borderRadius: '10px', padding: '12px', border: 'none' }}
                              placeholder="Address"
                              value={uploadForm.address}
                              onChange={(e) => setUploadForm({...uploadForm, address: e.target.value})}
                            />
                          </div>
                          <button 
                            type="submit" 
                            className="btn btn-success w-100 fw-semibold"
                            style={{ borderRadius: '10px', padding: '14px', border: 'none' }}
                            disabled={loading}
                          >
                            <UserPlus size={18} className="me-2" />
                            Add Customer
                          </button>
                        </form>
                      </div>
                    </div>
                  </div>

                  <div className="col-md-6 mb-4">
                    <div className="card border-0 shadow-sm" style={{ borderRadius: '16px', background: 'linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)' }}>
                      <div className="card-body p-4">
                        <h5 className="fw-bold mb-3">📦 Bulk Upload Demo</h5>
                        <p className="mb-4">Click below to instantly upload 5 sample customers for testing purposes.</p>
                        <button 
                          onClick={handleBulkUpload} 
                          className="btn btn-primary w-100 fw-semibold d-flex align-items-center justify-content-center gap-2"
                          style={{ borderRadius: '10px', padding: '14px', border: 'none' }}
                          disabled={loading}
                        >
                          <Upload size={20} />
                          Upload 5 Sample Customers
                        </button>
                        <div className="mt-3 p-3 bg-white rounded" style={{ borderRadius: '10px' }}>
                          <small className="text-muted">
                            <strong>Sample Data:</strong> Ahmed Khan, Sara Ali, Hassan Raza, Fatima Zahra, Bilal Ahmed
                          </small>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}