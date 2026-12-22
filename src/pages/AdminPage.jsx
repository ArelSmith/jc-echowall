import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Lock,
  LogOut,
  RefreshCw,
  Trash2,
  ArrowLeftRight,
  Globe,
  EyeOff,
  ExternalLink,
  Radio,
  Search,
  Sparkles,
  Eye,
} from "lucide-react";
import { swalDanger, swalToast } from "../utils/swal";

function formatTime(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export default function AdminPage() {
  const [authState, setAuthState] = useState("checking");
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeSession, setActiveSession] = useState("ibadah-1");
  const [echoes, setEchoes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [updatingSession, setUpdatingSession] = useState(false);
  const [clearingSession, setClearingSession] = useState(null);
  const [busyNoteId, setBusyNoteId] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const [sessionFilter, setSessionFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchAdminData = useCallback(async ({ silentAuthError = false } = {}) => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/admin", {
        credentials: "same-origin",
      });
      if (res.status === 401) {
        setAuthState("unauthenticated");
        if (!silentAuthError) {
          setLoginError("Sesi login berakhir, silakan masukkan password lagi.");
        }
        return false;
      }
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal memuat data admin.");
      }
      setActiveSession(data.activeSession || "ibadah-1");
      setEchoes(data.echoes || []);
      setAuthState("authenticated");
      return true;
    } catch (err) {
      setErrorMsg(err.message);
      setAuthState((prev) => (prev === "checking" ? "unauthenticated" : prev));
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) {
        await fetchAdminData({ silentAuthError: true });
      }
    })();
    return () => {
      active = false;
    };
  }, [fetchAdminData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!passwordInput) return;
    setLoggingIn(true);
    setLoginError("");
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "login", password: passwordInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Password salah.");
        return;
      }
      setPasswordInput("");
      await fetchAdminData();
    } catch {
      setLoginError("Gagal menghubungi server.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/admin", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "logout" }),
      });
    } catch {
      // Clear local UI state even if logout request fails.
    }
    setAuthState("unauthenticated");
    setEchoes([]);
    setLoginError("");
  };

  const handleSetActiveSession = async (nextSession) => {
    if (nextSession === activeSession || updatingSession) return;
    setUpdatingSession(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/admin", {
        method: "PATCH",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ type: "session", activeSession: nextSession }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal mengganti sesi aktif.");
      }
      setActiveSession(data.activeSession);
      swalToast.fire({
        icon: "success",
        title: `Sesi aktif: ${data.activeSession === "ibadah-2" ? "Ibadah 2" : "Ibadah 1"}`,
      });
    } catch (err) {
      setErrorMsg(err.message);
      swalToast.fire({ icon: "error", title: err.message });
    } finally {
      setUpdatingSession(false);
    }
  };

  const handleUpdateNote = async (id, patch) => {
    setBusyNoteId(id);
    setErrorMsg("");
    try {
      const res = await fetch("/api/admin", {
        method: "PATCH",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ type: "note", id, ...patch }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal memperbarui catatan.");
      }
      setEchoes((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
      );
      if (patch.session) {
        swalToast.fire({
          icon: "success",
          title: `Dipindah ke ${patch.session === "ibadah-2" ? "Ibadah 2" : "Ibadah 1"}`,
        });
      } else if (patch.visibility) {
        swalToast.fire({
          icon: "success",
          title: `Visibilitas diubah ke ${patch.visibility === "private" ? "Private" : "Public"}`,
        });
      }
    } catch (err) {
      setErrorMsg(err.message);
      swalToast.fire({ icon: "error", title: err.message });
    } finally {
      setBusyNoteId(null);
    }
  };

  const handleDeleteNote = async (item) => {
    const result = await swalDanger.fire({
      icon: "warning",
      title: "Hapus catatan ini?",
      text: `Catatan dari "${item.senderName || "Anonim"}" akan dihapus permanen dan tidak bisa dikembalikan.`,
      showCancelButton: true,
      confirmButtonText: "Ya, Hapus",
      cancelButtonText: "Batal",
    });
    if (!result.isConfirmed) return;

    setBusyNoteId(item.id);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/admin?id=${encodeURIComponent(item.id)}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menghapus catatan.");
      }
      setEchoes((prev) => prev.filter((e) => e.id !== item.id));
      swalToast.fire({
        icon: "success",
        title: "Catatan berhasil dihapus",
      });
    } catch (err) {
      setErrorMsg(err.message);
      swalToast.fire({ icon: "error", title: err.message });
    } finally {
      setBusyNoteId(null);
    }
  };

  const counts = useMemo(() => {
    let ibadah1 = 0;
    let ibadah2 = 0;
    for (const item of echoes) {
      if (item.session === "ibadah-2") ibadah2 += 1;
      else ibadah1 += 1;
    }
    return { all: echoes.length, ibadah1, ibadah2 };
  }, [echoes]);

  const handleClearSession = async (targetSession) => {
    const label = targetSession === "ibadah-2" ? "Ibadah 2" : "Ibadah 1";
    const total =
      targetSession === "ibadah-2" ? counts.ibadah2 : counts.ibadah1;
    if (total === 0 || clearingSession) return;

    const result = await swalDanger.fire({
      icon: "warning",
      title: `Clear All ${label}?`,
      text: `Semua ${total} pesan di ${label} (termasuk Public & Private) akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.`,
      showCancelButton: true,
      confirmButtonText: `Ya, Hapus ${total} Pesan`,
      cancelButtonText: "Batal",
    });
    if (!result.isConfirmed) return;

    setClearingSession(targetSession);
    setErrorMsg("");
    try {
      const res = await fetch(
        `/api/admin?session=${encodeURIComponent(targetSession)}`,
        {
          method: "DELETE",
          credentials: "same-origin",
        },
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Gagal membersihkan pesan ${label}.`);
      }
      setEchoes((prev) =>
        prev.filter((item) => {
          const itemSession =
            item.session === "ibadah-2" ? "ibadah-2" : "ibadah-1";
          return itemSession !== targetSession;
        }),
      );
      swalToast.fire({
        icon: "success",
        title: `${data.deletedCount ?? total} pesan ${label} dibersihkan`,
      });
    } catch (err) {
      setErrorMsg(err.message);
      swalToast.fire({ icon: "error", title: err.message });
    } finally {
      setClearingSession(null);
    }
  };

  const filteredEchoes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return echoes.filter((item) => {
      const itemSession = item.session === "ibadah-2" ? "ibadah-2" : "ibadah-1";
      if (sessionFilter !== "all" && itemSession !== sessionFilter) {
        return false;
      }
      if (!q) return true;
      return (
        (item.senderName || "").toLowerCase().includes(q) ||
        (item.gratitude2026 || "").toLowerCase().includes(q) ||
        (item.hope2027 || "").toLowerCase().includes(q)
      );
    });
  }, [echoes, sessionFilter, searchQuery]);

  if (authState === "checking") {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-white border-2 border-stone-900 rounded-3xl px-8 py-6 shadow-[5px_6px_0px_#1c1917]">
          <p className="text-xs font-extrabold text-stone-700">
            Memeriksa sesi admin...
          </p>
        </div>
      </div>
    );
  }

  if (authState !== "authenticated") {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-white border-2 border-stone-900 rounded-3xl p-7 shadow-[5px_6px_0px_#1c1917]">
          <div className="flex items-center gap-2.5 mb-2">
            <span className="w-10 h-10 rounded-2xl bg-amber-200 border-2 border-stone-900 flex items-center justify-center">
              <Lock className="w-5 h-5 text-stone-900" />
            </span>
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
                JC • EchoWall
              </p>
              <h1 className="text-xl font-extrabold text-stone-900 leading-tight">
                Admin Panel
              </h1>
            </div>
          </div>

          <p className="text-xs font-medium text-stone-500 mb-5">
            Masukkan password admin untuk mengatur sesi ibadah aktif dan
            mengelola pesan.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-extrabold uppercase tracking-wider text-stone-700 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoFocus
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Masukkan password admin..."
                  className="w-full rounded-2xl bg-[#FAF7F2] border-2 border-stone-300 pl-4 pr-11 py-2.5 text-sm font-medium text-stone-900 focus:outline-none focus:border-stone-900 focus:bg-white transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? "Sembunyikan password" : "Lihat password"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-900 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {loginError && (
              <p className="text-xs font-bold text-rose-700 bg-rose-100 border border-rose-300 rounded-xl px-3 py-2">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn || !passwordInput}
              className="w-full bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-white font-extrabold py-3 rounded-2xl transition cursor-pointer shadow-[3px_4px_0px_#f59e0b]"
            >
              {loggingIn ? "Memverifikasi..." : "Masuk Admin"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-6 px-4 sm:py-10 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 bg-white border-2 border-stone-900 px-6 py-4 rounded-3xl shadow-[5px_6px_0px_#1c1917]">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2 text-stone-900">
              <Sparkles className="w-6 h-6 text-amber-500" /> Admin • EchoWall
            </h1>
            <p className="text-xs font-medium text-stone-500 mt-0.5">
              Atur sesi ibadah aktif & kelola seluruh pesan Ibadah 1 dan Ibadah
              2
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/wall/ibadah-1"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl bg-[#FAF7F2] border-2 border-stone-300 hover:border-stone-900 text-stone-800 transition"
            >
              Wall Ibadah 1 <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href="/wall/ibadah-2"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl bg-[#FAF7F2] border-2 border-stone-300 hover:border-stone-900 text-stone-800 transition"
            >
              Wall Ibadah 2 <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => fetchAdminData()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl bg-amber-200 border-2 border-stone-900 text-stone-900 hover:bg-amber-300 transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl bg-stone-900 text-white hover:bg-stone-700 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Keluar
            </button>
          </div>
        </header>

        {errorMsg && (
          <div className="bg-rose-100 border-2 border-rose-700 text-rose-900 text-xs font-bold px-4 py-3 rounded-2xl">
            {errorMsg}
          </div>
        )}

        <section className="bg-white border-2 border-stone-900 p-6 rounded-3xl shadow-[5px_6px_0px_#1c1917]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-stone-900 flex items-center gap-2">
                <Radio className="w-4 h-4 text-emerald-600" /> Sesi Ibadah Aktif
                Saat Ini
              </h2>
              <p className="text-xs font-medium text-stone-500 mt-1">
                Setiap catatan baru yang diisi user akan otomatis masuk ke sesi{" "}
                <strong className="text-stone-900">
                  {activeSession === "ibadah-2" ? "Ibadah 2" : "Ibadah 1"}
                </strong>
                .
              </p>
            </div>
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-200 border-2 border-stone-900 text-stone-900 text-xs font-extrabold">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse" />
              AKTIF: {activeSession === "ibadah-2" ? "IBADAH 2" : "IBADAH 1"}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={updatingSession}
              onClick={() => handleSetActiveSession("ibadah-1")}
              className={`py-3.5 px-4 rounded-2xl border-2 text-sm font-extrabold transition cursor-pointer disabled:opacity-60 ${
                activeSession === "ibadah-1"
                  ? "bg-stone-900 border-stone-900 text-white shadow-[3px_4px_0px_#f59e0b]"
                  : "bg-[#FAF7F2] border-stone-300 text-stone-700 hover:border-stone-900"
              }`}
            >
              Ibadah 1 ({counts.ibadah1} pesan)
            </button>
            <button
              type="button"
              disabled={updatingSession}
              onClick={() => handleSetActiveSession("ibadah-2")}
              className={`py-3.5 px-4 rounded-2xl border-2 text-sm font-extrabold transition cursor-pointer disabled:opacity-60 ${
                activeSession === "ibadah-2"
                  ? "bg-stone-900 border-stone-900 text-white shadow-[3px_4px_0px_#f59e0b]"
                  : "bg-[#FAF7F2] border-stone-300 text-stone-700 hover:border-stone-900"
              }`}
            >
              Ibadah 2 ({counts.ibadah2} pesan)
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-stone-200">
            <button
              type="button"
              disabled={counts.ibadah1 === 0 || Boolean(clearingSession)}
              onClick={() => handleClearSession("ibadah-1")}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border-2 border-rose-700 bg-rose-50 hover:bg-rose-100 text-rose-900 text-xs font-extrabold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {clearingSession === "ibadah-1"
                ? "Menghapus Ibadah 1..."
                : `Clear All Ibadah 1 (${counts.ibadah1})`}
            </button>
            <button
              type="button"
              disabled={counts.ibadah2 === 0 || Boolean(clearingSession)}
              onClick={() => handleClearSession("ibadah-2")}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border-2 border-rose-700 bg-rose-50 hover:bg-rose-100 text-rose-900 text-xs font-extrabold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {clearingSession === "ibadah-2"
                ? "Menghapus Ibadah 2..."
                : `Clear All Ibadah 2 (${counts.ibadah2})`}
            </button>
          </div>
        </section>

        <section className="bg-white border-2 border-stone-900 p-6 rounded-3xl shadow-[5px_6px_0px_#1c1917] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: "all", label: `Semua (${counts.all})` },
                { key: "ibadah-1", label: `Ibadah 1 (${counts.ibadah1})` },
                { key: "ibadah-2", label: `Ibadah 2 (${counts.ibadah2})` },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setSessionFilter(tab.key)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border-2 transition cursor-pointer ${
                    sessionFilter === tab.key
                      ? "bg-stone-900 border-stone-900 text-white shadow-[2px_2px_0px_#f59e0b]"
                      : "bg-[#FAF7F2] border-stone-300 text-stone-700 hover:border-stone-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama atau isi pesan..."
                className="w-full rounded-xl bg-[#FAF7F2] border-2 border-stone-300 pl-9 pr-3 py-2 text-xs font-medium text-stone-900 focus:outline-none focus:border-stone-900 focus:bg-white transition"
              />
            </div>
          </div>

          {loading && echoes.length === 0 ? (
            <div className="text-center py-12 text-xs font-bold text-stone-500">
              Memuat pesan...
            </div>
          ) : filteredEchoes.length === 0 ? (
            <div className="text-center py-12 bg-[#FAF7F2] rounded-2xl border-2 border-dashed border-stone-300">
              <p className="text-sm font-extrabold text-stone-700">
                Belum ada pesan di filter ini.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border-2 border-stone-900">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FAF7F2] border-b-2 border-stone-900 text-[11px] font-extrabold uppercase tracking-wider text-stone-700">
                    <th className="py-3 px-3.5 whitespace-nowrap">Pengirim</th>
                    <th className="py-3 px-3 whitespace-nowrap">Sesi</th>
                    <th className="py-3 px-3 whitespace-nowrap">Status</th>
                    <th className="py-3 px-3.5">Syukur 2026</th>
                    <th className="py-3 px-3.5">Harapan 2027</th>
                    <th className="py-3 px-3.5 text-right whitespace-nowrap">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 bg-white text-xs">
                  {filteredEchoes.map((item) => {
                    const isIbadah2 = item.session === "ibadah-2";
                    const nextSession = isIbadah2 ? "ibadah-1" : "ibadah-2";
                    const isPublic = item.visibility !== "private";
                    const nextVisibility = isPublic ? "private" : "public";
                    const isBusy = busyNoteId === item.id;

                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-[#FAF7F2]/80 transition align-top"
                      >
                        <td className="py-2.5 px-3.5 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <span className="text-base leading-none">
                              {item.sticker || "✨"}
                            </span>
                            <span className="font-extrabold text-stone-900">
                              {item.senderName || "Anonim"}
                            </span>
                          </div>
                          {item.createdAt && (
                            <p className="text-[10px] font-semibold text-stone-400 mt-0.5 pl-6">
                              {formatTime(item.createdAt)}
                            </p>
                          )}
                        </td>

                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span
                            className={`inline-block text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border border-stone-900 ${
                              isIbadah2
                                ? "bg-sky-200 text-sky-950"
                                : "bg-amber-200 text-amber-950"
                            }`}
                          >
                            {isIbadah2 ? "Ibadah 2" : "Ibadah 1"}
                          </span>
                        </td>

                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border border-stone-900 ${
                              isPublic
                                ? "bg-emerald-200 text-emerald-950"
                                : "bg-stone-200 text-stone-700"
                            }`}
                          >
                            {isPublic ? (
                              <>
                                <Globe className="w-3 h-3" /> Public
                              </>
                            ) : (
                              <>
                                <Lock className="w-3 h-3" /> Private
                              </>
                            )}
                          </span>
                        </td>

                        <td className="py-2.5 px-3.5 text-stone-800 font-medium max-w-60 wrap-break-word">
                          {item.gratitude2026}
                        </td>

                        <td className="py-2.5 px-3.5 text-stone-800 font-medium max-w-60 wrap-break-word">
                          {item.hope2027}
                        </td>

                        <td className="py-2.5 px-3.5 whitespace-nowrap text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              disabled={isBusy}
                              title={`Pindah ke ${isIbadah2 ? "Ibadah 1" : "Ibadah 2"}`}
                              onClick={() =>
                                handleUpdateNote(item.id, {
                                  session: nextSession,
                                })
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-[#FAF7F2] border border-stone-300 hover:border-stone-900 text-stone-800 transition cursor-pointer disabled:opacity-50"
                            >
                              <ArrowLeftRight className="w-3 h-3" />
                              {isIbadah2 ? "Ke Ibd 1" : "Ke Ibd 2"}
                            </button>

                            <button
                              type="button"
                              disabled={isBusy}
                              title={
                                isPublic ? "Jadikan Private" : "Jadikan Public"
                              }
                              onClick={() =>
                                handleUpdateNote(item.id, {
                                  visibility: nextVisibility,
                                })
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-[#FAF7F2] border border-stone-300 hover:border-stone-900 text-stone-800 transition cursor-pointer disabled:opacity-50"
                            >
                              {isPublic ? (
                                <>
                                  <EyeOff className="w-3 h-3" /> Private
                                </>
                              ) : (
                                <>
                                  <Globe className="w-3 h-3" /> Public
                                </>
                              )}
                            </button>

                            <a
                              href={`/note/${item.id}`}
                              target="_blank"
                              rel="noreferrer"
                              title="Buka halaman detail"
                              className="inline-flex items-center justify-center p-1.5 rounded-lg bg-[#FAF7F2] border border-stone-300 hover:border-stone-900 text-stone-800 transition"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>

                            <button
                              type="button"
                              disabled={isBusy}
                              title="Hapus catatan"
                              onClick={() => handleDeleteNote(item)}
                              className="inline-flex items-center justify-center p-1.5 rounded-lg bg-rose-100 border border-rose-700 text-rose-900 hover:bg-rose-200 transition cursor-pointer disabled:opacity-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
