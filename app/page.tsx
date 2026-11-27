'use client';
import Image from 'next/image';
import { useState, useEffect } from 'react';

const moviePosters = [
  {
    id: 'bangkok-traffic-love-story',
    title: 'รถไฟฟ้า มาหานะเธอ',
    image: '/posters/bangkok-traffic-love-story.png',
  },
  {
    id: 'a-little-thing-called-love',
    title: 'สิ่งเล็กเล็กที่เรียกว่า...รัก',
    image: '/posters/a-little-thing-called-love.png',
  },
  {
    id: 'redemption',
    title: 'Redemption',
    image: '/posters/redemption.png',
  },
  {
    id: 'wednesday',
    title: 'Wednesday',
    image: '/posters/wednesday.png',
  },
];

export default function SoloSpaceSanctuary() {
  const [user, setUser] = useState<any>(null);
  const [authReady, setAuthReady] = useState(false);
  const [apiError, setApiError] = useState('');

  const [items, setItems] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<number[]>([]);

  const [activeNav, setActiveNav] = useState('all');
  const [search, setSearch] = useState('');
  const [onlySoloTable, setOnlySoloTable] = useState(false);
  const [randomItem, setRandomItem] = useState<any>(null);

  // Modal รายละเอียด & รีวิว
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewImage, setReviewImage] = useState<File | null>(null);

  // Modal สมาชิกแชร์ป้ายยา (หนัง / เกม / ร้านอาหาร / สวน)
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareCatId, setShareCatId] = useState('2');
  const [shareTitle, setShareTitle] = useState('');
  const [shareVerdict, setShareVerdict] = useState('แนะนำ 👍');
  const [shareSoloFeature, setShareSoloFeature] = useState('');
  const [shareHasSoloTable, setShareHasSoloTable] = useState('มีโต๊ะนั่งคนเดียว');
  const [shareDesc, setShareDesc] = useState('');
  const [sharePrice, setSharePrice] = useState('');
  const [sharePeace, setSharePeace] = useState('Level 02: ค่อนข้างเงียบ');
  const [shareImage, setShareImage] = useState('');
  const [shareImageFile, setShareImageFile] = useState<File | null>(null);
  const [selectedPosterId, setSelectedPosterId] = useState('');

  // Modal Login / Register
  const [authModal, setAuthModal] = useState<'none' | 'login' | 'register'>('none');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Admin State
  const [adminSubTab, setAdminSubTab] = useState<'items' | 'users'>('items');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formCatId, setFormCatId] = useState('1');
  const [formTag, setFormTag] = useState('แนะนำ 👍');
  const [formDesc, setFormDesc] = useState('');
  const [formSoloFeature, setFormSoloFeature] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formPeace, setFormPeace] = useState('Level 02: ค่อนข้างเงียบ');
  const [formImage, setFormImage] = useState('');

  const [editingUser, setEditingUser] = useState<any>(null);
  const [editUserName, setEditUserName] = useState('');
  const [editUserEmail, setEditUserEmail] = useState('');
  const [editUserRole, setEditUserRole] = useState('member');
  const [editUserPassword, setEditUserPassword] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('solospace_user');
      if (saved) setUser(JSON.parse(saved));
    } catch {
      localStorage.removeItem('solospace_user');
    } finally {
      setAuthReady(true);
    }
  }, []);

  const updateUserSession = (nextUser: any) => {
    setUser(nextUser);
    if (nextUser) localStorage.setItem('solospace_user', JSON.stringify(nextUser));
    else localStorage.removeItem('solospace_user');
  };

  const fetchData = async (uid?: number) => {
    try {
      const res = await fetch(uid ? `/api/solospace?userId=${uid}` : '/api/solospace');
      const data = await res.json();
      if (!res.ok || data.error) {
        setApiError(data.error || 'เชื่อมต่อฐานข้อมูลไม่สำเร็จ');
        return;
      }
      setApiError('');
      setItems(data.items || []);
      setCategories(data.categories || []);
      setUsersList(data.users || []);
      setReviews(data.reviews || []);
      setFavorites((data.favorites || []).map((f: any) => f.item_id));
    } catch (err: any) {
      setApiError(err.message || 'ไม่สามารถเชื่อมต่อ API ได้');
    }
  };

  const uploadImage = async (file: File) => {
    const formData = new FormData();
    formData.append('image', file);

    const response = await fetch('/api/solospace/upload', {
      method: 'POST',
      body: formData,
    });
    const data = await response.json();
    if (!response.ok || !data.imageUrl) {
      throw new Error(data.error || 'อัปโหลดรูปไม่สำเร็จ');
    }
    return data.imageUrl as string;
  };

  useEffect(() => {
    if (authReady) fetchData(user?.id);
  }, [user, authReady]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/solospace', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'login', email, password }),
    });
    const data = await res.json();
    if (data.user) {
      updateUserSession(data.user);
      setAuthModal('none');
      setEmail('');
      setPassword('');
    } else {
      alert(data.error || 'อีเมลหรือรหัสผ่านไม่ถูกต้อง');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/solospace', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'register', name, email, password }),
    });
    const data = await res.json();
    if (data.success) {
      alert('สมัครสมาชิกสำเร็จ! กรุณาเข้าสู่ระบบ');
      setAuthModal('login');
      setName('');
      setPassword('');
    } else {
      alert(data.error || 'สมัครสมาชิกไม่สำเร็จ');
    }
  };

  const handleMemberShare = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;
    const form = e.currentTarget;
    const isRestaurant = shareCatId === '1';
    const finalTag = isRestaurant
      ? shareHasSoloTable === 'มีโต๊ะนั่งคนเดียว'
        ? 'มีโต๊ะเดี่ยว ✅'
        : 'ไม่มีโต๊ะเดี่ยว ⚠️'
      : shareVerdict;

    const finalSoloFeature = isRestaurant
      ? `${shareHasSoloTable}${shareSoloFeature ? ` (${shareSoloFeature})` : ''}`
      : shareSoloFeature || 'เหมาะสำหรับทำคนเดียว';

    try {
      const imageUrl = shareImageFile ? await uploadImage(shareImageFile) : shareImage;
      const response = await fetch('/api/solospace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add_item',
          category_id: Number(shareCatId),
          title: shareTitle,
          description: shareDesc,
          tag: finalTag,
          price: sharePrice || 'ฟรี / ตามแพลตฟอร์ม',
          peace_level: sharePeace,
          solo_feature: finalSoloFeature,
          shared_by: `${user.name} (Member)`,
          image_url:
            imageUrl ||
            'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=600&q=80',
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'แชร์รีวิวไม่สำเร็จ');
      }

      setShowShareModal(false);
      setShareTitle('');
      setShareSoloFeature('');
      setShareDesc('');
      setSharePrice('');
      setShareImage('');
      setShareImageFile(null);
      setSelectedPosterId('');
      form.reset();
      fetchData(user.id);
      alert('แชร์รีวิวเรียบร้อย!');
    } catch (error) {
      alert(error instanceof Error ? error.message : 'แชร์รีวิวไม่สำเร็จ');
    }
  };

  const toggleFavorite = async (itemId: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!user) {
      alert('กรุณาเข้าสู่ระบบเพื่อบันทึกรายการโปรด');
      setAuthModal('login');
      return;
    }
    await fetch('/api/solospace', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle_favorite', userId: user.id, itemId }),
    });
    fetchData(user.id);
  };

  const handleAddReview = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !selectedItem || !reviewComment.trim()) return;
    const form = e.currentTarget;
    try {
      const imageUrl = reviewImage ? await uploadImage(reviewImage) : '';
      const response = await fetch('/api/solospace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add_review',
          userId: user.id,
          itemId: selectedItem.id,
          rating: reviewRating,
          comment: reviewComment,
          image_url: imageUrl,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'ส่งรีวิวไม่สำเร็จ');
      }
      setReviewComment('');
      setReviewImage(null);
      form.reset();
      fetchData(user.id);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'ส่งรีวิวไม่สำเร็จ');
    }
  };

  const handleDeleteReview = async (reviewId: number) => {
    if (!confirm('ยืนยันการลบรีวิวนี้?')) return;
    await fetch('/api/solospace', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete_review', reviewId }),
    });
    fetchData(user?.id);
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/solospace', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: editingId ? 'update_item' : 'add_item',
        id: editingId,
        category_id: Number(formCatId),
        title: formTitle,
        description: formDesc,
        tag: formTag,
        price: formPrice || 'ฟรี',
        peace_level: formPeace,
        solo_feature: formSoloFeature || 'เหมาะสำหรับทำคนเดียว',
        shared_by: 'Admin (ทีมงานแนะนำ)',
        image_url:
          formImage ||
          'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&q=80',
      }),
    });
    setEditingId(null);
    setFormTitle('');
    setFormDesc('');
    setFormSoloFeature('');
    setFormPrice('');
    setFormImage('');
    fetchData(user?.id);
    alert('บันทึกข้อมูลเรียบร้อย!');
  };

  const startEditItem = (item: any) => {
    setEditingId(item.id);
    setFormTitle(item.title);
    setFormCatId(String(item.category_id));
    setFormTag(item.tag || 'แนะนำ 👍');
    setFormDesc(item.description || '');
    setFormSoloFeature(item.solo_feature || '');
    setFormPrice(item.price || '');
    setFormPeace(item.peace_level || 'Level 02: ค่อนข้างเงียบ');
    setFormImage(item.image_url || '');
  };

  const handleDeleteItem = async (itemId: number) => {
    if (!confirm('ยืนยันการลบรายการนี้?')) return;
    await fetch('/api/solospace', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete_item', itemId }),
    });
    fetchData(user?.id);
  };

  const openEditUserModal = (u: any) => {
    setEditingUser(u);
    setEditUserName(u.name);
    setEditUserEmail(u.email);
    setEditUserRole(u.role);
    setEditUserPassword('');
  };

  const handleSaveUserEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    await fetch('/api/solospace', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'update_user',
        targetUserId: editingUser.id,
        name: editUserName,
        email: editUserEmail,
        role: editUserRole,
        newPassword: editUserPassword,
      }),
    });
    if (user?.id === editingUser.id) {
      updateUserSession({ ...user, name: editUserName, email: editUserEmail, role: editUserRole });
    }
    setEditingUser(null);
    fetchData(user?.id);
    alert('อัปเดตข้อมูลสมาชิกสำเร็จ!');
  };

  const handleDeleteUser = async (targetUserId: number) => {
    if (!confirm('ยืนยันการลบบัญชีผู้ใช้นี้?')) return;
    await fetch('/api/solospace', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete_user', targetUserId }),
    });
    fetchData(user?.id);
  };

  // คำนวณสถิติภาพรวม
  const soloTableCount = items.filter(
    (i) =>
      i.category_name === 'อาหาร' &&
      (i.solo_feature?.includes('มีโต๊ะนั่งคนเดียว') || i.tag?.includes('มีโต๊ะเดี่ยว'))
  ).length;

  const recommendedCount = items.filter(
    (i) => !i.tag?.includes('ไม่แนะนำ') && !i.tag?.includes('ไม่มีโต๊ะเดี่ยว')
  ).length;

  const statsByCategory = ['อาหาร', 'หนัง', 'เกม', 'กิจกรรม'].map((cat) => ({
    name: cat,
    count: items.filter((i) => i.category_name === cat).length,
  }));

  // กรองรายการ
  const filteredItems = items.filter((item) => {
    const q = search.toLowerCase();
    const matchSearch =
      item.title?.toLowerCase().includes(q) ||
      item.description?.toLowerCase().includes(q) ||
      item.solo_feature?.toLowerCase().includes(q) ||
      item.tag?.toLowerCase().includes(q);

    if (!matchSearch) return false;
    if (activeNav === 'favorites') return favorites.includes(item.id);
    if (['อาหาร', 'หนัง', 'เกม', 'กิจกรรม'].includes(activeNav)) {
      if (item.category_name !== activeNav) return false;
      if (activeNav === 'อาหาร' && onlySoloTable) {
        return (
          item.solo_feature?.includes('มีโต๊ะนั่งคนเดียว') || item.tag?.includes('มีโต๊ะเดี่ยว')
        );
      }
      return true;
    }
    return true;
  });

  const handleRandom = () => {
    const pool = filteredItems.length > 0 ? filteredItems : items;
    if (pool.length > 0) setRandomItem(pool[Math.floor(Math.random() * pool.length)]);
  };

  const itemReviews = selectedItem
    ? reviews.filter((r) => Number(r.item_id) === Number(selectedItem.id))
    : [];

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 flex font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-[#0D0D12] border-r border-zinc-800 flex flex-col justify-between shrink-0 sticky top-0 h-screen">
        <div>
          <div className="p-6 flex items-center gap-3 border-b border-zinc-800">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center font-black text-white">
              S
            </div>
            <div>
              <div className="font-black text-sm text-white">SOLO SPACE</div>
              <div className="text-[10px] tracking-widest text-pink-400 font-semibold">SANCTUARY</div>
            </div>
          </div>

          <div className="p-4 space-y-1">
            <p className="px-3 text-[10px] font-bold uppercase text-zinc-500 mb-2">สำรวจพื้นที่ส่วนตัว</p>
            {[
              { id: 'all', label: 'หน้าหลัก (ทั้งหมด)', icon: '✨', count: items.length },
              {
                id: 'อาหาร',
                label: 'ร้านอาหาร / โต๊ะเดี่ยว',
                icon: '🍜',
                count: items.filter((i) => i.category_name === 'อาหาร').length,
              },
              {
                id: 'หนัง',
                label: 'หนังแต่ละแพลตฟอร์ม',
                icon: '🎬',
                count: items.filter((i) => i.category_name === 'หนัง').length,
              },
              {
                id: 'เกม',
                label: 'เกมเล่นคนเดียว',
                icon: '🎮',
                count: items.filter((i) => i.category_name === 'เกม').length,
              },
              {
                id: 'กิจกรรม',
                label: 'สวน & กิจกรรมฮีลใจ',
                icon: '🌳',
                count: items.filter((i) => i.category_name === 'กิจกรรม').length,
              },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  setActiveNav(m.id);
                  setOnlySoloTable(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                  activeNav === m.id
                    ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white'
                    : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span>{m.icon}</span>
                  <span>{m.label}</span>
                </span>
                <span className="text-[10px] opacity-75">{m.count}</span>
              </button>
            ))}
          </div>

          <div className="p-4 space-y-1 border-t border-zinc-800">
            <button
              onClick={() => (!user ? setAuthModal('login') : setActiveNav('favorites'))}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
                activeNav === 'favorites'
                  ? 'bg-pink-500/20 text-pink-300'
                  : 'text-zinc-400 hover:bg-zinc-900'
              }`}
            >
              <span>❤️ รายการโปรด</span>
              {user && (
                <span className="bg-pink-500 text-white text-[10px] px-2 py-0.5 rounded-full">
                  {favorites.length}
                </span>
              )}
            </button>

            {user?.role === 'admin' && (
              <button
                onClick={() => setActiveNav('admin')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
                  activeNav === 'admin'
                    ? 'bg-purple-500/20 text-purple-300'
                    : 'bg-zinc-900 text-pink-400'
                }`}
              >
                <span>⚙️ ระบบหลังบ้าน (Admin)</span>
              </button>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-zinc-800">
          <div className="bg-[#14141C] p-3.5 rounded-xl border border-zinc-800">
            <div className="text-[11px] font-bold text-emerald-400 uppercase mb-1">
              {user ? user.role : 'GUEST MODE'}
            </div>
            <p className="text-[11px] text-zinc-400 truncate mb-2.5">
              {user ? user.name : 'ผู้เยี่ยมชม'}
            </p>
            {!user ? (
              <button
                onClick={() => setAuthModal('login')}
                className="w-full py-1.5 rounded-lg bg-purple-600 text-white text-xs font-semibold"
              >
                เข้าสู่ระบบ / สมัคร
              </button>
            ) : (
              <button
                onClick={() => {
                  updateUserSession(null);
                  setActiveNav('all');
                }}
                className="w-full py-1.5 rounded-lg bg-zinc-800 text-zinc-300 text-xs font-semibold"
              >
                ออกจากระบบ
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-[#09090B]/90 border-b border-zinc-800 px-8 flex items-center justify-between gap-4 sticky top-0 z-20">
          <input
            type="text"
            placeholder="ค้นหาชื่อร้าน, Netflix, Steam, โต๊ะนั่งเดี่ยว, สวน..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 max-w-md bg-[#14141C] border border-zinc-800 rounded-full px-4 py-2 text-xs text-white"
          />
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => (!user ? setAuthModal('login') : setShowShareModal(true))}
              className="bg-[#181822] text-pink-300 border border-purple-500/40 px-4 py-2 rounded-full text-xs font-bold hover:bg-purple-950/50 transition"
            >
              ✍️ + แชร์รีวิวหนัง/เกม/ร้าน
            </button>
            <button
              onClick={handleRandom}
              className="bg-gradient-to-r from-purple-600 to-pink-500 text-white px-4 py-2 rounded-full text-xs font-bold"
            >
              🎲 Surprise Me!
            </button>
          </div>
        </header>

        <main className="p-8 max-w-6xl w-full mx-auto space-y-6">
          {apiError && (
            <div className="bg-rose-950/60 border border-rose-500/40 text-rose-200 p-4 rounded-2xl text-xs flex justify-between items-center">
              <span>⚠️ {apiError}</span>
              <button
                onClick={() => fetchData(user?.id)}
                className="px-3 py-1 rounded-lg bg-rose-600 text-white font-bold"
              >
                ลองใหม่
              </button>
            </div>
          )}

          {activeNav === 'admin' && user?.role === 'admin' ? (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h1 className="text-2xl font-black text-white">ระบบหลังบ้าน (Admin)</h1>
                <div className="flex bg-[#14141C] p-1 rounded-xl border border-zinc-800">
                  <button
                    onClick={() => setAdminSubTab('items')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold ${
                      adminSubTab === 'items' ? 'bg-purple-600 text-white' : 'text-zinc-400'
                    }`}
                  >
                    จัดการรายการ ({items.length})
                  </button>
                  <button
                    onClick={() => setAdminSubTab('users')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold ${
                      adminSubTab === 'users' ? 'bg-pink-500 text-white' : 'text-zinc-400'
                    }`}
                  >
                    จัดการสมาชิก ({usersList.length})
                  </button>
                </div>
              </div>

              {/* สถิติภาพรวมสำหรับ Admin */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-[#13131A] p-4 rounded-2xl border border-zinc-800">
                  <div className="text-[11px] text-zinc-400">รายการทั้งหมด</div>
                  <div className="text-2xl font-black text-white mt-1">{items.length}</div>
                </div>
                <div className="bg-[#13131A] p-4 rounded-2xl border border-zinc-800">
                  <div className="text-[11px] text-zinc-400">สมาชิกทั้งหมด</div>
                  <div className="text-2xl font-black text-purple-400 mt-1">{usersList.length}</div>
                </div>
                <div className="bg-[#13131A] p-4 rounded-2xl border border-zinc-800">
                  <div className="text-[11px] text-zinc-400">รีวิวจากสมาชิก</div>
                  <div className="text-2xl font-black text-pink-400 mt-1">{reviews.length}</div>
                </div>
                <div className="bg-[#13131A] p-4 rounded-2xl border border-zinc-800">
                  <div className="text-[11px] text-zinc-400">ร้านที่มีโต๊ะนั่งเดี่ยว</div>
                  <div className="text-2xl font-black text-emerald-400 mt-1">{soloTableCount}</div>
                </div>
              </div>

              {adminSubTab === 'items' ? (
                <>
                  <form
                    onSubmit={handleSaveItem}
                    className="bg-[#13131A] p-6 rounded-2xl border border-zinc-800 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs"
                  >
                    <input
                      type="text"
                      placeholder="ชื่อรายการ"
                      required
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      className="bg-[#09090B] border border-zinc-800 p-3 rounded-xl text-white"
                    />
                    <select
                      value={formCatId}
                      onChange={(e) => setFormCatId(e.target.value)}
                      className="bg-[#09090B] border border-zinc-800 p-3 rounded-xl text-white"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={formTag}
                      onChange={(e) => setFormTag(e.target.value)}
                      className="bg-[#09090B] border border-zinc-800 p-3 rounded-xl text-white"
                    >
                      <option value="แนะนำ 👍">แนะนำ 👍 (ดีมาก / ควรดู / ควรเล่น)</option>
                      <option value="ไม่แนะนำ 👎">ไม่แนะนำ 👎 (เฉยๆ / ควรข้าม)</option>
                      <option value="มีโต๊ะเดี่ยว ✅">มีโต๊ะเดี่ยว ✅ (สำหรับร้านอาหาร)</option>
                      <option value="ไม่มีโต๊ะเดี่ยว ⚠️">ไม่มีโต๊ะเดี่ยว ⚠️ (เน้นมาเป็นกลุ่ม)</option>
                    </select>
                    <input
                      type="text"
                      placeholder="แพลตฟอร์ม (Netflix/Steam) หรือ โต๊ะนั่งเดี่ยว"
                      required
                      value={formSoloFeature}
                      onChange={(e) => setFormSoloFeature(e.target.value)}
                      className="bg-[#09090B] border border-zinc-800 p-3 rounded-xl text-white"
                    />
                    <input
                      type="text"
                      placeholder="รายละเอียดรีวิว"
                      required
                      value={formDesc}
                      onChange={(e) => setFormDesc(e.target.value)}
                      className="md:col-span-2 bg-[#09090B] border border-zinc-800 p-3 rounded-xl text-white"
                    />
                    <input
                      type="text"
                      placeholder="ราคา / งบประมาณ"
                      value={formPrice}
                      onChange={(e) => setFormPrice(e.target.value)}
                      className="bg-[#09090B] border border-zinc-800 p-3 rounded-xl text-white"
                    />
                    <select
                      value={formPeace}
                      onChange={(e) => setFormPeace(e.target.value)}
                      className="bg-[#09090B] border border-zinc-800 p-3 rounded-xl text-white"
                    >
                      <option value="Level 01: ชิลล์สบาย">Level 01: ชิลล์สบาย</option>
                      <option value="Level 02: ค่อนข้างเงียบ">Level 02: ค่อนข้างเงียบ</option>
                      <option value="Level 03: เงียบสนิท 100%">Level 03: เงียบสนิท 100%</option>
                    </select>
                    <input
                      type="text"
                      placeholder="ลิงก์รูปภาพ (URL)"
                      value={formImage}
                      onChange={(e) => setFormImage(e.target.value)}
                      className="bg-[#09090B] border border-zinc-800 p-3 rounded-xl text-white"
                    />
                    <button
                      type="submit"
                      className="md:col-span-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white py-3 rounded-xl font-bold"
                    >
                      {editingId ? 'บันทึกการแก้ไข' : '+ บันทึกข้อมูลใหม่'}
                    </button>
                  </form>

                  <div className="bg-[#13131A] rounded-2xl border border-zinc-800 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-zinc-900 text-zinc-400">
                        <tr>
                          <th className="p-4">รายการ</th>
                          <th className="p-4">หมวดหมู่</th>
                          <th className="p-4">สถานะ / ป้าย</th>
                          <th className="p-4">จุดเด่น Solo / แพลตฟอร์ม</th>
                          <th className="p-4 text-right">จัดการ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800">
                        {items.map((item) => (
                          <tr key={item.id}>
                            <td className="p-4 font-bold text-white">{item.title}</td>
                            <td className="p-4 text-purple-300">{item.category_name}</td>
                            <td className="p-4 text-emerald-300">{item.tag || 'แนะนำ 👍'}</td>
                            <td className="p-4 text-pink-300">{item.solo_feature}</td>
                            <td className="p-4 text-right space-x-2">
                              <button
                                onClick={() => startEditItem(item)}
                                className="px-3 py-1 rounded bg-purple-600/20 text-purple-300"
                              >
                                แก้ไข
                              </button>
                              <button
                                onClick={() => handleDeleteItem(item.id)}
                                className="px-3 py-1 rounded bg-rose-600/20 text-rose-300"
                              >
                                ลบ
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <div className="bg-[#13131A] rounded-2xl border border-zinc-800 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-zinc-900 text-zinc-400">
                      <tr>
                        <th className="p-4">ชื่อ</th>
                        <th className="p-4">อีเมล</th>
                        <th className="p-4">สิทธิ์</th>
                        <th className="p-4 text-right">จัดการ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800">
                      {usersList.map((u) => (
                        <tr key={u.id}>
                          <td className="p-4 font-bold text-white">{u.name}</td>
                          <td className="p-4 text-zinc-400">{u.email}</td>
                          <td className="p-4 uppercase text-pink-400 font-bold">{u.role}</td>
                          <td className="p-4 text-right space-x-2">
                            <button
                              onClick={() => openEditUserModal(u)}
                              className="px-3 py-1 rounded bg-purple-600/20 text-purple-300"
                            >
                              แก้ไข
                            </button>
                            {u.id !== user.id && (
                              <button
                                onClick={() => handleDeleteUser(u.id)}
                                className="px-3 py-1 rounded bg-rose-600/20 text-rose-300"
                              >
                                ลบ
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Hero Banner */}
              <div className="bg-gradient-to-br from-[#161522] to-[#1A1220] rounded-3xl p-8 border border-purple-500/20">
                <h1 className="text-3xl font-black text-white mb-2">
                  {activeNav === 'all'
                    ? 'พื้นที่ความสุขของคนรักสันโดษ'
                    : activeNav === 'favorites'
                    ? 'รายการโปรดของคุณ'
                    : `หมวดหมู่: ${activeNav}`}
                </h1>
                <p className="text-sm text-zinc-400">
                  เช็กร้านอาหารโต๊ะเดี่ยว รีวิวหนังแยกตามแพลตฟอร์ม เกมเล่นคนเดียว และสวนฮีลใจ พร้อมพื้นที่แชร์รีวิวว่าดีหรือไม่ดี
                </p>
              </div>

              {/* แถบสถิติ (Statistics Dashboard) */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-[#13131A] p-4 rounded-2xl border border-zinc-800">
                  <div className="text-[11px] text-zinc-400">📌 รีวิวทั้งหมดในระบบ</div>
                  <div className="text-2xl font-black text-white mt-1">{items.length} รายการ</div>
                  <div className="text-[10px] text-zinc-500 mt-1">
                    {statsByCategory.map((s) => `${s.name} ${s.count}`).join(' • ')}
                  </div>
                </div>
                <div className="bg-[#13131A] p-4 rounded-2xl border border-zinc-800">
                  <div className="text-[11px] text-zinc-400">🍜 ร้านที่มีโต๊ะนั่งคนเดียว</div>
                  <div className="text-2xl font-black text-emerald-400 mt-1">{soloTableCount} ร้าน</div>
                  <div className="text-[10px] text-zinc-500 mt-1">คัดเฉพาะร้านนั่งเดี่ยวสบายใจ</div>
                </div>
                <div className="bg-[#13131A] p-4 rounded-2xl border border-zinc-800">
                  <div className="text-[11px] text-zinc-400">👍 ป้ายยาว่าดี / แนะนำ</div>
                  <div className="text-2xl font-black text-pink-400 mt-1">{recommendedCount} รายการ</div>
                  <div className="text-[10px] text-zinc-500 mt-1">ผ่านการรีวิวจากชาว Solo</div>
                </div>
                <div className="bg-[#13131A] p-4 rounded-2xl border border-zinc-800">
                  <div className="text-[11px] text-zinc-400">💬 คอมเมนต์รีวิวจริง</div>
                  <div className="text-2xl font-black text-purple-400 mt-1">{reviews.length} รีวิว</div>
                  <div className="text-[10px] text-zinc-500 mt-1">จากสมาชิก {usersList.length} คน</div>
                </div>
              </div>

              {/* ตัวกรองพิเศษสำหรับหมวดร้านอาหาร */}
              {activeNav === 'อาหาร' && (
                <div className="flex items-center justify-between bg-[#13131A] px-5 py-3 rounded-2xl border border-zinc-800">
                  <span className="text-xs text-zinc-300 font-semibold">
                    🍜 ตัวกรองร้านอาหารสำหรับมาคนเดียว:
                  </span>
                  <button
                    onClick={() => setOnlySoloTable(!onlySoloTable)}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
                      onlySoloTable
                        ? 'bg-emerald-500 text-black'
                        : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                    }`}
                  >
                    {onlySoloTable ? '✅ แสดงเฉพาะร้านที่มีโต๊ะนั่งคนเดียว' : 'แสดงทั้งหมด (กดเพื่อกรองเฉพาะมีโต๊ะเดี่ยว)'}
                  </button>
                </div>
              )}

              {activeNav === 'หนัง' && (
                <section className="bg-[#13131A] p-5 rounded-2xl border border-zinc-800">
                  <h2 className="text-sm font-bold text-white mb-4">🎬 โปสเตอร์หนังและซีรีส์</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {moviePosters.map((poster) => (
                      <figure key={poster.id} className="min-w-0">
                        <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-zinc-950">
                          <Image
                            src={poster.image}
                            alt={`โปสเตอร์ ${poster.title}`}
                            fill
                            sizes="(max-width: 640px) 45vw, 22vw"
                            className="object-cover"
                          />
                        </div>
                        <figcaption className="mt-2 text-center text-xs font-semibold text-zinc-200">
                          {poster.title}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </section>
              )}

              {/* กล่องสุ่ม Surprise Me */}
              {randomItem && (
                <div className="bg-purple-900/30 border border-pink-500/40 p-5 rounded-2xl flex justify-between items-center">
                  <div>
                    <div className="text-xs text-pink-300 font-bold">
                      🎲 สุ่มได้: {randomItem.category_name} ({randomItem.tag || 'แนะนำ 👍'})
                    </div>
                    <div className="text-lg font-black text-white">{randomItem.title}</div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSelectedItem(randomItem)}
                      className="px-4 py-2 rounded-xl bg-white text-black text-xs font-bold"
                    >
                      ดูรายละเอียด
                    </button>
                    <button
                      onClick={() => setRandomItem(null)}
                      className="px-3 py-2 rounded-xl bg-zinc-900 text-zinc-400 text-xs"
                    >
                      ปิด
                    </button>
                  </div>
                </div>
              )}

              {/* รายการการ์ดทั้งหมด */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {filteredItems.map((item) => {
                  const isFav = favorites.includes(item.id);
                  const isNegative =
                    item.tag?.includes('ไม่แนะนำ') || item.tag?.includes('ไม่มีโต๊ะเดี่ยว');
                  const itemReviewCount = reviews.filter(
                    (r) => Number(r.item_id) === Number(item.id)
                  ).length;

                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelectedItem(item)}
                      className="bg-[#13131A] rounded-2xl border border-zinc-800 hover:border-purple-500/50 overflow-hidden flex flex-col justify-between cursor-pointer transition"
                    >
                      <div>
                        <div className="h-44 bg-zinc-950 relative">
                          <img
                            src={
                              item.image_url ||
                              'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&q=80'
                            }
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                          {item.tag && (
                            <span
                              className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                isNegative
                                  ? 'bg-rose-600/90 text-white'
                                  : 'bg-emerald-500/90 text-black'
                              }`}
                            >
                              {item.tag}
                            </span>
                          )}
                          <button
                            onClick={(e) => toggleFavorite(item.id, e)}
                            className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center ${
                              isFav ? 'bg-pink-500 text-white' : 'bg-black/60 text-zinc-300'
                            }`}
                          >
                            {isFav ? '♥' : '♡'}
                          </button>
                        </div>
                        <div className="p-5">
                          <div className="flex justify-between items-center text-[11px] text-purple-400 font-semibold mb-1">
                            <span>{item.category_name}</span>
                            <span className="text-zinc-500">{item.peace_level}</span>
                          </div>
                          <h3 className="text-base font-bold text-white mb-1.5">{item.title}</h3>
                          {item.solo_feature && (
                            <div className="mb-2 inline-block text-[11px] bg-purple-950 text-pink-300 px-2.5 py-0.5 rounded-lg">
                              ✦ {item.solo_feature}
                            </div>
                          )}
                          <p className="text-xs text-zinc-400 line-clamp-2">{item.description}</p>
                        </div>
                      </div>
                      <div className="px-5 pb-4 pt-2 flex justify-between items-center border-t border-zinc-800/50">
                        <span className="text-xs font-bold text-white">{item.price || 'ฟรี'}</span>
                        <span className="px-3 py-1 rounded-lg bg-purple-600 text-white text-[11px] font-bold">
                          ดูรีวิว ({itemReviewCount})
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </main>
      </div>

      {/* Modal แชร์ป้ายยา / รีวิวหนัง-เกม-ร้าน-สวน */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-[#13131A] border border-pink-500/40 rounded-3xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-black text-white">✍️ แชร์รีวิวให้ชาว Solo</h2>
              <button onClick={() => setShowShareModal(false)} className="text-zinc-400">
                ✕
              </button>
            </div>
            <form onSubmit={handleMemberShare} className="space-y-3 text-xs">
              <div>
                <label className="text-zinc-400 block mb-1">หมวดหมู่</label>
                <select
                  value={shareCatId}
                  onChange={(e) => {
                    if (e.target.value !== '2' && selectedPosterId) {
                      setShareImage('');
                      setShareTitle('');
                      setSelectedPosterId('');
                    }
                    setShareCatId(e.target.value);
                  }}
                  className="w-full bg-[#09090B] border border-zinc-800 p-3 rounded-xl text-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {shareCatId === '2' && (
                <div>
                  <label className="text-zinc-400 block mb-1">เลือกโปสเตอร์เพื่อเติมชื่อหนังและรูป</label>
                  <select
                    value={selectedPosterId}
                    onChange={(e) => {
                      const poster = moviePosters.find((item) => item.id === e.target.value);
                      setSelectedPosterId(poster?.id || '');
                      if (poster) {
                        setShareTitle(poster.title);
                        setShareImage(poster.image);
                        setShareImageFile(null);
                      }
                    }}
                    className="w-full bg-[#09090B] border border-zinc-800 p-3 rounded-xl text-white"
                  >
                    <option value="">เลือกโปสเตอร์ หรือกรอกข้อมูลเอง</option>
                    {moviePosters.map((poster) => (
                      <option key={poster.id} value={poster.id}>
                        {poster.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="text-zinc-400 block mb-1">ชื่อหนัง / เกม / ร้านอาหาร / สวน</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น Past Lives, Stardew Valley, ราเม็งข้อสอบ..."
                  value={shareTitle}
                  onChange={(e) => {
                    setShareTitle(e.target.value);
                    setSelectedPosterId('');
                  }}
                  className="w-full bg-[#09090B] border border-zinc-800 p-3 rounded-xl text-white"
                />
              </div>

              {shareCatId === '1' ? (
                <>
                  <div>
                    <label className="text-zinc-400 block mb-1">ร้านนี้มีโต๊ะสำหรับนั่งคนเดียวมั้ย?</label>
                    <select
                      value={shareHasSoloTable}
                      onChange={(e) => setShareHasSoloTable(e.target.value)}
                      className="w-full bg-[#09090B] border border-zinc-800 p-3 rounded-xl text-white"
                    >
                      <option value="มีโต๊ะนั่งคนเดียว">✅ มีโต๊ะนั่งคนเดียว / บาร์เดี่ยว</option>
                      <option value="ไม่มีโต๊ะนั่งคนเดียว">⚠️ ไม่มีโต๊ะนั่งคนเดียว (เน้นมาหลายคน)</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    placeholder="รายละเอียดเพิ่มเติม เช่น มีฉากกั้น, โซนบาร์ริมหน้าต่าง..."
                    value={shareSoloFeature}
                    onChange={(e) => setShareSoloFeature(e.target.value)}
                    className="w-full bg-[#09090B] border border-zinc-800 p-3 rounded-xl text-white"
                  />
                </>
              ) : (
                <>
                  <div>
                    <label className="text-zinc-400 block mb-1">สรุปความรู้สึก (ดีหรือไม่ดี)</label>
                    <select
                      value={shareVerdict}
                      onChange={(e) => setShareVerdict(e.target.value)}
                      className="w-full bg-[#09090B] border border-zinc-800 p-3 rounded-xl text-white"
                    >
                      <option value="แนะนำ 👍">👍 ดีมาก / แนะนำให้ดู-เล่น</option>
                      <option value="ไม่แนะนำ 👎">👎 เฉยๆ / ไม่ค่อยแนะนำ</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    required
                    placeholder={
                      shareCatId === '2'
                        ? 'ดูได้ที่แพลตฟอร์มไหน (เช่น Netflix, Disney+, Prime)'
                        : shareCatId === '3'
                        ? 'เล่นบนแพลตฟอร์มไหน (เช่น PC Steam, Switch, มือถือ)'
                        : 'จุดเด่นของสวน / กิจกรรมนี้'
                    }
                    value={shareSoloFeature}
                    onChange={(e) => setShareSoloFeature(e.target.value)}
                    className="w-full bg-[#09090B] border border-zinc-800 p-3 rounded-xl text-white"
                  />
                </>
              )}

              <textarea
                rows={3}
                required
                placeholder="เขียนรีวิวบอกต่อว่าดียังไง หรือไม่ดียังไง..."
                value={shareDesc}
                onChange={(e) => setShareDesc(e.target.value)}
                className="w-full bg-[#09090B] border border-zinc-800 p-3 rounded-xl text-white"
              />
              <input
                type="text"
                placeholder="ราคา / ค่าเข้าชม / ค่าแพ็กเกจ"
                value={sharePrice}
                onChange={(e) => setSharePrice(e.target.value)}
                className="w-full bg-[#09090B] border border-zinc-800 p-3 rounded-xl text-white"
              />
              <select
                value={sharePeace}
                onChange={(e) => setSharePeace(e.target.value)}
                className="w-full bg-[#09090B] border border-zinc-800 p-3 rounded-xl text-white"
              >
                <option value="Level 01: ชิลล์สบาย">Level 01: ชิลล์สบาย</option>
                <option value="Level 02: ค่อนข้างเงียบ">Level 02: ค่อนข้างเงียบ</option>
                <option value="Level 03: เงียบสนิท 100%">Level 03: เงียบสนิท 100%</option>
              </select>
              <input
                type="text"
                placeholder="ลิงก์รูปภาพประกอบ (ไม่ใส่ก็ได้)"
                value={shareImage}
                onChange={(e) => {
                  setShareImage(e.target.value);
                  setSelectedPosterId('');
                }}
                className="w-full bg-[#09090B] border border-zinc-800 p-3 rounded-xl text-white"
              />
              <label className="block text-zinc-400">
                แนบรูปจากเครื่อง (ไม่เกิน 5 MB)
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={(e) => setShareImageFile(e.target.files?.[0] || null)}
                  className="mt-2 block w-full text-zinc-300 file:mr-3 file:rounded-lg file:border-0 file:bg-purple-600 file:px-3 file:py-2 file:text-white"
                />
              </label>
              {shareImageFile && (
                <p className="text-[11px] text-zinc-500">เลือกรูปแล้ว: {shareImageFile.name}</p>
              )}
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold"
              >
                โพสต์แชร์รีวิว
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Login / Register */}
      {authModal !== 'none' && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-[#13131A] border border-purple-500/40 rounded-3xl max-w-sm w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-black text-white">
                {authModal === 'login' ? 'เข้าสู่ระบบ SOLO SPACE' : 'สมัครสมาชิกใหม่'}
              </h2>
              <button onClick={() => setAuthModal('none')} className="text-zinc-400">
                ✕
              </button>
            </div>
            <form
              onSubmit={authModal === 'login' ? handleLogin : handleRegister}
              className="space-y-3 text-xs"
            >
              {authModal === 'register' && (
                <input
                  type="text"
                  required
                  placeholder="ชื่อเล่นของคุณ"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#09090B] border border-zinc-800 p-3 rounded-xl text-white"
                />
              )}
              <input
                type="email"
                required
                placeholder="อีเมล"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#09090B] border border-zinc-800 p-3 rounded-xl text-white"
              />
              <input
                type="password"
                required
                placeholder="รหัสผ่าน"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#09090B] border border-zinc-800 p-3 rounded-xl text-white"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold"
              >
                {authModal === 'login' ? 'เข้าสู่ระบบ' : 'ยืนยันสมัครสมาชิก'}
              </button>
            </form>
            <div className="mt-4 text-center text-xs text-zinc-400">
              {authModal === 'login' ? (
                <button
                  onClick={() => setAuthModal('register')}
                  className="text-pink-400 font-semibold"
                >
                  ยังไม่มีบัญชี? สมัครสมาชิกใหม่
                </button>
              ) : (
                <button
                  onClick={() => setAuthModal('login')}
                  className="text-purple-400 font-semibold"
                >
                  มีบัญชีแล้ว? กลับไปเข้าสู่ระบบ
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal แก้ไขสมาชิก (Admin) */}
      {editingUser && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-[#13131A] border border-purple-500/40 rounded-3xl max-w-md w-full p-6">
            <h2 className="text-lg font-black text-white mb-4">แก้ไขสมาชิก #{editingUser.id}</h2>
            <form onSubmit={handleSaveUserEdit} className="space-y-3 text-xs">
              <input
                type="text"
                required
                value={editUserName}
                onChange={(e) => setEditUserName(e.target.value)}
                className="w-full bg-[#09090B] border border-zinc-800 p-3 rounded-xl text-white"
              />
              <input
                type="email"
                required
                value={editUserEmail}
                onChange={(e) => setEditUserEmail(e.target.value)}
                className="w-full bg-[#09090B] border border-zinc-800 p-3 rounded-xl text-white"
              />
              <select
                value={editUserRole}
                onChange={(e) => setEditUserRole(e.target.value)}
                className="w-full bg-[#09090B] border border-zinc-800 p-3 rounded-xl text-white"
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
              <input
                type="password"
                placeholder="รหัสผ่านใหม่ (ไม่เปลี่ยนให้เว้นว่าง)"
                value={editUserPassword}
                onChange={(e) => setEditUserPassword(e.target.value)}
                className="w-full bg-[#09090B] border border-zinc-800 p-3 rounded-xl text-white"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-purple-600 text-white font-bold"
                >
                  บันทึก
                </button>
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-3 rounded-xl bg-zinc-800 text-zinc-300"
                >
                  ยกเลิก
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal รายละเอียด & รีวิวของแต่ละรายการ */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-[#13131A] border border-zinc-800 rounded-3xl max-w-lg w-full overflow-hidden">
            <div className="h-48 relative bg-zinc-950">
              <img
                src={
                  selectedItem.image_url ||
                  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&q=80'
                }
                alt={selectedItem.title}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setSelectedItem(null)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/70 text-white"
              >
                ✕
              </button>
            </div>
            <div className="p-6 space-y-4 max-h-[65vh] overflow-y-auto">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs text-purple-400 font-bold">
                    {selectedItem.category_name}
                  </span>
                  {selectedItem.tag && (
                    <span className="text-[11px] bg-zinc-800 text-emerald-300 px-2 py-0.5 rounded-full">
                      {selectedItem.tag}
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-black text-white">{selectedItem.title}</h2>
                {selectedItem.solo_feature && (
                  <p className="text-xs text-pink-300 mt-1">✦ {selectedItem.solo_feature}</p>
                )}
                <p className="text-sm text-zinc-300 mt-2">{selectedItem.description}</p>
                <div className="text-[11px] text-zinc-500 mt-2">
                  แชร์โดย: {selectedItem.shared_by || 'ทีมงาน SOLO SPACE'} • ราคา:{' '}
                  {selectedItem.price || 'ฟรี'}
                </div>
              </div>

              {/* ฟอร์มเขียนรีวิวเพิ่มเติม */}
              {user ? (
                <form
                  onSubmit={handleAddReview}
                  className="bg-[#09090B] p-4 rounded-2xl border border-zinc-800 space-y-2"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-white">เขียนรีวิวของคุณ</span>
                    <select
                      value={reviewRating}
                      onChange={(e) => setReviewRating(Number(e.target.value))}
                      className="bg-zinc-900 border border-zinc-700 rounded-lg px-2 py-1 text-xs text-amber-400"
                    >
                      <option value={5}>⭐⭐⭐⭐⭐ (5/5 ดีมาก)</option>
                      <option value={4}>⭐⭐⭐⭐ (4/5 ดี)</option>
                      <option value={3}>⭐⭐⭐ (3/5 ปานกลาง)</option>
                      <option value={2}>⭐⭐ (2/5 ควรปรับปรุง)</option>
                      <option value={1}>⭐ (1/5 ไม่แนะนำ)</option>
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      placeholder="แชร์ประสบการณ์ว่าดีหรือไม่ดียังไง..."
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold"
                    >
                      ส่งรีวิว
                    </button>
                  </div>
                  <label className="block text-xs text-zinc-400">
                    แนบรูปประกอบ (ไม่เกิน 5 MB)
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={(e) => setReviewImage(e.target.files?.[0] || null)}
                      className="mt-2 block w-full text-zinc-300 file:mr-3 file:rounded-lg file:border-0 file:bg-purple-600 file:px-3 file:py-2 file:text-white"
                    />
                  </label>
                  {reviewImage && (
                    <p className="text-[11px] text-zinc-500">เลือกรูปแล้ว: {reviewImage.name}</p>
                  )}
                </form>
              ) : (
                <div className="text-xs text-zinc-400 bg-zinc-900/60 p-3 rounded-xl text-center">
                  <button
                    onClick={() => {
                      setSelectedItem(null);
                      setAuthModal('login');
                    }}
                    className="text-pink-400 font-bold underline"
                  >
                    เข้าสู่ระบบ
                  </button>{' '}
                  เพื่อเขียนรีวิวรายการนี้
                </div>
              )}

              {/* รายการรีวิวทั้งหมดของไอเทมนี้ */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-zinc-400">
                  ความคิดเห็นจากสมาชิก ({itemReviews.length})
                </h3>
                {itemReviews.length === 0 ? (
                  <p className="text-xs text-zinc-500">ยังไม่มีรีวิว เป็นคนแรกที่รีวิวเลย!</p>
                ) : (
                  itemReviews.map((r) => (
                    <div
                      key={r.id}
                      className="bg-[#09090B] p-3 rounded-xl border border-zinc-800 flex justify-between items-start gap-2"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">
                            {r.user_name || 'สมาชิก'}
                          </span>
                          <span className="text-[10px] text-amber-400">
                            {'⭐'.repeat(r.rating || 5)}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-300 mt-1">{r.comment}</p>
                        {r.review_image_url && (
                          <Image
                            src={r.review_image_url}
                            alt={`รูปประกอบรีวิวจาก ${r.user_name || 'สมาชิก'}`}
                            width={448}
                            height={300}
                            unoptimized
                            className="mt-2 max-h-56 max-w-full w-auto rounded-lg object-contain"
                          />
                        )}
                      </div>
                      {(user?.role === 'admin' || user?.id === r.user_id) && (
                        <button
                          onClick={() => handleDeleteReview(r.id)}
                          className="text-[10px] text-rose-400 hover:underline"
                        >
                          ลบ
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}