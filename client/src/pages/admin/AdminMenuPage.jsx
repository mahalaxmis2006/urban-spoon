import { useCallback, useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, Upload, X, Sparkles } from 'lucide-react';
import { adminApi, menuApi, resolveAssetUrl, getApiErrorMessage } from '../../services/api';
import { formatINR } from '../../utils/currency';
import { useToast } from '../../context/ToastContext';
import { PanelSkeleton } from '../../components/EditorialSkeleton';

const CATEGORIES = ['Starters', 'Main Course', 'Desserts', 'Drinks'];
const DIETARY_TAGS = ['Vegetarian', 'Vegan', 'Non-Vegetarian', 'Gluten-Free', 'Dairy-Free', 'Nut-Free'];
const SPICE_LEVELS = ['None', 'Mild', 'Medium', 'Fiery'];

const EMPTY_DISH = {
  name: '',
  description: '',
  price: 650,
  category: 'Main Course',
  image: '/images/dish-truffle-pasta.jpg',
  ingredients: '',
  allergens: '',
  dietaryTags: ['Vegetarian'],
  spiceLevel: 'None',
  preparationTime: 18,
  availability: true,
  isPopular: false,
  isChefSpecial: false,
  isNewDish: false,
};

export default function AdminMenuPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_DISH);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await menuApi.list({});
      setItems(res.items || []);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not load menu.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_DISH);
    setModalOpen(true);
  };

  const openEdit = (dish) => {
    setEditingId(dish._id);
    setForm({
      name: dish.name,
      description: dish.description,
      price: dish.price,
      category: dish.category,
      image: dish.image,
      ingredients: (dish.ingredients || []).join(', '),
      allergens: (dish.allergens || []).join(', '),
      dietaryTags: dish.dietaryTags || ['Vegetarian'],
      spiceLevel: dish.spiceLevel || 'None',
      preparationTime: dish.preparationTime || 18,
      availability: dish.availability,
      isPopular: dish.isPopular,
      isChefSpecial: dish.isChefSpecial,
      isNewDish: dish.isNewDish,
    });
    setModalOpen(true);
  };

  const toggleDietaryTag = (tag) => {
    setForm((prev) => {
      const exists = prev.dietaryTags.includes(tag);
      return {
        ...prev,
        dietaryTags: exists
          ? prev.dietaryTags.filter((t) => t !== tag)
          : [...prev.dietaryTags, tag],
      };
    });
  };

  const handleUploadImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await adminApi.uploadMenuImage(file);
      setForm((f) => ({ ...f, image: res.url }));
      showToast(`Image uploaded (${res.provider}).`, 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Image upload failed.'), 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        preparationTime: Number(form.preparationTime),
      };
      if (editingId) {
        await adminApi.updateMenuItem(editingId, payload);
        showToast('Dish updated and published to menu.', 'success');
      } else {
        await adminApi.createMenuItem(payload);
        showToast('New dish added to menu.', 'success');
      }
      setModalOpen(false);
      fetchItems();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to save dish.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const quickToggle = async (dish, field) => {
    try {
      await adminApi.updateMenuItem(dish._id, { [field]: !dish[field] });
      setItems((prev) =>
        prev.map((i) => (i._id === dish._id ? { ...i, [field]: !i[field] } : i))
      );
      showToast(`Updated ${dish.name}.`, 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Update failed.'), 'error');
    }
  };

  const handleDelete = async (dish) => {
    if (!window.confirm(`Remove "${dish.name}" from the menu?`)) return;
    try {
      await adminApi.deleteMenuItem(dish._id);
      setItems((prev) => prev.filter((i) => i._id !== dish._id));
      showToast('Dish removed.', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Delete failed.'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6FF52]">
            Kitchen Catalog
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold uppercase">Menu Management</h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-[#D6FF52] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#211421]"
        >
          <Plus className="h-4 w-4" />
          Add New Dish
        </button>
      </div>

      {loading ? (
        <PanelSkeleton rows={5} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((dish) => (
            <div
              key={dish._id}
              className="flex flex-col justify-between border border-[#F6F0E7]/12 bg-[#211421] p-4"
            >
              <div>
                <div className="flex gap-4">
                  <img
                    src={resolveAssetUrl(dish.image)}
                    alt={dish.name}
                    className="h-20 w-24 shrink-0 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[10px] uppercase tracking-[0.16em] text-[#95879A]">
                        {dish.category}
                      </span>
                      <span className="font-display text-base font-bold text-[#D6FF52]">
                        {formatINR(dish.price)}
                      </span>
                    </div>
                    <h2 className="mt-1 truncate font-display text-lg font-semibold">{dish.name}</h2>
                    <p className="mt-1 line-clamp-2 text-xs text-[#B8A3C9]">{dish.description}</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 text-[10px] uppercase tracking-[0.14em]">
                  <button
                    type="button"
                    onClick={() => quickToggle(dish, 'availability')}
                    className={`px-2.5 py-1 font-semibold ${
                      dish.availability
                        ? 'bg-[#D6FF52]/15 text-[#D6FF52] border border-[#D6FF52]/50'
                        : 'bg-[#FF7A8A]/15 text-[#FF9AA6] border border-[#FF7A8A]/50'
                    }`}
                  >
                    {dish.availability ? 'Available' : 'Sold Out'}
                  </button>
                  <button
                    type="button"
                    onClick={() => quickToggle(dish, 'isPopular')}
                    className={`px-2.5 py-1 border ${
                      dish.isPopular
                        ? 'border-[#B8A3C9] bg-[#B8A3C9]/20 text-[#F6F0E7]'
                        : 'border-[#F6F0E7]/15 text-[#95879A]'
                    }`}
                  >
                    {dish.isPopular ? 'Popular ★' : 'Mark Popular'}
                  </button>
                  {dish.isChefSpecial && (
                    <span className="inline-flex items-center gap-1 border border-[#F6F0E7]/20 px-2 py-1 text-[#F1EBDD]">
                      <Sparkles className="h-3 w-3 text-[#D6FF52]" /> Chef Pick
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-end gap-2 border-t border-[#F6F0E7]/10 pt-3">
                <button
                  type="button"
                  onClick={() => openEdit(dish)}
                  className="inline-flex items-center gap-1 border border-[#F6F0E7]/20 px-3 py-1.5 text-xs hover:border-[#D6FF52]"
                >
                  <Edit3 className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(dish)}
                  className="inline-flex items-center gap-1 border border-[#FF7A8A]/30 px-3 py-1.5 text-xs text-[#FF9AA6] hover:border-[#FF7A8A]"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto border border-[#F6F0E7]/20 bg-[#211421] p-6 sm:p-8"
          >
            <div className="flex items-center justify-between border-b border-[#F6F0E7]/14 pb-4">
              <h2 className="font-display text-2xl font-bold uppercase">
                {editingId ? 'Edit Dish' : 'Create Dish'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} aria-label="Close modal">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block uppercase tracking-[0.16em] text-[#95879A]">Dish Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="mt-1.5 w-full border border-[#F6F0E7]/20 bg-[#180E18] px-3 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block uppercase tracking-[0.16em] text-[#95879A]">Price (₹)</label>
                <input
                  type="number"
                  min={0}
                  step="10"
                  required
                  value={form.price}
                  onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                  className="mt-1.5 w-full border border-[#F6F0E7]/20 bg-[#180E18] px-3 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block uppercase tracking-[0.16em] text-[#95879A]">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  className="mt-1.5 w-full border border-[#F6F0E7]/20 bg-[#180E18] px-3 py-2.5 text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block uppercase tracking-[0.16em] text-[#95879A]">Description</label>
                <textarea
                  rows={2}
                  required
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  className="mt-1.5 w-full border border-[#F6F0E7]/20 bg-[#180E18] px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block uppercase tracking-[0.16em] text-[#95879A]">
                  Image Path / URL or Upload File
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    type="text"
                    required
                    value={form.image}
                    onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
                    className="flex-1 border border-[#F6F0E7]/20 bg-[#180E18] px-3 py-2.5 text-sm"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 border border-[#D6FF52] px-3.5 py-2 font-semibold uppercase text-[#D6FF52]">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? 'Uploading...' : 'Upload'}
                    <input type="file" accept="image/*" className="hidden" onChange={handleUploadImage} />
                  </label>
                </div>
              </div>

              <div>
                <label className="block uppercase tracking-[0.16em] text-[#95879A]">
                  Ingredients (comma separated)
                </label>
                <input
                  type="text"
                  value={form.ingredients}
                  onChange={(e) => setForm((f) => ({ ...f, ingredients: e.target.value }))}
                  className="mt-1.5 w-full border border-[#F6F0E7]/20 bg-[#180E18] px-3 py-2.5"
                />
              </div>

              <div>
                <label className="block uppercase tracking-[0.16em] text-[#95879A]">
                  Allergens (comma separated)
                </label>
                <input
                  type="text"
                  value={form.allergens}
                  onChange={(e) => setForm((f) => ({ ...f, allergens: e.target.value }))}
                  placeholder="Dairy, Gluten, Tree Nuts"
                  className="mt-1.5 w-full border border-[#F6F0E7]/20 bg-[#180E18] px-3 py-2.5"
                />
              </div>

              <div>
                <label className="block uppercase tracking-[0.16em] text-[#95879A]">Spice Level</label>
                <select
                  value={form.spiceLevel}
                  onChange={(e) => setForm((f) => ({ ...f, spiceLevel: e.target.value }))}
                  className="mt-1.5 w-full border border-[#F6F0E7]/20 bg-[#180E18] px-3 py-2.5"
                >
                  {SPICE_LEVELS.map((sp) => (
                    <option key={sp} value={sp}>{sp}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block uppercase tracking-[0.16em] text-[#95879A]">Prep Time (mins)</label>
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={form.preparationTime}
                  onChange={(e) => setForm((f) => ({ ...f, preparationTime: e.target.value }))}
                  className="mt-1.5 w-full border border-[#F6F0E7]/20 bg-[#180E18] px-3 py-2.5"
                />
              </div>

              <div className="sm:col-span-2">
                <p className="uppercase tracking-[0.16em] text-[#95879A]">Dietary Tags</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {DIETARY_TAGS.map((tag) => {
                    const active = form.dietaryTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleDietaryTag(tag)}
                        className={`px-3 py-1 ${
                          active
                            ? 'bg-[#D6FF52] font-bold text-[#211421]'
                            : 'border border-[#F6F0E7]/20'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap gap-4 sm:col-span-2 pt-2">
                {[
                  ['availability', 'Available Tonight'],
                  ['isPopular', 'Popular Dish'],
                  ['isChefSpecial', 'Chef Special'],
                  ['isNewDish', 'New Dish'],
                ].map(([field, label]) => (
                  <label key={field} className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(form[field])}
                      onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.checked }))}
                      className="accent-[#D6FF52]"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="mt-7 flex justify-end gap-3 border-t border-[#F6F0E7]/14 pt-5">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="border border-[#F6F0E7]/25 px-5 py-2.5 text-xs uppercase tracking-[0.16em]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="bg-[#D6FF52] px-6 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#211421]"
              >
                {saving ? 'Saving...' : editingId ? 'Update Dish' : 'Publish Dish'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
