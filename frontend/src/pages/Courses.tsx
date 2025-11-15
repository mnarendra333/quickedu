import { Link, useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useToast } from '../context/ToastContext';
import { API_URL } from '../lib/api';

export default function Courses() {
  const [sp] = useSearchParams();
  const category = sp.get('category');
  const { show } = useToast();

  const [cards, setCards] = useState<Array<{slug: string; img: string; title: string; price: number;}>>([
    { slug: 'web-design-beginners', img: '/img/course-1.jpg', title: 'Web Design & Development Course for Beginners', price: 149 },
    { slug: 'fullstack-bootcamp', img: '/img/course-2.jpg', title: 'Fullstack Web Development Bootcamp', price: 199 },
    { slug: 'video-editing-pro', img: '/img/course-3.jpg', title: 'Advanced Video Editing Masterclass', price: 129 }
  ]);

  useEffect(() => {
    const url = new URL(`${API_URL}/api/courses`);
    if (category) url.searchParams.set('category', category);
    fetch(url.toString())
      .then(r => r.ok ? r.json() : Promise.reject())
      .then((data: any[]) => {
        setCards(data.map(d => ({
          slug: d.slug,
          img: d.thumbnailUrl || '/img/course-1.jpg',
          title: d.title,
          price: Number(d.price || 0)
        })));
      })
      .catch(() => {
        // fallback to static
      });
  }, [category]);

  return (
    <>
      {/* Header Start */}
      <div className="container-fluid bg-primary py-5 mb-5 page-header">
        <div className="container py-5">
          <div className="row justify-content-center">
            <div className="col-lg-10 text-center">
              <h1 className="display-3 text-white animated slideInDown">Courses</h1>
              <nav aria-label="breadcrumb">
                <ol className="breadcrumb justify-content-center">
                  <li className="breadcrumb-item"><a className="text-white" href="#">Home</a></li>
                  <li className="breadcrumb-item"><a className="text-white" href="#">Pages</a></li>
                  <li className="breadcrumb-item text-white active" aria-current="page">Courses</li>
                </ol>
              </nav>
            </div>
          </div>
        </div>
      </div>
      {/* Header End */}

      {/* Categories Start */}
      <div className="container-xxl py-5 category">
        <div className="container">
          <div className="text-center wow fadeInUp" data-wow-delay="0.1s">
            <h6 className="section-title bg-white text-center text-primary px-3">Categories</h6>
            <h1 className="mb-5">Courses Categories</h1>
          </div>
          <div className="row g-3">
            <div className="col-lg-7 col-md-6">
              <div className="row g-3">
                <div className="col-lg-12 col-md-12 wow zoomIn" data-wow-delay="0.1s">
                  <Link className="position-relative d-block overflow-hidden" to="/courses?category=web-design">
                    <img className="img-fluid" src="/img/cat-1.jpg" alt="" />
                    <div className="bg-white text-center position-absolute bottom-0 end-0 py-2 px-3" style={{ margin: 1 }}>
                      <h5 className="m-0">Web Design</h5>
                      <small className="text-primary">49 Courses</small>
                    </div>
                  </Link>
                </div>
                <div className="col-lg-6 col-md-12 wow zoomIn" data-wow-delay="0.3s">
                  <Link className="position-relative d-block overflow-hidden" to="/courses?category=graphic-design">
                    <img className="img-fluid" src="/img/cat-2.jpg" alt="" />
                    <div className="bg-white text-center position-absolute bottom-0 end-0 py-2 px-3" style={{ margin: 1 }}>
                      <h5 className="m-0">Graphic Design</h5>
                      <small className="text-primary">49 Courses</small>
                    </div>
                  </Link>
                </div>
                <div className="col-lg-6 col-md-12 wow zoomIn" data-wow-delay="0.5s">
                  <Link className="position-relative d-block overflow-hidden" to="/courses?category=video-editing">
                    <img className="img-fluid" src="/img/cat-3.jpg" alt="" />
                    <div className="bg-white text-center position-absolute bottom-0 end-0 py-2 px-3" style={{ margin: 1 }}>
                      <h5 className="m-0">Video Editing</h5>
                      <small className="text-primary">49 Courses</small>
                    </div>
                  </Link>
                </div>
              </div>
            </div>
            <div className="col-lg-5 col-md-6 wow zoomIn" data-wow-delay="0.7s" style={{ minHeight: 350 }}>
              <Link className="position-relative d-block h-100 overflow-hidden" to="/courses?category=online-marketing">
                <img className="img-fluid position-absolute w-100 h-100" src="/img/cat-4.jpg" alt="" style={{ objectFit: 'cover' }} />
                <div className="bg-white text-center position-absolute bottom-0 end-0 py-2 px-3" style={{ margin: 1 }}>
                  <h5 className="m-0">Online Marketing</h5>
                  <small className="text-primary">49 Courses</small>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
      {/* Categories End */}

      {/* Courses Start */}
      <div className="container-xxl py-5">
        <div className="container">
          <div className="text-center wow fadeInUp" data-wow-delay="0.1s">
            <h6 className="section-title bg-white text-center text-primary px-3">Courses</h6>
            <h1 className="mb-5">Popular Courses {category ? `– ${category}` : ''}</h1>
          </div>
          <div className="row g-4 justify-content-center">
            {cards.map((c, idx) => (
              <div key={c.slug} className="col-lg-4 col-md-6 wow fadeInUp" data-wow-delay={`${0.1 * (idx + 1)}s`}>
                <div className="course-item bg-light">
                  <div className="position-relative overflow-hidden">
                    <img className="img-fluid" src={c.img} alt="" />
                    <div className="w-100 d-flex justify-content-center position-absolute bottom-0 start-0 mb-4">
                      <Link to={`/courses/${c.slug}`} className="flex-shrink-0 btn btn-sm btn-primary px-3 border-end" style={{ borderRadius: '30px 0 0 30px' }}>Read More</Link>
                      <button
                        onClick={async()=>{ 
                          const res = await fetch(`${API_URL}/api/cart/add`, { 
                            method:'POST', 
                            headers:{'Content-Type':'application/json', ...(localStorage.getItem('token') ? { Authorization: `Bearer ${localStorage.getItem('token')}` } : {})}, 
                            body: JSON.stringify({ slug: c.slug })
                          });
                          if (res.ok) {
                            show('Added to cart', 'success');
                            window.dispatchEvent(new CustomEvent('cart:updated'));
                          } else {
                            show('Please login to add to cart', 'warning');
                          }
                        }} 
                        className="flex-shrink-0 btn btn-sm btn-primary px-3" style={{ borderRadius: '0 30px 30px 0' }}>Add to Cart</button>
                    </div>
                  </div>
                  <div className="text-center p-4 pb-0">
                    <h3 className="mb-0">${c.price.toFixed(2)}</h3>
                    <div className="mb-3">
                      <small className="fa fa-star text-primary"></small>
                      <small className="fa fa-star text-primary"></small>
                      <small className="fa fa-star text-primary"></small>
                      <small className="fa fa-star text-primary"></small>
                      <small className="fa fa-star text-primary"></small>
                      <small>(123)</small>
                    </div>
                    <h5 className="mb-4">{c.title}</h5>
                  </div>
                  <div className="d-flex border-top">
                    <small className="flex-fill text-center border-end py-2"><i className="fa fa-user-tie text-primary me-2"></i>John Doe</small>
                    <small className="flex-fill text-center border-end py-2"><i className="fa fa-clock text-primary me-2"></i>1.49 Hrs</small>
                    <small className="flex-fill text-center py-2"><i className="fa fa-user text-primary me-2"></i>30 Students</small>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Courses End */}

      {/* Testimonial Start */}
      <div className="container-xxl py-5 wow fadeInUp" data-wow-delay="0.1s">
        <div className="container">
          <div className="text-center">
            <h6 className="section-title bg-white text-center text-primary px-3">Testimonial</h6>
            <h1 className="mb-5">Our Students Say!</h1>
          </div>
          <div className="owl-carousel testimonial-carousel position-relative">
            {[1,2,3,4].map(n => (
              <div key={n} className="testimonial-item text-center">
                <img className="border rounded-circle p-2 mx-auto mb-3" src={`/img/testimonial-${n}.jpg`} style={{ width: 80, height: 80 }} />
                <h5 className="mb-0">Client Name</h5>
                <p>Profession</p>
                <div className="testimonial-text bg-light text-center p-4">
                  <p className="mb-0">Tempor erat elitr rebum at clita. Diam dolor diam ipsum sit diam amet diam et eos. Clita erat ipsum et lorem et sit.</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Testimonial End */}
    </>
  );
}
