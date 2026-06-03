import { useState, useEffect, useRef } from "react";

// ─── FAKE DB ────────────────────────────────────────────────────────────────
const DB = {
  users: [
    { id: 1, name: "Адилет Сейтов", email: "adilet@edu.kz", role: "student", avatar: "АС", plan: "business", joined: "2024-01-15", courses: [1, 3, 4], spent: 74700 },
    { id: 2, name: "Диана Ахметова", email: "diana@edu.kz", role: "instructor", avatar: "ДА", plan: "business", joined: "2023-11-02", courses: [2], spent: 0 },
    { id: 3, name: "Марат Сейткали", email: "marat@edu.kz", role: "student", avatar: "МС", plan: "starter", joined: "2024-02-20", courses: [1, 2], spent: 49800 },
    { id: 4, name: "Admin", email: "admin@edusell.kz", role: "admin", avatar: "AD", plan: "corp", joined: "2023-01-01", courses: [], spent: 0 },
  ],
  courses: [
    { id: 1, title: "Python с нуля до профи", instructor: "Алибек Дюсенов", instructorId: 2, category: "Программирование", price: 29900, students: 1240, lessons: 48, rating: 4.9, emoji: "🐍", color: "#3B82F6", revenue: 37076000, published: true },
    { id: 2, title: "UI/UX Дизайн: от идеи к продукту", instructor: "Диана Ахметова", instructorId: 2, category: "Дизайн", price: 24900, students: 876, lessons: 36, rating: 4.8, emoji: "🎨", color: "#EC4899", revenue: 21812400, published: true },
    { id: 3, title: "Бизнес-аналитика и Excel", instructor: "Марат Сейткали", instructorId: 3, category: "Бизнес", price: 19900, students: 2100, lessons: 30, rating: 4.7, emoji: "📊", color: "#10B981", revenue: 41790000, published: true },
    { id: 4, title: "React & Next.js: Полный курс", instructor: "Темир Жаксыбеков", instructorId: 3, category: "Программирование", price: 39900, students: 389, lessons: 72, rating: 5.0, emoji: "⚛️", color: "#6366F1", revenue: 15512100, published: true },
    { id: 5, title: "SMM и контент-маркетинг", instructor: "Айгерим Нурова", instructorId: 2, category: "Маркетинг", price: 14900, students: 3200, lessons: 24, rating: 4.6, emoji: "📱", color: "#EF4444", revenue: 47680000, published: false },
  ],
  revenue: [4200000, 5800000, 7100000, 6400000, 8900000, 11200000, 9800000, 12400000, 10600000, 14800000, 13200000, 16400000],
  months: ["Янв","Фев","Мар","Апр","Май","Июн","Июл","Авг","Сен","Окт","Ноя","Дек"],
  recentOrders: [
    { id: "#ORD-4821", user: "Адилет С.", course: "Python с нуля до профи", amount: 29900, status: "paid", date: "сегодня" },
    { id: "#ORD-4820", user: "Камила Р.", course: "UI/UX Дизайн", amount: 24900, status: "paid", date: "сегодня" },
    { id: "#ORD-4819", user: "Темир Б.", course: "React & Next.js", amount: 39900, status: "pending", date: "вчера" },
    { id: "#ORD-4818", user: "Айнур М.", course: "Бизнес-аналитика", amount: 19900, status: "paid", date: "вчера" },
    { id: "#ORD-4817", user: "Дамир К.", course: "Python с нуля", amount: 29900, status: "refund", date: "2 дня назад" },
  ],
};

const PLANS = [
  { id: "starter", name: "Старт", price: 9900, color: "#6366F1", students: 50, courses: 10, features: ["50 студентов", "10 курсов", "Базовая аналитика", "Email поддержка"] },
  { id: "business", name: "Бизнес", price: 24900, color: "#F59E0B", students: 500, courses: -1, popular: true, features: ["500 студентов", "∞ курсов", "Расширенная аналитика", "Брендинг", "Приоритет поддержка"] },
  { id: "corp", name: "Корпорация", price: 59900, color: "#10B981", students: -1, courses: -1, features: ["∞ студентов", "White-label", "API интеграция", "Dedicated менеджер", "SLA 99.9%"] },
];

// ─── ICONS ───────────────────────────────────────────────────────────────────
const Icon = {
  dash: "▦", courses: "▤", students: "◉", revenue: "◈", settings: "◎",
  orders: "▣", analytics: "◆", logout: "→", bell: "◐", search: "⌕",
  plus: "+", edit: "✎", trash: "✕", eye: "◎", check: "✓", warn: "⚠",
  up: "↑", down: "↓", star: "★", lock: "⊘", ai: "✦",
};

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const fmt = (n) => n >= 1000000 ? (n/1000000).toFixed(1)+"M" : n >= 1000 ? (n/1000).toFixed(0)+"K" : n;
const fmtMoney = (n) => n.toLocaleString("ru") + " ₸";

// ─── MINI CHART ──────────────────────────────────────────────────────────────
function SparkLine({ data, color = "#F59E0B", height = 48 }) {
  const max = Math.max(...data), min = Math.min(...data);
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * 200;
    const y = height - ((v - min) / (max - min || 1)) * (height - 8) - 4;
    return `${x},${y}`;
  }).join(" ");
  return (
    <svg width="100%" viewBox={`0 0 200 ${height}`} preserveAspectRatio="none" style={{ display: "block" }}>
      <defs>
        <linearGradient id={`g${color.replace("#","")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,${height} ${pts} 200,${height}`} fill={`url(#g${color.replace("#","")})`} />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ─── BAR CHART ───────────────────────────────────────────────────────────────
function BarChart({ data, labels, color = "#F59E0B" }) {
  const max = Math.max(...data);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: "6px", height: "120px", width: "100%" }}>
      {data.map((v, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", height: "100%" }}>
          <div style={{ flex: 1, display: "flex", alignItems: "flex-end", width: "100%" }}>
            <div style={{
              width: "100%", height: `${(v / max) * 100}%`, minHeight: "4px",
              background: i === data.length - 1 ? color : color + "60",
              borderRadius: "4px 4px 0 0", transition: "height 0.5s ease",
            }} />
          </div>
          <div style={{ fontSize: "9px", color: "#888", whiteSpace: "nowrap" }}>{labels[i]}</div>
        </div>
      ))}
    </div>
  );
}

// ─── MAIN APP ────────────────────────────────────────────────────────────────
export default function EduSellSaaS() {
  const [screen, setScreen] = useState("landing");
  const [authMode, setAuthMode] = useState("login");
  const [currentUser, setCurrentUser] = useState(null);
  const [adminTab, setAdminTab] = useState("dashboard");
  const [toast, setToast] = useState(null);
  const [modal, setModal] = useState(null);
  const [courseView, setCourseView] = useState(null);
  const [catalogTab, setCatalogTab] = useState("all");
  const [form, setForm] = useState({ email: "", password: "", name: "" });
  const [aiMsg, setAiMsg] = useState("");
  const [aiChat, setAiChat] = useState([{ role: "ai", text: "Привет! Я AI-ассистент EduSell. Спроси меня что угодно о платформе, курсах или обучении 🎓" }]);
  const [aiLoading, setAiLoading] = useState(false);
  const [courses, setCourses] = useState(DB.courses);
  const [users] = useState(DB.users);
  const [notifOpen, setNotifOpen] = useState(false);
  const [appTab, setAppTab] = useState("home");
  const chatRef = useRef(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [aiChat]);

  const login = () => {
    const user = DB.users.find(u => u.email === form.email);
    if (!user) return showToast("Пользователь не найден", "error");
    if (form.password !== "1234") return showToast("Неверный пароль", "error");
    setCurrentUser(user);
    setScreen(user.role === "admin" ? "admin" : "app");
    showToast(`Добро пожаловать, ${user.name.split(" ")[0]}! 👋`);
  };

  const register = () => {
    if (!form.name || !form.email) return showToast("Заполни все поля", "error");
    const newUser = { id: Date.now(), name: form.name, email: form.email, role: "student", avatar: form.name.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase(), plan: "starter", joined: new Date().toISOString().split("T")[0], courses: [], spent: 0 };
    setCurrentUser(newUser);
    setScreen("app");
    showToast(`Аккаунт создан! Добро пожаловать, ${form.name.split(" ")[0]} 🎉`);
  };

  const sendAI = async () => {
    if (!aiMsg.trim() || aiLoading) return;
    const userMsg = aiMsg;
    setAiMsg("");
    setAiChat(c => [...c, { role: "user", text: userMsg }]);
    setAiLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: "Ты AI-ассистент учебной платформы EduSell. Платформа продаёт онлайн-курсы в Казахстане. Отвечай коротко, дружелюбно, на русском языке. Помогай с выбором курсов, вопросами об обучении, и функциях платформы.",
          messages: [{ role: "user", content: userMsg }],
        }),
      });
      const data = await res.json();
      const text = data.content?.[0]?.text || "Извини, не смог ответить.";
      setAiChat(c => [...c, { role: "ai", text }]);
    } catch {
      setAiChat(c => [...c, { role: "ai", text: "Ошибка соединения. Попробуй ещё раз." }]);
    }
    setAiLoading(false);
  };

  const enrollCourse = (course) => {
    if (!currentUser) return setScreen("auth");
    if (currentUser.courses?.includes(course.id)) return showToast("Вы уже записаны на этот курс");
    setCurrentUser(u => ({ ...u, courses: [...(u.courses||[]), course.id] }));
    showToast(`✅ Записались на «${course.title}»!`);
  };

  const togglePublish = (id) => {
    setCourses(cs => cs.map(c => c.id === id ? { ...c, published: !c.published } : c));
    showToast("Статус курса обновлён");
  };

  const totalRevenue = DB.revenue.reduce((a, b) => a + b, 0);
  const totalStudents = DB.users.filter(u => u.role === "student").length;
  const myCourses = courses.filter(c => currentUser?.courses?.includes(c.id));

  // ── STYLES ──
  const S = {
    page: { minHeight: "100vh", fontFamily: "'DM Sans', system-ui, sans-serif", background: "#0D0D0F", color: "#E8E6E1" },
    card: { background: "#17171A", border: "1px solid #2A2A30", borderRadius: "14px" },
    btn: (bg, color="#fff") => ({ background: bg, color, border: "none", borderRadius: "10px", cursor: "pointer", fontFamily: "inherit", transition: "all 0.18s", fontWeight: 600 }),
    input: { background: "#1F1F24", border: "1px solid #2A2A30", borderRadius: "10px", color: "#E8E6E1", fontFamily: "inherit", outline: "none", padding: "12px 16px", fontSize: "15px", width: "100%", boxSizing: "border-box" },
    badge: (color) => ({ background: color + "22", color, padding: "3px 10px", borderRadius: "50px", fontSize: "12px", fontWeight: 600 }),
  };

  // ══════════════════════════════════════════════════════════════════
  // LANDING
  // ══════════════════════════════════════════════════════════════════
  if (screen === "landing") return (
    <div style={{ ...S.page, overflowX: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Syne:wght@700;800&display=swap');
        * { box-sizing: border-box; }
        .hov:hover { opacity: 0.82; transform: translateY(-1px); }
        .hov { transition: all 0.18s; }
        .card-hov:hover { border-color: #F59E0B !important; transform: translateY(-3px); }
        .card-hov { transition: all 0.22s; }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        .fade-up { animation: fadeUp 0.6s ease forwards; }
      `}</style>

      {/* Nav */}
      <nav style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 32px", height: "68px", borderBottom: "1px solid #1E1E24", position: "sticky", top: 0, background: "rgba(13,13,15,0.92)", backdropFilter: "blur(16px)", zIndex: 100 }}>
        <div style={{ fontFamily: "'Syne', sans-serif", fontSize: "22px", fontWeight: 800, color: "#F59E0B", letterSpacing: "-0.5px" }}>EduSell</div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button className="hov" onClick={() => { setAuthMode("login"); setScreen("auth"); }} style={{ ...S.btn("transparent", "#888"), padding: "10px 20px", border: "1px solid #2A2A30" }}>Войти</button>
          <button className="hov" onClick={() => { setAuthMode("register"); setScreen("auth"); }} style={{ ...S.btn("#F59E0B"), padding: "10px 20px" }}>Начать бесплатно</button>
        </div>
      </nav>

      {/* Hero */}
      <div style={{ padding: "100px 32px 80px", textAlign: "center", position: "relative", maxWidth: "900px", margin: "0 auto" }} className="fade-up">
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: "600px", height: "400px", background: "radial-gradient(ellipse, rgba(245,158,11,0.12) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#1F1F24", border: "1px solid #2A2A30", padding: "6px 16px", borderRadius: "50px", fontSize: "13px", color: "#F59E0B", marginBottom: "32px" }}>
          <span>✦</span> AI-powered учебная платформа
        </div>
        <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: "clamp(40px,7vw,80px)", fontWeight: 800, lineHeight: 1.05, marginBottom: "24px", letterSpacing: "-2px" }}>
          Продавай знания.<br />
          <span style={{ color: "#F59E0B" }}>Зарабатывай миллионы.</span>
        </h1>
        <p style={{ fontSize: "18px", color: "#888", lineHeight: 1.7, marginBottom: "40px", maxWidth: "560px", margin: "0 auto 40px" }}>
          Готовая SaaS-платформа для онлайн-школ. Курсы, студенты, платежи, аналитика и AI-ассистент — всё в одном.
        </p>
        <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
          <button className="hov" onClick={() => { setAuthMode("register"); setScreen("auth"); }} style={{ ...S.btn("#F59E0B"), padding: "16px 40px", fontSize: "16px" }}>Запустить платформу →</button>
          <button className="hov" onClick={() => { setCurrentUser(DB.users[3]); setScreen("admin"); }} style={{ ...S.btn("transparent", "#E8E6E1"), padding: "16px 40px", fontSize: "16px", border: "1px solid #2A2A30" }}>Демо-режим (Admin)</button>
        </div>
        <div style={{ fontSize: "13px", color: "#555", marginTop: "16px" }}>14 дней бесплатно · Без карты · Отмена в любой момент</div>
      </div>

      {/* Stats */}
      <div style={{ display: "flex", justifyContent: "center", gap: "0", borderTop: "1px solid #1E1E24", borderBottom: "1px solid #1E1E24", margin: "0 0 80px" }}>
        {[["12,400+","Студентов"],["₸164M","Выручка партнёров"],["87%","Завершаемость"],["34","Инструктора"]].map(([v,l],i) => (
          <div key={l} style={{ flex: 1, padding: "32px", textAlign: "center", borderRight: i < 3 ? "1px solid #1E1E24" : "none" }}>
            <div style={{ fontFamily: "'Syne', sans-serif", fontSize: "32px", fontWeight: 800, color: "#F59E0B" }}>{v}</div>
            <div style={{ color: "#666", fontSize: "13px", marginTop: "4px" }}>{l}</div>
          </div>
        ))}
      </div>

      {/* Features */}
      <div style={{ maxWidth: "1000px", margin: "0 auto 80px", padding: "0 32px" }}>
        <div style={{ textAlign: "center", marginBottom: "48px" }}>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "36px", fontWeight: 800, marginBottom: "12px" }}>Всё для роста вашей школы</h2>
          <p style={{ color: "#666" }}>Один продукт — весь стек для онлайн-образования</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px" }}>
          {[
            ["🎬","Видео-платформа","Загрузка, стриминг, субтитры, управление доступом к урокам"],
            ["🤖","AI-ассистент","ChatGPT-подобный бот встроен прямо в платформу для каждого студента"],
            ["💳","Приём платежей","Kaspi Pay, карты, рассрочка. Автоматические чеки и налоги"],
            ["📊","Аналитика","Дашборд с выручкой, активностью студентов и воронкой продаж"],
            ["🏆","Сертификаты","Автоматическая генерация PDF-сертификатов при завершении курса"],
            ["🎨","White-label","Свой домен, логотип, цвета. Клиенты не знают об EduSell"],
          ].map(([icon,title,desc]) => (
            <div key={title} className="card-hov" style={{ ...S.card, padding: "24px" }}>
              <div style={{ fontSize: "28px", marginBottom: "12px" }}>{icon}</div>
              <div style={{ fontWeight: 700, marginBottom: "8px", fontSize: "15px" }}>{title}</div>
              <div style={{ color: "#666", fontSize: "13px", lineHeight: 1.6 }}>{desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Pricing */}
      <div style={{ maxWidth: "900px", margin: "0 auto 80px", padding: "0 32px" }}>
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "36px", fontWeight: 800, marginBottom: "8px" }}>Прозрачные тарифы</h2>
          <p style={{ color: "#666" }}>Начни бесплатно, расти без ограничений</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "16px" }}>
          {PLANS.map(plan => (
            <div key={plan.id} className="card-hov" style={{ ...S.card, padding: "28px", border: plan.popular ? `2px solid ${plan.color}` : "1px solid #2A2A30", position: "relative" }}>
              {plan.popular && <div style={{ position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)", background: plan.color, color: "#000", padding: "3px 16px", borderRadius: "50px", fontSize: "11px", fontWeight: 700, whiteSpace: "nowrap" }}>✦ POPULAR</div>}
              <div style={{ color: plan.color, fontWeight: 700, fontSize: "13px", letterSpacing: "1px", marginBottom: "8px" }}>{plan.name.toUpperCase()}</div>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: "36px", fontWeight: 800, marginBottom: "4px" }}>{plan.price.toLocaleString()} ₸</div>
              <div style={{ color: "#555", fontSize: "13px", marginBottom: "24px" }}>в месяц</div>
              {plan.features.map(f => <div key={f} style={{ display: "flex", gap: "8px", color: "#888", fontSize: "13px", padding: "6px 0", borderBottom: "1px solid #1E1E24" }}><span style={{ color: plan.color }}>✓</span>{f}</div>)}
              <button className="hov" onClick={() => { setAuthMode("register"); setScreen("auth"); }} style={{ ...S.btn(plan.popular ? plan.color : "#1F1F24", plan.popular ? "#000" : "#E8E6E1"), width: "100%", padding: "12px", marginTop: "20px", border: plan.popular ? "none" : "1px solid #2A2A30" }}>
                Начать бесплатно
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div style={{ textAlign: "center", padding: "32px", borderTop: "1px solid #1E1E24", color: "#444", fontSize: "13px" }}>
        © 2025 EduSell · Алматы, Казахстан · <span style={{ color: "#F59E0B" }}>support@edusell.kz</span>
      </div>
    </div>
  );

  // ══════════════════════════════════════════════════════════════════
  // AUTH
  // ══════════════════════════════════════════════════════════════════
  if (screen === "auth") return (
    <div style={{ ...S.page, display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600;700&family=Syne:wght@800&display=swap'); * { box-sizing: border-box; } .hov:hover{opacity:0.82;transform:translateY(-1px)} .hov{transition:all 0.18s} input:focus{border-color:#F59E0B !important}`}</style>
      <div style={{ width: "100%", maxWidth: "420px", padding: "24px" }}>
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <div style={{ fontFamily: "'Syne',sans-serif", fontSize: "28px", fontWeight: 800, color: "#F59E0B", marginBottom: "8px" }}>EduSell</div>
          <div style={{ color: "#666", fontSize: "15px" }}>{authMode === "login" ? "Войди в свой аккаунт" : "Создай аккаунт бесплатно"}</div>
        </div>
        <div style={{ ...S.card, padding: "32px" }}>
          {authMode === "register" && (
            <div style={{ marginBottom: "16px" }}>
              <div style={{ color: "#888", fontSize: "13px", marginBottom: "8px" }}>Полное имя</div>
              <input style={S.input} placeholder="Адилет Сейтов" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
          )}
          <div style={{ marginBottom: "16px" }}>
            <div style={{ color: "#888", fontSize: "13px", marginBottom: "8px" }}>Email</div>
            <input style={S.input} placeholder="email@example.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          </div>
          <div style={{ marginBottom: "24px" }}>
            <div style={{ color: "#888", fontSize: "13px", marginBottom: "8px" }}>Пароль</div>
            <input style={S.input} type="password" placeholder="••••••••" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} onKeyDown={e => e.key === "Enter" && (authMode === "login" ? login() : register())} />
          </div>
          <button className="hov" onClick={authMode === "login" ? login : register} style={{ ...S.btn("#F59E0B", "#000"), width: "100%", padding: "14px", fontSize: "15px" }}>
            {authMode === "login" ? "Войти" : "Создать аккаунт"} →
          </button>
          <div style={{ textAlign: "center", marginTop: "20px", color: "#555", fontSize: "13px" }}>
            {authMode === "login" ? "Нет аккаунта? " : "Уже есть аккаунт? "}
            <span style={{ color: "#F59E0B", cursor: "pointer" }} onClick={() => setAuthMode(authMode === "login" ? "register" : "login")}>
              {authMode === "login" ? "Зарегистрироваться" : "Войти"}
            </span>
          </div>
        </div>
        {authMode === "login" && (
          <div style={{ marginTop: "16px", ...S.card, padding: "16px", fontSize: "12px", color: "#666" }}>
            <div style={{ marginBottom: "6px", color: "#F59E0B", fontWeight: 600 }}>Демо аккаунты (пароль: 1234)</div>
            {DB.users.map(u => <div key={u.id} style={{ cursor: "pointer", padding: "3px 0" }} onClick={() => setForm({ email: u.email, password: "1234", name: "" })}>
              <span style={{ color: "#E8E6E1" }}>{u.name}</span> — <span style={{ color: "#555" }}>{u.email}</span> ({u.role})
            </div>)}
          </div>
        )}
        <div style={{ textAlign: "center", marginTop: "16px" }}>
          <span style={{ color: "#555", fontSize: "13px", cursor: "pointer" }} onClick={() => setScreen("landing")}>← На главную</span>
        </div>
      </div>
      {toast && <div style={{ position: "fixed", top: 24, right: 24, background: toast.type === "error" ? "#EF4444" : "#10B981", color: "#fff", padding: "12px 20px", borderRadius: "10px", fontSize: "14px", fontWeight: 600, zIndex: 9999 }}>{toast.msg}</div>}
    </div>
  );

  // ══════════════════════════════════════════════════════════════════
  // ADMIN PANEL
  // ══════════════════════════════════════════════════════════════════
  if (screen === "admin") {
    const adminNavItems = [
      { id: "dashboard", label: "Дашборд", icon: "▦" },
      { id: "courses", label: "Курсы", icon: "▤" },
      { id: "students", label: "Студенты", icon: "◉" },
      { id: "orders", label: "Заказы", icon: "▣" },
      { id: "analytics", label: "Аналитика", icon: "◆" },
      { id: "ai", label: "AI Ассистент", icon: "✦" },
      { id: "settings", label: "Настройки", icon: "◎" },
    ];
    return (
      <div style={{ ...S.page, display: "flex", minHeight: "100vh" }}>
        <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Syne:wght@700;800&display=swap'); * { box-sizing: border-box; } .nav-item:hover{background:#1F1F24 !important} .hov:hover{opacity:0.8;transform:translateY(-1px)} .hov{transition:all 0.15s} .row-hov:hover{background:#1F1F24 !important} .row-hov{transition:background 0.15s} input:focus{border-color:#F59E0B !important; outline:none}`}</style>

        {/* Sidebar */}
        <div style={{ width: "220px", flexShrink: 0, background: "#0D0D0F", borderRight: "1px solid #1E1E24", display: "flex", flexDirection: "column", position: "sticky", top: 0, height: "100vh" }}>
          <div style={{ padding: "24px 20px 16px", borderBottom: "1px solid #1E1E24" }}>
            <div style={{ fontFamily: "'Syne',sans-serif", fontSize: "20px", fontWeight: 800, color: "#F59E0B" }}>EduSell</div>
            <div style={{ fontSize: "11px", color: "#444", marginTop: "2px" }}>Admin Panel</div>
          </div>
          <div style={{ padding: "12px 10px", flex: 1 }}>
            {adminNavItems.map(item => (
              <div key={item.id} className="nav-item" onClick={() => setAdminTab(item.id)} style={{
                display: "flex", alignItems: "center", gap: "10px", padding: "10px 12px", borderRadius: "8px", cursor: "pointer", marginBottom: "2px",
                background: adminTab === item.id ? "#1F1F24" : "transparent",
                color: adminTab === item.id ? "#F59E0B" : "#666",
                fontSize: "14px", fontWeight: adminTab === item.id ? 600 : 400,
                borderLeft: adminTab === item.id ? "2px solid #F59E0B" : "2px solid transparent",
              }}>
                <span style={{ fontSize: "16px" }}>{item.icon}</span>{item.label}
              </div>
            ))}
          </div>
          <div style={{ padding: "16px 10px", borderTop: "1px solid #1E1E24" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 12px" }}>
              <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "#F59E0B", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: 700, color: "#000", flexShrink: 0 }}>AD</div>
              <div>
                <div style={{ fontSize: "13px", fontWeight: 600, color: "#E8E6E1" }}>Admin</div>
                <div style={{ fontSize: "11px", color: "#555" }}>Супер-админ</div>
              </div>
            </div>
            <div className="nav-item" onClick={() => setScreen("landing")} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px 12px", borderRadius: "8px", cursor: "pointer", color: "#555", fontSize: "13px" }}>
              <span>→</span> Выйти
            </div>
          </div>
        </div>

        {/* Main */}
        <div style={{ flex: 1, overflow: "auto" }}>
          {/* Topbar */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 28px", borderBottom: "1px solid #1E1E24", background: "#0D0D0F", position: "sticky", top: 0, zIndex: 50 }}>
            <div style={{ fontSize: "18px", fontWeight: 700, fontFamily: "'Syne',sans-serif" }}>
              {adminNavItems.find(i => i.id === adminTab)?.label}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ position: "relative" }}>
                <button onClick={() => setNotifOpen(o => !o)} style={{ ...S.btn("#1F1F24"), padding: "8px 12px", fontSize: "16px", position: "relative" }}>
                  🔔 <span style={{ position: "absolute", top: 4, right: 4, width: 8, height: 8, background: "#EF4444", borderRadius: "50%", display: "block" }} />
                </button>
                {notifOpen && (
                  <div style={{ position: "absolute", right: 0, top: "110%", ...S.card, width: "280px", zIndex: 200, padding: "16px" }}>
                    <div style={{ fontWeight: 700, marginBottom: "12px", fontSize: "14px" }}>Уведомления</div>
                    {["🆕 Новый студент: Камила Рахимова", "💳 Оплата #ORD-4821 получена", "⚠️ Курс «SMM» ожидает проверки", "🏆 1000-й студент на Python!"].map(n => (
                      <div key={n} style={{ fontSize: "12px", color: "#888", padding: "8px 0", borderBottom: "1px solid #1E1E24" }}>{n}</div>
                    ))}
                  </div>
                )}
              </div>
              <button className="hov" onClick={() => setScreen("app")} style={{ ...S.btn("#1F1F24"), padding: "8px 14px", fontSize: "13px", border: "1px solid #2A2A30" }}>→ Платформа</button>
            </div>
          </div>

          <div style={{ padding: "28px" }}>

            {/* DASHBOARD */}
            {adminTab === "dashboard" && (
              <div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "16px", marginBottom: "24px" }}>
                  {[
                    { label: "Общая выручка", value: fmtMoney(totalRevenue), change: "+23%", icon: "💰", color: "#F59E0B", spark: DB.revenue },
                    { label: "Студентов", value: fmt(DB.users.filter(u=>u.role==="student").length * 1240), change: "+12%", icon: "👥", color: "#3B82F6", spark: [800,950,1100,1050,1300,1240,1400,1380,1500,1620,1740,1900] },
                    { label: "Активных курсов", value: courses.filter(c=>c.published).length, change: "+2", icon: "📚", color: "#10B981", spark: [3,3,4,4,4,5,5,4,5,5,4,4] },
                    { label: "Конверсия", value: "8.4%", change: "+1.2%", icon: "📈", color: "#EC4899", spark: [5,6,6,7,7,8,7,8,8,9,8,8] },
                  ].map(stat => (
                    <div key={stat.label} style={{ ...S.card, padding: "20px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                        <div>
                          <div style={{ fontSize: "12px", color: "#666", marginBottom: "6px" }}>{stat.label}</div>
                          <div style={{ fontFamily: "'Syne',sans-serif", fontSize: "24px", fontWeight: 800, color: "#E8E6E1" }}>{stat.value}</div>
                        </div>
                        <div style={{ fontSize: "24px" }}>{stat.icon}</div>
                      </div>
                      <SparkLine data={stat.spark} color={stat.color} />
                      <div style={{ fontSize: "12px", color: "#10B981", marginTop: "8px" }}>↑ {stat.change} за месяц</div>
                    </div>
                  ))}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "16px", marginBottom: "24px" }}>
                  {/* Revenue Chart */}
                  <div style={{ ...S.card, padding: "24px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
                      <div style={{ fontWeight: 700, fontSize: "15px" }}>Выручка по месяцам</div>
                      <div style={{ fontSize: "12px", color: "#555" }}>2024</div>
                    </div>
                    <BarChart data={DB.revenue} labels={DB.months} color="#F59E0B" />
                  </div>
                  {/* Top courses */}
                  <div style={{ ...S.card, padding: "24px" }}>
                    <div style={{ fontWeight: 700, fontSize: "15px", marginBottom: "16px" }}>Топ курсы</div>
                    {courses.slice(0,4).map((c,i) => (
                      <div key={c.id} style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "14px" }}>
                        <div style={{ width: "28px", height: "28px", background: c.color+"22", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", flexShrink: 0 }}>{c.emoji}</div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: "13px", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.title}</div>
                          <div style={{ fontSize: "11px", color: "#555" }}>{c.students.toLocaleString()} студентов</div>
                        </div>
                        <div style={{ fontSize: "13px", fontWeight: 700, color: "#F59E0B", flexShrink: 0 }}>{fmt(c.revenue)} ₸</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent orders */}
                <div style={{ ...S.card, padding: "24px" }}>
                  <div style={{ fontWeight: 700, fontSize: "15px", marginBottom: "16px" }}>Последние заказы</div>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                    <thead>
                      <tr style={{ color: "#555", borderBottom: "1px solid #1E1E24" }}>
                        {["ID","Студент","Курс","Сумма","Статус","Дата"].map(h => <th key={h} style={{ textAlign: "left", padding: "8px 12px", fontWeight: 500 }}>{h}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {DB.recentOrders.map(o => (
                        <tr key={o.id} className="row-hov" style={{ borderBottom: "1px solid #1E1E24" }}>
                          <td style={{ padding: "12px", color: "#555" }}>{o.id}</td>
                          <td style={{ padding: "12px" }}>{o.user}</td>
                          <td style={{ padding: "12px", color: "#888", maxWidth: "160px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{o.course}</td>
                          <td style={{ padding: "12px", fontWeight: 700, color: "#F59E0B" }}>{o.amount.toLocaleString()} ₸</td>
                          <td style={{ padding: "12px" }}>
                            <span style={{ ...S.badge(o.status==="paid"?"#10B981":o.status==="pending"?"#F59E0B":"#EF4444") }}>
                              {o.status==="paid"?"✓ Оплачен":o.status==="pending"?"⏳ Ожидание":"↩ Возврат"}
                            </span>
                          </td>
                          <td style={{ padding: "12px", color: "#555" }}>{o.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* COURSES */}
            {adminTab === "courses" && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                  <div style={{ color: "#666", fontSize: "14px" }}>{courses.length} курсов в системе</div>
                  <button className="hov" onClick={() => showToast("Форма создания курса")} style={{ ...S.btn("#F59E0B","#000"), padding: "10px 20px", fontSize: "13px" }}>+ Новый курс</button>
                </div>
                <div style={{ ...S.card, overflow: "hidden" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                    <thead>
                      <tr style={{ background: "#1F1F24", color: "#666" }}>
                        {["Курс","Инструктор","Студентов","Выручка","Рейтинг","Статус",""].map(h => <th key={h} style={{ textAlign: "left", padding: "12px 16px", fontWeight: 500 }}>{h}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {courses.map(c => (
                        <tr key={c.id} className="row-hov" style={{ borderBottom: "1px solid #1E1E24" }}>
                          <td style={{ padding: "14px 16px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                              <div style={{ width: "36px", height: "36px", background: c.color+"22", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px" }}>{c.emoji}</div>
                              <div>
                                <div style={{ fontWeight: 600 }}>{c.title}</div>
                                <div style={{ fontSize: "11px", color: "#555" }}>{c.lessons} уроков · {c.category}</div>
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: "14px 16px", color: "#888" }}>{c.instructor}</td>
                          <td style={{ padding: "14px 16px" }}>{c.students.toLocaleString()}</td>
                          <td style={{ padding: "14px 16px", color: "#F59E0B", fontWeight: 700 }}>{fmt(c.revenue)} ₸</td>
                          <td style={{ padding: "14px 16px" }}>⭐ {c.rating}</td>
                          <td style={{ padding: "14px 16px" }}>
                            <span style={S.badge(c.published ? "#10B981" : "#EF4444")}>
                              {c.published ? "✓ Опубликован" : "✕ Черновик"}
                            </span>
                          </td>
                          <td style={{ padding: "14px 16px" }}>
                            <div style={{ display: "flex", gap: "6px" }}>
                              <button onClick={() => togglePublish(c.id)} style={{ ...S.btn("#1F1F24","#888"), padding: "6px 10px", fontSize: "12px", border: "1px solid #2A2A30" }}>
                                {c.published ? "Скрыть" : "Опубликовать"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* STUDENTS */}
            {adminTab === "students" && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
                  <div style={{ color: "#666", fontSize: "14px" }}>{users.length} пользователей</div>
                  <button className="hov" onClick={() => showToast("Приглашение отправлено!")} style={{ ...S.btn("#F59E0B","#000"), padding: "10px 20px", fontSize: "13px" }}>+ Пригласить</button>
                </div>
                <div style={{ ...S.card, overflow: "hidden" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                    <thead>
                      <tr style={{ background: "#1F1F24", color: "#666" }}>
                        {["Пользователь","Email","Роль","Тариф","Курсов","Потрачено","Регистрация"].map(h => <th key={h} style={{ textAlign: "left", padding: "12px 16px", fontWeight: 500 }}>{h}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {users.map(u => (
                        <tr key={u.id} className="row-hov" style={{ borderBottom: "1px solid #1E1E24" }}>
                          <td style={{ padding: "14px 16px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                              <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#F59E0B", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: 700, color: "#000" }}>{u.avatar}</div>
                              <span style={{ fontWeight: 600 }}>{u.name}</span>
                            </div>
                          </td>
                          <td style={{ padding: "14px 16px", color: "#666" }}>{u.email}</td>
                          <td style={{ padding: "14px 16px" }}>
                            <span style={S.badge(u.role==="admin"?"#EF4444":u.role==="instructor"?"#6366F1":"#10B981")}>
                              {u.role==="admin"?"Админ":u.role==="instructor"?"Инструктор":"Студент"}
                            </span>
                          </td>
                          <td style={{ padding: "14px 16px", color: "#888" }}>{PLANS.find(p=>p.id===u.plan)?.name || "—"}</td>
                          <td style={{ padding: "14px 16px" }}>{u.courses.length}</td>
                          <td style={{ padding: "14px 16px", color: "#F59E0B", fontWeight: 700 }}>{u.spent.toLocaleString()} ₸</td>
                          <td style={{ padding: "14px 16px", color: "#555" }}>{u.joined}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ORDERS */}
            {adminTab === "orders" && (
              <div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "16px", marginBottom: "24px" }}>
                  {[
                    { label: "Сегодня", value: "₸ 189,400", sub: "8 заказов", color: "#F59E0B" },
                    { label: "Этот месяц", value: "₸ 16,400,000", sub: "312 заказов", color: "#10B981" },
                    { label: "Возвратов", value: "2.1%", sub: "₸ 344,400", color: "#EF4444" },
                  ].map(s => (
                    <div key={s.label} style={{ ...S.card, padding: "20px" }}>
                      <div style={{ fontSize: "12px", color: "#666", marginBottom: "6px" }}>{s.label}</div>
                      <div style={{ fontFamily: "'Syne',sans-serif", fontSize: "26px", fontWeight: 800, color: s.color }}>{s.value}</div>
                      <div style={{ fontSize: "12px", color: "#555", marginTop: "4px" }}>{s.sub}</div>
                    </div>
                  ))}
                </div>
                <div style={{ ...S.card, overflow: "hidden" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                    <thead>
                      <tr style={{ background: "#1F1F24", color: "#666" }}>
                        {["ID","Студент","Курс","Сумма","Метод","Статус","Дата"].map(h => <th key={h} style={{ textAlign: "left", padding: "12px 16px", fontWeight: 500 }}>{h}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {[...DB.recentOrders, ...DB.recentOrders].map((o, i) => (
                        <tr key={i} className="row-hov" style={{ borderBottom: "1px solid #1E1E24" }}>
                          <td style={{ padding: "12px 16px", color: "#555" }}>#{4821-i}</td>
                          <td style={{ padding: "12px 16px" }}>{o.user}</td>
                          <td style={{ padding: "12px 16px", color: "#888" }}>{o.course}</td>
                          <td style={{ padding: "12px 16px", fontWeight: 700, color: "#F59E0B" }}>{o.amount.toLocaleString()} ₸</td>
                          <td style={{ padding: "12px 16px", color: "#666" }}>{["Kaspi Pay","Visa","Mastercard","Рассрочка"][i%4]}</td>
                          <td style={{ padding: "12px 16px" }}>
                            <span style={S.badge(o.status==="paid"?"#10B981":o.status==="pending"?"#F59E0B":"#EF4444")}>
                              {o.status==="paid"?"✓ Оплачен":o.status==="pending"?"⏳ Ожидание":"↩ Возврат"}
                            </span>
                          </td>
                          <td style={{ padding: "12px 16px", color: "#555" }}>{o.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ANALYTICS */}
            {adminTab === "analytics" && (
              <div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
                  <div style={{ ...S.card, padding: "24px" }}>
                    <div style={{ fontWeight: 700, marginBottom: "16px" }}>Выручка (12 мес.)</div>
                    <BarChart data={DB.revenue} labels={DB.months} color="#F59E0B" />
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: "16px", fontSize: "13px" }}>
                      <span style={{ color: "#666" }}>Итого за год</span>
                      <span style={{ fontWeight: 700, color: "#F59E0B" }}>{fmtMoney(totalRevenue)}</span>
                    </div>
                  </div>
                  <div style={{ ...S.card, padding: "24px" }}>
                    <div style={{ fontWeight: 700, marginBottom: "16px" }}>Новые студенты (мес.)</div>
                    <BarChart data={[180,210,240,195,280,320,290,350,310,420,380,460]} labels={DB.months} color="#3B82F6" />
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px" }}>
                  {[
                    { title: "По категориям", items: [["Программирование","42%","#3B82F6"],["Дизайн","23%","#EC4899"],["Бизнес","18%","#10B981"],["Маркетинг","17%","#EF4444"]] },
                    { title: "По платежам", items: [["Kaspi Pay","58%","#F59E0B"],["Visa/MC","28%","#6366F1"],["Рассрочка","14%","#10B981"]] },
                    { title: "По устройствам", items: [["Мобильный","61%","#EC4899"],["Десктоп","32%","#3B82F6"],["Планшет","7%","#F59E0B"]] },
                  ].map(block => (
                    <div key={block.title} style={{ ...S.card, padding: "20px" }}>
                      <div style={{ fontWeight: 700, marginBottom: "16px", fontSize: "14px" }}>{block.title}</div>
                      {block.items.map(([label, pct, color]) => (
                        <div key={label} style={{ marginBottom: "12px" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "6px" }}>
                            <span style={{ color: "#888" }}>{label}</span>
                            <span style={{ color, fontWeight: 700 }}>{pct}</span>
                          </div>
                          <div style={{ background: "#1F1F24", borderRadius: "4px", height: "6px" }}>
                            <div style={{ width: pct, height: "100%", background: color, borderRadius: "4px" }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* AI ASSISTANT */}
            {adminTab === "ai" && (
              <div style={{ maxWidth: "700px" }}>
                <div style={{ ...S.card, marginBottom: "16px", padding: "16px 20px", display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{ width: "40px", height: "40px", background: "linear-gradient(135deg,#F59E0B,#EC4899)", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px" }}>✦</div>
                  <div>
                    <div style={{ fontWeight: 700 }}>AI Business Analyst</div>
                    <div style={{ fontSize: "12px", color: "#666" }}>Анализирует данные платформы, даёт рекомендации</div>
                  </div>
                  <div style={S.badge("#10B981")}>● Онлайн</div>
                </div>
                <div style={{ ...S.card, height: "420px", overflow: "auto", padding: "20px", marginBottom: "12px" }} ref={chatRef}>
                  {aiChat.map((m, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", marginBottom: "16px" }}>
                      {m.role === "ai" && <div style={{ width: "28px", height: "28px", background: "linear-gradient(135deg,#F59E0B,#EC4899)", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", marginRight: "8px", flexShrink: 0, marginTop: "2px" }}>✦</div>}
                      <div style={{ maxWidth: "80%", background: m.role === "user" ? "#F59E0B" : "#1F1F24", color: m.role === "user" ? "#000" : "#E8E6E1", padding: "12px 16px", borderRadius: m.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px", fontSize: "14px", lineHeight: 1.6 }}>
                        {m.text}
                      </div>
                    </div>
                  ))}
                  {aiLoading && (
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <div style={{ width: "28px", height: "28px", background: "linear-gradient(135deg,#F59E0B,#EC4899)", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px" }}>✦</div>
                      <div style={{ background: "#1F1F24", padding: "12px 16px", borderRadius: "16px 16px 16px 4px", fontSize: "14px", color: "#666" }}>Думаю...</div>
                    </div>
                  )}
                </div>
                <div style={{ display: "flex", gap: "10px" }}>
                  <input style={{ ...S.input, flex: 1 }} value={aiMsg} onChange={e => setAiMsg(e.target.value)} onKeyDown={e => e.key === "Enter" && sendAI()} placeholder="Спроси AI-аналитика о бизнесе..." />
                  <button className="hov" onClick={sendAI} disabled={aiLoading} style={{ ...S.btn("#F59E0B","#000"), padding: "12px 20px", fontSize: "15px" }}>→</button>
                </div>
                <div style={{ display: "flex", gap: "8px", marginTop: "10px", flexWrap: "wrap" }}>
                  {["Как увеличить выручку?","Какой курс самый прибыльный?","Советы по удержанию студентов"].map(q => (
                    <button key={q} onClick={() => { setAiMsg(q); }} style={{ ...S.btn("#1F1F24","#888"), padding: "6px 12px", fontSize: "12px", border: "1px solid #2A2A30" }}>{q}</button>
                  ))}
                </div>
              </div>
            )}

            {/* SETTINGS */}
            {adminTab === "settings" && (
              <div style={{ maxWidth: "600px" }}>
                {[
                  { title: "Основная информация", fields: [{ label: "Название платформы", val: "EduSell" }, { label: "Домен", val: "edusell.kz" }, { label: "Email поддержки", val: "support@edusell.kz" }] },
                  { title: "Платёжные системы", fields: [{ label: "Kaspi Pay API Key", val: "kspi_****_****" }, { label: "Stripe Secret Key", val: "sk_live_****" }] },
                  { title: "Уведомления", fields: [{ label: "Email при новом заказе", val: "admin@edusell.kz" }, { label: "Telegram бот ID", val: "@edusell_bot" }] },
                ].map(section => (
                  <div key={section.title} style={{ ...S.card, padding: "24px", marginBottom: "16px" }}>
                    <div style={{ fontWeight: 700, marginBottom: "20px", fontSize: "15px" }}>{section.title}</div>
                    {section.fields.map(f => (
                      <div key={f.label} style={{ marginBottom: "16px" }}>
                        <div style={{ fontSize: "12px", color: "#666", marginBottom: "8px" }}>{f.label}</div>
                        <input style={S.input} defaultValue={f.val} />
                      </div>
                    ))}
                    <button className="hov" onClick={() => showToast("Сохранено!")} style={{ ...S.btn("#F59E0B","#000"), padding: "10px 24px", fontSize: "13px" }}>Сохранить</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {toast && <div style={{ position: "fixed", bottom: 24, right: 24, background: toast.type === "error" ? "#EF4444" : "#10B981", color: "#fff", padding: "12px 20px", borderRadius: "10px", fontSize: "14px", fontWeight: 600, zIndex: 9999, boxShadow: "0 8px 24px rgba(0,0,0,0.3)" }}>{toast.msg}</div>}
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════
  // STUDENT APP
  // ══════════════════════════════════════════════════════════════════
  const appNav = [
    { id: "home", label: "Главная", icon: "▦" },
    { id: "catalog", label: "Курсы", icon: "▤" },
    { id: "my", label: "Моё обучение", icon: "◉" },
    { id: "ai", label: "AI Ассистент", icon: "✦" },
  ];

  return (
    <div style={{ ...S.page, display: "flex", minHeight: "100vh" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Syne:wght@700;800&display=swap'); * { box-sizing: border-box; } .nav-item:hover{background:#1F1F24 !important} .hov:hover{opacity:0.82;transform:translateY(-1px)} .hov{transition:all 0.15s} .card-hov:hover{border-color:#F59E0B !important;transform:translateY(-2px)} .card-hov{transition:all 0.2s} input:focus{border-color:#F59E0B !important; outline:none}`}</style>

      {/* Sidebar */}
      <div style={{ width: "200px", flexShrink: 0, background: "#0D0D0F", borderRight: "1px solid #1E1E24", display: "flex", flexDirection: "column", position: "sticky", top: 0, height: "100vh" }}>
        <div style={{ padding: "22px 18px 14px", borderBottom: "1px solid #1E1E24" }}>
          <div style={{ fontFamily: "'Syne',sans-serif", fontSize: "18px", fontWeight: 800, color: "#F59E0B" }}>EduSell</div>
        </div>
        <div style={{ padding: "12px 10px", flex: 1 }}>
          {appNav.map(item => (
            <div key={item.id} className="nav-item" onClick={() => setAppTab(item.id)} style={{
              display: "flex", alignItems: "center", gap: "10px", padding: "10px 12px", borderRadius: "8px", cursor: "pointer", marginBottom: "2px",
              background: appTab === item.id ? "#1F1F24" : "transparent",
              color: appTab === item.id ? "#F59E0B" : "#666",
              fontSize: "14px", fontWeight: appTab === item.id ? 600 : 400,
              borderLeft: appTab === item.id ? "2px solid #F59E0B" : "2px solid transparent",
            }}>
              <span>{item.icon}</span>{item.label}
            </div>
          ))}
        </div>
        <div style={{ padding: "16px 10px", borderTop: "1px solid #1E1E24" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 12px", marginBottom: "4px" }}>
            <div style={{ width: "30px", height: "30px", borderRadius: "50%", background: "#F59E0B", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: 700, color: "#000", flexShrink: 0 }}>{currentUser?.avatar || "??"}</div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: "12px", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{currentUser?.name?.split(" ")[0] || "Студент"}</div>
              <div style={{ fontSize: "10px", color: "#555" }}>{PLANS.find(p=>p.id===currentUser?.plan)?.name || "Старт"}</div>
            </div>
          </div>
          <div className="nav-item" onClick={() => setScreen("landing")} style={{ display: "flex", alignItems: "center", gap: "8px", padding: "8px 12px", borderRadius: "8px", cursor: "pointer", color: "#555", fontSize: "13px" }}>
            <span>→</span> Выйти
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: "auto" }}>
        <div style={{ padding: "28px" }}>

          {/* HOME */}
          {appTab === "home" && (
            <div>
              <div style={{ ...S.card, padding: "28px", marginBottom: "24px", background: "linear-gradient(135deg,#17171A,#1F1A0A)", border: "1px solid #F59E0B33" }}>
                <div style={{ fontSize: "22px", fontWeight: 700, marginBottom: "4px" }}>Привет, {currentUser?.name?.split(" ")[0]} 👋</div>
                <div style={{ color: "#666", marginBottom: "20px" }}>Продолжай обучение — ты на правильном пути!</div>
                <div style={{ display: "flex", gap: "24px" }}>
                  {[["📚", myCourses.length, "Курсов"], ["⭐", "4.8", "Средний рейтинг"], ["🏆", "1", "Сертификат"]].map(([icon, val, label]) => (
                    <div key={label}>
                      <div style={{ fontFamily: "'Syne',sans-serif", fontSize: "24px", fontWeight: 800, color: "#F59E0B" }}>{icon} {val}</div>
                      <div style={{ fontSize: "12px", color: "#555" }}>{label}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ fontWeight: 700, fontSize: "16px", marginBottom: "16px" }}>Продолжи обучение</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: "14px" }}>
                {myCourses.length === 0 ? (
                  <div style={{ ...S.card, padding: "32px", textAlign: "center", color: "#555", gridColumn: "1/-1" }}>
                    Ты ещё не записан ни на один курс. <span style={{ color: "#F59E0B", cursor: "pointer" }} onClick={() => setAppTab("catalog")}>Перейти в каталог →</span>
                  </div>
                ) : myCourses.map(c => (
                  <div key={c.id} className="card-hov" style={{ ...S.card, padding: "18px", cursor: "pointer" }} onClick={() => { setCourseView(c); setAppTab("course"); }}>
                    <div style={{ display: "flex", gap: "12px", marginBottom: "14px" }}>
                      <div style={{ width: "44px", height: "44px", background: c.color+"22", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px", flexShrink: 0 }}>{c.emoji}</div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: "14px", fontWeight: 600, lineHeight: 1.3, marginBottom: "4px" }}>{c.title}</div>
                        <div style={{ fontSize: "11px", color: "#555" }}>{c.instructor}</div>
                      </div>
                    </div>
                    <div style={{ background: "#1F1F24", borderRadius: "4px", height: "6px", marginBottom: "6px" }}>
                      <div style={{ width: "65%", height: "100%", background: c.color, borderRadius: "4px" }} />
                    </div>
                    <div style={{ fontSize: "11px", color: "#555" }}>65% завершено</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CATALOG */}
          {appTab === "catalog" && (
            <div>
              <div style={{ marginBottom: "20px" }}>
                <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: "24px", fontWeight: 800, marginBottom: "4px" }}>Каталог курсов</h2>
                <p style={{ color: "#666", fontSize: "14px" }}>{courses.filter(c=>c.published).length} курсов доступно</p>
              </div>
              <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
                {["all","Программирование","Дизайн","Бизнес","Маркетинг"].map(cat => (
                  <button key={cat} onClick={() => setCatalogTab(cat)} style={{ ...S.btn(catalogTab===cat?"#F59E0B":"#1F1F24", catalogTab===cat?"#000":"#666"), padding: "7px 16px", fontSize: "13px", border: catalogTab===cat?"none":"1px solid #2A2A30" }}>
                    {cat==="all"?"Все":cat}
                  </button>
                ))}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: "14px" }}>
                {courses.filter(c => c.published && (catalogTab==="all" || c.category===catalogTab)).map(c => (
                  <div key={c.id} className="card-hov" style={{ ...S.card, overflow: "hidden", cursor: "pointer" }} onClick={() => { setCourseView(c); setAppTab("course"); }}>
                    <div style={{ height: "100px", background: c.color+"18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "48px", borderBottom: `2px solid ${c.color}22`, position: "relative" }}>
                      {c.emoji}
                      {currentUser?.courses?.includes(c.id) && <div style={{ position: "absolute", top: 8, right: 8, ...S.badge("#10B981") }}>✓ Записан</div>}
                    </div>
                    <div style={{ padding: "16px" }}>
                      <div style={{ fontSize: "11px", color: c.color, fontWeight: 700, letterSpacing: "0.5px", marginBottom: "6px" }}>{c.category}</div>
                      <div style={{ fontSize: "14px", fontWeight: 600, marginBottom: "6px", lineHeight: 1.3 }}>{c.title}</div>
                      <div style={{ fontSize: "12px", color: "#666", marginBottom: "12px" }}>{c.instructor}</div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div style={{ fontFamily: "'Syne',sans-serif", fontSize: "18px", fontWeight: 800, color: "#F59E0B" }}>{c.price.toLocaleString()} ₸</div>
                        <button className="hov" onClick={(e) => { e.stopPropagation(); enrollCourse(c); }} style={{ ...S.btn(currentUser?.courses?.includes(c.id)?"#1F1F24":c.color, currentUser?.courses?.includes(c.id)?"#666":"#fff"), padding: "7px 14px", fontSize: "12px", border: currentUser?.courses?.includes(c.id)?"1px solid #2A2A30":"none" }}>
                          {currentUser?.courses?.includes(c.id) ? "Продолжить →" : "Записаться"}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* COURSE VIEW */}
          {appTab === "course" && courseView && (
            <div>
              <button onClick={() => setAppTab("catalog")} style={{ ...S.btn("transparent","#666"), padding: "0", fontSize: "14px", marginBottom: "20px" }}>← Назад</button>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: "20px" }}>
                <div>
                  <div style={{ height: "200px", background: courseView.color+"18", borderRadius: "14px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "72px", marginBottom: "20px", border: `1px solid ${courseView.color}22` }}>{courseView.emoji}</div>
                  <div style={{ fontSize: "11px", color: courseView.color, fontWeight: 700, marginBottom: "8px" }}>{courseView.category}</div>
                  <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: "26px", fontWeight: 800, marginBottom: "8px" }}>{courseView.title}</h1>
                  <div style={{ color: "#666", marginBottom: "16px" }}>Инструктор: <strong style={{ color: "#E8E6E1" }}>{courseView.instructor}</strong></div>
                  <div style={{ display: "flex", gap: "20px", fontSize: "13px", color: "#666", marginBottom: "24px" }}>
                    <span>⭐ {courseView.rating}</span>
                    <span>👥 {courseView.students.toLocaleString()}</span>
                    <span>📹 {courseView.lessons} уроков</span>
                  </div>
                  <div style={{ ...S.card, overflow: "hidden" }}>
                    <div style={{ padding: "16px 20px", borderBottom: "1px solid #1E1E24", fontWeight: 700, fontSize: "14px" }}>Программа курса</div>
                    {["Введение","Основы","Практика","Продвинутый уровень","Финальный проект"].map((lesson, i) => (
                      <div key={lesson} className="row-hov" style={{ display: "flex", alignItems: "center", gap: "14px", padding: "14px 20px", borderBottom: "1px solid #1E1E24", cursor: "pointer" }}>
                        <div style={{ width: "28px", height: "28px", borderRadius: "50%", background: i < 2 ? "#10B981" : i === 2 ? courseView.color : "#1F1F24", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", color: "#fff", flexShrink: 0 }}>
                          {i < 2 ? "✓" : i === 2 ? "▶" : i+1}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: "14px", fontWeight: i===2?600:400 }}>{lesson}</div>
                        </div>
                        <div style={{ fontSize: "12px", color: "#555" }}>{[12,18,24,30,45][i]} мин</div>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <div style={{ ...S.card, padding: "24px", position: "sticky", top: "20px" }}>
                    <div style={{ fontFamily: "'Syne',sans-serif", fontSize: "28px", fontWeight: 800, color: "#F59E0B", marginBottom: "20px" }}>{courseView.price.toLocaleString()} ₸</div>
                    {currentUser?.courses?.includes(courseView.id) ? (
                      <button className="hov" style={{ ...S.btn(courseView.color,"#fff"), width: "100%", padding: "14px", fontSize: "15px" }}>Продолжить обучение →</button>
                    ) : (
                      <>
                        <button className="hov" onClick={() => enrollCourse(courseView)} style={{ ...S.btn(courseView.color,"#fff"), width: "100%", padding: "14px", fontSize: "15px", marginBottom: "10px" }}>Записаться на курс</button>
                        <button className="hov" style={{ ...S.btn("#1F1F24","#888"), width: "100%", padding: "12px", fontSize: "13px", border: "1px solid #2A2A30" }}>Пробный урок бесплатно</button>
                      </>
                    )}
                    <div style={{ marginTop: "20px" }}>
                      {["✅ Пожизненный доступ","📱 Мобильное приложение","🏆 Сертификат","💬 Поддержка куратора"].map(f => (
                        <div key={f} style={{ fontSize: "12px", color: "#666", padding: "8px 0", borderBottom: "1px solid #1E1E24" }}>{f}</div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MY COURSES */}
          {appTab === "my" && (
            <div>
              <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: "24px", fontWeight: 800, marginBottom: "20px" }}>Моё обучение</h2>
              {myCourses.length === 0 ? (
                <div style={{ ...S.card, padding: "48px", textAlign: "center" }}>
                  <div style={{ fontSize: "48px", marginBottom: "16px" }}>📚</div>
                  <div style={{ fontWeight: 700, marginBottom: "8px" }}>Ты ещё не записан ни на один курс</div>
                  <div style={{ color: "#666", marginBottom: "20px" }}>Выбери курс в каталоге и начни обучение</div>
                  <button className="hov" onClick={() => setAppTab("catalog")} style={{ ...S.btn("#F59E0B","#000"), padding: "12px 28px" }}>Перейти в каталог</button>
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: "14px" }}>
                  {myCourses.map(c => (
                    <div key={c.id} className="card-hov" style={{ ...S.card, padding: "20px", cursor: "pointer" }} onClick={() => { setCourseView(c); setAppTab("course"); }}>
                      <div style={{ display: "flex", gap: "12px", marginBottom: "16px" }}>
                        <div style={{ width: "48px", height: "48px", background: c.color+"22", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "24px", flexShrink: 0 }}>{c.emoji}</div>
                        <div>
                          <div style={{ fontSize: "14px", fontWeight: 600, lineHeight: 1.3 }}>{c.title}</div>
                          <div style={{ fontSize: "11px", color: "#555", marginTop: "4px" }}>{c.instructor}</div>
                        </div>
                      </div>
                      <div style={{ background: "#1F1F24", borderRadius: "4px", height: "6px", marginBottom: "6px" }}>
                        <div style={{ width: "65%", height: "100%", background: c.color, borderRadius: "4px" }} />
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#555", marginBottom: "14px" }}>
                        <span>65% завершено</span>
                        <span>31 из {c.lessons} уроков</span>
                      </div>
                      <button className="hov" style={{ ...S.btn("#1F1F24","#E8E6E1"), width: "100%", padding: "10px", fontSize: "13px", border: "1px solid #2A2A30" }}>Продолжить →</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* AI CHAT */}
          {appTab === "ai" && (
            <div style={{ maxWidth: "660px" }}>
              <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: "24px", fontWeight: 800, marginBottom: "6px" }}>AI Ассистент</h2>
              <p style={{ color: "#666", fontSize: "14px", marginBottom: "20px" }}>Задай любой вопрос об обучении, курсах или карьере</p>
              <div style={{ ...S.card, height: "420px", overflow: "auto", padding: "20px", marginBottom: "12px" }} ref={chatRef}>
                {aiChat.map((m, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", marginBottom: "16px" }}>
                    {m.role === "ai" && <div style={{ width: "28px", height: "28px", background: "linear-gradient(135deg,#F59E0B,#EC4899)", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", marginRight: "8px", flexShrink: 0, marginTop: "2px" }}>✦</div>}
                    <div style={{ maxWidth: "80%", background: m.role === "user" ? "#F59E0B" : "#1F1F24", color: m.role === "user" ? "#000" : "#E8E6E1", padding: "12px 16px", borderRadius: m.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px", fontSize: "14px", lineHeight: 1.6 }}>
                      {m.text}
                    </div>
                  </div>
                ))}
                {aiLoading && (
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <div style={{ width: "28px", height: "28px", background: "linear-gradient(135deg,#F59E0B,#EC4899)", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px" }}>✦</div>
                    <div style={{ background: "#1F1F24", padding: "12px 16px", borderRadius: "16px 16px 16px 4px", fontSize: "14px", color: "#666" }}>Думаю...</div>
                  </div>
                )}
              </div>
              <div style={{ display: "flex", gap: "10px" }}>
                <input style={{ ...S.input, flex: 1 }} value={aiMsg} onChange={e => setAiMsg(e.target.value)} onKeyDown={e => e.key === "Enter" && sendAI()} placeholder="Напиши сообщение..." />
                <button className="hov" onClick={sendAI} disabled={aiLoading} style={{ ...S.btn("#F59E0B","#000"), padding: "12px 20px" }}>→</button>
              </div>
              <div style={{ display: "flex", gap: "8px", marginTop: "10px", flexWrap: "wrap" }}>
                {["С чего начать изучение Python?","Как найти работу в IT?","Какой курс выбрать для начинающих?"].map(q => (
                  <button key={q} onClick={() => setAiMsg(q)} style={{ ...S.btn("#1F1F24","#888"), padding: "6px 12px", fontSize: "12px", border: "1px solid #2A2A30" }}>{q}</button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {toast && <div style={{ position: "fixed", bottom: 24, right: 24, background: toast.type === "error" ? "#EF4444" : "#10B981", color: "#fff", padding: "12px 20px", borderRadius: "10px", fontSize: "14px", fontWeight: 600, zIndex: 9999, boxShadow: "0 8px 24px rgba(0,0,0,0.3)" }}>{toast.msg}</div>}
    </div>
  );
}
