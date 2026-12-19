/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { supabase } from './supabaseClient';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Hammer,
  HardHat,
  Home,
  MapPin,
  MessageCircle,
  Paintbrush,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  User,
  Wrench,
  X,
  Zap,
} from 'lucide-react';

type Municipality = 'الكل' | 'الأغواط' | 'سيدي مخلوف' | 'آفلو' | 'قصر الحيران';
type ActiveTab = 'home' | 'equipment' | 'craftsmen' | 'orders' | 'account';
type EquipmentCategory = 'الكل' | 'طاقة وكهرباء' | 'خرسانة وبناء' | 'تقطيع وتشطيب' | 'سلامة ورفع';
type CraftsmanSpecialty = 'الكل' | 'بنّاء' | 'رصّاص' | 'كهربائي' | 'دهّان';

interface EquipmentItem {
  id: string;
  nameAr: string;
  nameFr: string;
  category: Exclude<EquipmentCategory, 'الكل'>;
  municipality: Exclude<Municipality, 'الكل'>;
  pricePerDay: number;
  image: string;
  ownerName: string;
  phone: string;
  description: string;
  specs: string[];
  available: boolean;
}

interface Craftsman {
  id: string;
  name: string;
  specialty: Exclude<CraftsmanSpecialty, 'الكل'>;
  municipality: Exclude<Municipality, 'الكل'>;
  rating: number;
  reviewsCount: number;
  experienceYears: number;
  dailyRateHint: string;
  phone: string;
  bio: string;
  services: string[];
  initials: string;
  verified: boolean;
}

interface OrderItem {
  id: string;
  type: 'equipment' | 'craftsman' | 'custom';
  itemId?: string;
  title: string;
  subtitle: string;
  municipality: Exclude<Municipality, 'الكل'> | string;
  priceLabel: string;
  days: number;
  phone: string;
  notes?: string;
  createdAt: string;
  status: 'قيد المتابعة' | 'مؤكد';
}

interface UserProfile {
  name: string;
  phone: string;
  defaultMunicipality: Municipality;
}

type SelectedDetail =
  | { kind: 'equipment'; data: EquipmentItem }
  | { kind: 'craftsman'; data: Craftsman };

const MUNICIPALITIES: Municipality[] = [
  'الكل',
  'الأغواط',
  'سيدي مخلوف',
  'آفلو',
  'قصر الحيران',
];

const EQUIPMENT_CATEGORIES: EquipmentCategory[] = [
  'الكل',
  'طاقة وكهرباء',
  'خرسانة وبناء',
  'تقطيع وتشطيب',
  'سلامة ورفع',
];

const CRAFTSMAN_SPECIALTIES: CraftsmanSpecialty[] = [
  'الكل',
  'بنّاء',
  'رصّاص',
  'كهربائي',
  'دهّان',
];

const EQUIPMENT_LIST: EquipmentItem[] = [
  {
    id: 'eq-1',
    nameAr: 'مولد كهربائي',
    nameFr: 'Groupe Électrogène',
    category: 'طاقة وكهرباء',
    municipality: 'سيدي مخلوف',
    pricePerDay: 3000,
    image: '/src/assets/images/generator_equipment_1796824155400.jpg',
    ownerName: 'مؤسسة الهضاب للعتاد',
    phone: '+213661428910',
    description:
      'مولد كهربائي ديزل بقدرة 6.5 كيلوواط مناسب لورشات البناء والمواقع غير المربوطة بالشبكة، باستهلاك اقتصادي وتشغيل مستقر.',
    specs: ['القدرة: 6.5 kVA', 'الوقود: ديزل', 'توصيل متاح بسيدي مخلوف'],
    available: true,
  },
  {
    id: 'eq-2',
    nameAr: 'آلة قص البلاط',
    nameFr: 'Coupe-carreaux',
    category: 'تقطيع وتشطيب',
    municipality: 'الأغواط',
    pricePerDay: 1000,
    image: '/src/assets/images/tile_cutter_equipment_1796824155883.jpg',
    ownerName: 'عتاد الواحة — حي الوئام',
    phone: '+213550913422',
    description:
      'قاطعة بلاط كهربائية ويدوية دقيقة مع مسطرة توجيه فولاذية وقرص ماسي للرخام والسيراميك والغرانيت.',
    specs: ['طول القص: 90 سم', 'قرص ماسي مرفق', 'تبريد مائي مدمج'],
    available: true,
  },
  {
    id: 'eq-3',
    nameAr: 'خلاطة إسمنت',
    nameFr: 'Bétonnière',
    category: 'خرسانة وبناء',
    municipality: 'الأغواط',
    pricePerDay: 4500,
    image: '/src/assets/images/concrete_mixer_equipment_1796824153876.jpg',
    ownerName: 'أشغال الجنوب للعتاد',
    phone: '+213662781104',
    description:
      'خلاطة خرسانة كهربائية بسعة 350 لتر متينة وسهلة النقل داخل الورشة، مثالية لصب الأعمدة والأرضيات.',
    specs: ['السعة: 350 لتر', 'محرك كهربائي 220V', 'عجلات نقل متينة'],
    available: true,
  },
  {
    id: 'eq-4',
    nameAr: 'مطرقة تكسير كهربائية',
    nameFr: 'Marteau-piqueur',
    category: 'تقطيع وتشطيب',
    municipality: 'آفلو',
    pricePerDay: 2200,
    image: '/src/assets/images/jackhammer_equipment_1796824154821.jpg',
    ownerName: 'مخزن جبل عمور للعتاد',
    phone: '+213770549218',
    description:
      'مطرقة هدم وتكسير عالية القوة لهدم الجدران الخرسانية وفتح قنوات الترصيص والكهرباء بكفاءة عالية.',
    specs: ['طاقة الطرق: 45 جول', 'مرفقة بإزميلين', 'مقبض مضاد للاهتزاز'],
    available: true,
  },
  {
    id: 'eq-5',
    nameAr: 'سقالة معدنية للورشات',
    nameFr: 'Échafaudage',
    category: 'سلامة ورفع',
    municipality: 'قصر الحيران',
    pricePerDay: 1800,
    image: '/src/assets/images/scaffolding_equipment_1796824154564.jpg',
    ownerName: 'تعاونية البناء قصر الحيران',
    phone: '+213664193055',
    description:
      'برج سقالة فولاذي مجلفن قابل للتعديل بارتفاع يصل إلى 6 أمتار لأعمال الواجهات والدهان والترميم بأمان.',
    specs: ['الارتفاع: حتى 6 م', 'فولاذ مجلفن مقاوم', 'تركيب سريع ومؤمن'],
    available: true,
  },
  {
    id: 'eq-6',
    nameAr: 'مدك أرضية ميكانيكي',
    nameFr: 'Plaque vibrante',
    category: 'خرسانة وبناء',
    municipality: 'سيدي مخلوف',
    pricePerDay: 3500,
    image: '/src/assets/images/plate_compactor_equipment_1796824155536.jpg',
    ownerName: 'مؤسسة الهضاب للعتاد',
    phone: '+213661428910',
    description:
      'مدك اهتزازي لرص التربة والحصى قبل صب البلاطات الأرضية أو تبليط الأرصفة والمساحات الخارجية.',
    specs: ['الوزن: 95 كغ', 'عمق الدمك: 30 سم', 'محرك بنزين 4 أشواط'],
    available: true,
  },
];

const CRAFTSMEN_LIST: Craftsman[] = [
  {
    id: 'cr-1',
    name: 'عبد القادر بن ناصر',
    specialty: 'بنّاء',
    municipality: 'الأغواط',
    rating: 4.9,
    reviewsCount: 42,
    experienceYears: 14,
    dailyRateHint: 'ابتداءً من 3500 دج/اليوم',
    phone: '+213661982341',
    bio: 'مقاول وبنّاء متمرس في البناء الهيكلي، تلبيس الجدران، وبناء الملاحق السكنية بدقة ومواعيد مضبوطة.',
    services: ['بناء هيكلي وأسقف', 'تلبيس داخلي وخارجي', 'تركيب السيراميك'],
    initials: 'ع ب',
    verified: true,
  },
  {
    id: 'cr-2',
    name: 'محمد الطاهر قاسيمي',
    specialty: 'رصّاص',
    municipality: 'سيدي مخلوف',
    rating: 4.8,
    reviewsCount: 31,
    experienceYears: 11,
    dailyRateHint: 'ابتداءً من 3000 دج/اليوم',
    phone: '+213552647890',
    bio: 'متخصص في تمديدات المياه الساخنة والباردة (PEX وملحقاتها)، التدفئة المركزية، وإصلاح التسربات.',
    services: ['ترصيص صحي كامل', 'التدفئة المركزية', 'تركيب الخزانات والمضخات'],
    initials: 'م ق',
    verified: true,
  },
  {
    id: 'cr-3',
    name: 'يوسف بوزيد',
    specialty: 'كهربائي',
    municipality: 'آفلو',
    rating: 4.9,
    reviewsCount: 54,
    experienceYears: 9,
    dailyRateHint: 'ابتداءً من 3000 دج/اليوم',
    phone: '+213771834512',
    bio: 'كهربائي معماري معتمد لتأسيس الشبكات المنزلية، لوحات التوزيع الكهربائية، والإنارة الحديثة وكاميرات المراقبة.',
    services: ['تأسيس كهرباء العمارات', 'لوحات الحماية والتوزيع', 'إنارة الواجهات'],
    initials: 'ي ب',
    verified: true,
  },
  {
    id: 'cr-4',
    name: 'بلال رحماني',
    specialty: 'دهّان',
    municipality: 'قصر الحيران',
    rating: 4.7,
    reviewsCount: 27,
    experienceYears: 8,
    dailyRateHint: 'ابتداءً من 2800 دج/اليوم',
    phone: '+213665412098',
    bio: 'مختص في الدهان الديكوري الحديث، معالجة الرطوبة، الجبس بورد (BA13)، وطلاء الواجهات المقاوم لحرارة المنطقة.',
    services: ['دهان ديكوري وكلاسيكي', 'تجهيز أسقف BA13', 'طلاء واجهات خارجية'],
    initials: 'ب ر',
    verified: true,
  },
  {
    id: 'cr-5',
    name: 'إسماعيل شريف',
    specialty: 'بنّاء',
    municipality: 'آفلو',
    rating: 4.8,
    reviewsCount: 36,
    experienceYears: 12,
    dailyRateHint: 'ابتداءً من 3500 دج/اليوم',
    phone: '+213668203419',
    bio: 'أعمال البناء الحجري والخرساني، تسوية الأرضيات، وبناء الأسوار والمستودعات الفلاحية والصناعية.',
    services: ['بناء الأسوار والمستودعات', 'صب البلاطات', 'أشغال الترميم'],
    initials: 'إ ش',
    verified: true,
  },
  {
    id: 'cr-6',
    name: 'نور الدين بن سالم',
    specialty: 'كهربائي',
    municipality: 'الأغواط',
    rating: 4.9,
    reviewsCount: 48,
    experienceYears: 10,
    dailyRateHint: 'ابتداءً من 3200 دج/اليوم',
    phone: '+213556789014',
    bio: 'صيانة وتأسيس الشبكات الكهربائية السكنية والتجارية مع تركيب أنظمة الطاقة الشمسية والمولدات الاحتياطية.',
    services: ['ربط المولدات الكهربائية', 'أنظمة الطاقة الشمسية', 'كشف الأعطال'],
    initials: 'ن س',
    verified: true,
  },
];

const ORDERS_STORAGE_KEY = 'taawoun_laghouat_orders_v1';
const PROFILE_STORAGE_KEY = 'taawoun_laghouat_profile_v1';

const DEFAULT_ORDERS: OrderItem[] = [
  {
    id: 'ord-sample-1',
    type: 'equipment',
    itemId: 'eq-1',
    title: 'مولد كهربائي · Groupe Électrogène',
    subtitle: 'مؤسسة الهضاب للعتاد',
    municipality: 'سيدي مخلوف',
    priceLabel: '3000 دج/اليوم',
    days: 2,
    phone: '+213661428910',
    notes: 'التوصيل صباحاً للورشة',
    createdAt: 'اليوم',
    status: 'قيد المتابعة',
  },
];

const DEFAULT_PROFILE: UserProfile = {
  name: 'أمين مولاي',
  phone: '0661 24 58 90',
  defaultMunicipality: 'الأغواط',
};

function formatWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

function getSpecialtyIcon(specialty: Craftsman['specialty']) {
  switch (specialty) {
    case 'بنّاء':
      return Hammer;
    case 'رصّاص':
      return Wrench;
    case 'كهربائي':
      return Zap;
    case 'دهّان':
      return Paintbrush;
  }
}

export default function App() {
  const [selectedMunicipality, setSelectedMunicipality] = useState<Municipality>('الكل');
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [equipmentCategory, setEquipmentCategory] = useState<EquipmentCategory>('الكل');
  const [craftsmanSpecialty, setCraftsmanSpecialty] = useState<CraftsmanSpecialty>('الكل');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDetail, setSelectedDetail] = useState<SelectedDetail | null>(null);
  const [rentalDays, setRentalDays] = useState<number>(1);
  const [orderNotes, setOrderNotes] = useState<string>('');
  const [justAddedOrderId, setJustAddedOrderId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [quickRequestOpen, setQuickRequestOpen] = useState(false);

  const [quickType, setQuickType] = useState<'equipment' | 'craftsman'>('equipment');
  const [quickTitle, setQuickTitle] = useState('');
  const [quickMunicipality, setQuickMunicipality] = useState<Exclude<Municipality, 'الكل'>>('الأغواط');
  const [quickDays, setQuickDays] = useState(1);
  const [quickNotes, setQuickNotes] = useState('');

  const [orders, setOrders] = useState<OrderItem[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_ORDERS;
    } catch {
      return DEFAULT_ORDERS;
    }
  });

  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  const [profileSavedToast, setProfileSavedToast] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage errors
    }
  }, [orders]);
    
  useEffect(() => {
    if (orders.length > 0) {
      const latest: any = orders[0];
      supabase.from('orders').upsert({
        id: String(latest.id || Date.now()),
        title: String(latest.title || 'طلب جديد'),
        municipality: String(latest.municipality || 'الأغواط'),
        phone: String(latest.phone || ''),
        status: String(latest.status || 'قيد المتابعة'),
        raw_data: latest
      }).then(({ error }) => {
        if (error) alert('خطأ قاعدة البيانات: ' + error.message);
      });
    }
  }, [orders]);


  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage errors
    }
  }, [profile]);

  const filteredEquipment = useMemo(() => {
    return EQUIPMENT_LIST.filter((item) => {
      const matchesMunicipality =
        selectedMunicipality === 'الكل' || item.municipality === selectedMunicipality;
      const matchesCategory =
        activeTab === 'home' || equipmentCategory === 'الكل' || item.category === equipmentCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        activeTab === 'home' ||
        item.nameAr.toLowerCase().includes(q) ||
        item.nameFr.toLowerCase().includes(q) ||
        item.municipality.includes(q);
      return matchesMunicipality && matchesCategory && matchesSearch;
    });
  }, [selectedMunicipality, equipmentCategory, searchQuery, activeTab]);

  const filteredCraftsmen = useMemo(() => {
    return CRAFTSMEN_LIST.filter((person) => {
      const matchesMunicipality =
        selectedMunicipality === 'الكل' || person.municipality === selectedMunicipality;
      const matchesSpecialty =
        activeTab === 'home' ||
        craftsmanSpecialty === 'الكل' ||
        person.specialty === craftsmanSpecialty;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        activeTab === 'home' ||
        person.name.toLowerCase().includes(q) ||
        person.specialty.includes(q) ||
        person.municipality.includes(q);
      return matchesMunicipality && matchesSpecialty && matchesSearch;
    });
  }, [selectedMunicipality, craftsmanSpecialty, searchQuery, activeTab]);

  const openEquipmentDetail = (item: EquipmentItem) => {
    setRentalDays(1);
    setOrderNotes('');
    setJustAddedOrderId(null);
    setSelectedDetail({ kind: 'equipment', data: item });
  };

  const openCraftsmanDetail = (person: Craftsman) => {
    setRentalDays(1);
    setOrderNotes('');
    setJustAddedOrderId(null);
    setSelectedDetail({ kind: 'craftsman', data: person });
  };

  const handleAddOrderFromDetail = () => {
    if (!selectedDetail) return;

    const newId = `ord-${Date.now()}`;
    if (selectedDetail.kind === 'equipment') {
      const eq = selectedDetail.data;
      const newOrder: OrderItem = {
        id: newId,
        type: 'equipment',
        itemId: eq.id,
        title: `${eq.nameAr} · ${eq.nameFr}`,
        subtitle: eq.ownerName,
        municipality: eq.municipality,
        priceLabel: `${(eq.pricePerDay * rentalDays).toLocaleString('en-US')} دج (${rentalDays} ${
          rentalDays === 1 ? 'يوم' : 'أيام'
        })`,
        days: rentalDays,
        phone: eq.phone,
        notes: orderNotes.trim() || undefined,
        createdAt: 'الآن',
        status: 'قيد المتابعة',
      };
      setOrders((prev) => [newOrder, ...prev]);
      setJustAddedOrderId(newId);
          supabase.from('orders').insert({ id: newOrder.id, title: newOrder.title, municipality: newOrder.municipality, phone: newOrder.phone, status: newOrder.status, raw_data: newOrder }).then();
  

    } else {
      const cr = selectedDetail.data;
      const newOrder: OrderItem = {
        id: newId,
        type: 'craftsman',
        itemId: cr.id,
        title: cr.name,
        subtitle: `${cr.specialty} · تقييم ${cr.rating}`,
        municipality: cr.municipality,
        priceLabel: cr.dailyRateHint,
        days: rentalDays,
        phone: cr.phone,
        notes: orderNotes.trim() || undefined,
        createdAt: 'الآن',
        status: 'قيد المتابعة',
      };
      setOrders((prev) => [newOrder, ...prev]);
      setJustAddedOrderId(newId);
          supabase.from('orders').insert({ id: newOrder.id, title: newOrder.title, municipality: newOrder.municipality, phone: newOrder.phone, status: newOrder.status, raw_data: newOrder }).then();
  }
};

    

  const handleQuickOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    const newOrder: OrderItem = {
      id: `ord-${Date.now()}`,
      type: 'custom',
      title: quickTitle.trim(),
      subtitle: quickType === 'equipment' ? 'طلب كراء عتاد مخصص' : 'طلب حرفي مخصص',
      municipality: quickMunicipality,
      priceLabel: quickType === 'equipment' ? `${quickDays} ${quickDays === 1 ? 'يوم' : 'أيام'}` : 'حسب المعاينة',
      days: quickDays,
      phone: '+213661428910',
      notes: quickNotes.trim() || undefined,
      createdAt: 'الآن',
      status: 'قيد المتابعة',
    };
    setOrders((prev) => [newOrder, ...prev]);
        supabase.from('orders').insert({ id: newOrder.id, title: newOrder.title, municipality: newOrder.municipality, phone: newOrder.phone, status: newOrder.status, raw_data: newOrder }).then();

    setQuickTitle('');
    setQuickNotes('');
    setQuickDays(1);
    setQuickRequestOpen(false);
    setActiveTab('orders');
  };

  const handleDeleteOrder = (id: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== id));
  };

  const handleConfirmOrder = (id: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: o.status === 'مؤكد' ? 'قيد المتابعة' : 'مؤكد' } : o))
    );
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setSelectedMunicipality(profile.defaultMunicipality);
    setProfileSavedToast(true);
    setTimeout(() => setProfileSavedToast(false), 2500);
  };

  const renderEquipmentCard = (item: EquipmentItem) => {
    const imgBroken = failedImages[item.id];
    return (
      <article
        key={item.id}
        onClick={() => openEquipmentDetail(item)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openEquipmentDetail(item);
          }
        }}
        className="group bg-white rounded-2xl border border-stone-200/80 shadow-[0_2px_10px_rgba(28,27,24,0.03)] hover:shadow-[0_10px_24px_rgba(28,27,24,0.08)] transition-all duration-200 overflow-hidden cursor-pointer flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D98A2B]"
      >
        <div className="relative aspect-[4/3] w-full bg-stone-100 overflow-hidden">
          {!imgBroken ? (
            <img
              src={item.image}
              alt={`${item.nameAr} - ${item.nameFr}`}
              referrerPolicy="no-referrer"
              onError={() => setFailedImages((prev) => ({ ...prev, [item.id]: true }))}
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-stone-100 to-amber-50 text-stone-500 p-4 text-center">
              <Wrench className="w-9 h-9 text-[#D98A2B] mb-2" />
              <span className="text-sm font-bold text-stone-700">{item.nameAr}</span>
            </div>
          )}

          <div className="absolute bottom-3 left-3 bg-[#D98A2B] text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm tabular-nums">
            {item.pricePerDay.toLocaleString('en-US')} دج/اليوم
          </div>
        </div>

        <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
          <div>
            <h3 className="font-display font-bold text-base text-stone-900 leading-snug group-hover:text-[#B86E16] transition-colors">
              {item.nameAr}
            </h3>
            <p className="text-xs text-stone-500 font-medium mt-0.5" dir="ltr">
              {item.nameFr}
            </p>
          </div>

          <div className="pt-2.5 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <MapPin className="w-3.5 h-3.5 text-[#D98A2B] shrink-0" />
              {item.municipality}
            </span>
            <span className="text-[#B86E16] font-semibold inline-flex items-center gap-0.5">
              التفاصيل
              <ChevronLeft className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </article>
    );
  };

  const renderCraftsmanCard = (person: Craftsman) => {
    const SpecIcon = getSpecialtyIcon(person.specialty);
    return (
      <article
        key={person.id}
        onClick={() => openCraftsmanDetail(person)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openCraftsmanDetail(person);
          }
        }}
        className="group bg-white rounded-2xl border border-stone-200/80 shadow-[0_2px_10px_rgba(28,27,24,0.03)] hover:shadow-[0_10px_24px_rgba(28,27,24,0.08)] transition-all duration-200 p-4 cursor-pointer flex flex-col justify-between gap-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D98A2B]"
      >
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200/70 text-[#B86E16] flex items-center justify-center shrink-0 font-display font-bold text-base">
            {person.initials}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-base text-stone-900 truncate group-hover:text-[#B86E16] transition-colors">
                {person.name}
              </h3>
              {person.verified && (
                <ShieldCheck
                  className="w-4 h-4 text-[#D98A2B] shrink-0"
                  aria-label="حرفي موثق"
                />
              )}
            </div>

            <div className="mt-1 flex items-center flex-wrap gap-1.5 text-xs text-stone-600">
              <span className="inline-flex items-center gap-1 font-semibold text-stone-800">
                <SpecIcon className="w-3.5 h-3.5 text-[#D98A2B]" />
                {person.specialty}
              </span>
              <span aria-hidden="true" className="text-stone-300">
                ·
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-stone-400" />
                {person.municipality}
              </span>
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-0.5 text-[#D98A2B]" aria-label={`التقييم ${person.rating} من 5`}>
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star
                  key={idx}
                  className={`w-3.5 h-3.5 ${
                    idx < Math.round(person.rating) ? 'fill-[#D98A2B] text-[#D98A2B]' : 'text-stone-300'
                  }`}
                />
              ))}
            </div>
            <span className="font-bold text-stone-800 tabular-nums">{person.rating.toFixed(1)}</span>
            <span className="text-stone-400 tabular-nums">({person.reviewsCount})</span>
          </div>

          <span className="text-[#B86E16] font-semibold inline-flex items-center gap-0.5">
            تواصل الآن
            <ChevronLeft className="w-3.5 h-3.5" />
          </span>
        </div>
      </article>
    );
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#F6F6F4] text-stone-900 pb-24">
      {/* 1. Sticky Top Bar */}
      <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-stone-200/80">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2.5 shrink-0 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D98A2B] rounded-xl px-1"
          >
            <div className="w-9 h-9 rounded-xl bg-[#D98A2B] text-white flex items-center justify-center shadow-sm">
              <HardHat className="w-5 h-5" />
            </div>
            <span className="font-display font-extrabold text-xl tracking-tight text-stone-900 whitespace-nowrap">
              تعاون
            </span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <label htmlFor="municipality-select" className="sr-only">
              اختر البلدية
            </label>
            <div className="relative flex items-center">
              <MapPin className="w-4 h-4 text-[#D98A2B] absolute right-3 pointer-events-none" />
              <select
                id="municipality-select"
                value={selectedMunicipality}
                onChange={(e) => setSelectedMunicipality(e.target.value as Municipality)}
                className="min-h-[40px] pr-9 pl-7 py-1.5 bg-stone-100 hover:bg-stone-200/70 border border-stone-200 rounded-xl text-sm font-semibold text-stone-800 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#D98A2B] transition-colors"
              >
                {MUNICIPALITIES.map((city) => (
                  <option key={city} value={city}>
                    {city === 'الكل' ? 'كل البلديات' : city}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 space-y-7">
        {/* HOME VIEW */}
        {activeTab === 'home' && (
          <>
            {/* 2. Orange Welcome Banner */}
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-l from-[#D98A2B] via-[#DF9537] to-[#C8781C] text-white p-6 sm:p-8 shadow-[0_12px_30px_rgba(217,138,43,0.22)]">
              <div className="relative z-10 max-w-2xl space-y-3">
                <p className="text-xs sm:text-sm font-bold text-amber-100">
                  مرحباً بك في تعاون · ولاية الأغواط
                </p>
                <h1 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl leading-tight text-balance">
                  كل عتاد البناء وحرفيوه في مكان واحد
                </h1>
                <p className="text-sm sm:text-base text-amber-50/95 leading-relaxed max-w-xl">
                  اكرِ العتاد المناسب أو اختر حرفياً موثوقاً في منطقتك بسهولة
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setQuickMunicipality(
                        selectedMunicipality === 'الكل' ? 'الأغواط' : selectedMunicipality
                      );
                      setQuickRequestOpen(true);
                    }}
                    className="min-h-[46px] px-5 py-2.5 rounded-xl bg-white text-[#A86212] hover:bg-amber-50 active:scale-[0.98] font-bold text-sm shadow-sm transition-all inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    طلب عتاد أو حرفي الآن
                  </button>
                </div>
              </div>

              <div
                aria-hidden="true"
                className="hidden sm:flex absolute -left-6 -bottom-6 w-48 h-48 rounded-full bg-white/10 items-center justify-center pointer-events-none"
              >
                <Building2 className="w-24 h-24 text-white/25" />
              </div>
            </section>

            {/* 3. Featured Equipment Section */}
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display font-extrabold text-xl sm:text-2xl text-stone-900">
                    عتاد مميز للكراء
                  </h2>
                  <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                    {selectedMunicipality === 'الكل'
                      ? 'متوفر في بلديات ولاية الأغواط'
                      : `العتاد المتوفر في بلدية ${selectedMunicipality}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('equipment')}
                  className="min-h-[40px] px-3 text-xs sm:text-sm font-bold text-[#B86E16] hover:text-[#8F5310] inline-flex items-center gap-1 shrink-0 whitespace-nowrap cursor-pointer"
                >
                  عرض الكل
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>

              {filteredEquipment.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredEquipment.map(renderEquipmentCard)}
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center space-y-3">
                  <Wrench className="w-8 h-8 text-stone-400 mx-auto" />
                  <p className="text-sm font-semibold text-stone-700">
                    لا يوجد عتاد مسجل حالياً في {selectedMunicipality}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedMunicipality('الكل')}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-xs font-bold text-stone-800 cursor-pointer"
                  >
                    إظهار جميع البلديات
                  </button>
                </div>
              )}
            </section>

            {/* 4. Top Rated Craftsmen Section */}
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display font-extrabold text-xl sm:text-2xl text-stone-900">
                    أفضل الحرفيين تقييماً
                  </h2>
                  <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                    {selectedMunicipality === 'الكل'
                      ? 'حرفيون موثوقون بخبرة ميدانية في الولاية'
                      : `الحرفيون المتوفرون في بلدية ${selectedMunicipality}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('craftsmen')}
                  className="min-h-[40px] px-3 text-xs sm:text-sm font-bold text-[#B86E16] hover:text-[#8F5310] inline-flex items-center gap-1 shrink-0 whitespace-nowrap cursor-pointer"
                >
                  عرض الكل
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>

              {filteredCraftsmen.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredCraftsmen.map(renderCraftsmanCard)}
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center space-y-3">
                  <HardHat className="w-8 h-8 text-stone-400 mx-auto" />
                  <p className="text-sm font-semibold text-stone-700">
                    لا يوجد حرفيون مسجلون حالياً في {selectedMunicipality}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedMunicipality('الكل')}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-xs font-bold text-stone-800 cursor-pointer"
                  >
                    إظهار جميع البلديات
                  </button>
                </div>
              )}
            </section>
          </>
        )}

        {/* EQUIPMENT TAB VIEW */}
        {activeTab === 'equipment' && (
          <section className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="font-display font-extrabold text-2xl text-stone-900">
                  كراء عتاد البناء
                </h1>
                <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                  اختر العتاد المناسب لمشروعك في {selectedMunicipality === 'الكل' ? 'ولاية الأغواط' : selectedMunicipality}
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-stone-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث عن خلاطة، مولد، سقالة..."
                  className="w-full min-h-[44px] pr-10 pl-4 bg-white border border-stone-200 rounded-xl text-sm placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#D98A2B]"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {EQUIPMENT_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setEquipmentCategory(cat)}
                  className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    equipmentCategory === cat
                      ? 'bg-[#D98A2B] text-white shadow-sm'
                      : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {filteredEquipment.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredEquipment.map(renderEquipmentCard)}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center space-y-3">
                <Wrench className="w-9 h-9 text-stone-400 mx-auto" />
                <p className="text-sm font-bold text-stone-700">لم يتم العثور على عتاد مطابق</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setEquipmentCategory('الكل');
                    setSelectedMunicipality('الكل');
                  }}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#D98A2B] text-white text-xs font-bold cursor-pointer"
                >
                  إعادة ضبط الفلتر
                </button>
              </div>
            )}
          </section>
        )}

        {/* CRAFTSMEN TAB VIEW */}
        {activeTab === 'craftsmen' && (
          <section className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="font-display font-extrabold text-2xl text-stone-900">
                  دليل الحرفيين
                </h1>
                <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                  بنّاؤون، رصّاصون، كهربائيون ودهّانون في {selectedMunicipality === 'الكل' ? 'ولاية الأغواط' : selectedMunicipality}
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-stone-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث بالاسم أو التخصص..."
                  className="w-full min-h-[44px] pr-10 pl-4 bg-white border border-stone-200 rounded-xl text-sm placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#D98A2B]"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {CRAFTSMAN_SPECIALTIES.map((spec) => (
                <button
                  key={spec}
                  type="button"
                  onClick={() => setCraftsmanSpecialty(spec)}
                  className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    craftsmanSpecialty === spec
                      ? 'bg-[#D98A2B] text-white shadow-sm'
                      : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-50'
                  }`}
                >
                  {spec}
                </button>
              ))}
            </div>

            {filteredCraftsmen.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCraftsmen.map(renderCraftsmanCard)}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center space-y-3">
                <HardHat className="w-9 h-9 text-stone-400 mx-auto" />
                <p className="text-sm font-bold text-stone-700">لم يتم العثور على حرفيين مطابقين</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setCraftsmanSpecialty('الكل');
                    setSelectedMunicipality('الكل');
                  }}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#D98A2B] text-white text-xs font-bold cursor-pointer"
                >
                  إعادة ضبط الفلتر
                </button>
              </div>
            )}
          </section>
        )}

        {/* ORDERS TAB VIEW */}
        {activeTab === 'orders' && (
          <section className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="font-display font-extrabold text-2xl text-stone-900">
                  قائمة الطلبات
                </h1>
                <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                  طلبات الكراء والحرفيين المحفوظة لديك ({orders.length})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuickRequestOpen(true)}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#D98A2B] hover:bg-[#C2781F] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
              >
                <Plus className="w-4 h-4" />
                طلب جديد
              </button>
            </div>

            {orders.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-white rounded-2xl border border-stone-200/90 p-5 flex flex-col justify-between gap-4 shadow-[0_2px_10px_rgba(28,27,24,0.03)]"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-xs font-semibold text-[#B86E16]">
                            {order.type === 'equipment'
                              ? 'كراء عتاد'
                              : order.type === 'craftsman'
                              ? 'طلب حرفي'
                              : 'طلب مخصص'}
                            {' · '}
                            {order.createdAt}
                          </span>
                          <h3 className="font-display font-bold text-base text-stone-900 mt-0.5">
                            {order.title}
                          </h3>
                          <p className="text-xs text-stone-500 mt-0.5">{order.subtitle}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleConfirmOrder(order.id)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold shrink-0 inline-flex items-center gap-1 cursor-pointer transition-colors ${
                            order.status === 'مؤكد'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-50 text-[#A86212] border border-amber-200'
                          }`}
                        >
                          {order.status === 'مؤكد' ? (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          ) : (
                            <Clock className="w-3.5 h-3.5" />
                          )}
                          {order.status}
                        </button>
                      </div>

                      <div className="flex items-center flex-wrap gap-3 text-xs text-stone-600 pt-1">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#D98A2B]" />
                          {order.municipality}
                        </span>
                        <span aria-hidden="true" className="text-stone-300">
                          ·
                        </span>
                        <span className="font-bold text-stone-900 tabular-nums">{order.priceLabel}</span>
                      </div>

                      {order.notes && (
                        <p className="text-xs text-stone-600 bg-stone-50 rounded-xl p-2.5 border border-stone-100">
                          ملاحظة: {order.notes}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-stone-100 flex items-center gap-2">
                      <a
                        href={formatWhatsAppUrl(
                          order.phone,
                          `السلام عليكم، بخصوص طلبي في تطبيق تعاون: ${order.title} (${order.municipality} - ${order.priceLabel})`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-[#25D366] hover:bg-[#1FB858] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                        واتساب
                      </a>
                      <a
                        href={`tel:${order.phone}`}
                        className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Phone className="w-4 h-4" />
                        اتصال
                      </a>
                      <button
                        type="button"
                        onClick={() => handleDeleteOrder(order.id)}
                        aria-label="حذف الطلب"
                        className="min-h-[42px] min-w-[42px] rounded-xl bg-stone-100 hover:bg-red-50 text-stone-500 hover:text-red-600 inline-flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center space-y-3">
                <Briefcase className="w-10 h-10 text-stone-300 mx-auto" />
                <h3 className="font-display font-bold text-base text-stone-800">
                  لا توجد طلبات حالياً
                </h3>
                <p className="text-xs text-stone-500 max-w-xs mx-auto">
                  تصفح عتاد البناء أو قائمة الحرفيين وأضف احتياجاتك لمتابعتها والتواصل المباشر.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('home')}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#D98A2B] text-white text-xs font-bold cursor-pointer"
                >
                  استكشف العتاد والحرفيين
                </button>
              </div>
            )}
          </section>
        )}

        {/* ACCOUNT TAB VIEW */}
        {activeTab === 'account' && (
          <section className="max-w-2xl mx-auto space-y-5">
            <div>
              <h1 className="font-display font-extrabold text-2xl text-stone-900">حسابي</h1>
              <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                إعدادات الحساب والبلدية الافتراضية في ولاية الأغواط
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-6 space-y-6 shadow-[0_2px_10px_rgba(28,27,24,0.03)]">
              <div className="flex items-center gap-4 pb-5 border-b border-stone-100">
                <div className="w-14 h-14 rounded-2xl bg-[#D98A2B]/15 text-[#B86E16] flex items-center justify-center shrink-0">
                  <User className="w-7 h-7" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-lg text-stone-900">{profile.name}</h2>
                  <p className="text-xs text-stone-500 mt-0.5 tabular-nums" dir="ltr">
                    {profile.phone}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-stone-50 border border-stone-100 p-4">
                  <span className="text-xs text-stone-500">إجمالي الطلبات</span>
                  <p className="font-display font-extrabold text-2xl text-stone-900 mt-1 tabular-nums">
                    {orders.length}
                  </p>
                </div>
                <div className="rounded-2xl bg-stone-50 border border-stone-100 p-4">
                  <span className="text-xs text-stone-500">البلدية النشطة</span>
                  <p className="font-display font-extrabold text-lg text-[#B86E16] mt-1">
                    {selectedMunicipality === 'الكل' ? 'كل البلديات' : selectedMunicipality}
                  </p>
                </div>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <label htmlFor="profile-name" className="block text-xs font-bold text-stone-700 mb-1.5">
                    الاسم الكامل
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    value={profile.name}
                    onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                    className="w-full min-h-[44px] px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#D98A2B]"
                  />
                </div>

                <div>
                  <label htmlFor="profile-phone" className="block text-xs font-bold text-stone-700 mb-1.5">
                    رقم الهاتف
                  </label>
                  <input
                    id="profile-phone"
                    type="tel"
                    dir="ltr"
                    value={profile.phone}
                    onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                    className="w-full min-h-[44px] px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-sm text-right tabular-nums focus:outline-none focus:ring-2 focus:ring-[#D98A2B]"
                  />
                </div>

                <div>
                  <label htmlFor="profile-city" className="block text-xs font-bold text-stone-700 mb-1.5">
                    البلدية الافتراضية
                  </label>
                  <select
                    id="profile-city"
                    value={profile.defaultMunicipality}
                    onChange={(e) =>
                      setProfile((p) => ({
                        ...p,
                        defaultMunicipality: e.target.value as Municipality,
                      }))
                    }
                    className="w-full min-h-[44px] px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#D98A2B]"
                  >
                    {MUNICIPALITIES.map((city) => (
                      <option key={city} value={city}>
                        {city === 'الكل' ? 'كل بلديات الولاية' : city}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pt-2 flex items-center gap-3">
                  <button
                    type="submit"
                    className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#D98A2B] hover:bg-[#C2781F] text-white text-sm font-bold transition-colors cursor-pointer"
                  >
                    حفظ التغييرات
                  </button>
                  {profileSavedToast && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                      <Check className="w-4 h-4" />
                      تم الحفظ وتحديث البلدية
                    </span>
                  )}
                </div>
              </form>
            </div>
          </section>
        )}
      </main>

      {/* 5. Fixed Bottom Navigation Bar (5 Tabs) */}
      <nav
        aria-label="التنقل الرئيسي"
        className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200/90 md:bottom-4 md:left-1/2 md:right-auto md:-translate-x-1/2 md:w-full md:max-w-xl md:rounded-2xl md:border md:shadow-[0_10px_30px_rgba(28,27,24,0.10)]"
      >
        <div className="grid grid-cols-5 items-center h-16 px-1">
          {[
            { id: 'home' as const, label: 'الرئيسية', icon: Home },
            { id: 'equipment' as const, label: 'العتاد', icon: Wrench },
            { id: 'craftsmen' as const, label: 'الحرفيين', icon: HardHat },
            { id: 'orders' as const, label: 'الطلبات', icon: Briefcase, badge: orders.length },
            { id: 'account' as const, label: 'حسابي', icon: User },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative min-h-[48px] flex flex-col items-center justify-center gap-1 rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D98A2B] ${
                  isActive ? 'text-[#D98A2B]' : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                <div className="relative">
                  <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
                  {typeof tab.badge === 'number' && tab.badge > 0 && (
                    <span className="absolute -top-1.5 -left-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#D98A2B] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {tab.badge}
                    </span>
                  )}
                </div>
                <span className={`text-[11px] whitespace-nowrap ${isActive ? 'font-bold' : 'font-medium'}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Detail Bottom Sheet / Modal */}
      {selectedDetail && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={() => setSelectedDetail(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full md:max-w-lg bg-white rounded-t-3xl md:rounded-3xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden"
          >
            <div className="pt-3 pb-2 px-5 flex items-center justify-between border-b border-stone-100 shrink-0">
              <div className="w-10 h-1.5 rounded-full bg-stone-300 md:hidden mx-auto absolute left-1/2 -translate-x-1/2 top-2.5" />
              <span className="text-xs font-bold text-stone-500">
                {selectedDetail.kind === 'equipment' ? 'تفاصيل كراء العتاد' : 'بطاقة الحرفي'}
              </span>
              <button
                type="button"
                onClick={() => setSelectedDetail(null)}
                aria-label="إغلاق النافذة"
                className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto p-5 space-y-5">
              {selectedDetail.kind === 'equipment' ? (
                <>
                  <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-stone-100">
                    {!failedImages[selectedDetail.data.id] ? (
                      <img
                        src={selectedDetail.data.image}
                        alt={selectedDetail.data.nameAr}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [selectedDetail.data.id]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-amber-50 text-stone-600">
                        <Wrench className="w-10 h-10 text-[#D98A2B] mb-2" />
                        <span className="font-bold">{selectedDetail.data.nameAr}</span>
                      </div>
                    )}
                    <div className="absolute bottom-3 left-3 bg-[#D98A2B] text-white px-3.5 py-1.5 rounded-xl text-sm font-bold tabular-nums shadow-sm">
                      {selectedDetail.data.pricePerDay.toLocaleString('en-US')} دج/اليوم
                    </div>
                  </div>

                  <div>
                    <h2 className="font-display font-extrabold text-xl text-stone-900">
                      {selectedDetail.data.nameAr}
                    </h2>
                    <p className="text-xs text-stone-500 font-medium mt-0.5" dir="ltr">
                      {selectedDetail.data.nameFr}
                    </p>
                    <div className="mt-2 flex items-center flex-wrap gap-2 text-xs text-stone-600">
                      <span className="inline-flex items-center gap-1 font-semibold">
                        <MapPin className="w-3.5 h-3.5 text-[#D98A2B]" />
                        {selectedDetail.data.municipality}
                      </span>
                      <span aria-hidden="true" className="text-stone-300">
                        ·
                      </span>
                      <span>{selectedDetail.data.ownerName}</span>
                    </div>
                  </div>

                  <p className="text-sm text-stone-700 leading-relaxed">
                    {selectedDetail.data.description}
                  </p>

                  <div className="bg-stone-50 rounded-2xl p-4 space-y-2 border border-stone-100">
                    <h3 className="text-xs font-bold text-stone-800">المواصفات الفنية</h3>
                    <ul className="space-y-1.5">
                      {selectedDetail.data.specs.map((spec) => (
                        <li key={spec} className="text-xs text-stone-600 flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-[#D98A2B] shrink-0" />
                          <span>{spec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-center justify-between gap-4 bg-amber-50/70 border border-amber-200/70 rounded-2xl p-3.5">
                    <div>
                      <span className="text-xs font-bold text-stone-800 block">مدة الكراء (أيام)</span>
                      <span className="text-xs text-[#A86212] font-bold tabular-nums">
                        المجموع:{' '}
                        {(selectedDetail.data.pricePerDay * rentalDays).toLocaleString('en-US')} دج
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setRentalDays((d) => Math.max(1, d - 1))}
                        className="w-9 h-9 rounded-xl bg-white border border-stone-200 font-bold text-stone-800 cursor-pointer"
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-bold text-sm tabular-nums">
                        {rentalDays}
                      </span>
                      <button
                        type="button"
                        onClick={() => setRentalDays((d) => d + 1)}
                        className="w-9 h-9 rounded-xl bg-white border border-stone-200 font-bold text-stone-800 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 text-[#B86E16] flex items-center justify-center font-display font-extrabold text-xl shrink-0">
                      {selectedDetail.data.initials}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h2 className="font-display font-extrabold text-xl text-stone-900">
                          {selectedDetail.data.name}
                        </h2>
                        {selectedDetail.data.verified && (
                          <ShieldCheck className="w-4 h-4 text-[#D98A2B]" />
                        )}
                      </div>
                      <div className="mt-1 flex items-center flex-wrap gap-2 text-xs text-stone-600">
                        <span className="font-bold text-stone-800">
                          {selectedDetail.data.specialty}
                        </span>
                        <span aria-hidden="true" className="text-stone-300">
                          ·
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#D98A2B]" />
                          {selectedDetail.data.municipality}
                        </span>
                        <span aria-hidden="true" className="text-stone-300">
                          ·
                        </span>
                        <span className="inline-flex items-center gap-1 font-bold text-stone-800 tabular-nums">
                          <Star className="w-3.5 h-3.5 fill-[#D98A2B] text-[#D98A2B]" />
                          {selectedDetail.data.rating.toFixed(1)} ({selectedDetail.data.reviewsCount})
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="bg-stone-50 rounded-2xl p-3.5 border border-stone-100">
                      <span className="text-stone-500 block">الخبرة الميدانية</span>
                      <span className="font-bold text-stone-900 text-sm mt-0.5 block tabular-nums">
                        {selectedDetail.data.experienceYears} سنة
                      </span>
                    </div>
                    <div className="bg-stone-50 rounded-2xl p-3.5 border border-stone-100">
                      <span className="text-stone-500 block">التسعيرة التقريبية</span>
                      <span className="font-bold text-[#B86E16] text-sm mt-0.5 block tabular-nums">
                        {selectedDetail.data.dailyRateHint}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-stone-700 leading-relaxed">
                    {selectedDetail.data.bio}
                  </p>

                  <div className="bg-stone-50 rounded-2xl p-4 space-y-2 border border-stone-100">
                    <h3 className="text-xs font-bold text-stone-800">الخدمات المقدمة</h3>
                    <ul className="space-y-1.5">
                      {selectedDetail.data.services.map((srv) => (
                        <li key={srv} className="text-xs text-stone-600 flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-[#D98A2B] shrink-0" />
                          <span>{srv}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              )}

              <div>
                <label htmlFor="order-notes" className="block text-xs font-bold text-stone-700 mb-1.5">
                  ملاحظة أو عنوان الورشة (اختياري)
                </label>
                <input
                  id="order-notes"
                  type="text"
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder="مثلاً: حي المعمورة، التوصيل على الساعة 8 صباحاً"
                  className="w-full min-h-[42px] px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#D98A2B]"
                />
              </div>
            </div>

            <div className="p-4 border-t border-stone-100 bg-white space-y-2.5 shrink-0">
              {justAddedOrderId ? (
                <div className="flex items-center justify-between gap-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl px-4 py-2.5 text-xs font-bold">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    تمت الإضافة لقائمة الطلبات بنجاح
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDetail(null);
                      setActiveTab('orders');
                    }}
                    className="underline cursor-pointer"
                  >
                    عرض الطلبات
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleAddOrderFromDetail}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#D98A2B] hover:bg-[#C2781F] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  إضافة الطلب لقائمة الطلبات
                </button>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={formatWhatsAppUrl(
                    selectedDetail.data.phone,
                    selectedDetail.kind === 'equipment'
                      ? `السلام عليكم، أريد كراء ${selectedDetail.data.nameAr} (${selectedDetail.data.municipality}) لمدة ${rentalDays} يوم عبر تطبيق تعاون.`
                      : `السلام عليكم ${selectedDetail.data.name}، أرغب في الاستفسار عن خدمة ${selectedDetail.data.specialty} في ${selectedDetail.data.municipality} عبر تطبيق تعاون.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[46px] px-3 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1FB858] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  اطلب عبر واتساب
                </a>

                <a
                  href={`tel:${selectedDetail.data.phone}`}
                  className="min-h-[46px] px-3 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  اتصال مباشر
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Request Modal (Triggered from Banner CTA or Orders Tab) */}
      {quickRequestOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={() => setQuickRequestOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full md:max-w-md bg-white rounded-t-3xl md:rounded-3xl shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#D98A2B]" />
                <h2 className="font-display font-bold text-base text-stone-900">
                  طلب عتاد أو حرفي الآن
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setQuickRequestOpen(false)}
                aria-label="إغلاق"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleQuickOrderSubmit} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-2 p-1 bg-stone-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => setQuickType('equipment')}
                  className={`min-h-[40px] rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    quickType === 'equipment'
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-600'
                  }`}
                >
                  كراء عتاد بناء
                </button>
                <button
                  type="button"
                  onClick={() => setQuickType('craftsman')}
                  className={`min-h-[40px] rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    quickType === 'craftsman'
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-600'
                  }`}
                >
                  طلب حرفي
                </button>
              </div>

              <div>
                <label htmlFor="quick-title" className="block text-xs font-bold text-stone-700 mb-1.5">
                  {quickType === 'equipment' ? 'اسم العتاد المطلوب' : 'التخصص أو العمل المطلوب'}
                </label>
                <input
                  id="quick-title"
                  type="text"
                  required
                  value={quickTitle}
                  onChange={(e) => setQuickTitle(e.target.value)}
                  placeholder={
                    quickType === 'equipment'
                      ? 'مثلاً: خلاطة إسمنت أو سقالة 4 أمتار'
                      : 'مثلاً: رصّاص لتصليح شبكة المياه'
                  }
                  className="w-full min-h-[44px] px-3.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#D98A2B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="quick-city" className="block text-xs font-bold text-stone-700 mb-1.5">
                    البلدية
                  </label>
                  <select
                    id="quick-city"
                    value={quickMunicipality}
                    onChange={(e) =>
                      setQuickMunicipality(e.target.value as Exclude<Municipality, 'الكل'>)
                    }
                    className="w-full min-h-[44px] px-3 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#D98A2B]"
                  >
                    {MUNICIPALITIES.filter((c) => c !== 'الكل').map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="quick-days" className="block text-xs font-bold text-stone-700 mb-1.5">
                    المدة التقديرية (أيام)
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-stone-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="quick-days"
                      type="number"
                      min={1}
                      max={60}
                      value={quickDays}
                      onChange={(e) => setQuickDays(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full min-h-[44px] pr-9 pl-3 bg-stone-50 border border-stone-200 rounded-xl text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#D98A2B]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="quick-notes" className="block text-xs font-bold text-stone-700 mb-1.5">
                  تفاصيل إضافية (اختياري)
                </label>
                <textarea
                  id="quick-notes"
                  rows={2}
                  value={quickNotes}
                  onChange={(e) => setQuickNotes(e.target.value)}
                  placeholder="الحي، الموعد المناسب، أو أي متطلبات خاصة..."
                  className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#D98A2B]"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[46px] rounded-xl bg-[#D98A2B] hover:bg-[#C2781F] text-white text-sm font-bold transition-colors cursor-pointer"
              >
                حفظ وإرسال لقائمة الطلبات
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
