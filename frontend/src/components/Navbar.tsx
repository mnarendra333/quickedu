import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect, useState } from 'react';
import { API_URL } from '../lib/api';

export default function Navbar() {
  const { user, logout, token } = useAuth() as any;
  const [count, setCount] = useState<number>(0);

  const fetchCount = async () => {
    if (!token) { setCount(0); return; }
    try {
      const res = await fetch(`${API_URL}/api/cart`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        setCount((data.items || []).length);
      }
    } catch {}
  };

  useEffect(() => {
    fetchCount();
  }, [token]);

  useEffect(() => {
    const onUpd = () => fetchCount();
    window.addEventListener('cart:updated', onUpd as any);
    return () => window.removeEventListener('cart:updated', onUpd as any);
  }, []);
  return (
    <nav className="navbar navbar-expand-lg bg-white navbar-light shadow sticky-top p-0">
      <Link to="/" className="navbar-brand d-flex align-items-center px-4 px-lg-5">
        <h2 className="m-0 text-primary"><i className="fa fa-book me-3"></i>eLEARNING</h2>
      </Link>
      <button type="button" className="navbar-toggler me-4" data-bs-toggle="collapse" data-bs-target="#navbarCollapse">
        <span className="navbar-toggler-icon"></span>
      </button>
      <div className="collapse navbar-collapse" id="navbarCollapse">
        <div className="navbar-nav ms-auto p-4 p-lg-0 align-items-center">
          <NavLink to="/" end className={({isActive}) => `nav-item nav-link${isActive ? ' active' : ''}`}>Home</NavLink>
          <NavLink to="/about" className={({isActive}) => `nav-item nav-link${isActive ? ' active' : ''}`}>About</NavLink>
          <NavLink to="/courses" className={({isActive}) => `nav-item nav-link${isActive ? ' active' : ''}`}>Courses</NavLink>
          <div className="nav-item dropdown">
            <a href="#" className="nav-link dropdown-toggle" data-bs-toggle="dropdown">Pages</a>
            <div className="dropdown-menu fade-down m-0">
              <Link to="/team" className="dropdown-item">Our Team</Link>
              <Link to="/testimonial" className="dropdown-item">Testimonial</Link>
              <a href="/404.html" className="dropdown-item">404 Page</a>
            </div>
          </div>
          <NavLink to="/contact" className={({isActive}) => `nav-item nav-link${isActive ? ' active' : ''}`}>Contact</NavLink>
          <NavLink to="/cart" className={({isActive}) => `nav-item nav-link d-flex align-items-center${isActive ? ' active' : ''}`}>
            <i className="fa fa-shopping-cart"></i>
            {count > 0 && <span className="badge rounded-pill bg-danger ms-2">{count > 9 ? '9+' : count}</span>}
          </NavLink>
          {user ? (
            <>
              <span className="nav-item nav-link">Hi, {user.fullName.split(' ')[0]}</span>
              {user.roles?.includes('ADMIN') && (
                <Link to="/admin/instructors" className="nav-item nav-link">Admin</Link>
              )}
              <button className="btn btn-primary py-4 px-lg-5 d-none d-lg-block ms-lg-2" onClick={logout}>Logout</button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary py-4 px-lg-5 d-none d-lg-block ms-lg-2">Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
}
