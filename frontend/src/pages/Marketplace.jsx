import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { apiBaseUrl, assetUrl, getApiErrorMessage } from '../api';

export default function Marketplace() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async (q = '') => {
    try {
      const res = await axios.get(`${apiBaseUrl}/api/products${q ? `?search=${q}` : ''}`);
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSearch = (e) => {
    setSearch(e.target.value);
    fetchProducts(e.target.value);
  };

  const categories = useMemo(
    () => ['All', ...new Set(products.map((product) => product.category).filter(Boolean))],
    [products]
  );

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'All') return products;
    return products.filter((product) => product.category === activeCategory);
  }, [activeCategory, products]);

  return (
    <div style={styles.container}>
      {/* Navbar */}
      <div style={styles.navbar}>
        <h1 style={styles.logo}>🔧 MANTIS</h1>
        <div style={styles.navRight}>
          {user ? (
            <>
              <span style={styles.navUser}>Hi, {user.name}</span>
              {user.role === 'company' && (
                <button style={styles.navBtn} onClick={() => navigate('/dashboard')}>Dashboard</button>
              )}
              <button style={styles.navBtn} onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <button style={styles.navBtn} onClick={() => navigate('/login')}>Login</button>
              <button style={styles.navBtnGreen} onClick={() => navigate('/register')}>Register</button>
            </>
          )}
        </div>
      </div>

      {/* Hero */}
      <div style={styles.hero}>
        <div style={styles.eyebrow}>✨ Smart marketplace · AI-ready support</div>
        <h2 style={styles.heroTitle}>Product Support, Reimagined</h2>
        <p style={styles.heroSub}>Find your product, explore categories instantly, and get contextual help in one streamlined flow.</p>
        <input
          style={styles.searchInput}
          type="text"
          placeholder="🔍 Search products, categories..."
          value={search}
          onChange={handleSearch}
        />
        <div style={styles.filterRow}>
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              style={{
                ...styles.filterChip,
                ...(activeCategory === category ? styles.filterChipActive : {}),
              }}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      <div style={styles.grid}>
        {filteredProducts.length === 0 ? (
          <p style={styles.empty}>No products found for this category yet.</p>
        ) : (
          filteredProducts.map(product => (
            <div
              key={product._id}
              style={styles.card}
              onClick={() => navigate(`/product/${product._id}`)}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.borderColor = 'rgba(56, 189, 248, 0.35)';
                e.currentTarget.style.boxShadow = '0 24px 36px rgba(56, 189, 248, 0.12)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.borderColor = 'rgba(148, 163, 184, 0.16)';
                e.currentTarget.style.boxShadow = '0 20px 30px rgba(15, 23, 42, 0.35)';
              }}
            >
              {product.image ? (
                <img src={assetUrl(product.image)} alt={product.name} style={styles.cardImg} />
              ) : (
                <div style={styles.cardImgPlaceholder}>📦</div>
              )}
              <div style={styles.cardBody}>
                <span style={styles.category}>{product.category}</span>
                <h3 style={styles.cardTitle}>{product.name}</h3>
                <p style={styles.cardDesc}>{product.description.slice(0, 80)}...</p>
                <p style={styles.cardCompany}>by {product.companyName}</p>
                <button style={styles.cardBtn}>Get Help →</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', background: 'linear-gradient(135deg, #04070f 0%, #09111d 45%, #111827 100%)', color: '#fff' },
  navbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 2rem', background: 'rgba(10, 15, 25, 0.92)', borderBottom: '1px solid rgba(148, 163, 184, 0.16)', backdropFilter: 'blur(12px)' },
  logo: { color: '#00C896', margin: 0 },
  navRight: { display: 'flex', alignItems: 'center', gap: '1rem' },
  navUser: { color: '#aaa' },
  navBtn: { padding: '0.5rem 1rem', background: '#2a2a2a', color: '#fff', border: '1px solid #444', borderRadius: '8px', cursor: 'pointer' },
  navBtnGreen: { padding: '0.5rem 1rem', background: '#00C896', color: '#000', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
  hero: { textAlign: 'center', padding: '4rem 2rem 2rem', maxWidth: '1100px', margin: '0 auto' },
  eyebrow: { color: '#8bffcb', textTransform: 'uppercase', letterSpacing: '0.25em', fontSize: '0.78rem', marginBottom: '0.75rem' },
  heroTitle: { fontSize: '2.6rem', fontWeight: '800', marginBottom: '0.6rem', background: 'linear-gradient(135deg, #ffffff 0%, #8bffcb 45%, #b8f7ff 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' },
  heroSub: { color: '#cbd5e1', marginBottom: '1.8rem', maxWidth: '700px', marginLeft: 'auto', marginRight: 'auto' },
  searchInput: { width: '100%', maxWidth: '560px', padding: '0.9rem 1rem', borderRadius: '999px', border: '1px solid rgba(148, 163, 184, 0.25)', background: 'rgba(15, 23, 42, 0.88)', color: '#fff', fontSize: '1rem', boxShadow: '0 18px 30px rgba(15, 23, 42, 0.35)' },
  filterRow: { display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.6rem', marginTop: '1rem' },
  filterChip: { border: '1px solid rgba(148, 163, 184, 0.2)', background: 'rgba(15, 23, 42, 0.92)', color: '#e5eefb', borderRadius: '999px', padding: '0.45rem 0.8rem', cursor: 'pointer' },
  filterChipActive: { background: 'linear-gradient(135deg, #00c896 0%, #3b82f6 100%)', color: '#02131a', borderColor: 'transparent', fontWeight: 700 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem', padding: '2rem', maxWidth: '1300px', margin: '0 auto' },
  card: { background: 'linear-gradient(180deg, rgba(17, 24, 39, 0.95) 0%, rgba(15, 23, 42, 0.95) 100%)', borderRadius: '18px', overflow: 'hidden', cursor: 'pointer', border: '1px solid rgba(148, 163, 184, 0.16)', boxShadow: '0 20px 30px rgba(15, 23, 42, 0.35)', transition: 'transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease' },
  cardImg: { width: '100%', height: '180px', objectFit: 'cover' },
  cardImgPlaceholder: { width: '100%', height: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#2a2a2a', fontSize: '3rem' },
  cardBody: { padding: '1rem' },
  category: { background: '#00C89622', color: '#00C896', padding: '0.2rem 0.6rem', borderRadius: '20px', fontSize: '0.75rem' },
  cardTitle: { margin: '0.5rem 0', fontSize: '1.1rem' },
  cardDesc: { color: '#aaa', fontSize: '0.9rem', marginBottom: '0.5rem' },
  cardCompany: { color: '#666', fontSize: '0.8rem', marginBottom: '1rem' },
  cardBtn: { background: 'linear-gradient(135deg, #00C896 0%, #38bdf8 100%)', color: '#03111a', border: 'none', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', boxShadow: '0 10px 18px rgba(56, 189, 248, 0.18)' },
  empty: { color: '#aaa', gridColumn: '1/-1', textAlign: 'center', padding: '4rem' },
  cardHover: { transform: 'translateY(-4px)', borderColor: 'rgba(56, 189, 248, 0.35)', boxShadow: '0 24px 36px rgba(56, 189, 248, 0.12)' },
};