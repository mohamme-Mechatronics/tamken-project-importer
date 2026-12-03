import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Lock, LayoutGrid, FilePlus2, Moon, Sun, LogOut } from "lucide-react";
import { listCatalog } from "@/lib/crm.functions";
import { Catalog } from "@/components/Catalog";
import { QuoteBuilder } from "@/components/QuoteBuilder";
import { FrontendRedirect } from "@/components/FrontendRedirect";
import { BrandMark } from "@/components/BrandMark";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "رافال للطاقة المتجددة — الأصناف وعروض الأسعار" },
      { name: "description", content: "كتالوج أصناف رافال للطاقة المتجددة وإنشاء عروض الأسعار." },
      { property: "og:title", content: "رافال للطاقة المتجددة — الأصناف وعروض الأسعار" },
      { property: "og:description", content: "كتالوج الأصناف وإنشاء عروض الأسعار من مكان واحد." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const PW_KEY = "actes_pw";

function Index() {
  const [pw, setPw] = useState<string | null>(null);
  useEffect(() => { setPw(localStorage.getItem(PW_KEY)); }, []);
  if (!pw) return <Login onOk={(p) => { localStorage.setItem(PW_KEY, p); setPw(p); }} />;
  return <Dashboard pw={pw} onLogout={() => { localStorage.removeItem(PW_KEY); setPw(null); }} />;
}

function Login({ onOk }: { onOk: (p: string) => void }) {
  const check = useServerFn(listCatalog);
  const [v, setV] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div dir="rtl" className="rafal-backdrop flex min-h-screen items-center justify-center p-6">
      <FrontendRedirect />
      <form
        className="w-full max-w-sm space-y-5 rounded-3xl border border-border bg-card p-7 shadow-xl"
        onSubmit={async (e) => {
          e.preventDefault(); setBusy(true); setErr("");
          try { await check({ data: { pw: v } }); onOk(v); }
          catch { setErr("كلمة المرور غير صحيحة"); }
          finally { setBusy(false); }
        }}
      >
        <div className="flex flex-col items-center gap-3">
          <BrandMark className="h-14" />
          <p className="text-sm font-semibold text-muted-foreground">رافــــــــال للطاقة المتجددة</p>
          <span className="h-0.5 w-16 rounded-full bg-primary" />
        </div>
        <label className="block text-sm text-muted-foreground">كلمة المرور</label>
        <div className="relative">
          <Lock className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input type="password" value={v} onChange={(e) => setV(e.target.value)} className="w-full rounded-xl border border-input bg-background py-2 pl-3 pr-9 outline-hidden focus:ring-2 focus:ring-ring" />
        </div>
        {err && <p className="text-sm text-destructive">{err}</p>}
        <button disabled={busy || !v} className="w-full rounded-xl bg-primary py-2.5 font-semibold text-primary-foreground shadow-md transition hover:opacity-90 disabled:opacity-60">
          {busy ? "جاري الدخول..." : "دخول"}
        </button>
      </form>
    </div>
  );
}

function Dashboard({ pw, onLogout }: { pw: string; onLogout: () => void }) {
  const [view, setView] = useState<"catalog" | "quote">("quote");
  const [dark, setDark] = useState(false);
  useEffect(() => { const d = localStorage.getItem("actes_dark") === "1"; setDark(d); document.documentElement.classList.toggle("dark", d); }, []);
  const toggleDark = () => { const d = !dark; setDark(d); localStorage.setItem("actes_dark", d ? "1" : "0"); document.documentElement.classList.toggle("dark", d); };
  const tabs = [
    { k: "quote" as const, l: "إنشاء عرض سعر", i: FilePlus2 },
    { k: "catalog" as const, l: "الأصناف", i: LayoutGrid },
  ];
  return (
    <div dir="rtl" className="flex min-h-screen flex-col bg-background">
      <FrontendRedirect />
      <header className="sticky top-0 z-20 border-b border-border bg-card/90 backdrop-blur">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <BrandMark className="h-8 shrink-0 md:h-9" />
            <span className="hidden truncate border-r border-border pr-3 text-sm font-semibold text-muted-foreground sm:block">للطاقة المتجددة</span>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button onClick={toggleDark} aria-label={dark ? "الوضع الفاتح" : "الوضع الليلي"} className="rounded-lg p-2 text-muted-foreground hover:bg-muted">
              {dark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
            <button onClick={onLogout} aria-label="تسجيل الخروج" className="rounded-lg p-2 text-muted-foreground hover:bg-muted"><LogOut className="h-4 w-4" /></button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-2 px-4 pb-3">
          {tabs.map((t) => (
            <button key={t.k} onClick={() => setView(t.k)}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${view === t.k ? "bg-primary text-primary-foreground shadow-md" : "bg-muted text-muted-foreground hover:text-foreground"}`}>
              <t.i className="h-4 w-4" />{t.l}
            </button>
          ))}
        </nav>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 p-3 md:p-5">
        <div className="rounded-2xl border border-border bg-card shadow-sm">
          {view === "catalog" ? <Catalog pw={pw} /> : <QuoteBuilder pw={pw} />}
        </div>
      </main>
      <footer className="py-4 text-center text-xs text-muted-foreground">رافــــــــال للطاقة المتجددة · <span dir="ltr">RAFAL®</span></footer>
    </div>
  );
}
