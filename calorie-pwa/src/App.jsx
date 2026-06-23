import { useState, useEffect, useMemo, useRef } from "react";
import { Plus, Search, Flame, User, History as HistoryIcon, Home, ChevronLeft, X, Check, TrendingUp, TrendingDown, Minus, Trash2, Edit3 } from "lucide-react";

const FONT_DISPLAY = "'Fredoka', sans-serif";
const FONT_BODY = "'Inter', sans-serif";

const COLORS = {
  bg: "#FFF7ED",
  card: "#FFFFFF",
  ink: "#1F2B27",
  inkSoft: "#6B6359",
  primary: "#FF6B47",
  primaryDeep: "#E8512F",
  gain: "#8FBF3F",
  warn: "#FFA947",
  over: "#FF5C5C",
  line: "#F0E4D8",
};

const FOOD_DB = [
  { name: "ข้าวสวย 1 จาน", kcal: 250 },
  { name: "ข้าวกะเพราไก่ไข่ดาว", kcal: 650 },
  { name: "ข้าวมันไก่", kcal: 600 },
  { name: "ข้าวขาหมู", kcal: 700 },
  { name: "ผัดกะเพราหมูสับ", kcal: 450 },
  { name: "ต้มยำกุ้ง", kcal: 220 },
  { name: "ส้มตำไทย", kcal: 180 },
  { name: "ส้มตำปูปลาร้า", kcal: 200 },
  { name: "แกงเขียวหวานไก่ + ข้าว", kcal: 550 },
  { name: "ผัดไทยกุ้งสด", kcal: 500 },
  { name: "ก๋วยเตี๋ยวต้มยำหมู", kcal: 380 },
  { name: "ก๋วยเตี๋ยวเรือ 1 ชาม", kcal: 300 },
  { name: "บะหมี่หมูแดง", kcal: 420 },
  { name: "ข้าวผัดกุ้ง", kcal: 520 },
  { name: "ข้าวเหนียวมะม่วง", kcal: 450 },
  { name: "ไก่ทอด 1 ชิ้น", kcal: 280 },
  { name: "ไข่ดาว 1 ฟอง", kcal: 90 },
  { name: "ไข่เจียว 1 จาน", kcal: 220 },
  { name: "ไข่ต้ม 1 ฟอง", kcal: 70 },
  { name: "นมจืด 1 แก้ว (250ml)", kcal: 150 },
  { name: "นมไขมัน 0% 1 แก้ว", kcal: 90 },
  { name: "กาแฟดำ", kcal: 5 },
  { name: "กาแฟลาเต้เย็น", kcal: 200 },
  { name: "ชานมไข่มุก", kcal: 450 },
  { name: "น้ำอัดลม 1 กระป๋อง", kcal: 140 },
  { name: "กล้วย 1 ผล", kcal: 105 },
  { name: "แอปเปิ้ล 1 ผล", kcal: 95 },
  { name: "ส้ม 1 ผล", kcal: 60 },
  { name: "อกไก่ย่าง 100g", kcal: 165 },
  { name: "อกไก่ต้ม 100g", kcal: 150 },
  { name: "สเต็กเนื้อ 200g", kcal: 500 },
  { name: "สลัดผักรวม + น้ำสลัด", kcal: 250 },
  { name: "สลัดอกไก่ (clean)", kcal: 320 },
  { name: "โยเกิร์ตรสธรรมชาติ", kcal: 100 },
  { name: "ขนมปังโฮลวีต 1 แผ่น", kcal: 80 },
  { name: "แซนวิชทูน่า", kcal: 350 },
  { name: "พิซซ่า 1 ชิ้น", kcal: 285 },
  { name: "เบอร์เกอร์เนื้อ", kcal: 550 },
  { name: "เฟรนช์ฟรายส์ ถ้วยกลาง", kcal: 365 },
  { name: "ซูชิ 1 คำ", kcal: 45 },
  { name: "ข้าวต้มหมู 1 ชาม", kcal: 250 },
  { name: "โจ๊กหมู 1 ชาม", kcal: 220 },
  { name: "ถั่วอัลมอนด์ 10 เม็ด", kcal: 70 },
  { name: "ดาร์กช็อกโกแลต 1 แท่งเล็ก", kcal: 150 },
  { name: "เวย์โปรตีน 1 สกู๊ป", kcal: 120 },
  { name: "ข้าวโอ๊ต 1 ถ้วย + นม", kcal: 280 },
];

const MEALS = [
  { id: "breakfast", label: "เช้า" },
  { id: "lunch", label: "กลางวัน" },
  { id: "dinner", label: "เย็น" },
  { id: "snack", label: "ของว่าง" },
];

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function calcTDEE(p) {
  // Mifflin-St Jeor
  const bmr =
    p.gender === "male"
      ? 10 * p.weight + 6.25 * p.height - 5 * p.age + 5
      : 10 * p.weight + 6.25 * p.height - 5 * p.age - 161;
  const activityMap = { low: 1.2, light: 1.375, moderate: 1.55, high: 1.725, athlete: 1.9 };
  const tdee = bmr * (activityMap[p.activity] || 1.375);
  let target = tdee;
  if (p.goal === "lose") target = tdee - 500;
  if (p.goal === "gain") target = tdee + 400;
  return { bmr: Math.round(bmr), tdee: Math.round(tdee), target: Math.round(target) };
}

// Stores data in this device's browser only (localStorage), so each user/device keeps its own data for free.
async function storageGet(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
async function storageSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error("storage set failed", e);
  }
}

export default function App() {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [tab, setTab] = useState("home");
  const [logDates, setLogDates] = useState([]);
  const [todayLog, setTodayLog] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [historyDate, setHistoryDate] = useState(null);
  const [historyLog, setHistoryLog] = useState(null);

  useEffect(() => {
    (async () => {
      const p = await storageGet("profile");
      const dates = await storageGet("log-dates");
      const t = await storageGet("log:" + todayStr());
      setProfile(p);
      setLogDates(dates || []);
      setTodayLog(t || []);
      setLoading(false);
    })();
  }, []);

  const goals = profile ? calcTDEE(profile) : null;

  async function saveProfile(p) {
    setProfile(p);
    await storageSet("profile", p);
  }

  async function addEntry(entry) {
    const date = todayStr();
    const next = [...todayLog, { ...entry, id: Date.now().toString() }];
    setTodayLog(next);
    await storageSet("log:" + date, next);
    if (!logDates.includes(date)) {
      const nd = [...logDates, date].sort();
      setLogDates(nd);
      await storageSet("log-dates", nd);
    }
    setShowAdd(false);
  }

  async function removeEntry(id) {
    const next = todayLog.filter((e) => e.id !== id);
    setTodayLog(next);
    await storageSet("log:" + todayStr(), next);
  }

  async function openHistoryDate(date) {
    setHistoryDate(date);
    const l = await storageGet("log:" + date);
    setHistoryLog(l || []);
  }

  if (loading) {
    return (
      <div style={{ ...wrap, alignItems: "center", justifyContent: "center" }}>
        <FontLoader />
        <div style={{ color: COLORS.inkSoft, fontFamily: FONT_BODY }}>กำลังโหลด...</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div style={wrap}>
        <FontLoader />
        <Onboarding onDone={saveProfile} />
      </div>
    );
  }

  return (
    <div style={wrap}>
      <FontLoader />
      <div style={{ flex: 1, overflowY: "auto", paddingBottom: 84 }}>
        {tab === "home" && (
          <Dashboard profile={profile} goals={goals} todayLog={todayLog} onAdd={() => setShowAdd(true)} onRemove={removeEntry} />
        )}
        {tab === "history" &&
          (historyDate ? (
            <HistoryDetail date={historyDate} log={historyLog} onBack={() => setHistoryDate(null)} />
          ) : (
            <HistoryList dates={logDates} onOpen={openHistoryDate} />
          ))}
        {tab === "profile" && <ProfileScreen profile={profile} goals={goals} onSave={saveProfile} />}
      </div>

      <BottomNav
        tab={tab}
        onChange={(t) => {
          setTab(t);
          setHistoryDate(null);
        }}
      />

      {showAdd && <AddFoodSheet onClose={() => setShowAdd(false)} onAdd={addEntry} />}
    </div>
  );
}

function FontLoader() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap');
      * { box-sizing: border-box; }
      ::-webkit-scrollbar { width: 0px; height: 0px; }
      input, select, button { font-family: ${FONT_BODY}; }
      @media (prefers-reduced-motion: reduce) {
        * { animation: none !important; transition: none !important; }
      }
    `}</style>
  );
}

const wrap = {
  width: "100%",
  maxWidth: 430,
  margin: "0 auto",
  minHeight: 600,
  height: "100%",
  display: "flex",
  flexDirection: "column",
  background: COLORS.bg,
  fontFamily: FONT_BODY,
  color: COLORS.ink,
  position: "relative",
};

/* ---------------- ONBOARDING ---------------- */
function Onboarding(props) {
  const onDone = props.onDone;
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: "",
    gender: "female",
    age: 25,
    weight: 60,
    height: 165,
    activity: "light",
    goal: "lose",
  });

  const steps = [
    { key: "intro" },
    { key: "basics" },
    { key: "body" },
    { key: "activity" },
    { key: "goal" },
  ];

  function update(k, v) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", padding: 24 }}>
      <div style={{ display: "flex", gap: 6, marginBottom: 28 }}>
        {steps.map((s, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: 5,
              borderRadius: 99,
              background: i <= step ? COLORS.primary : COLORS.line,
              transition: "background 0.3s",
            }}
          />
        ))}
      </div>

      <div style={{ flex: 1 }}>
        {step === 0 && (
          <div style={{ display: "flex", flexDirection: "column", height: "100%", justifyContent: "center" }}>
            <div
              style={{
                width: 76,
                height: 76,
                borderRadius: 22,
                background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.warn})`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 20,
              }}
            >
              <Flame size={38} color="#fff" />
            </div>
            <h1 style={{ fontFamily: FONT_DISPLAY, fontSize: 30, fontWeight: 600, margin: 0, lineHeight: 1.2 }}>
              มาตั้งเป้ากันก่อน
            </h1>
            <p style={{ color: COLORS.inkSoft, fontSize: 15, marginTop: 10, lineHeight: 1.6 }}>
              ตอบคำถามสั้น ๆ เพื่อคำนวณแคลอรี่ที่เหมาะกับตัวคุณ ใช้เวลาไม่ถึงนาที
            </p>
            <label style={{ marginTop: 24, fontSize: 13, color: COLORS.inkSoft, fontWeight: 600 }}>ชื่อโปรไฟล์</label>
            <input
              style={input}
              placeholder="เช่น น้องมิว"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
            />
          </div>
        )}

        {step === 1 && (
          <Section title="เพศและอายุ" subtitle="ใช้คำนวณอัตราการเผาผลาญพื้นฐาน (BMR)">
            <Choice
              options={[
                { v: "female", l: "หญิง" },
                { v: "male", l: "ชาย" },
              ]}
              value={form.gender}
              onChange={(v) => update("gender", v)}
            />
            <Field label="อายุ (ปี)">
              <input
                type="number"
                style={input}
                value={form.age}
                onChange={(e) => update("age", +e.target.value)}
              />
            </Field>
          </Section>
        )}

        {step === 2 && (
          <Section title="น้ำหนัก & ส่วนสูง" subtitle="กรอกค่าปัจจุบันของคุณ">
            <Field label="น้ำหนัก (กก.)">
              <input type="number" style={input} value={form.weight} onChange={(e) => update("weight", +e.target.value)} />
            </Field>
            <Field label="ส่วนสูง (ซม.)">
              <input type="number" style={input} value={form.height} onChange={(e) => update("height", +e.target.value)} />
            </Field>
          </Section>
        )}

        {step === 3 && (
          <Section title="ระดับกิจกรรม" subtitle="โดยเฉลี่ยในแต่ละสัปดาห์">
            <RadioList
              options={[
                { v: "low", l: "นั่งทำงานทั้งวัน ไม่ออกกำลังกาย" },
                { v: "light", l: "ออกกำลังกายเบา 1-3 วัน/สัปดาห์" },
                { v: "moderate", l: "ออกกำลังกายปานกลาง 3-5 วัน/สัปดาห์" },
                { v: "high", l: "ออกกำลังกายหนัก 6-7 วัน/สัปดาห์" },
                { v: "athlete", l: "นักกีฬา / ใช้แรงงานหนักทุกวัน" },
              ]}
              value={form.activity}
              onChange={(v) => update("activity", v)}
            />
          </Section>
        )}

        {step === 4 && (
          <Section title="เป้าหมายของคุณ" subtitle="เลือกสิ่งที่อยากทำตอนนี้">
            <GoalCard
              v="lose"
              icon={<TrendingDown size={22} />}
              title="ลดน้ำหนัก"
              desc="กินให้น้อยกว่าที่ใช้ ห้ามกินเกินเป้า"
              color={COLORS.over}
              selected={form.goal === "lose"}
              onClick={() => update("goal", "lose")}
            />
            <GoalCard
              v="gain"
              icon={<TrendingUp size={22} />}
              title="เพิ่มน้ำหนัก"
              desc="กินให้มากกว่าที่ใช้ ต้องกินให้ถึงเป้า"
              color={COLORS.gain}
              selected={form.goal === "gain"}
              onClick={() => update("goal", "gain")}
            />
            <GoalCard
              v="maintain"
              icon={<Minus size={22} />}
              title="คงน้ำหนักเดิม"
              desc="กินให้สมดุลกับที่ใช้ไปในแต่ละวัน"
              color={COLORS.primary}
              selected={form.goal === "maintain"}
              onClick={() => update("goal", "maintain")}
            />
          </Section>
        )}
      </div>

      <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
        {step > 0 && (
          <button style={btnGhost} onClick={() => setStep((s) => s - 1)}>
            <ChevronLeft size={18} /> กลับ
          </button>
        )}
        <button
          style={{ ...btnPrimary, flex: 1 }}
          disabled={step === 0 && !form.name.trim()}
          onClick={() => {
            if (step === steps.length - 1) onDone(form);
            else setStep((s) => s + 1);
          }}
        >
          {step === steps.length - 1 ? "เริ่มใช้งาน" : "ถัดไป"}
        </button>
      </div>
    </div>
  );
}

function Section({ title, subtitle, children }) {
  return (
    <div>
      <h2 style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 600, margin: 0 }}>{title}</h2>
      <p style={{ color: COLORS.inkSoft, fontSize: 14, marginTop: 6, marginBottom: 20 }}>{subtitle}</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>{children}</div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label style={{ fontSize: 13, color: COLORS.inkSoft, fontWeight: 600, display: "block", marginBottom: 6 }}>{label}</label>
      {children}
    </div>
  );
}

function Choice({ options, value, onChange }) {
  return (
    <div style={{ display: "flex", gap: 10 }}>
      {options.map((o) => (
        <button
          key={o.v}
          onClick={() => onChange(o.v)}
          style={{
            flex: 1,
            padding: "14px 0",
            borderRadius: 14,
            border: value === o.v ? `2px solid ${COLORS.primary}` : `2px solid ${COLORS.line}`,
            background: value === o.v ? "#FFF1EB" : COLORS.card,
            color: COLORS.ink,
            fontWeight: 600,
            fontSize: 15,
            cursor: "pointer",
          }}
        >
          {o.l}
        </button>
      ))}
    </div>
  );
}

function RadioList({ options, value, onChange }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {options.map((o) => (
        <button
          key={o.v}
          onClick={() => onChange(o.v)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "13px 14px",
            borderRadius: 14,
            border: value === o.v ? `2px solid ${COLORS.primary}` : `2px solid ${COLORS.line}`,
            background: value === o.v ? "#FFF1EB" : COLORS.card,
            textAlign: "left",
            cursor: "pointer",
          }}
        >
          <div
            style={{
              width: 18,
              height: 18,
              borderRadius: "50%",
              border: `2px solid ${value === o.v ? COLORS.primary : "#D9D2C6"}`,
              background: value === o.v ? COLORS.primary : "transparent",
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {value === o.v && <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#fff" }} />}
          </div>
          <span style={{ fontSize: 14, color: COLORS.ink, fontWeight: 500 }}>{o.l}</span>
        </button>
      ))}
    </div>
  );
}

function GoalCard({ icon, title, desc, color, selected, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: 16,
        borderRadius: 16,
        border: selected ? `2px solid ${color}` : `2px solid ${COLORS.line}`,
        background: selected ? color + "14" : COLORS.card,
        cursor: "pointer",
        textAlign: "left",
      }}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          background: color,
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        {icon}
      </div>
      <div>
        <div style={{ fontWeight: 700, fontSize: 15 }}>{title}</div>
        <div style={{ fontSize: 13, color: COLORS.inkSoft, marginTop: 2 }}>{desc}</div>
      </div>
    </button>
  );
}

/* ---------------- DASHBOARD ---------------- */
function Dashboard({ profile, goals, todayLog, onAdd, onRemove }) {
  const total = todayLog.reduce((s, e) => s + e.kcal, 0);
  const target = goals.target;
  const pct = Math.min(total / target, 1.3);
  const remaining = target - total;

  let status = { color: COLORS.gain, label: "กำลังดีอยู่" };
  if (profile.goal === "lose") {
    if (total > target) status = { color: COLORS.over, label: "กินเกินเป้าแล้ว" };
    else if (total >= target * 0.9) status = { color: COLORS.warn, label: "ใกล้ถึงเป้าแล้ว ระมัดระวัง" };
    else status = { color: COLORS.gain, label: "อยู่ในเป้าหมาย" };
  } else if (profile.goal === "gain") {
    if (total >= target) status = { color: COLORS.gain, label: "ถึงเป้าแล้ว เยี่ยมมาก" };
    else if (total >= target * 0.7) status = { color: COLORS.warn, label: "ใกล้ถึงเป้า กินต่ออีกหน่อย" };
    else status = { color: COLORS.over, label: "ยังกินน้อยกว่าที่ควร" };
  } else {
    if (total > target * 1.1) status = { color: COLORS.over, label: "กินเกินเป้าไปหน่อย" };
    else if (total >= target * 0.85) status = { color: COLORS.gain, label: "สมดุลดี" };
    else status = { color: COLORS.warn, label: "ยังกินน้อยกว่าเป้า" };
  }

  const grouped = MEALS.map((m) => ({
    ...m,
    items: todayLog.filter((e) => e.meal === m.id),
  }));

  const r = 80;
  const circumference = 2 * Math.PI * r;
  const dash = Math.min(pct, 1) * circumference;

  return (
    <div style={{ padding: "20px 20px 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 18 }}>
        <div>
          <div style={{ fontSize: 13, color: COLORS.inkSoft }}>สวัสดี</div>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 600 }}>{profile.name}</div>
        </div>
        <div
          style={{
            fontSize: 12,
            fontWeight: 700,
            padding: "6px 12px",
            borderRadius: 99,
            background: status.color + "1A",
            color: status.color,
          }}
        >
          {status.label}
        </div>
      </div>

      <div
        style={{
          background: COLORS.card,
          borderRadius: 24,
          padding: 24,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          boxShadow: "0 4px 18px rgba(31,43,39,0.06)",
        }}
      >
        <div style={{ position: "relative", width: 200, height: 200 }}>
          <svg width="200" height="200" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r={r} fill="none" stroke={COLORS.line} strokeWidth="16" />
            <circle
              cx="100"
              cy="100"
              r={r}
              fill="none"
              stroke={status.color}
              strokeWidth="16"
              strokeLinecap="round"
              strokeDasharray={`${dash} ${circumference}`}
              transform="rotate(-90 100 100)"
              style={{ transition: "stroke-dasharray 0.6s ease, stroke 0.4s ease" }}
            />
          </svg>
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Flame size={20} color={status.color} />
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 32, fontWeight: 700, marginTop: 4 }}>{total}</div>
            <div style={{ fontSize: 12, color: COLORS.inkSoft }}>จาก {target} kcal</div>
          </div>
        </div>

        <div style={{ marginTop: 14, fontSize: 13, color: COLORS.inkSoft, textAlign: "center" }}>
          {remaining >= 0
            ? profile.goal === "gain"
              ? <>ต้องกินอีก <b style={{ color: COLORS.ink }}>{remaining}</b> kcal เพื่อถึงเป้า</>
              : <>เหลืออีก <b style={{ color: COLORS.ink }}>{remaining}</b> kcal สำหรับวันนี้</>
            : <>เกินเป้าไปแล้ว <b style={{ color: COLORS.over }}>{Math.abs(remaining)}</b> kcal</>}
        </div>
      </div>

      <button onClick={onAdd} style={{ ...btnPrimary, width: "100%", marginTop: 16, display: "flex", justifyContent: "center", gap: 8 }}>
        <Plus size={18} /> บันทึกอาหาร
      </button>

      <div style={{ marginTop: 24 }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 16, marginBottom: 10 }}>มื้ออาหารวันนี้</div>
        {grouped.every((g) => g.items.length === 0) && (
          <div style={{ ...emptyBox }}>ยังไม่มีรายการอาหารวันนี้ กดปุ่ม "บันทึกอาหาร" เพื่อเริ่มเลย</div>
        )}
        {grouped.map(
          (g) =>
            g.items.length > 0 && (
              <div key={g.id} style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.inkSoft, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 }}>
                  {g.label} · {g.items.reduce((s, e) => s + e.kcal, 0)} kcal
                </div>
                {g.items.map((e) => (
                  <div key={e.id} style={foodRow}>
                    <span style={{ fontSize: 14 }}>{e.name}</span>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontSize: 13, color: COLORS.inkSoft, fontWeight: 600 }}>{e.kcal} kcal</span>
                      <button onClick={() => onRemove(e.id)} style={iconBtn}>
                        <Trash2 size={14} color={COLORS.inkSoft} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
        )}
      </div>
    </div>
  );
}

const emptyBox = {
  background: COLORS.card,
  borderRadius: 16,
  padding: 20,
  fontSize: 13,
  color: COLORS.inkSoft,
  textAlign: "center",
  border: `1.5px dashed ${COLORS.line}`,
};

const foodRow = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  background: COLORS.card,
  borderRadius: 12,
  padding: "10px 12px",
  marginBottom: 6,
};

const iconBtn = {
  background: "none",
  border: "none",
  cursor: "pointer",
  padding: 4,
  display: "flex",
};

/* ---------------- ADD FOOD SHEET ---------------- */
function AddFoodSheet({ onClose, onAdd }) {
  const [mode, setMode] = useState("search");
  const [query, setQuery] = useState("");
  const [meal, setMeal] = useState("lunch");
  const [manualName, setManualName] = useState("");
  const [manualKcal, setManualKcal] = useState("");
  const [picked, setPicked] = useState(null);

  const results = useMemo(() => {
    if (!query.trim()) return FOOD_DB.slice(0, 10);
    const q = query.toLowerCase();
    return FOOD_DB.filter((f) => f.name.toLowerCase().includes(q)).slice(0, 20);
  }, [query]);

  function submit() {
    if (mode === "search" && picked) {
      onAdd({ name: picked.name, kcal: picked.kcal, meal });
    } else if (mode === "manual" && manualName.trim() && manualKcal) {
      onAdd({ name: manualName.trim(), kcal: +manualKcal, meal });
    }
  }

  const canSubmit = (mode === "search" && picked) || (mode === "manual" && manualName.trim() && +manualKcal > 0);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "rgba(31,43,39,0.45)",
        display: "flex",
        alignItems: "flex-end",
        zIndex: 50,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: COLORS.bg,
          width: "100%",
          maxHeight: "88%",
          borderRadius: "24px 24px 0 0",
          padding: 20,
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 18, fontWeight: 600 }}>เพิ่มรายการอาหาร</div>
          <button onClick={onClose} style={iconBtn}>
            <X size={20} />
          </button>
        </div>

        <div style={{ display: "flex", gap: 8, background: "#F0E4D8", padding: 4, borderRadius: 12 }}>
          {[
            { v: "search", l: "ค้นหา" },
            { v: "manual", l: "พิมพ์เอง" },
          ].map((t) => (
            <button
              key={t.v}
              onClick={() => {
                setMode(t.v);
                setPicked(null);
              }}
              style={{
                flex: 1,
                padding: "9px 0",
                borderRadius: 9,
                border: "none",
                background: mode === t.v ? COLORS.card : "transparent",
                fontWeight: 600,
                fontSize: 13,
                cursor: "pointer",
                boxShadow: mode === t.v ? "0 2px 6px rgba(0,0,0,0.06)" : "none",
              }}
            >
              {t.l}
            </button>
          ))}
        </div>

        {mode === "search" && (
          <>
            <div style={{ position: "relative" }}>
              <Search size={16} color={COLORS.inkSoft} style={{ position: "absolute", left: 12, top: 13 }} />
              <input
                autoFocus
                style={{ ...input, paddingLeft: 36 }}
                placeholder="ค้นหาอาหาร เช่น ข้าว, ไก่..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPicked(null);
                }}
              />
            </div>
            <div style={{ overflowY: "auto", maxHeight: 220, display: "flex", flexDirection: "column", gap: 6 }}>
              {results.map((f) => (
                <button
                  key={f.name}
                  onClick={() => setPicked(f)}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "11px 13px",
                    borderRadius: 12,
                    border: picked?.name === f.name ? `2px solid ${COLORS.primary}` : `2px solid ${COLORS.line}`,
                    background: picked?.name === f.name ? "#FFF1EB" : COLORS.card,
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <span style={{ fontSize: 14 }}>{f.name}</span>
                  <span style={{ fontSize: 13, color: COLORS.inkSoft, fontWeight: 600 }}>{f.kcal} kcal</span>
                </button>
              ))}
              {results.length === 0 && (
                <div style={{ fontSize: 13, color: COLORS.inkSoft, padding: 12, textAlign: "center" }}>
                  ไม่พบในลิสต์ ลองพิมพ์เองดูสิ
                </div>
              )}
            </div>
          </>
        )}

        {mode === "manual" && (
          <>
            <Field label="ชื่ออาหาร">
              <input style={input} placeholder="เช่น ข้าวผัดบ้านทำ" value={manualName} onChange={(e) => setManualName(e.target.value)} />
            </Field>
            <Field label="แคลอรี่ (kcal)">
              <input type="number" style={input} placeholder="เช่น 350" value={manualKcal} onChange={(e) => setManualKcal(e.target.value)} />
            </Field>
          </>
        )}

        <Field label="มื้อ">
          <div style={{ display: "flex", gap: 8 }}>
            {MEALS.map((m) => (
              <button
                key={m.id}
                onClick={() => setMeal(m.id)}
                style={{
                  flex: 1,
                  padding: "9px 0",
                  borderRadius: 10,
                  border: meal === m.id ? `2px solid ${COLORS.primary}` : `2px solid ${COLORS.line}`,
                  background: meal === m.id ? "#FFF1EB" : COLORS.card,
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {m.label}
              </button>
            ))}
          </div>
        </Field>

        <button disabled={!canSubmit} onClick={submit} style={{ ...btnPrimary, opacity: canSubmit ? 1 : 0.45 }}>
          <Check size={18} /> บันทึก
        </button>
      </div>
    </div>
  );
}

/* ---------------- HISTORY ---------------- */
function HistoryList({ dates, onOpen }) {
  const sorted = [...dates].sort().reverse();
  return (
    <div style={{ padding: 20 }}>
      <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 600, marginBottom: 16 }}>ย้อนหลัง</div>
      {sorted.length === 0 && <div style={emptyBox}>ยังไม่มีประวัติการบันทึก</div>}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {sorted.map((d) => (
          <button key={d} onClick={() => onOpen(d)} style={{ ...foodRow, cursor: "pointer", border: "none" }}>
            <span style={{ fontSize: 14, fontWeight: 600 }}>
              {new Date(d).toLocaleDateString("th-TH", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
            </span>
            <span style={{ fontSize: 13, color: COLORS.inkSoft }}>ดูรายการ →</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function HistoryDetail({ date, log, onBack }) {
  if (log === null) {
    return <div style={{ padding: 20 }}>กำลังโหลด...</div>;
  }
  const total = log.reduce((s, e) => s + e.kcal, 0);
  const grouped = MEALS.map((m) => ({ ...m, items: log.filter((e) => e.meal === m.id) }));
  return (
    <div style={{ padding: 20 }}>
      <button onClick={onBack} style={{ ...btnGhost, marginBottom: 14, padding: "8px 12px" }}>
        <ChevronLeft size={16} /> กลับ
      </button>
      <div style={{ fontFamily: FONT_DISPLAY, fontSize: 20, fontWeight: 600 }}>
        {new Date(date).toLocaleDateString("th-TH", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
      </div>
      <div style={{ fontSize: 14, color: COLORS.inkSoft, marginTop: 4, marginBottom: 16 }}>รวมทั้งวัน {total} kcal</div>
      {grouped.map(
        (g) =>
          g.items.length > 0 && (
            <div key={g.id} style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.inkSoft, marginBottom: 6, textTransform: "uppercase" }}>
                {g.label} · {g.items.reduce((s, e) => s + e.kcal, 0)} kcal
              </div>
              {g.items.map((e) => (
                <div key={e.id} style={foodRow}>
                  <span style={{ fontSize: 14 }}>{e.name}</span>
                  <span style={{ fontSize: 13, color: COLORS.inkSoft, fontWeight: 600 }}>{e.kcal} kcal</span>
                </div>
              ))}
            </div>
          )
      )}
      {log.length === 0 && <div style={emptyBox}>ไม่มีรายการในวันนี้</div>}
    </div>
  );
}

/* ---------------- PROFILE ---------------- */
function ProfileScreen({ profile, goals, onSave }) {
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState(profile);

  if (edit) {
    return (
      <div style={{ padding: 20 }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontSize: 20, fontWeight: 600, marginBottom: 16 }}>แก้ไขโปรไฟล์</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Field label="ชื่อโปรไฟล์">
            <input style={input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="เพศ">
            <Choice options={[{ v: "female", l: "หญิง" }, { v: "male", l: "ชาย" }]} value={form.gender} onChange={(v) => setForm({ ...form, gender: v })} />
          </Field>
          <Field label="อายุ (ปี)">
            <input type="number" style={input} value={form.age} onChange={(e) => setForm({ ...form, age: +e.target.value })} />
          </Field>
          <Field label="น้ำหนัก (กก.)">
            <input type="number" style={input} value={form.weight} onChange={(e) => setForm({ ...form, weight: +e.target.value })} />
          </Field>
          <Field label="ส่วนสูง (ซม.)">
            <input type="number" style={input} value={form.height} onChange={(e) => setForm({ ...form, height: +e.target.value })} />
          </Field>
          <Field label="ระดับกิจกรรม">
            <RadioList
              options={[
                { v: "low", l: "นั่งทำงานทั้งวัน ไม่ออกกำลังกาย" },
                { v: "light", l: "ออกกำลังกายเบา 1-3 วัน/สัปดาห์" },
                { v: "moderate", l: "ออกกำลังกายปานกลาง 3-5 วัน/สัปดาห์" },
                { v: "high", l: "ออกกำลังกายหนัก 6-7 วัน/สัปดาห์" },
                { v: "athlete", l: "นักกีฬา / ใช้แรงงานหนักทุกวัน" },
              ]}
              value={form.activity}
              onChange={(v) => setForm({ ...form, activity: v })}
            />
          </Field>
          <Field label="เป้าหมาย">
            <Choice
              options={[
                { v: "lose", l: "ลด" },
                { v: "maintain", l: "คง" },
                { v: "gain", l: "เพิ่ม" },
              ]}
              value={form.goal}
              onChange={(v) => setForm({ ...form, goal: v })}
            />
          </Field>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
          <button style={btnGhost} onClick={() => setEdit(false)}>
            ยกเลิก
          </button>
          <button
            style={{ ...btnPrimary, flex: 1 }}
            onClick={() => {
              onSave(form);
              setEdit(false);
            }}
          >
            บันทึก
          </button>
        </div>
      </div>
    );
  }

  const activityLabel = {
    low: "นั่งทำงานทั้งวัน",
    light: "เบา (1-3 วัน/สัปดาห์)",
    moderate: "ปานกลาง (3-5 วัน/สัปดาห์)",
    high: "หนัก (6-7 วัน/สัปดาห์)",
    athlete: "นักกีฬา",
  }[profile.activity];

  const goalLabel = { lose: "ลดน้ำหนัก", gain: "เพิ่มน้ำหนัก", maintain: "คงน้ำหนักเดิม" }[profile.goal];

  return (
    <div style={{ padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 600 }}>โปรไฟล์</div>
        <button onClick={() => setEdit(true)} style={{ ...iconBtn, gap: 4, alignItems: "center" }}>
          <Edit3 size={15} color={COLORS.primary} />
          <span style={{ fontSize: 13, color: COLORS.primary, fontWeight: 600 }}>แก้ไข</span>
        </button>
      </div>

      <div
        style={{
          background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.warn})`,
          borderRadius: 20,
          padding: 20,
          color: "#fff",
          marginBottom: 16,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 48, height: 48, borderRadius: "50%", background: "rgba(255,255,255,0.25)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <User size={24} />
          </div>
          <div>
            <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 18 }}>{profile.name}</div>
            <div style={{ fontSize: 13, opacity: 0.9 }}>เป้าหมาย: {goalLabel}</div>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
        <StatBox label="อายุ" value={`${profile.age} ปี`} />
        <StatBox label="น้ำหนัก" value={`${profile.weight} กก.`} />
        <StatBox label="ส่วนสูง" value={`${profile.height} ซม.`} />
        <StatBox label="กิจกรรม" value={activityLabel} small />
      </div>

      <div style={{ background: COLORS.card, borderRadius: 16, padding: 16 }}>
        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>ผลการคำนวณแคลอรี่</div>
        <RowStat label="BMR (เผาผลาญพื้นฐาน)" value={`${goals.bmr} kcal`} />
        <RowStat label="TDEE (ใช้จริงต่อวัน)" value={`${goals.tdee} kcal`} />
        <RowStat label="เป้าหมายที่ควรกิน" value={`${goals.target} kcal`} highlight />
      </div>
    </div>
  );
}

function StatBox({ label, value, small }) {
  return (
    <div style={{ background: COLORS.card, borderRadius: 14, padding: 14 }}>
      <div style={{ fontSize: 12, color: COLORS.inkSoft }}>{label}</div>
      <div style={{ fontWeight: 700, fontSize: small ? 13 : 16, marginTop: 4 }}>{value}</div>
    </div>
  );
}

function RowStat({ label, value, highlight }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${COLORS.line}` }}>
      <span style={{ fontSize: 13, color: COLORS.inkSoft }}>{label}</span>
      <span style={{ fontSize: 14, fontWeight: 700, color: highlight ? COLORS.primary : COLORS.ink }}>{value}</span>
    </div>
  );
}

/* ---------------- BOTTOM NAV ---------------- */
function BottomNav({ tab, onChange }) {
  const items = [
    { id: "home", icon: Home, label: "หน้าหลัก" },
    { id: "history", icon: HistoryIcon, label: "ย้อนหลัง" },
    { id: "profile", icon: User, label: "โปรไฟล์" },
  ];
  return (
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        display: "flex",
        background: COLORS.card,
        borderTop: `1px solid ${COLORS.line}`,
        padding: "10px 0 14px",
      }}
    >
      {items.map((it) => {
        const Icon = it.icon;
        const active = tab === it.id;
        return (
          <button
            key={it.id}
            onClick={() => onChange(it.id)}
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 4,
              background: "none",
              border: "none",
              cursor: "pointer",
              color: active ? COLORS.primary : COLORS.inkSoft,
            }}
          >
            <Icon size={20} strokeWidth={active ? 2.4 : 2} />
            <span style={{ fontSize: 11, fontWeight: active ? 700 : 500 }}>{it.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ---------------- shared styles ---------------- */
const input = {
  width: "100%",
  padding: "12px 14px",
  borderRadius: 12,
  border: `1.5px solid ${COLORS.line}`,
  fontSize: 15,
  background: COLORS.card,
  color: COLORS.ink,
  outline: "none",
};

const btnPrimary = {
  background: COLORS.primary,
  color: "#fff",
  border: "none",
  borderRadius: 14,
  padding: "14px 20px",
  fontWeight: 700,
  fontSize: 15,
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  gap: 6,
  justifyContent: "center",
};

const btnGhost = {
  background: "transparent",
  color: COLORS.ink,
  border: `1.5px solid ${COLORS.line}`,
  borderRadius: 14,
  padding: "14px 16px",
  fontWeight: 600,
  fontSize: 14,
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  gap: 4,
};
