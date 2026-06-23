import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { formatPrice } from '../../utils/helpers';
import { Spinner } from '../../components/common/index';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    name: '', description: '', price: '',
    stock: '', brand: '', sku: '', category: '', imageUrl: ''
  });

  useEffect(() => {
    Promise.all([
      api.get('/admin/categories'),
      api.get('/products?limit=50'),
    ]).then(([catRes, prodRes]) => {
      setCategories(catRes.data.categories || []);
      setProducts(prodRes.data.products || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  // Convert image to base64 and upload to Cloudinary
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image 5MB se choti honi chahiye');
      return;
    }

    setUploading(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = async () => {
        const base64 = reader.result;
        const res = await api.post('/upload/image', { image: base64 });
        setForm(f => ({ ...f, imageUrl: res.data.url }));
        toast.success('Image upload ho gayi!');
        setUploading(false);
      };
    } catch (err) {
      toast.error('Image upload fail ho gayi');
      setUploading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.category) {
      toast.error('Category zaroori hai!');
      return;
    }
    try {
      const res = await api.post('/products', {
        name: form.name,
        description: form.description,
        price: Number(form.price),
        stock: Number(form.stock),
        brand: form.brand,
        sku: form.sku,
        category: form.category,
        images: form.imageUrl ? [{ url: form.imageUrl, alt: form.name }] : [],
      });
      setProducts(p => [res.data.product, ...p]);
      setShowForm(false);
      setForm({ name: '', description: '', price: '', stock: '', brand: '', sku: '', category: '', imageUrl: '' });
      toast.success('Product ban gaya!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error aaya');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Yeh product delete karein?')) return;
    try {
      await api.delete(`/products/${id}`);
      setProducts(p => p.filter(x => x._id !== id));
      toast.success('Delete ho gaya');
    } catch {
      toast.error('Delete fail');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-display font-semibold text-white">Products</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary py-2 px-4 text-sm">
          {showForm ? 'Cancel' : '+ Product Add Karein'}
        </button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="card mb-6">
          <h2 className="font-semibold text-white mb-5">Naya Product</h2>
          <form onSubmit={handleCreate} className="grid grid-cols-2 gap-4">

            <div>
              <label className="text-xs text-gray-400 mb-1 block">Product Name *</label>
              <input type="text" required value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="input-field text-sm" placeholder="Product ka naam" />
            </div>

            <div>
              <label className="text-xs text-gray-400 mb-1 block">Price (PKR) *</label>
              <input type="number" required min="1" value={form.price}
                onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                className="input-field text-sm" placeholder="1999" />
            </div>

            <div>
              <label className="text-xs text-gray-400 mb-1 block">Stock *</label>
              <input type="number" required min="0" value={form.stock}
                onChange={e => setForm(f => ({ ...f, stock: e.target.value }))}
                className="input-field text-sm" placeholder="50" />
            </div>

            <div>
              <label className="text-xs text-gray-400 mb-1 block">Brand</label>
              <input type="text" value={form.brand}
                onChange={e => setForm(f => ({ ...f, brand: e.target.value }))}
                className="input-field text-sm" placeholder="Nike, Apple..." />
            </div>

            <div>
              <label className="text-xs text-gray-400 mb-1 block">SKU</label>
              <input type="text" value={form.sku}
                onChange={e => setForm(f => ({ ...f, sku: e.target.value }))}
                className="input-field text-sm" placeholder="PROD-001" />
            </div>

            <div>
              <label className="text-xs text-gray-400 mb-1 block">Category *</label>
              <select required value={form.category}
                onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                className="input-field text-sm">
                <option value="">-- Category chunein --</option>
                {categories.map(c => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Image Upload */}
            <div className="col-span-2">
              <label className="text-xs text-gray-400 mb-1 block">Product Image</label>
              <div className="flex gap-3 items-start">
                <div className="flex-1">
                  <input type="file" accept="image/*" onChange={handleImageUpload}
                    className="hidden" id="imageUpload" />
                  <label htmlFor="imageUpload"
                    className="flex items-center justify-center gap-2 w-full py-3 rounded-lg border-2 border-dashed border-dark-border hover:border-primary/50 cursor-pointer transition-all text-sm text-gray-400 hover:text-primary">
                    {uploading ? (
                      <><Spinner size="sm" /> Uploading...</>
                    ) : (
                      <>📁 Image chunein (max 5MB)</>
                    )}
                  </label>
                  <input type="url" value={form.imageUrl}
                    onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))}
                    className="input-field text-sm mt-2"
                    placeholder="Ya seedha image URL paste karein" />
                </div>
                {form.imageUrl && (
                  <div className="shrink-0">
                    <img src={form.imageUrl} alt="Preview"
                      className="w-20 h-20 object-cover rounded-lg border border-dark-border" />
                    <button type="button" onClick={() => setForm(f => ({ ...f, imageUrl: '' }))}
                      className="text-xs text-red-400 hover:text-red-300 mt-1 block text-center w-full">
                      Remove
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="col-span-2">
              <label className="text-xs text-gray-400 mb-1 block">Description *</label>
              <textarea rows={3} required value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                className="input-field text-sm resize-none"
                placeholder="Product ki detail likhein..." />
            </div>

            <div className="col-span-2">
              <button type="submit" disabled={uploading}
                className="btn-primary py-2 px-6 text-sm disabled:opacity-50">
                Product Banayein
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : products.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-gray-400">Koi product nahi mila</p>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-dark-border">
                <tr>
                  {['Product', 'SKU', 'Price', 'Stock', 'Status', 'Action'].map(h => (
                    <th key={h} className="text-left px-5 py-4 text-xs font-medium text-gray-400 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-border">
                {products.map(p => (
                  <tr key={p._id} className="hover:bg-primary/5 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.images?.[0]?.url || 'https://placehold.co/40x40'}
                          alt={p.name}
                          className="w-10 h-10 rounded-lg object-cover bg-dark-100 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-white truncate max-w-[160px]">{p.name}</p>
                          <p className="text-xs text-gray-500">{p.brand || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-400">{p.sku || '—'}</td>
                    <td className="px-5 py-4 text-sm text-primary font-medium">{formatPrice(p.price)}</td>
                    <td className="px-5 py-4">
                      <span className={p.stock > 5 ? 'badge-green' : p.stock > 0 ? 'badge-gold' : 'badge-red'}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={p.isPublished ? 'badge-green' : 'badge-red'}>
                        {p.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <button onClick={() => handleDelete(p._id)}
                        className="text-xs text-red-400 hover:text-red-300 transition-colors">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}