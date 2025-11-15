import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { API_URL } from '../lib/api';
import { useToast } from '../context/ToastContext';

export default function CourseDetail() {
  const { slug } = useParams();
  const [course, setCourse] = useState<any | null>(null);
  const [ratings, setRatings] = useState<any[]>([]);
  const [stars, setStars] = useState(5);
  const [comment, setComment] = useState('');
  const { show } = useToast();

  useEffect(() => {
    if (!slug) return;
    fetch(`${API_URL}/api/courses/${slug}`)
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(setCourse)
      .catch(() => {
        setCourse({
          title: (slug || '').replace(/-/g,' '),
          thumbnailUrl: '/img/course-1.jpg',
          price: 149.0
        });
      });
  }, [slug]);

  useEffect(() => {
    if (!slug) return;
    fetch(`${API_URL}/api/courses/${slug}/ratings`).then(async r => {
      if (r.ok) setRatings(await r.json());
    });
  }, [slug]);

  const submitRating = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) { alert('Login to rate'); return; }
    const res = await fetch(`${API_URL}/api/courses/${slug}/ratings`, {
      method:'POST',
      headers:{'Content-Type':'application/json', Authorization:`Bearer ${token}`},
      body: JSON.stringify({ stars, comment })
    });
    if (res.ok) {
      setComment('');
      const r = await fetch(`${API_URL}/api/courses/${slug}/ratings`);
      if (r.ok) setRatings(await r.json());
    } else {
      alert('Failed to submit rating');
    }
  };

  return (
    <>
      <div className="container-fluid bg-primary py-5 mb-5 page-header">
        <div className="container py-5">
          <div className="row justify-content-center">
            <div className="col-lg-10 text-center">
              <h1 className="display-3 text-white animated slideInDown">Course</h1>
            </div>
          </div>
        </div>
      </div>
      <div className="container-xxl py-5">
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-8">
              <img className="img-fluid mb-4" src={course?.thumbnailUrl || '/img/course-1.jpg'} alt="" />
              <h2 className="mb-3 text-capitalize">{course?.title || (slug || '').replace(/-/g,' ')}</h2>
              <p>Course description and curriculum will appear here.</p>
              <div id="enroll" className="mt-4 d-flex">
                <button className="btn btn-primary py-3 px-5 me-2" onClick={async()=>{ 
                  const res = await fetch(`${API_URL}/api/cart/add`, { 
                    method:'POST', 
                    headers:{'Content-Type':'application/json', ...(localStorage.getItem('token') ? { Authorization: `Bearer ${localStorage.getItem('token')}` } : {})}, 
                    body: JSON.stringify({ slug })
                  });
                  if (res.ok) { 
                    show('Added to cart', 'success'); 
                    window.dispatchEvent(new CustomEvent('cart:updated'));
                  } else {
                    show('Please login to add to cart','warning');
                  }
                }}>Add to Cart</button>
                <a className="btn btn-outline-primary py-3 px-5" href="/cart">Go to Cart</a>
              </div>
              <div className="mt-5">
                <h4 className="mb-3">Ratings</h4>
                <form onSubmit={submitRating} className="mb-4">
                  <div className="row g-2 align-items-center">
                    <div className="col-auto">
                      <select className="form-select" value={stars} onChange={e=>setStars(Number(e.target.value))}>
                        {[1,2,3,4,5].map(s => <option key={s} value={s}>{s} Star{s>1?'s':''}</option>)}
                      </select>
                    </div>
                    <div className="col">
                      <input className="form-control" placeholder="Write a short comment" value={comment} onChange={e=>setComment(e.target.value)} required />
                    </div>
                    <div className="col-auto">
                      <button className="btn btn-primary">Submit</button>
                    </div>
                  </div>
                </form>
                {ratings.map(r => (
                  <div key={r.id} className="border rounded p-3 mb-2">
                    <div className="mb-1">
                      {Array.from({ length: 5 }).map((_,i)=><i key={i} className={`fa fa-star ${i < (r.stars||0) ? 'text-primary' : ''}`}></i>)}
                    </div>
                    <div>{r.comment}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="col-lg-4">
              <div className="bg-light p-4">
                <h3 className="mb-3">${(course?.price ?? 149).toFixed(2)}</h3>
                <ul className="list-unstyled">
                  <li className="mb-2"><i className="fa fa-user-tie text-primary me-2"></i>John Doe</li>
                  <li className="mb-2"><i className="fa fa-clock text-primary me-2"></i>1.49 Hrs</li>
                  <li className="mb-2"><i className="fa fa-user text-primary me-2"></i>30 Students</li>
                </ul>
                <a className="btn btn-primary w-100" href="#enroll">Join Now</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

