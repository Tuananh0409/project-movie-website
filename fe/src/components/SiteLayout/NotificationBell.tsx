import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import clsx from "clsx";
import { Bell, Clapperboard, Loader2 } from "lucide-react";
import notificationAPI, {
  type AppNotification,
} from "@/services/notificationAPI";
import { getMediaUrl } from "@/helpers/media";

const POLL_MS = 30_000;

function formatRelativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return "Vừa xong";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min} phút trước`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} giờ trước`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d} ngày trước`;
  return new Date(iso).toLocaleDateString("vi-VN");
}

export const NotificationBell: React.FC = () => {
  const navigate = useNavigate();
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [items, setItems] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const count = await notificationAPI.getUnreadCount();
      setUnreadCount(count);
    } catch {
      /* ignore polling errors */
    }
  }, []);

  useEffect(() => {
    fetchUnreadCount();
    const id = setInterval(fetchUnreadCount, POLL_MS);
    return () => clearInterval(id);
  }, [fetchUnreadCount]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const openDropdown = async () => {
    setOpen(true);
    setLoading(true);
    setUnreadCount(0);
    try {
      await notificationAPI.markAllAsRead();
      const { items: list } = await notificationAPI.list(15, 0);
      setItems(list);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  const handleBellClick = () => {
    if (open) {
      setOpen(false);
      return;
    }
    void openDropdown();
  };

  const handleItemClick = (n: AppNotification) => {
    setOpen(false);
    if (n.link) {
      navigate(n.link);
    }
  };

  const displayBadge =
    unreadCount > 99 ? "99+" : unreadCount > 0 ? String(unreadCount) : null;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={handleBellClick}
        className="relative rounded-xl p-2.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
        aria-label="Thông báo"
        aria-expanded={open}
        aria-haspopup="true"
      >
        <Bell size={20} />
        {displayBadge && (
          <span className="absolute right-1 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-[rgb(3,3,43)]">
            {displayBadge}
          </span>
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-[100] mt-2 w-[min(100vw-2rem,22rem)] overflow-hidden rounded-xl border border-white/10 bg-[#12122a] shadow-xl shadow-black/40 sm:w-80"
        >
          <div className="border-b border-white/10 px-4 py-3">
            <h3 className="text-sm font-bold text-white">Thông báo</h3>
          </div>

          <div className="max-h-[min(70vh,24rem)] overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-400">
                <Loader2 size={18} className="animate-spin" />
                Đang tải...
              </div>
            ) : items.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-slate-400">
                Chưa có thông báo
              </p>
            ) : (
              <ul className="divide-y divide-white/5">
                {items.map((n) => (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => handleItemClick(n)}
                      className={clsx(
                        "flex w-full gap-3 px-4 py-3 text-left transition hover:bg-white/5",
                        !n.is_read && "bg-violet-600/10"
                      )}
                    >
                      <NotificationPoster n={n} />
                      <span className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-violet-300">
                          {n.title}
                        </p>
                        <p className="mt-0.5 text-sm leading-snug text-white">
                          {n.message}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {formatRelativeTime(n.created_at)}
                        </p>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

function NotificationPoster({ n }: { n: AppNotification }) {
  const [imgError, setImgError] = useState(false);
  const posterUrl = getMediaUrl(n.movie_img_url);

  if (posterUrl && !imgError) {
    return (
      <span className="relative mt-0.5 h-12 w-9 shrink-0 overflow-hidden rounded-md bg-slate-800 ring-1 ring-white/10">
        <img
          src={posterUrl}
          alt={n.movie_title || n.title}
          className="h-full w-full object-cover"
          onError={() => setImgError(true)}
        />
      </span>
    );
  }

  return (
    <span className="mt-0.5 flex h-12 w-9 shrink-0 items-center justify-center rounded-md bg-violet-600/25 text-violet-300 ring-1 ring-white/10">
      <Clapperboard size={18} />
    </span>
  );
}

export default NotificationBell;
