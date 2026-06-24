import { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const DogProfiles = () => {
  const { token } = useAuth();
  const [dogs, setDogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [editingDog, setEditingDog] = useState(null);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    breed: '',
    age: '',
    size: 'Medium',
    temperament: 'Energetic',
    energy_level: 'Medium',
    play_style: 'Chasing',
    bio: '',
    photos: ''
  });

  const fetchDogs = async () => {
    try {
      const res = await fetch('/api/dogs', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setDogs(data);
    } catch (err) {
      console.error('Failed to fetch dogs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDogs();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const method = editingDog ? 'PUT' : 'POST';
    const url = editingDog ? `/api/dogs/${editingDog.id}` : '/api/dogs';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        setIsAdding(false);
        setEditingDog(null);
        setFormData({
          name: '',
          breed: '',
          age: '',
          size: 'Medium',
          temperament: 'Energetic',
          energy_level: 'Medium',
          play_style: 'Chasing',
          bio: '',
          photos: ''
        });
        fetchDogs();
      } else {
        const data = await res.json();
        setError(data.message || 'Something went wrong');
      }
    } catch (err) {
      setError('Failed to save dog profile');
    }
  };

  const handleEdit = (dog) => {
    setEditingDog(dog);
    setFormData({
      name: dog.name,
      breed: dog.breed || '',
      age: dog.age || '',
      size: dog.size || 'Medium',
      temperament: dog.temperament || 'Energetic',
      energy_level: dog.energy_level || 'Medium',
      play_style: dog.play_style || 'Chasing',
      bio: dog.bio || '',
      photos: dog.photos || ''
    });
    setIsAdding(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this profile?')) return;

    try {
      const res = await fetch(`/api/dogs/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchDogs();
      }
    } catch (err) {
      console.error('Failed to delete dog:', err);
    }
  };

  if (loading) return <div className="container">Loading dogs...</div>;

  return (
    <div className="dog-profiles">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>My Pups</h2>
        {!isAdding && (
          <button className="btn btn-primary" onClick={() => setIsAdding(true)}>+ Add Dog</button>
        )}
      </div>

      {isAdding ? (
        <div className="card">
          <h3>{editingDog ? 'Edit Pup' : 'Add a New Pup'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label>Name</label>
              <input name="name" value={formData.name} onChange={handleChange} required />
            </div>
            <div className="input-group">
              <label>Breed</label>
              <input name="breed" value={formData.breed} onChange={handleChange} placeholder="e.g. Golden Retriever" />
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <div className="input-group" style={{ flex: 1 }}>
                <label>Age</label>
                <input name="age" type="number" value={formData.age} onChange={handleChange} />
              </div>
              <div className="input-group" style={{ flex: 1 }}>
                <label>Size</label>
                <select name="size" value={formData.size} onChange={handleChange}>
                  <option>Small</option>
                  <option>Medium</option>
                  <option>Large</option>
                  <option>Extra Large</option>
                </select>
              </div>
            </div>
            <div className="input-group">
              <label>Energy Level</label>
              <select name="energy_level" value={formData.energy_level} onChange={handleChange}>
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>
            <div className="input-group">
              <label>Temperament</label>
              <input name="temperament" value={formData.temperament} onChange={handleChange} placeholder="e.g. Friendly, Shy, Playful" />
            </div>
            <div className="input-group">
              <label>Play Style</label>
              <input name="play_style" value={formData.play_style} onChange={handleChange} placeholder="e.g. Fetch, Wrestling, Sniffing" />
            </div>
            <div className="input-group">
              <label>Bio</label>
              <textarea name="bio" value={formData.bio} onChange={handleChange} rows="3" placeholder="Tell us about your dog..."></textarea>
            </div>
            <div className="input-group">
              <label>Photo URL</label>
              <input name="photos" value={formData.photos} onChange={handleChange} placeholder="https://..." />
            </div>
            
            {error && <p style={{ color: 'var(--error)', fontSize: '14px' }}>{error}</p>}
            
            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                {editingDog ? 'Update Profile' : 'Create Profile'}
              </button>
              <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => {
                setIsAdding(false);
                setEditingDog(null);
              }}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="dogs-list">
          {dogs.length === 0 ? (
            <p>You haven't added any dogs yet! 🐾</p>
          ) : (
            dogs.map(dog => (
              <div key={dog.id} className="card dog-card" style={{ textAlign: 'left', display: 'flex', gap: '15px' }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '12px', background: '#eee', overflow: 'hidden', flexShrink: 0 }}>
                  {dog.photos ? (
                    <img src={dog.photos} alt={dog.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', fontSize: '30px' }}>🐕</div>
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <h4 style={{ margin: 0 }}>{dog.name}, {dog.age || '?'}</h4>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => handleEdit(dog)} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 0 }}>✏️</button>
                      <button onClick={() => handleDelete(dog.id)} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 0 }}>🗑️</button>
                    </div>
                  </div>
                  <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>{dog.breed}</p>
                  <div style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                    {dog.temperament && <span className="pill">{dog.temperament}</span>}
                    {dog.energy_level && <span className="pill" style={{ background: 'rgba(255, 217, 61, 0.2)', color: '#b38f00' }}>{dog.energy_level} Energy</span>}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default DogProfiles;
