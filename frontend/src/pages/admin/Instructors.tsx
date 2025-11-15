import { useEffect, useState } from 'react';
import { API_URL } from '../../lib/api';

export default function AdminInstructors() {
  const token = localStorage.getItem('token');
  const [list, setList] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  const load = async () => {
    const res = await fetch(`${API_URL}/api/admin/instructors`, { headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) setList(await res.json());
  };

  useEffect(() => { load(); }, []);

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`${API_URL}/api/admin/instructors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ name, bio, avatarUrl })
    });
    if (res.ok) {
      setName(''); setBio(''); setAvatarUrl('');
      await load();
    } else {
      alert('Create failed (admin only)');
    }
  };

  if (!token) return <div className="container py-5"><p>Please login as admin.</p></div>;

  return (
    <div className="container-xxl py-5">
      <div className="container">
        <h3 className="mb-4">Admin: Instructors</h3>
        <form onSubmit={onCreate} className="mb-4">
          <div className="row g-3">
            <div className="col-md-4">
              <input className="form-control" placeholder="Name" value={name} onChange={e=>setName(e.target.value)} required />
            </div>
            <div className="col-md-5">
              <input className="form-control" placeholder="Bio" value={bio} onChange={e=>setBio(e.target.value)} />
            </div>
            <div className="col-md-3 d-flex">
              <input className="form-control me-2" placeholder="Avatar URL (/img/team-1.jpg)" value={avatarUrl} onChange={e=>setAvatarUrl(e.target.value)} />
              <button className="btn btn-primary">Create</button>
            </div>
          </div>
        </form>
        <div className="row g-3">
          {list.map(it => (
            <div key={it.id} className="col-lg-3 col-md-4">
              <div className="team-item bg-light">
                <div className="overflow-hidden">
                  <img className="img-fluid" src={it.avatarUrl || '/img/team-1.jpg'} alt="" />
                </div>
                <div className="text-center p-3">
                  <h5 className="mb-0">{it.name}</h5>
                  <small>{it.bio}</small>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

