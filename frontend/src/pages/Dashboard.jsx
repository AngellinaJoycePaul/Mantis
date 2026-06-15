import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { apiBaseUrl, getApiErrorMessage } from '../api';

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ name: '', category: '', description: '' });
  const [image, setImage] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [docFile, setDocFile] = useState(null);
  const [linkUrl, setLinkUrl] = useState('');
  const [tickets, setTickets] = useState([]);
  const [ticketForm, setTicketForm] = useState({ productId: '', productName: '', subject: '', issue: '' });
  const [message, setMessage] = useState('');
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const analytics = useMemo(() => {
    const totalReviews = products.reduce((sum, product) => sum + (product.reviews?.length || 0), 0);
    const avgRating = products.length
      ? (products.reduce((sum, product) => sum + (product.reviews?.reduce((ratingSum, review) => ratingSum + review.rating, 0) || 0), 0) / totalReviews).toFixed(1)
      : '0.0';

    return {
      totalProducts: products.length,
      totalDocuments: products.reduce((sum, product) => sum + (product.documents?.length || 0), 0),
      totalReviews,
      openTickets: tickets.filter(ticket => ticket.status !== 'resolved').length,
      averageRating: totalReviews ? avgRating : '0.0',
    };
  }, [products, tickets]);

  useEffect(() => {
    if (!user || user.role !== 'company') navigate('/');
    fetchProducts();
    fetchTickets();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${apiBaseUrl}/api/products`);
      setProducts(res.data.filter(p => p.company === user.id));
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTickets = async () => {
    try {
      const res = await axios.get(`${apiBaseUrl}/api/tickets`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTickets(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('category', form.category);
      formData.append('description', form.description);
      formData.append('companyName', user.companyName);
      if (image) formData.append('image', image);

      await axios.post(`${apiBaseUrl}/api/products`, formData, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' },
      });

      setMessage('✅ Product added!');
      setForm({ name: '', category: '', description: '' });
      setImage(null);
      fetchProducts();
    } catch (err) {
      setMessage('❌ ' + getApiErrorMessage(err));
    }
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${apiBaseUrl}/api/tickets`, ticketForm, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessage('✅ Ticket created!');
      setTicketForm({ productId: '', productName: '', subject: '', issue: '' });
      fetchTickets();
    } catch (err) {
      setMessage('❌ ' + getApiErrorMessage(err));
    }
  };

  const handleUploadDoc = async (productId) => {
    try {
      const formData = new FormData();
      if (docFile) formData.append('file', docFile);
      if (linkUrl) formData.append('linkUrl', linkUrl);

      await axios.post(`${apiBaseUrl}/api/products/${productId}/documents`, formData, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' },
      });

      setMessage('✅ Document uploaded!');
      setDocFile(null);
      setLinkUrl('');
      setSelectedProduct(null);
      fetchProducts();
    } catch (err) {
      setMessage('❌ ' + getApiErrorMessage(err));
    }
  };

  return (
    <div style={styles.container}>
      {/* Navbar */}
      <div style={styles.navbar}>
        <h1 style={styles.logo}>🔧 MANTIS</h1>
        <div style={styles.navRight}>
          <span style={styles.navUser}>Hi, {user?.name}</span>
          <button style={styles.navBtn} onClick={() => navigate('/')}>Marketplace</button>
          <button style={styles.navBtn} onClick={logout}>Logout</button>
        </div>
      </div>

      <div style={styles.content}>
        {/* Analytics Overview */}
        <div style={styles.analyticsGrid}>
          <div style={styles.analyticsCard}><p style={styles.analyticsLabel}>Products</p><h3 style={styles.analyticsValue}>{analytics.totalProducts}</h3></div>
          <div style={styles.analyticsCard}><p style={styles.analyticsLabel}>Documents</p><h3 style={styles.analyticsValue}>{analytics.totalDocuments}</h3></div>
          <div style={styles.analyticsCard}><p style={styles.analyticsLabel}>Reviews</p><h3 style={styles.analyticsValue}>{analytics.totalReviews}</h3></div>
          <div style={styles.analyticsCard}><p style={styles.analyticsLabel}>Open Tickets</p><h3 style={styles.analyticsValue}>{analytics.openTickets}</h3></div>
          <div style={styles.analyticsCard}><p style={styles.analyticsLabel}>Avg. Rating</p><h3 style={styles.analyticsValue}>{analytics.averageRating} ★</h3></div>
        </div>

        {/* Add Product Form */}
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Add New Product</h2>
          {message && <p style={styles.message}>{message}</p>}
          <form onSubmit={handleAddProduct}>
            <input style={styles.input} placeholder="Product Name" value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })} required />
            <input style={styles.input} placeholder="Category (e.g. Scooter, AC)" value={form.category}
              onChange={e => setForm({ ...form, category: e.target.value })} required />
            <textarea style={styles.textarea} placeholder="Description" value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })} required />
            <label style={styles.label}>Product Image (optional)</label>
            <input style={styles.input} type="file" accept="image/*"
              onChange={e => setImage(e.target.files[0])} />
            <button style={styles.button} type="submit">Add Product</button>
          </form>
        </div>

        {/* Support Tickets */}
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Support Tickets</h2>
          <form onSubmit={handleCreateTicket} style={styles.ticketForm}>
            <input style={styles.input} placeholder="Product ID" value={ticketForm.productId}
              onChange={e => setTicketForm({ ...ticketForm, productId: e.target.value })} required />
            <input style={styles.input} placeholder="Product Name" value={ticketForm.productName}
              onChange={e => setTicketForm({ ...ticketForm, productName: e.target.value })} required />
            <input style={styles.input} placeholder="Subject" value={ticketForm.subject}
              onChange={e => setTicketForm({ ...ticketForm, subject: e.target.value })} required />
            <textarea style={styles.textarea} placeholder="Describe the issue" value={ticketForm.issue}
              onChange={e => setTicketForm({ ...ticketForm, issue: e.target.value })} required />
            <button style={styles.button} type="submit">Create Ticket</button>
          </form>
          {tickets.length === 0 ? (
            <p style={styles.empty}>No support tickets yet.</p>
          ) : tickets.map(ticket => (
            <div key={ticket._id} style={styles.ticketCard}>
              <strong>{ticket.subject}</strong>
              <p style={styles.ticketMeta}>{ticket.productName} · {ticket.status}</p>
              <p style={styles.ticketText}>{ticket.issue}</p>
            </div>
          ))}
        </div>

        {/* My Products */}
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>My Products</h2>
          {products.length === 0 ? (
            <p style={styles.empty}>No products yet. Add one above!</p>
          ) : (
            products.map(product => (
              <div key={product._id} style={styles.productItem}>
                <div>
                  <h3 style={styles.productName}>{product.name}</h3>
                  <p style={styles.productCat}>{product.category} · {product.documents.length} docs</p>
                </div>
                <button style={styles.uploadBtn} onClick={() => setSelectedProduct(product._id)}>
                  + Upload Doc
                </button>
              </div>
            ))
          )}
        </div>

        {/* Upload Document Modal */}
        {selectedProduct && (
          <div style={styles.modal}>
            <div style={styles.modalCard}>
              <h3 style={styles.cardTitle}>Upload Document</h3>
              <input style={styles.input} type="file" accept=".pdf,.jpg,.png"
                onChange={e => setDocFile(e.target.files[0])} />
              <p style={styles.or}>— or add a link —</p>
              <input style={styles.input} placeholder="https://..." value={linkUrl}
                onChange={e => setLinkUrl(e.target.value)} />
              <div style={styles.modalBtns}>
                <button style={styles.button} onClick={() => handleUploadDoc(selectedProduct)}>Upload</button>
                <button style={styles.cancelBtn} onClick={() => setSelectedProduct(null)}>Cancel</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', background: '#0f0f0f', color: '#fff' },
  navbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 2rem', background: '#1a1a1a', borderBottom: '1px solid #333' },
  logo: { color: '#00C896', margin: 0 },
  navRight: { display: 'flex', alignItems: 'center', gap: '1rem' },
  navUser: { color: '#aaa' },
  navBtn: { padding: '0.5rem 1rem', background: '#2a2a2a', color: '#fff', border: '1px solid #444', borderRadius: '8px', cursor: 'pointer' },
  content: { padding: '2rem', maxWidth: '900px', margin: '0 auto' },
  analyticsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '1.5rem' },
  analyticsCard: { background: '#1a1a1a', borderRadius: '12px', padding: '1rem', border: '1px solid #2a2a2a' },
  analyticsLabel: { color: '#aaa', fontSize: '0.9rem', margin: '0 0 0.25rem' },
  analyticsValue: { color: '#00C896', margin: 0, fontSize: '1.4rem' },
  card: { background: '#1a1a1a', borderRadius: '12px', padding: '1.5rem', marginBottom: '2rem', border: '1px solid #2a2a2a' },
  cardTitle: { color: '#00C896', marginBottom: '1.5rem' },
  input: { width: '100%', padding: '0.75rem', marginBottom: '1rem', borderRadius: '8px', border: '1px solid #333', background: '#2a2a2a', color: '#fff', fontSize: '1rem', boxSizing: 'border-box' },
  textarea: { width: '100%', padding: '0.75rem', marginBottom: '1rem', borderRadius: '8px', border: '1px solid #333', background: '#2a2a2a', color: '#fff', fontSize: '1rem', boxSizing: 'border-box', minHeight: '100px' },
  label: { color: '#aaa', fontSize: '0.9rem', display: 'block', marginBottom: '0.5rem' },
  button: { width: '100%', padding: '0.75rem', background: '#00C896', color: '#000', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer' },
  message: { color: '#00C896', marginBottom: '1rem' },
  empty: { color: '#aaa' },
  ticketForm: { display: 'flex', flexDirection: 'column', gap: '0.25rem' },
  ticketCard: { background: '#2a2a2a', borderRadius: '10px', padding: '0.75rem 1rem', marginTop: '0.75rem' },
  ticketMeta: { color: '#aaa', fontSize: '0.85rem', margin: '0.25rem 0' },
  ticketText: { color: '#eee', fontSize: '0.95rem', margin: '0.2rem 0 0' },
  productItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: '#2a2a2a', borderRadius: '8px', marginBottom: '0.75rem' },
  productName: { margin: 0, fontSize: '1rem' },
  productCat: { color: '#aaa', fontSize: '0.85rem', margin: '0.25rem 0 0' },
  uploadBtn: { padding: '0.5rem 1rem', background: '#00C89622', color: '#00C896', border: '1px solid #00C896', borderRadius: '8px', cursor: 'pointer' },
  modal: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: '#000000aa', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 },
  modalCard: { background: '#1a1a1a', padding: '2rem', borderRadius: '12px', width: '100%', maxWidth: '400px' },
  or: { color: '#aaa', textAlign: 'center', margin: '0.5rem 0' },
  modalBtns: { display: 'flex', gap: '1rem' },
  cancelBtn: { flex: 1, padding: '0.75rem', background: '#2a2a2a', color: '#fff', border: '1px solid #444', borderRadius: '8px', cursor: 'pointer' },
};