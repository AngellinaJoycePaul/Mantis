import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { apiBaseUrl, assetUrl, getApiErrorMessage } from '../api';

export default function ProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [messages, setMessages] = useState([]);
  const [history, setHistory] = useState([]);
  const [input, setInput] = useState('');
  const [review, setReview] = useState({ rating: '5', comment: '' });
  const [loading, setLoading] = useState(false);
  const [reviewLoading, setReviewLoading] = useState(false);
  const chatEndRef = useRef(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchProduct();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchProduct = async () => {
    try {
      const res = await axios.get(`${apiBaseUrl}/api/products/${id}`);
      setProduct(res.data);
      setMessages([{
        role: 'assistant',
        content: `Hi! I'm the diagnostic assistant for **${res.data.name}**. Describe your issue and I'll help you diagnose it step by step! 🔧`
      }]);
    } catch (err) {
      console.error(err);
    }
  };

  const submitReview = async () => {
    if (!review.comment.trim()) return;
    setReviewLoading(true);
    try {
      const res = await axios.post(`${apiBaseUrl}/api/products/${id}/reviews`, {
        rating: Number(review.rating),
        comment: review.comment,
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      setProduct(prev => ({ ...prev, reviews: res.data.reviews }));
      setReview({ rating: '5', comment: '' });
    } catch (err) {
      alert(getApiErrorMessage(err));
    }
    setReviewLoading(false);
  };

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const res = await axios.post(`${apiBaseUrl}/api/chat/${id}`, {
        message: userMsg,
        history: history,
      });
      setHistory(res.data.history);
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: '❌ Error getting response. Please try again.' }]);
    }
    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (!product) return <div style={styles.loading}>Loading...</div>;

  return (
    <div style={styles.container}>
      {/* Navbar */}
      <div style={styles.navbar}>
        <h1 style={styles.logo} onClick={() => navigate('/')}>🔧 MANTIS</h1>
        <div style={styles.navRight}>
          {user ? (
            <>
              <span style={styles.navUser}>Hi, {user.name}</span>
              <button style={styles.navBtn} onClick={logout}>Logout</button>
            </>
          ) : (
            <button style={styles.navBtn} onClick={() => navigate('/login')}>Login</button>
          )}
        </div>
      </div>

      <div style={styles.content}>
        {/* Product Info */}
        <div style={styles.productInfo}>
          {product.image && (
            <img src={assetUrl(product.image)} alt={product.name} style={styles.productImg} />
          )}
          <div>
            <span style={styles.category}>{product.category}</span>
            <h2 style={styles.productName}>{product.name}</h2>
            <p style={styles.productDesc}>{product.description}</p>
            <p style={styles.productCompany}>by {product.companyName}</p>
          </div>
        </div>

        {/* Reviews */}
        <div style={styles.reviewSection}>
          <h3 style={styles.docsTitle}>⭐ Reviews & Ratings</h3>
          <div style={styles.reviewForm}>
            <select
              style={styles.select}
              value={review.rating}
              onChange={(e) => setReview(prev => ({ ...prev, rating: e.target.value }))}
            >
              <option value="5">5 - Excellent</option>
              <option value="4">4 - Very Good</option>
              <option value="3">3 - Good</option>
              <option value="2">2 - Fair</option>
              <option value="1">1 - Poor</option>
            </select>
            <textarea
              style={styles.textarea}
              rows="3"
              placeholder="Share your experience with this product..."
              value={review.comment}
              onChange={(e) => setReview(prev => ({ ...prev, comment: e.target.value }))}
            />
            <button style={styles.sendBtn} onClick={submitReview} disabled={reviewLoading}>
              {reviewLoading ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
          <div style={styles.reviewList}>
            {(product.reviews || []).length === 0 ? (
              <p style={styles.emptyText}>No reviews yet. Be the first to rate this product.</p>
            ) : (
              (product.reviews || []).map((item, i) => (
                <div key={i} style={styles.reviewCard}>
                  <div style={styles.reviewHeader}>
                    <strong>{item.userName}</strong>
                    <span style={styles.ratingBadge}>{'★'.repeat(item.rating)}{'☆'.repeat(5 - item.rating)}</span>
                  </div>
                  <p style={styles.reviewComment}>{item.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Documents */}
        {product.documents.length > 0 && (
          <div style={styles.docsSection}>
            <h3 style={styles.docsTitle}>📁 Available Documents</h3>
            <div style={styles.docsList}>
              {product.documents.map((doc, i) => (
                <a key={i} href={doc.fileType === 'link' ? doc.url : assetUrl(doc.url)}
                  target="_blank" rel="noreferrer" style={styles.docItem}>
                  {doc.fileType === 'pdf' ? '📄' : doc.fileType === 'link' ? '🔗' : '🖼️'} {doc.originalName}
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Chat */}
        <div style={styles.chatContainer}>
          <h3 style={styles.chatTitle}>🤖 AI Diagnostic Assistant</h3>
          <div style={styles.chatMessages}>
            {messages.map((msg, i) => (
              <div key={i} style={msg.role === 'user' ? styles.userMsg : styles.assistantMsg}>
                <p style={styles.msgText}>{msg.content}</p>
              </div>
            ))}
            {loading && (
              <div style={styles.assistantMsg}>
                <p style={styles.msgText}>🔍 Diagnosing...</p>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
          <div style={styles.chatInput}>
            <input
              style={styles.input}
              placeholder="Describe your issue..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button style={styles.sendBtn} onClick={sendMessage} disabled={loading}>
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', background: '#0f0f0f', color: '#fff' },
  loading: { color: '#fff', textAlign: 'center', padding: '4rem' },
  navbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 2rem', background: '#1a1a1a', borderBottom: '1px solid #333' },
  logo: { color: '#00C896', margin: 0, cursor: 'pointer' },
  navRight: { display: 'flex', alignItems: 'center', gap: '1rem' },
  navUser: { color: '#aaa' },
  navBtn: { padding: '0.5rem 1rem', background: '#2a2a2a', color: '#fff', border: '1px solid #444', borderRadius: '8px', cursor: 'pointer' },
  content: { maxWidth: '800px', margin: '0 auto', padding: '2rem' },
  productInfo: { display: 'flex', gap: '1.5rem', background: '#1a1a1a', borderRadius: '12px', padding: '1.5rem', marginBottom: '1.5rem', border: '1px solid #2a2a2a' },
  productImg: { width: '120px', height: '120px', objectFit: 'cover', borderRadius: '8px' },
  category: { background: '#00C89622', color: '#00C896', padding: '0.2rem 0.6rem', borderRadius: '20px', fontSize: '0.75rem' },
  productName: { margin: '0.5rem 0', fontSize: '1.5rem' },
  productDesc: { color: '#aaa', fontSize: '0.9rem' },
  productCompany: { color: '#666', fontSize: '0.85rem' },
  reviewSection: { background: '#1a1a1a', borderRadius: '12px', padding: '1.5rem', marginBottom: '1.5rem', border: '1px solid #2a2a2a' },
  reviewForm: { display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' },
  select: { padding: '0.75rem', borderRadius: '8px', border: '1px solid #333', background: '#2a2a2a', color: '#fff' },
  textarea: { padding: '0.75rem', borderRadius: '8px', border: '1px solid #333', background: '#2a2a2a', color: '#fff', resize: 'vertical' },
  reviewList: { display: 'flex', flexDirection: 'column', gap: '0.75rem' },
  reviewCard: { background: '#2a2a2a', borderRadius: '10px', padding: '0.75rem 1rem' },
  reviewHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' },
  ratingBadge: { color: '#ffd54f', fontSize: '0.9rem' },
  reviewComment: { color: '#ddd', fontSize: '0.95rem', margin: 0 },
  emptyText: { color: '#aaa', fontSize: '0.95rem' },
  docsSection: { background: '#1a1a1a', borderRadius: '12px', padding: '1.5rem', marginBottom: '1.5rem', border: '1px solid #2a2a2a' },
  docsTitle: { color: '#00C896', marginBottom: '1rem' },
  docsList: { display: 'flex', flexWrap: 'wrap', gap: '0.5rem' },
  docItem: { background: '#2a2a2a', color: '#fff', padding: '0.5rem 1rem', borderRadius: '8px', textDecoration: 'none', fontSize: '0.9rem' },
  chatContainer: { background: '#1a1a1a', borderRadius: '12px', padding: '1.5rem', border: '1px solid #2a2a2a' },
  chatTitle: { color: '#00C896', marginBottom: '1rem' },
  chatMessages: { minHeight: '300px', maxHeight: '400px', overflowY: 'auto', marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' },
  userMsg: { alignSelf: 'flex-end', background: '#00C896', borderRadius: '12px 12px 0 12px', padding: '0.75rem 1rem', maxWidth: '80%' },
  assistantMsg: { alignSelf: 'flex-start', background: '#2a2a2a', borderRadius: '12px 12px 12px 0', padding: '0.75rem 1rem', maxWidth: '80%' },
  msgText: { margin: 0, color: '#fff', fontSize: '0.95rem', lineHeight: '1.5' },
  chatInput: { display: 'flex', gap: '0.75rem' },
  input: { flex: 1, padding: '0.75rem', borderRadius: '8px', border: '1px solid #333', background: '#2a2a2a', color: '#fff', fontSize: '1rem' },
  sendBtn: { padding: '0.75rem 1.5rem', background: '#00C896', color: '#000', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' },
};