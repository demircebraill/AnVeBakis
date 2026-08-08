import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, X, UploadCloud, Star, Settings, Package, LogOut, ShieldAlert, ClipboardList, ChevronDown } from 'lucide-react';
import { productService } from '../services/productService';
import { orderService, SIPARIS_DURUMLARI, DURUM_RENK } from '../services/orderService';
import { BRAND_NAMES } from '../data/brands';
import { useToast } from '../components/Toast';

// ── Sabit veriler (component dışında - her render'da yeniden oluşmaz) ─────────
const KATEGORILER  = ['Kadın', 'Erkek', 'Unisex'];
const ETIKETLER    = [
  { value: 'Normal',          label: 'Normal' },
  { value: 'Haftanın Ürünü', label: 'Vitrin (Haftanın Ürünü)' },
  { value: 'İndirimli',      label: 'İndirimli' },
  { value: 'Popüler',        label: 'Popüler' },
];
const FILTRE_SECENEK = {
  'Marka':          BRAND_NAMES,
  'Çerçeve Şekli':  ['Kare', 'Pilot', 'Yuvarlak', 'Oval', 'Cat Eye', 'Geometric'],
  'Cam Özelliği':   ['Polarize', 'UV400', 'Mavi Işık'],
  'Cam Rengi':      ['Siyah', 'Kahverengi', 'Füme', 'Gold', 'Yeşil', 'Mavi', 'Altın'],
  'Çerçeve Materyali': ['Asetat', 'Metal', 'Titanyum', 'Naylon', 'Ahşap'],
};
const TEXT_FIELDS = ['Ürün Kodu', 'Model Numarası', 'Cam Ölçüsü', 'Köprü Uzunluğu', 'Sap Uzunluğu', 'Çerçeve Rengi', 'Menşei'];

const BOSH_FORM = {
  ad: '', fiyat: '', eskiFiyat: '',
  kategori: 'Kadın', etiket: 'Normal', resimler: [],
  ozellikler: {
    'Marka': 'Ray-Ban', 'Çerçeve Şekli': 'Kare', 'Cam Özelliği': 'UV400',
    'Cam Rengi': 'Siyah', 'Çerçeve Materyali': 'Asetat',
    'Ürün Kodu': '', 'Model Numarası': '', 'Cam Ölçüsü': '54',
    'Köprü Uzunluğu': '20', 'Sap Uzunluğu': '145',
    'Çerçeve Rengi': 'Siyah', 'Menşei': 'İtalya',
  }
};

const Admin = () => {
  const navigate   = useNavigate();
  const { showToast } = useToast();
  const [urunler, setUrunler]       = useState([]);
  const [siparisler, setSiparisler] = useState([]);
  const [form, setForm]             = useState(BOSH_FORM);
  const [activeTab, setActiveTab]   = useState('ekle'); // 'ekle' | 'liste' | 'siparisler'
  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => {
    if (!localStorage.getItem('isAdmin')) {
      navigate('/giris');
      return;
    }
    setUrunler(productService.getAll());
    setSiparisler(orderService.getAll());
  }, [navigate]);

  useEffect(() => {
    if (activeTab === 'siparisler') setSiparisler(orderService.getAll());
  }, [activeTab]);

  const refreshList = useCallback(() => {
    setUrunler(productService.getAll());
  }, []);

  // ── Form field handlers (functional updates - no stale closure) ───────────
  const setField = useCallback((key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
  }, []);

  const setOzellik = useCallback((key, value) => {
    setForm(prev => ({
      ...prev,
      ozellikler: { ...prev.ozellikler, [key]: value }
    }));
  }, []);

  // ── Image handling ────────────────────────────────────────────────────────
  const handleFileChange = useCallback((e) => {
    const files = Array.from(e.target.files);
    e.target.value = '';
    setForm(prev => {
      if (prev.resimler.length + files.length > 5) {
        alert('En fazla 5 görsel ekleyebilirsiniz.');
        return prev;
      }
      const newImgs = [...prev.resimler];
      files.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setForm(p => ({ ...p, resimler: [...p.resimler, reader.result] }));
        };
        reader.readAsDataURL(file);
      });
      return prev;
    });
  }, []);

  const resimKaldir = useCallback((idx) => {
    setForm(prev => ({ ...prev, resimler: prev.resimler.filter((_, i) => i !== idx) }));
  }, []);

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    if (!form.ad.trim())            return alert('Ürün adı zorunludur.');
    if (!form.fiyat)                return alert('Fiyat zorunludur.');
    if (form.resimler.length === 0) return alert('En az 1 görsel ekleyin.');

    const satisFiyat  = Number(form.fiyat);
    const eskiFiyatN  = Number(form.eskiFiyat);
    let   indirimYuzdesi = 0;

    if (form.etiket === 'İndirimli' && eskiFiyatN > satisFiyat) {
      indirimYuzdesi = Math.round(((eskiFiyatN - satisFiyat) / eskiFiyatN) * 100);
    }

    productService.add({
      ad:   form.ad.trim(),
      fiyat: satisFiyat,
      eskiFiyat:       form.etiket === 'İndirimli' ? eskiFiyatN : null,
      indirimYuzdesi,
      resim:   form.resimler[0],
      resimler: form.resimler,
      kategori: form.kategori,
      etiket:   form.etiket,
      stoktaYok: false,
      ozellikler: { ...form.ozellikler },
    });

    refreshList();
    setForm(BOSH_FORM);
    showToast(`${form.ad} koleksiyona eklendi!`, 'success');
    setActiveTab('liste');
  }, [form, refreshList, showToast]);

  // ── List actions ──────────────────────────────────────────────────────────
  const toggleFeatured = useCallback((id) => {
    const cur = urunler.find(u => u.id === id);
    productService.update(id, { etiket: cur?.etiket === 'Haftanın Ürünü' ? 'Normal' : 'Haftanın Ürünü' });
    refreshList();
  }, [urunler, refreshList]);

  const toggleStock = useCallback((id) => {
    const cur = urunler.find(u => u.id === id);
    productService.update(id, { stoktaYok: !cur?.stoktaYok });
    refreshList();
    showToast('Stok durumu güncellendi', 'info');
  }, [urunler, refreshList, showToast]);

  const urunSil = useCallback((id, ad) => {
    if (!window.confirm(`"${ad}" silinecek. Emin misiniz?`)) return;
    productService.remove(id);
    refreshList();
    showToast('Ürün silindi', 'info');
  }, [refreshList, showToast]);

  const handleDurumChange = useCallback((id, durum) => {
    orderService.updateDurum(id, durum);
    setSiparisler(orderService.getAll());
    showToast('Sipariş durumu güncellendi', 'success');
  }, [showToast]);

  const handleLogout = () => {
    localStorage.removeItem('isAdmin');
    localStorage.removeItem('userToken');
    localStorage.removeItem('userData');
    navigate('/');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f9f9f7' }}>
      {/* Header */}
      <div style={{ background: '#0a0a0a', borderBottom: '2px solid #D4AF37', padding: '0 24px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '64px' }}>
          <div>
            <span style={{ color: '#D4AF37', fontWeight: '900', fontSize: '1.1rem', letterSpacing: '2px' }}>AN VE BAKIŞ</span>
            <span style={{ color: '#555', fontSize: '0.78rem', marginLeft: '12px' }}>Admin Paneli</span>
          </div>
          <button onClick={handleLogout} style={{ background: 'transparent', border: '1px solid rgba(255,77,77,0.4)', color: '#ff4d4d', padding: '8px 16px', borderRadius: '10px', cursor: 'pointer', fontWeight: '600', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <LogOut size={14} /> Çıkış
          </button>
        </div>
      </div>

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 24px' }}>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', background: '#f0f0ee', borderRadius: '14px', padding: '4px', marginBottom: '28px', flexWrap: 'wrap' }}>
          {[
            { id: 'ekle',       label: 'Ürün Ekle',                        icon: <Plus size={15} /> },
            { id: 'liste',      label: `Koleksiyon (${urunler.length})`,   icon: <Package size={15} /> },
            { id: 'siparisler', label: `Siparişler (${siparisler.length})`, icon: <ClipboardList size={15} /> },
          ].map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
              padding: '10px 20px', borderRadius: '11px', border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '7px', fontSize: '0.88rem', fontWeight: '600',
              background: activeTab === tab.id ? '#0a0a0a' : 'transparent',
              color: activeTab === tab.id ? '#D4AF37' : '#666',
              transition: 'all 0.2s', fontFamily: 'inherit',
            }}>
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* ── Add Form Tab ── */}
        {activeTab === 'ekle' && (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            {/* Temel Bilgiler */}
            <div style={sectionStyle}>
              <h3 style={sectionTitle}><Plus size={16} /> Temel Bilgiler</h3>
              <div style={formGrid}>
                <FormGroup label="Ürün Adı *">
                  <input className="input-field" type="text" placeholder="Örn: Wayfarer Classic"
                    value={form.ad} onChange={e => setField('ad', e.target.value)} required />
                </FormGroup>
                <FormGroup label="Satış Fiyatı (TL) *">
                  <input className="input-field" type="number" placeholder="0" min="0"
                    value={form.fiyat} onChange={e => setField('fiyat', e.target.value)} required />
                </FormGroup>
                <FormGroup label="Kategori">
                  <select className="input-field" value={form.kategori} onChange={e => setField('kategori', e.target.value)}>
                    {KATEGORILER.map(k => <option key={k} value={k}>{k}</option>)}
                  </select>
                </FormGroup>
                <FormGroup label="Etiket / Durum">
                  <select className="input-field" value={form.etiket} onChange={e => setField('etiket', e.target.value)}>
                    {ETIKETLER.map(et => <option key={et.value} value={et.value}>{et.label}</option>)}
                  </select>
                </FormGroup>
                {form.etiket === 'İndirimli' && (
                  <FormGroup label="İndirimsiz Eski Fiyat (TL)" accent>
                    <input className="input-field" type="number" placeholder="Eski yüksek fiyat" min="0"
                      value={form.eskiFiyat} onChange={e => setField('eskiFiyat', e.target.value)}
                      style={{ borderColor: '#e53e3e' }} />
                  </FormGroup>
                )}
              </div>

              {/* Images */}
              <div style={{ marginTop: '20px' }}>
                <label style={labelStyle}>Ürün Görselleri <span style={{ color: '#aaa' }}>(en fazla 5 — 1. görsel kapaktır)</span></label>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '10px', alignItems: 'center' }}>
                  {form.resimler.map((img, i) => (
                    <div key={i} style={thumbStyle}>
                      <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                      <button type="button" onClick={() => resimKaldir(i)} style={removeImgBtn}>
                        <X size={10} />
                      </button>
                      <span style={imgOrderBadge}>{i + 1}</span>
                    </div>
                  ))}
                  {form.resimler.length < 5 && (
                    <label htmlFor="img-upload" style={uploadLabelStyle}>
                      <UploadCloud size={22} color="#D4AF37" />
                      <span style={{ fontSize: '0.72rem', fontWeight: '700', color: '#D4AF37' }}>Görsel Ekle</span>
                    </label>
                  )}
                  <input id="img-upload" type="file" multiple accept="image/*" style={{ display: 'none' }} onChange={handleFileChange} />
                </div>
              </div>
            </div>

            {/* Teknik Özellikler */}
            <div style={sectionStyle}>
              <h3 style={sectionTitle}><Settings size={16} /> Teknik Özellikler & Filtreler</h3>
              <div style={formGrid}>
                {Object.entries(FILTRE_SECENEK).map(([key, opts]) => (
                  <FormGroup key={key} label={key}>
                    <select className="input-field"
                      value={form.ozellikler[key] || opts[0]}
                      onChange={e => setOzellik(key, e.target.value)}>
                      {opts.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </FormGroup>
                ))}
                {TEXT_FIELDS.map(key => (
                  <FormGroup key={key} label={key}>
                    <input className="input-field" type="text"
                      value={form.ozellikler[key] || ''}
                      onChange={e => setOzellik(key, e.target.value)} />
                  </FormGroup>
                ))}
              </div>
            </div>

            <button type="submit" className="btn-gold" style={{ padding: '16px', fontSize: '0.95rem', letterSpacing: '0.5px' }}>
              <Plus size={18} /> Ürünü Koleksiyona Ekle
            </button>
          </form>
        )}

        {/* ── Orders Tab ── */}
        {activeTab === 'siparisler' && (
          <div style={sectionStyle}>
            <h3 style={sectionTitle}><ClipboardList size={16} /> Sipariş Yönetimi</h3>
            {siparisler.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#aaa' }}>
                <ClipboardList size={48} color="#eee" style={{ margin: '0 auto 12px', display: 'block' }} />
                <p>Henüz sipariş yok.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {siparisler.map(siparis => {
                  const isExpanded = expandedOrder === siparis.id;
                  const durum = siparis.durum || 'Onay Bekliyor';
                  const tarih = new Date(siparis.tarih).toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
                  return (
                    <div key={siparis.id} style={{ border: '1px solid #f0f0ee', borderRadius: 14, overflow: 'hidden' }}>
                      {/* Row */}
                      <div
                        onClick={() => setExpandedOrder(isExpanded ? null : siparis.id)}
                        style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', background: '#fff' }}
                      >
                        {/* Status badge */}
                        <span style={{ flexShrink: 0, fontSize: '0.68rem', fontWeight: 800, padding: '4px 8px', borderRadius: 6, background: DURUM_RENK[durum] + '18', color: DURUM_RENK[durum], letterSpacing: 0.3 }}>
                          {durum}
                        </span>
                        {/* Order info */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111' }}>
                            {siparis.id} — {siparis.kullanici?.ad || 'Misafir'}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: '#888', marginTop: 2 }}>
                            {tarih} · {siparis.urunler?.length || 0} ürün · {siparis.toplam?.toLocaleString('tr-TR')} TL · {siparis.odemeYontemi === 'eft' ? 'EFT/Havale' : 'Kapıda Ödeme'}
                          </div>
                        </div>
                        {/* Status dropdown */}
                        <select
                          value={durum}
                          onClick={e => e.stopPropagation()}
                          onChange={e => handleDurumChange(siparis.id, e.target.value)}
                          style={{ flexShrink: 0, padding: '6px 10px', border: '1px solid #e5e5e3', borderRadius: 8, fontSize: '0.78rem', fontWeight: 600, color: '#333', background: '#fff', cursor: 'pointer', fontFamily: 'inherit', outline: 'none' }}
                        >
                          {SIPARIS_DURUMLARI.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                        <ChevronDown size={16} color="#ccc" style={{ transform: isExpanded ? 'rotate(180deg)' : 'none', transition: '0.2s' }} />
                      </div>

                      {/* Expanded detail */}
                      {isExpanded && (
                        <div style={{ padding: '16px', background: '#fafaf8', borderTop: '1px solid #f0f0ee' }}>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 16 }}>
                            <div>
                              <div style={detailLabel}>Müşteri</div>
                              <div style={detailVal}>{siparis.kullanici?.ad}</div>
                              <div style={{ ...detailVal, fontSize: '0.8rem', color: '#888' }}>{siparis.kullanici?.email}</div>
                              <div style={{ ...detailVal, fontSize: '0.8rem', color: '#888' }}>{siparis.kullanici?.telefon}</div>
                            </div>
                            <div>
                              <div style={detailLabel}>Teslimat Adresi</div>
                              <div style={{ ...detailVal, fontSize: '0.82rem', color: '#555', whiteSpace: 'pre-wrap' }}>{siparis.adres}</div>
                            </div>
                            <div>
                              <div style={detailLabel}>Ödeme</div>
                              <div style={detailVal}>{siparis.odemeYontemi === 'eft' ? 'EFT / Havale' : 'Kapıda Ödeme'}</div>
                              <div style={detailLabel}>Toplam</div>
                              <div style={{ ...detailVal, color: '#D4AF37', fontWeight: 800, fontSize: '1.1rem' }}>{siparis.toplam?.toLocaleString('tr-TR')} TL</div>
                            </div>
                          </div>
                          {/* Products */}
                          <div style={detailLabel}>Sipariş İçeriği</div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                            {siparis.urunler?.map((u, i) => (
                              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: '#fff', borderRadius: 10, fontSize: '0.83rem', border: '1px solid #f0f0ee' }}>
                                <span style={{ fontWeight: 600, color: '#111' }}>{u.ad}</span>
                                <span style={{ color: '#888' }}>{u.adet} adet · {(u.fiyat * u.adet).toLocaleString('tr-TR')} TL</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── Product List Tab ── */}
        {activeTab === 'liste' && (
          <div style={sectionStyle}>
            <h3 style={sectionTitle}><Package size={16} /> Koleksiyon Yönetimi</h3>
            {urunler.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#aaa' }}>
                <Package size={48} color="#eee" style={{ margin: '0 auto 12px' }} />
                <p>Henüz ürün eklenmemiş.</p>
                <button onClick={() => setActiveTab('ekle')} className="btn-primary" style={{ marginTop: '16px', padding: '10px 24px', fontSize: '0.88rem' }}>
                  İlk Ürünü Ekle
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {urunler.map(urun => (
                  <div key={urun.id} style={listRowStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1, minWidth: 0 }}>
                      <img
                        src={urun.resimler?.[0] || urun.resim}
                        alt=""
                        style={{ width: '52px', height: '52px', borderRadius: '10px', objectFit: 'cover', background: '#f5f5f3', flexShrink: 0 }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#0a0a0a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {urun.ad}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#888', marginTop: '2px' }}>
                          {urun.ozellikler?.Marka} · {urun.fiyat?.toLocaleString('tr-TR')} TL · {urun.kategori}
                          {urun.stoktaYok && <span style={{ color: '#e53e3e', fontWeight: '700', marginLeft: '6px' }}>STOK YOK</span>}
                          {urun.etiket !== 'Normal' && <span style={{ color: '#D4AF37', fontWeight: '600', marginLeft: '6px' }}>{urun.etiket}</span>}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                      <button onClick={() => toggleFeatured(urun.id)} title="Vitrin" style={{ ...actionBtn, color: urun.etiket === 'Haftanın Ürünü' ? '#D4AF37' : '#ccc' }}>
                        <Star size={18} fill={urun.etiket === 'Haftanın Ürünü' ? '#D4AF37' : 'none'} />
                      </button>
                      <button onClick={() => toggleStock(urun.id)} title={urun.stoktaYok ? 'Stoğu Aç' : 'Stok Bitti'} style={{ ...actionBtn, color: urun.stoktaYok ? '#e53e3e' : '#ccc' }}>
                        <ShieldAlert size={18} />
                      </button>
                      <button onClick={() => urunSil(urun.id, urun.ad)} title="Sil" style={{ ...actionBtn, color: '#e53e3e' }}>
                        <X size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// ── Sub-components ────────────────────────────────────────────────────────────
const FormGroup = ({ label, children, accent }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
    <label style={{ ...labelStyle, color: accent ? '#e53e3e' : undefined }}>{label}</label>
    {children}
  </div>
);

// ── Styles ────────────────────────────────────────────────────────────────────
const sectionStyle  = { background: '#fff', borderRadius: '20px', padding: '28px', border: '1px solid #eeeeec', boxShadow: '0 2px 12px rgba(0,0,0,0.03)' };
const sectionTitle  = { fontSize: '0.95rem', fontWeight: '800', color: '#0a0a0a', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' };
const formGrid      = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' };
const labelStyle    = { fontSize: '0.78rem', fontWeight: '700', color: '#666', letterSpacing: '0.5px', textTransform: 'uppercase' };
const thumbStyle    = { position: 'relative', width: '90px', height: '90px', borderRadius: '12px', border: '1px solid #eee', padding: '4px', background: '#fafaf8', overflow: 'hidden' };
const removeImgBtn  = { position: 'absolute', top: '-4px', right: '-4px', background: '#e53e3e', color: '#fff', border: 'none', borderRadius: '50%', width: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,0,0,0.2)' };
const imgOrderBadge = { position: 'absolute', bottom: '4px', left: '4px', background: '#0a0a0a', color: '#D4AF37', fontSize: '0.6rem', fontWeight: '800', padding: '2px 5px', borderRadius: '4px' };
const uploadLabelStyle = { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '6px', width: '90px', height: '90px', border: '2px dashed #D4AF37', borderRadius: '12px', cursor: 'pointer', background: '#fcfbf5', transition: '0.2s' };
const listRowStyle  = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', background: '#fff', border: '1px solid #f0f0ee', borderRadius: '14px', gap: '10px' };
const actionBtn     = { background: 'none', border: 'none', cursor: 'pointer', padding: '6px', borderRadius: '8px', display: 'flex', alignItems: 'center', transition: '0.15s' };
const detailLabel   = { fontSize: '0.65rem', fontWeight: 800, letterSpacing: 1.5, textTransform: 'uppercase', color: '#bbb', marginBottom: 4, marginTop: 8 };
const detailVal     = { fontSize: '0.88rem', fontWeight: 600, color: '#111' };

export default Admin;
