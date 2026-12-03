import { useEffect, useState } from "react";
import { Settings, X } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { getFrontendUrl, saveFrontendUrl, testFrontendUrl } from "@/lib/crm.functions";
import { BotArrivalTest } from "@/components/BotArrivalTest";

const SETTINGS_PASSWORD = "777687107";

export function ConnectionSettings({ pw }: { pw: string }) {
  const [open, setOpen] = useState(false);
  const [ask, setAsk] = useState(false);
  const [code, setCode] = useState("");
  const [bad, setBad] = useState(false);
  const [current, setCurrent] = useState("");
  const [def, setDef] = useState("");
  const [url, setUrl] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const get = useServerFn(getFrontendUrl);
  const test = useServerFn(testFrontendUrl);
  const save = useServerFn(saveFrontendUrl);

  useEffect(() => {
    if (!open) return;
    setMsg(null);
    get().then((r) => { setCurrent(r.url); setDef(r.defaultUrl); setUrl(r.url); }).catch((e) => setMsg({ ok: false, t: e.message }));
  }, [open]);

  const run = async (fn: () => Promise<{ ok: boolean; message: string; url?: string }>) => {
    setBusy(true); setMsg(null);
    try { const r = await fn(); setMsg({ ok: r.ok, t: r.message }); if (r.ok && r.url) { setCurrent(r.url); setUrl(r.url); } }
    catch (e) { setMsg({ ok: false, t: (e as Error).message }); }
    setBusy(false);
  };

  return (
    <>
      <button onClick={() => { setCode(""); setBad(false); setAsk(true); }} aria-label="الإعدادات" title="الإعدادات" className="rounded-lg p-2 text-muted-foreground hover:bg-muted">
        <Settings className="h-5 w-5" />
      </button>
      {ask && (
        <div dir="rtl" className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4" onClick={() => setAsk(false)}>
          <form className="w-full max-w-xs space-y-3 rounded-xl border border-border bg-card p-4 text-card-foreground shadow-lg" onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => { e.preventDefault(); if (code === SETTINGS_PASSWORD) { setAsk(false); setOpen(true); } else setBad(true); }}>
            <h2 className="font-bold">كلمة سر الإعدادات</h2>
            <input autoFocus type="password" inputMode="numeric" value={code} onChange={(e) => setCode(e.target.value)} aria-label="كلمة سر الإعدادات" className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" />
            {bad && <p className="text-sm text-destructive">كلمة السر غير صحيحة</p>}
            <button className="w-full rounded-lg bg-primary py-2 text-sm font-semibold text-primary-foreground">دخول</button>
          </form>
        </div>
      )}
      {open && (
        <div dir="rtl" className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4" onClick={() => setOpen(false)}>
          <div className="max-h-[90dvh] w-full max-w-md space-y-3 overflow-y-auto rounded-xl border border-border bg-card p-4 text-card-foreground shadow-lg" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-bold">إعدادات الاتصال</h2>
              <button onClick={() => setOpen(false)} aria-label="إغلاق"><X className="h-4 w-4" /></button>
            </div>
            <div className="text-sm"><span className="text-muted-foreground">رابط واجهة التطبيق: </span><span dir="ltr" className="font-mono">{current || "..."}</span></div>
            <input dir="ltr" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..."
              className="w-full rounded-lg border border-input bg-background px-3 py-2 font-mono text-sm" />
            {msg && <p className={`text-sm ${msg.ok ? "text-primary" : "text-destructive"}`}>{msg.t}</p>}
            <div className="flex flex-wrap gap-2">
              <button disabled={busy} onClick={() => run(() => test({ data: { pw, url } }))} className="flex-1 rounded-lg border border-border px-3 py-2 text-sm font-semibold disabled:opacity-50">اختبار الاتصال</button>
              <button disabled={busy} onClick={() => run(() => save({ data: { pw, url } }))} className="flex-1 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">حفظ التغييرات</button>
              <button disabled={busy} onClick={() => run(() => save({ data: { pw, url: def, reset: true } }))} className="w-full rounded-lg border border-border px-3 py-2 text-sm disabled:opacity-50">استعادة الرابط الافتراضي</button>
            </div>
            <BotArrivalTest pw={pw} />
          </div>
        </div>
      )}
    </>
  );
}
