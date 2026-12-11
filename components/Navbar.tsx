"use client";
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useTheme } from "next-themes";
import { supabase } from '@/lib/supabaseClient';
import { usePathname, useRouter } from 'next/navigation';
import { User } from '@supabase/supabase-js';
// OneSignal SDK is NOT statically imported: it is dynamically imported on
// demand below, so push-notification code stays out of the Navbar chunk that
// ships on every public page. Behaviour is unchanged (init + user login).
export default function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    // 🚀 THE FIX: Sirf Client Browser par check lagao, Vercel Server ko bypass karo!
    if (typeof window !== 'undefined') {
        checkUser();

        const { data: authListener } = supabase.auth.onAuthStateChange(
          (_event, session) => {
            setUser(session?.user ?? null);
          }
        );

        return () => {
          authListener?.subscription.unsubscribe();
        };
    }
  }, []);

  async function checkUser() {
    try {
        const { data: { session } } = await supabase.auth.getSession();
        setUser(session?.user ?? null);
    } catch (error) {
        console.error("Auth check failed:", error);
    }
  }

  const isAdmin = user?.email === 'mtalha1025031@gmail.com';
const router = useRouter();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifs, setShowNotifs] = useState(false);

  const unreadCount = notifications.filter(n => !n.is_read).length;
useEffect(() => {
    if (typeof window !== 'undefined') {
      const setupOneSignal = async () => {
        try {
          // Dynamic import: keep the push SDK out of the initial bundle.
          const { default: OneSignal } = await import('react-onesignal');
          // 1. Agar pehle se init hai toh dubara mat karo
          if (!window.hasOwnProperty('OneSignal') || !(OneSignal as any).initialized) {
            await OneSignal.init({
              appId: "db29acc7-7561-4ed0-a434-9f1575225026",
              allowLocalhostAsSecureOrigin: true,
              serviceWorkerParam: { scope: "/" },
              serviceWorkerPath: "OneSignalSDKWorker.js",
            });
          }

          // 2. Login ko thora sa delay do taake SDK ready ho jaye
          if (user?.id) {
            setTimeout(async () => {
              console.log("Linking User:", user.id);
              await OneSignal.login(user.id);
            }, 1000);
          }
        } catch (error) {
          console.log("OneSignal Status:", error);
        }
      };

      setupOneSignal();
    }
  }, [user?.id]);
  useEffect(() => {
    if (user) {
      const fetchNotifs = async () => {
        const { data } = await supabase
          .from('community_notifications')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(10);
        if (data) setNotifications(data);
      };
      fetchNotifs();
    }
  }, [user]);

  const handleNotificationClick = async (notifId: string, postId: string) => {
    setNotifications(notifications.map(n => n.id === notifId ? { ...n, is_read: true } : n));
    await supabase.from('community_notifications').update({ is_read: true }).eq('id', notifId);
    setShowNotifs(false);
    router.push(`/community/${postId}`);
  };
  // 🚀 MARK ALL AS READ FUNCTION
  const handleMarkAllAsRead = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Dropdown ko band hone se rokne ke liye

    // 1. Screen par foran blue dots hata do (Optimistic Update)
    setNotifications(notifications.map(n => ({ ...n, is_read: true })));

    // 2. Background mein database update kar do
    if (user) {
      await supabase
        .from('community_notifications')
        .update({ is_read: true })
        .eq('user_id', user.id)
        .eq('is_read', false);
    }
  };
  // 🚀 CLEAR ALL NOTIFICATIONS FUNCTION
  const handleClearAll = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Dropdown ko band hone se roko

    // 1. UI se foran saaf kar do (Inbox Zero!)
    setNotifications([]);

    // 2. Database se hamesha ke liye delete kar do
    if (user) {
      await supabase
        .from('community_notifications')
        .delete()
        .eq('user_id', user.id);
    }
  };
  return (
    <header className="w-full" style={{ borderBottom: '1px solid #dddddd', background: '#ffffff' }}>
      <nav className="hs-wrap flex items-center justify-between gap-4 py-2">
        {/* LOGO — text wordmark */}
        <Link href="/" onClick={() => setIsOpen(false)} className="shrink-0" style={{ textDecoration: 'none' }}>
          <span style={{ fontSize: '22px', fontWeight: 700, lineHeight: 1.2 }}>
            <span style={{ color: '#0000cc' }}>Hire</span><span style={{ color: '#008000' }}>Skys</span>
          </span>
        </Link>

        {/* DESKTOP MENU */}
        <div className="hidden md:flex items-center gap-4" style={{ fontSize: '15px' }}>
          {!user && (
            <Link href="/#jobs" className="hs-link">Jobs</Link>
          )}
          {pathname !== '/onboarding' && (
            <Link href="/companies" className="hs-link">Companies</Link>
          )}
          <Link href="/contact" className="hs-link">Contact</Link>
          <Link href="/mcp" className="hs-link">MCP AI Search</Link>
          {!user && (
            <Link href="https://ats.hireskys.com" className="hs-link">Free ATS</Link>
          )}
          {user && (
            <Link href="/history" className="hs-link">History</Link>
          )}
          <Link href="/post-job" className="hs-btn-orange" style={{ padding: '5px 14px', fontSize: '15px' }}>
            Post a Job
          </Link>
          {user ? (
            <>
              <span className="relative">
                <button
                  onClick={() => setShowNotifs(!showNotifs)}
                  className="hs-link"
                  style={{ background: 'none', border: 0, padding: 0, fontSize: '15px', fontFamily: 'inherit' }}
                >
                  Notifications{unreadCount > 0 ? ` (${unreadCount})` : ''}
                </button>
                {showNotifs && (
                  <span
                    className="absolute right-0 z-50 block"
                    style={{ top: '100%', marginTop: '8px', width: '320px', background: '#ffffff', border: '1px solid #dddddd', textAlign: 'left' }}
                  >
                    <span className="flex items-center justify-between px-3 py-2" style={{ borderBottom: '1px solid #dddddd' }}>
                      <b>Notifications</b>
                      {unreadCount > 0 && (
                        <span className="flex items-center gap-3" style={{ fontSize: '13px' }}>
                          <button onClick={handleMarkAllAsRead} className="hs-link" style={{ background: 'none', border: 0, padding: 0, fontSize: '13px', fontFamily: 'inherit' }}>
                            Mark all read
                          </button>
                          <span className="hs-meta">{unreadCount} New</span>
                        </span>
                      )}
                    </span>
                    <span className="block" style={{ maxHeight: '350px', overflowY: 'auto' }}>
                      {notifications.length === 0 ? (
                        <span className="block px-3 py-4 hs-meta">You&apos;re all caught up!</span>
                      ) : (
                        notifications.map((notif) => (
                          <span
                            key={notif.id}
                            onClick={() => handleNotificationClick(notif.id, notif.post_id)}
                            className="block px-3 py-2 cursor-pointer"
                            style={{ borderBottom: '1px solid #eeeeee', background: !notif.is_read ? '#eef4fb' : '#ffffff' }}
                          >
                            <b>{notif.sender_name}</b> {notif.type === 'reply' ? 'replied to you.' : 'commented on your post.'}
                            {!notif.is_read && <span style={{ color: '#0000cc' }}> •</span>}
                          </span>
                        ))
                      )}
                    </span>
                    {notifications.length > 0 && (
                      <span className="block px-3 py-2 text-center" style={{ borderTop: '1px solid #dddddd' }}>
                        <button onClick={handleClearAll} className="hs-link" style={{ background: 'none', border: 0, padding: 0, fontSize: '13px', fontFamily: 'inherit' }}>
                          Clear all notifications
                        </button>
                      </span>
                    )}
                  </span>
                )}
              </span>
              {isAdmin && (
                <Link href="/admin" className="hs-link" title="Admin">Admin</Link>
              )}
              <Link href="/profile" className="hs-link">Profile</Link>
              <button
                onClick={async () => { await supabase.auth.signOut(); window.location.reload(); }}
                className="hs-link"
                style={{ background: 'none', border: 0, padding: 0, fontSize: '15px', fontFamily: 'inherit' }}
              >
                Sign Out
              </button>
            </>
          ) : (
            <Link href="/login" className="hs-link">Login</Link>
          )}
          {mounted && (
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="hs-link"
              style={{ background: 'none', border: 0, padding: 0, fontSize: '15px', fontFamily: 'inherit' }}
              aria-label="Toggle dark mode"
            >
              {theme === "dark" ? 'Light' : 'Dark'}
            </button>
          )}
        </div>

        {/* MOBILE MENU BUTTON */}
        <div className="md:hidden flex items-center gap-4" style={{ fontSize: '15px' }}>
          {mounted && (
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="hs-link"
              style={{ background: 'none', border: 0, padding: 0, fontSize: '15px', fontFamily: 'inherit' }}
              aria-label="Toggle dark mode"
            >
              {theme === "dark" ? 'Light' : 'Dark'}
            </button>
          )}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="hs-link"
            style={{ background: 'none', border: 0, padding: 0, fontSize: '15px', fontFamily: 'inherit', fontWeight: 700 }}
            aria-label="Toggle menu"
          >
            {isOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </nav>

      {/* MOBILE DROPDOWN — plain stacked links under the strip */}
      {isOpen && (
        <div className="md:hidden hs-wrap pb-4" style={{ fontSize: '15px' }}>
          <div className="flex flex-col gap-3 pt-2">
            <Link href="/post-job" onClick={() => setIsOpen(false)} className="hs-btn-orange" style={{ padding: '7px 14px', fontSize: '15px' }}>
              Post a Job
            </Link>
            {!user && (
              <Link href="https://ats.hireskys.com" onClick={() => setIsOpen(false)} className="hs-link">
                Free ATS
              </Link>
            )}
            <Link href="/mcp" onClick={() => setIsOpen(false)} className="hs-link">
              AI Search
            </Link>
            {!user && (
              <Link href="/#jobs" onClick={() => setIsOpen(false)} className="hs-link">
                Find Jobs
              </Link>
            )}
            {pathname !== '/onboarding' && (
              <Link href="/companies" onClick={() => setIsOpen(false)} className="hs-link">
                Top Companies
              </Link>
            )}
            <Link href="/contact" onClick={() => setIsOpen(false)} className="hs-link">
              Contact Us
            </Link>

            {user ? (
              <>
                <Link href="/history" onClick={() => setIsOpen(false)} className="hs-link">
                  Job History
                </Link>
                <Link href="/profile" onClick={() => setIsOpen(false)} className="hs-link">
                  My Profile
                </Link>
                {isAdmin && (
                  <Link href="/admin" onClick={() => setIsOpen(false)} className="hs-link">
                    Admin Dashboard
                  </Link>
                )}
                <button
                  onClick={async () => { await supabase.auth.signOut(); window.location.reload(); }}
                  className="hs-link text-left"
                  style={{ background: 'none', border: 0, padding: 0, fontSize: '15px', fontFamily: 'inherit' }}
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link href="/login" onClick={() => setIsOpen(false)} className="hs-link pt-2" style={{ borderTop: '1px solid #dddddd' }}>
                Login / Sign Up
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
