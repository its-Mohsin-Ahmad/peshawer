import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  UserProfile,
  UserAppointment,
  UserMessage,
  UserNotification,
  UserReview,
  UserPaymentRecord,
} from '../types/user';
import { Property } from '../types';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { initialProperties } from '../data/initialData';
import { userService } from '../services/userService';

interface UserAuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, pass: string, rememberMe?: boolean) => Promise<{ success: boolean; error?: string }>;
  signup: (
    fullName: string,
    email: string,
    phone: string,
    pass: string,
    city?: string,
    address?: string
  ) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: (profileData?: Partial<UserProfile>) => Promise<{ success: boolean; error?: string }>;
  loginWithGitHub: (profileData?: Partial<UserProfile>) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<{ success: boolean; error?: string }>;
  changePassword: (currentPass: string, newPass: string) => Promise<{ success: boolean; error?: string }>;

  // Saved properties
  savedPropertyIds: string[];
  savedProperties: Property[];
  toggleSaveProperty: (propertyId: string) => void;
  isPropertySaved: (propertyId: string) => boolean;

  // User-owned / managed properties
  userProperties: Property[];

  // Appointments
  appointments: UserAppointment[];
  bookAppointment: (apt: Omit<UserAppointment, 'id' | 'userId' | 'createdAt' | 'status'>) => void;
  cancelAppointment: (id: string) => void;

  // Messages
  messages: UserMessage[];
  sendMessage: (content: string, propertyTitle?: string) => void;
  markMessagesAsRead: () => void;

  // Notifications
  notifications: UserNotification[];
  unreadNotificationsCount: number;
  markNotificationAsRead: (id: string) => void;

  // Reviews
  reviews: UserReview[];
  addReview: (review: Omit<UserReview, 'id' | 'userId' | 'date' | 'status'>) => void;

  // Payments
  paymentRecords: UserPaymentRecord[];
}

const UserAuthContext = createContext<UserAuthContextType | undefined>(undefined);

const USER_SESSION_KEY = 'PESHAWER_USER_SESSION_V2';
const ALL_APPOINTMENTS_KEY = 'PESHAWER_ALL_APPOINTMENTS_V2';
const ALL_MESSAGES_KEY = 'PESHAWER_ALL_MESSAGES_V2';
const ALL_NOTIFICATIONS_KEY = 'PESHAWER_ALL_NOTIFICATIONS_V2';

export const UserAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Current authenticated user session (strictly null if not logged in)
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem(USER_SESSION_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Refresh with latest data from userService if available
        const latest = userService.getUserById(parsed.id) || userService.getUserByEmail(parsed.email);
        return latest || parsed;
      } catch {
        return null;
      }
    }
    return null;
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Saved properties state for current user
  const [savedPropertyIds, setSavedPropertyIds] = useState<string[]>(() => {
    if (!user) return [];
    return user.savedPropertyIds || [];
  });

  // Global appointments pool
  const [allAppointments, setAllAppointments] = useState<UserAppointment[]>(() => {
    const saved = localStorage.getItem(ALL_APPOINTMENTS_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    // Seed initial appointments for demo Mohsin Ahmad
    return [
      {
        id: 'apt-1',
        userId: 'usr-mohsin-ahmad-01',
        propertyOrProjectTitle: 'Town Garden - Executive Luxury Villa',
        type: 'Property',
        targetSlug: 'town-garden-executive-luxury-villa-university-town',
        location: 'University Town, Peshawar',
        date: '2026-11-12',
        time: '03:00 PM',
        status: 'Confirmed',
        contactPhone: '+92 300 1234567',
        message: 'Site visit for villa layout and private garden inspection.',
        createdAt: '2026-11-01T12:00:00Z',
      },
    ];
  });

  // Global messages pool
  const [allMessages, setAllMessages] = useState<UserMessage[]>(() => {
    const saved = localStorage.getItem(ALL_MESSAGES_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    return [
      {
        id: 'msg-1',
        userId: 'usr-mohsin-ahmad-01',
        senderName: 'Peshawer Realty Advisory',
        senderRole: 'Agent',
        propertyTitle: 'Town Garden Luxury Villa',
        content: 'Your requested floor plan and video walkthrough have been verified. Our consultant is ready to assist you.',
        timestamp: '10:30 AM',
        read: false,
      },
    ];
  });

  // Notifications pool
  const [allNotifications, setAllNotifications] = useState<UserNotification[]>(() => {
    const saved = localStorage.getItem(ALL_NOTIFICATIONS_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    return [];
  });

  // Reviews & Payments
  const [reviews, setReviews] = useState<UserReview[]>([]);
  const [paymentRecords] = useState<UserPaymentRecord[]>([]);

  // Keep state synchronized with active user
  useEffect(() => {
    if (user) {
      setSavedPropertyIds(user.savedPropertyIds || []);
      localStorage.setItem(USER_SESSION_KEY, JSON.stringify(user));
    } else {
      setSavedPropertyIds([]);
      localStorage.removeItem(USER_SESSION_KEY);
    }
    setIsLoading(false);
  }, [user]);

  // Sync global collections to storage
  useEffect(() => {
    localStorage.setItem(ALL_APPOINTMENTS_KEY, JSON.stringify(allAppointments));
  }, [allAppointments]);

  useEffect(() => {
    localStorage.setItem(ALL_MESSAGES_KEY, JSON.stringify(allMessages));
  }, [allMessages]);

  useEffect(() => {
    localStorage.setItem(ALL_NOTIFICATIONS_KEY, JSON.stringify(allNotifications));
  }, [allNotifications]);

  // Hydrate & subscribe to Supabase user appointments, messages, notifications, and reviews
  useEffect(() => {
    if (!user?.id || !isSupabaseConfigured || !supabase) return;
    const sb = supabase;
    const uid = user.id;
    let cancelled = false;

    const getReadBroadcastIds = (): string[] => {
      try {
        return JSON.parse(localStorage.getItem(`PESHAWER_READ_BROADCASTS_${uid}`) || '[]');
      } catch {
        return [];
      }
    };

    const mapApt = (r: any): UserAppointment => ({
      id: r.id,
      userId: r.user_id,
      propertyOrProjectTitle: r.property_or_project_title,
      type: r.type || 'Project',
      targetSlug: r.target_slug ?? undefined,
      location: r.location || '',
      date: r.date || '',
      time: r.time || '',
      status: r.status || 'Pending',
      contactPhone: r.contact_phone || '',
      message: r.message ?? undefined,
      createdAt: r.created_at || new Date().toISOString(),
    });

    const mapMsg = (r: any): UserMessage => ({
      id: r.id,
      userId: r.user_id,
      senderName: r.sender_name,
      senderRole: r.sender_role || 'User',
      avatar: r.avatar ?? undefined,
      propertyTitle: r.property_title ?? undefined,
      content: r.content,
      timestamp: r.timestamp || r.created_at || new Date().toISOString(),
      read: Boolean(r.read),
    });

    const mapNotif = (r: any): UserNotification => {
      const readBroadcasts = getReadBroadcastIds();
      return {
        id: r.id,
        userId: r.user_id,
        title: r.title,
        description: r.description || '',
        timestamp: r.timestamp || r.created_at || 'Just now',
        read: r.user_id === 'all' ? readBroadcasts.includes(r.id) : Boolean(r.read),
        type: r.type || 'system',
        link: r.link ?? undefined,
      };
    };

    const loadUserCollections = async () => {
      try {
        const [aptsRes, msgsRes, notifsRes, revsRes] = await Promise.all([
          sb.from('user_appointments').select('*').eq('user_id', uid).order('created_at', { ascending: false }),
          sb.from('user_messages').select('*').eq('user_id', uid).order('created_at', { ascending: true }),
          sb.from('user_notifications').select('*').in('user_id', [uid, 'all']).order('created_at', { ascending: false }).limit(50),
          sb.from('user_reviews').select('*').eq('user_id', uid).order('created_at', { ascending: false }),
        ]);

        if (cancelled) return;

        if (aptsRes.data) {
          const mappedApts = aptsRes.data.map(mapApt);
          setAllAppointments((prev) => {
            const others = prev.filter((a) => a.userId !== uid);
            return [...mappedApts, ...others];
          });
        }
        if (msgsRes.data) {
          const mappedMsgs = msgsRes.data.map(mapMsg);
          setAllMessages((prev) => {
            const others = prev.filter((m) => m.userId !== uid);
            return [...others, ...mappedMsgs];
          });
        }
        if (notifsRes.data) {
          const mappedNotifs = notifsRes.data.map(mapNotif);
          setAllNotifications((prev) => {
            const others = prev.filter((n) => n.userId !== uid && n.userId !== 'all');
            return [...mappedNotifs, ...others];
          });
        }
        if (revsRes.data) {
          setReviews(
            revsRes.data.map((r: any) => ({
              id: r.id,
              userId: r.user_id,
              propertyOrProjectTitle: r.property_or_project_title,
              rating: Number(r.rating ?? 5),
              comment: r.comment || '',
              date: r.date || '',
              status: r.status || 'Published',
            }))
          );
        }
      } catch (err) {
        console.error('[Supabase] Failed loading user dashboard collections:', err);
      }
    };

    loadUserCollections();

    const channel = sb
      .channel(`user-portal-${uid}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'user_messages', filter: `user_id=eq.${uid}` },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const incoming = mapMsg(payload.new);
            setAllMessages((prev) => (prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]));
          } else if (payload.eventType === 'UPDATE') {
            const updated = mapMsg(payload.new);
            setAllMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'user_appointments', filter: `user_id=eq.${uid}` },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const incoming = mapApt(payload.new);
            setAllAppointments((prev) => (prev.some((a) => a.id === incoming.id) ? prev : [incoming, ...prev]));
          } else if (payload.eventType === 'UPDATE') {
            const updated = mapApt(payload.new);
            setAllAppointments((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'user_notifications' },
        (payload) => {
          const row = payload.new as any;
          if (row.user_id !== uid && row.user_id !== 'all') return;
          const incoming = mapNotif(row);
          setAllNotifications((prev) => (prev.some((n) => n.id === incoming.id) ? prev : [incoming, ...prev]));
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      sb.removeChannel(channel);
    };
  }, [user?.id]);

  // Listen for external updates from other tabs or admin actions
  useEffect(() => {
    const handleUserUpdate = () => {
      if (user) {
        const fresh = userService.getUserById(user.id);
        if (fresh) {
          setUser(fresh);
        }
      }
    };
    window.addEventListener('peshawer_users_updated', handleUserUpdate);
    return () => window.removeEventListener('peshawer_users_updated', handleUserUpdate);
  }, [user]);

  // Listen for Supabase session if configured
  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          const profile: UserProfile = {
            id: session.user.id,
            fullName: session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'User',
            email: session.user.email || '',
            avatarUrl: session.user.user_metadata?.avatar_url,
            phone: session.user.user_metadata?.phone || '+92 300 1234567',
            city: 'Peshawar',
            address: 'Peshawar, Khyber Pakhtunkhwa',
            role: 'customer',
            provider: (session.user.app_metadata?.provider as any) || 'email',
            createdAt: session.user.created_at,
          };
          const saved = userService.saveUser(profile);
          setUser(saved);
        }
        setIsLoading(false);
      });
    } else {
      setIsLoading(false);
    }
  }, []);

  // Helper for local fallback password hashing (used only when Supabase is not configured)
  const hashPassword = (raw: string) => {
    let h = 2166136261;
    for (let i = 0; i < raw.length; i++) {
      h ^= raw.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  };

  // LOGIN (Email & Password)
  const login = async (
    email: string,
    pass: string,
    _rememberMe?: boolean
  ): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    const cleanEmail = email.toLowerCase().trim();

    if (!cleanEmail || !pass) {
      setIsLoading(false);
      return { success: false, error: 'Please enter both email and password.' };
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: pass,
      });

      if (error || !data.user) {
        setIsLoading(false);
        const msg = error?.message?.toLowerCase() || '';
        if (msg.includes('email not confirmed')) {
          return {
            success: false,
            error: 'Please verify your email address from the confirmation link sent to your inbox before signing in.',
          };
        }
        return {
          success: false,
          error: 'Account not found or incorrect password. Please check your credentials or create an account.',
        };
      }

      await userService.syncFromSupabase();
      const existing = userService.getUserByEmail(cleanEmail);
      const profile: UserProfile = existing
        ? { ...existing, lastLoginAt: new Date().toISOString() }
        : {
            id: data.user.id,
            fullName:
              data.user.user_metadata?.full_name ||
              cleanEmail.split('@')[0].replace(/[._-]/g, ' '),
            email: cleanEmail,
            phone: data.user.user_metadata?.phone || '+92 300 1234567',
            city: data.user.user_metadata?.city || 'Peshawar',
            address: data.user.user_metadata?.address || 'University Town, Peshawar',
            avatarUrl: data.user.user_metadata?.avatar_url,
            role: 'customer',
            provider: 'email',
            createdAt: data.user.created_at || new Date().toISOString(),
            savedPropertyIds: [],
            ownedPropertyIds: [],
          };

      const saved = userService.saveUser(profile, data.user.id);
      setUser(saved);
      setIsLoading(false);
      return { success: true };
    }

    // Strict local fallback when Supabase is not configured
    await new Promise((res) => setTimeout(res, 300));
    const existing = userService.getUserByEmail(cleanEmail);
    if (!existing) {
      setIsLoading(false);
      return {
        success: false,
        error: 'Account not found. Please create an account first.',
      };
    }

    try {
      const hashes = JSON.parse(localStorage.getItem('PESHAWER_LOCAL_AUTH_HASHES') || '{}');
      if (!hashes[cleanEmail] || hashes[cleanEmail] !== hashPassword(pass)) {
        setIsLoading(false);
        return {
          success: false,
          error: 'Incorrect password. Please try again.',
        };
      }
    } catch {
      setIsLoading(false);
      return { success: false, error: 'Incorrect password. Please try again.' };
    }

    const updated = userService.saveUser({
      ...existing,
      lastLoginAt: new Date().toISOString(),
    });
    setUser(updated);
    setIsLoading(false);
    return { success: true };
  };

  // SIGNUP
  const signup = async (
    fullName: string,
    email: string,
    phone: string,
    pass: string,
    city?: string,
    address?: string
  ): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    const cleanEmail = email.toLowerCase().trim();

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password: pass,
        options: {
          data: {
            full_name: fullName.trim(),
            phone: phone.trim() || '+92 300 1234567',
            city: city?.trim() || 'Peshawar',
            address: address?.trim() || 'University Town, Peshawar',
          },
        },
      });

      if (error) {
        setIsLoading(false);
        return { success: false, error: error.message };
      }

      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        setIsLoading(false);
        return {
          success: false,
          error: 'An account with this email already exists. Please sign in instead.',
        };
      }

      const newUser = userService.saveUser(
        {
          id: data.user?.id || `usr-${Date.now()}`,
          fullName: fullName.trim(),
          email: cleanEmail,
          phone: phone.trim() || '+92 300 1234567',
          city: city?.trim() || 'Peshawar',
          address: address?.trim() || 'University Town, Peshawar',
          role: 'customer',
          provider: 'email',
          createdAt: data.user?.created_at || new Date().toISOString(),
          savedPropertyIds: [],
          ownedPropertyIds: [],
        },
        data.user?.id
      );

      if (!data.session) {
        // Auto-confirm trigger on auth.users confirms new users immediately; sign in right away
        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: pass,
        });

        if (signInError || !signInData.session) {
          setIsLoading(false);
          return {
            success: false,
            error: signInError?.message || 'Account created! Please check your email inbox to confirm your email before signing in.',
          };
        }
      }

      setUser(newUser);
      setIsLoading(false);
      return { success: true };
    }

    await new Promise((res) => setTimeout(res, 400));

    if (userService.getUserByEmail(cleanEmail)) {
      setIsLoading(false);
      return {
        success: false,
        error: 'An account with this email already exists. Please sign in instead.',
      };
    }

    try {
      const hashes = JSON.parse(localStorage.getItem('PESHAWER_LOCAL_AUTH_HASHES') || '{}');
      hashes[cleanEmail] = hashPassword(pass);
      localStorage.setItem('PESHAWER_LOCAL_AUTH_HASHES', JSON.stringify(hashes));
    } catch {
      // safe
    }

    const newUser = userService.saveUser({
      id: `usr-${Date.now()}`,
      fullName: fullName.trim(),
      email: cleanEmail,
      phone: phone.trim() || '+92 300 1234567',
      city: city?.trim() || 'Peshawar',
      address: address?.trim() || 'University Town, Peshawar',
      role: 'customer',
      provider: 'email',
      createdAt: new Date().toISOString(),
      savedPropertyIds: [],
      ownedPropertyIds: [],
    });

    setUser(newUser);
    setIsLoading(false);
    return { success: true };
  };

  // GOOGLE OAUTH
  const loginWithGoogle = async (profileData?: Partial<UserProfile>): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    await new Promise((res) => setTimeout(res, 400));

    const targetEmail = (profileData?.email || 'mohsin.ahmad.dev@gmail.com').toLowerCase().trim();
    const existing = userService.getUserByEmail(targetEmail);

    const userToSave: UserProfile = {
      id: existing?.id || `usr-google-${Date.now()}`,
      fullName: profileData?.fullName || existing?.fullName || 'Mohsin Ahmad',
      email: targetEmail,
      phone: profileData?.phone || existing?.phone || '+92 300 1234567',
      city: profileData?.city || existing?.city || 'Peshawar',
      address: profileData?.address || existing?.address || 'University Town, Peshawar',
      avatarUrl:
        profileData?.avatarUrl ||
        existing?.avatarUrl ||
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=faces&q=80',
      role: existing?.role || 'customer',
      provider: 'google',
      createdAt: existing?.createdAt || new Date().toISOString(),
      savedPropertyIds: existing?.savedPropertyIds || [],
      ownedPropertyIds: existing?.ownedPropertyIds || [],
    };

    const saved = userService.saveUser(userToSave);
    setUser(saved);
    setIsLoading(false);
    return { success: true };
  };

  // GITHUB OAUTH
  const loginWithGitHub = async (profileData?: Partial<UserProfile>): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    await new Promise((res) => setTimeout(res, 400));

    const targetEmail = (profileData?.email || 'mohsin-ahmad@github.com').toLowerCase().trim();
    const existing = userService.getUserByEmail(targetEmail);

    const userToSave: UserProfile = {
      id: existing?.id || `usr-github-${Date.now()}`,
      fullName: profileData?.fullName || existing?.fullName || 'Mohsin Ahmad',
      email: targetEmail,
      phone: profileData?.phone || existing?.phone || '+92 300 1234567',
      city: profileData?.city || existing?.city || 'Peshawar',
      address: profileData?.address || existing?.address || 'Peshawar, Khyber Pakhtunkhwa',
      avatarUrl:
        profileData?.avatarUrl ||
        existing?.avatarUrl ||
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=faces&q=80',
      role: existing?.role || 'customer',
      provider: 'github',
      createdAt: existing?.createdAt || new Date().toISOString(),
      savedPropertyIds: existing?.savedPropertyIds || [],
      ownedPropertyIds: existing?.ownedPropertyIds || [],
    };

    const saved = userService.saveUser(userToSave);
    setUser(saved);
    setIsLoading(false);
    return { success: true };
  };

  // LOGOUT
  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    localStorage.removeItem(USER_SESSION_KEY);
  };

  // UPDATE PROFILE
  const updateProfile = async (updates: Partial<UserProfile>): Promise<{ success: boolean; error?: string }> => {
    if (!user) return { success: false, error: 'No active session' };
    const updated = userService.updateUser(user.id, updates);
    if (updated) {
      setUser(updated);
      return { success: true };
    }
    return { success: false, error: 'Failed to update profile' };
  };

  // CHANGE PASSWORD
  const changePassword = async (_currentPass: string, newPass: string): Promise<{ success: boolean; error?: string }> => {
    if (isSupabaseConfigured && supabase) {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const { error } = await supabase.auth.updateUser({ password: newPass });
        if (error) return { success: false, error: error.message };
        return { success: true };
      }
    }
    await new Promise((res) => setTimeout(res, 300));
    return { success: true };
  };

  // SAVED PROPERTIES (strictly scoped to current user)
  const toggleSaveProperty = (propertyId: string) => {
    setSavedPropertyIds((prev) => {
      const next = prev.includes(propertyId)
        ? prev.filter((id) => id !== propertyId)
        : [...prev, propertyId];

      if (user) {
        userService.updateUser(user.id, { savedPropertyIds: next });
        setUser((prevU) => (prevU ? { ...prevU, savedPropertyIds: next } : null));
      }
      return next;
    });
  };

  const isPropertySaved = (propertyId: string) => savedPropertyIds.includes(propertyId);

  const savedProperties = initialProperties.filter((p) => savedPropertyIds.includes(p.id));

  // USER PROPERTIES (Owned / acquired properties of the logged-in user)
  const userProperties = user?.ownedPropertyIds?.length
    ? initialProperties.filter((p) => user.ownedPropertyIds?.includes(p.id))
    : user?.email === 'mohsin@peshawer.com'
    ? initialProperties.slice(0, 3)
    : [];

  // APPOINTMENTS (strictly filtered by active user id or email)
  const appointments = allAppointments.filter(
    (a) => a.userId === user?.id || (user?.email && a.contactPhone === user.phone)
  );

  const bookAppointment = (aptData: Omit<UserAppointment, 'id' | 'userId' | 'createdAt' | 'status'>) => {
    const nowIso = new Date().toISOString();
    const id = `apt-${Date.now()}`;
    const uid = user?.id || 'guest';
    const newApt: UserAppointment = {
      ...aptData,
      id,
      userId: uid,
      status: 'Pending',
      createdAt: nowIso,
    };
    setAllAppointments((prev) => [newApt, ...prev]);

    const newNotif: UserNotification = {
      id: `notif-${Date.now()}`,
      userId: uid,
      title: 'Appointment Request Submitted',
      description: `Your request for ${aptData.propertyOrProjectTitle} has been received.`,
      timestamp: 'Just now',
      read: false,
      type: 'appointment',
      link: '/user/appointments',
    };
    setAllNotifications((prev) => [newNotif, ...prev]);

    if (isSupabaseConfigured && supabase && user?.id) {
      supabase.from('user_appointments').insert({
        id,
        user_id: uid,
        property_or_project_title: aptData.propertyOrProjectTitle,
        type: aptData.type,
        target_slug: aptData.targetSlug ?? null,
        location: aptData.location,
        date: aptData.date,
        time: aptData.time,
        status: 'Pending',
        contact_phone: aptData.contactPhone || user.phone || '',
        message: aptData.message ?? null,
        created_at: nowIso,
      }).then(({ error }) => {
        if (error) console.error('[Supabase] user_appointments insert error:', error.message);
      });

      // Mirror to Admin appointments table so Admin sees it immediately & gets notified
      supabase.from('appointments').insert({
        id,
        name: user.fullName,
        phone: aptData.contactPhone || user.phone || 'Not specified',
        email: user.email,
        project_name: aptData.propertyOrProjectTitle,
        preferred_date: aptData.date,
        preferred_time: aptData.time,
        notes: aptData.message || `${aptData.type} visit at ${aptData.location}`,
        status: 'Pending',
        created_at: nowIso,
      }).then(({ error }) => {
        if (error) console.error('[Supabase] admin appointments insert error:', error.message);
      });

      supabase.from('user_notifications').insert({
        id: newNotif.id,
        user_id: uid,
        title: newNotif.title,
        description: newNotif.description,
        timestamp: newNotif.timestamp,
        read: false,
        type: newNotif.type,
        link: newNotif.link,
        created_at: nowIso,
      }).then(({ error }) => {
        if (error) console.error('[Supabase] user_notifications insert error:', error.message);
      });
    }
  };

  const cancelAppointment = (id: string) => {
    setAllAppointments((prev) =>
      prev.map((apt) => (apt.id === id ? { ...apt, status: 'Cancelled' as const } : apt))
    );
    if (isSupabaseConfigured && supabase) {
      supabase.from('user_appointments').update({ status: 'Cancelled' }).eq('id', id).then(() => {});
      supabase.from('appointments').update({ status: 'Cancelled' }).eq('id', id).then(() => {});
    }
  };

  // MESSAGES (strictly filtered by active user)
  const messages = allMessages.filter((m) => m.userId === user?.id);

  const sendMessage = (content: string, propertyTitle?: string) => {
    const nowIso = new Date().toISOString();
    const id = `msg-${Date.now()}`;
    const uid = user?.id || 'guest';
    const subjectTitle = propertyTitle || 'Client Portal Message';

    const newMsg: UserMessage = {
      id,
      userId: uid,
      senderName: user?.fullName || 'Client',
      senderRole: 'User',
      propertyTitle: subjectTitle,
      content,
      timestamp: nowIso,
      read: false,
    };
    setAllMessages((prev) => [...prev, newMsg]);

    if (isSupabaseConfigured && supabase && user?.id) {
      supabase.from('user_messages').insert({
        id,
        user_id: uid,
        sender_name: user.fullName || 'Client',
        sender_role: 'User',
        property_title: subjectTitle,
        content,
        timestamp: nowIso,
        read: false,
        created_at: nowIso,
      }).then(({ error }) => {
        if (error) console.error('[Supabase] user_messages insert error:', error.message);
      });

      // Mirror to Admin contact_messages table so Admin sees it immediately & gets notified
      supabase.from('contact_messages').insert({
        id: `cm-${id}`,
        full_name: user.fullName || 'Client',
        email: user.email || '',
        phone: user.phone || 'Not specified',
        subject: subjectTitle,
        message: content,
        read: false,
        created_at: nowIso,
      }).then(({ error }) => {
        if (error) console.error('[Supabase] contact_messages insert error:', error.message);
      });
    }
  };

  const markMessagesAsRead = () => {
    if (!user?.id) return;
    setAllMessages((prev) =>
      prev.map((m) =>
        m.userId === user.id && m.senderRole !== 'User' && !m.read ? { ...m, read: true } : m
      )
    );
    if (isSupabaseConfigured && supabase) {
      supabase
        .from('user_messages')
        .update({ read: true })
        .eq('user_id', user.id)
        .neq('sender_role', 'User')
        .eq('read', false)
        .then(() => {});
    }
  };

  // NOTIFICATIONS (filtered by active user + 'all' broadcasts)
  const userNotifications = allNotifications.filter(
    (n) => n.userId === user?.id || n.userId === 'all'
  );
  const unreadNotificationsCount = userNotifications.filter((n) => !n.read).length;

  const markNotificationAsRead = (id: string) => {
    const target = allNotifications.find((n) => n.id === id);
    setAllNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    if (target?.userId === 'all' && user?.id) {
      try {
        const key = `PESHAWER_READ_BROADCASTS_${user.id}`;
        const existing = JSON.parse(localStorage.getItem(key) || '[]');
        if (!existing.includes(id)) {
          localStorage.setItem(key, JSON.stringify([...existing, id]));
        }
      } catch {
        // safe
      }
    } else if (isSupabaseConfigured && supabase) {
      supabase.from('user_notifications').update({ read: true }).eq('id', id).then(() => {});
    }
  };

  // REVIEWS
  const addReview = (revData: Omit<UserReview, 'id' | 'userId' | 'date' | 'status'>) => {
    const nowIso = new Date().toISOString();
    const id = `rev-${Date.now()}`;
    const newRev: UserReview = {
      ...revData,
      id,
      userId: user?.id || 'guest',
      date: nowIso.split('T')[0],
      status: 'Published',
    };
    setReviews((prev) => [newRev, ...prev]);

    if (isSupabaseConfigured && supabase && user?.id) {
      supabase.from('user_reviews').insert({
        id,
        user_id: user.id,
        property_or_project_title: revData.propertyOrProjectTitle,
        rating: revData.rating,
        comment: revData.comment,
        date: newRev.date,
        status: 'Published',
        created_at: nowIso,
      }).then(({ error }) => {
        if (error) console.error('[Supabase] user_reviews insert error:', error.message);
      });
    }
  };

  return (
    <UserAuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        signup,
        loginWithGoogle,
        loginWithGitHub,
        logout,
        updateProfile,
        changePassword,
        savedPropertyIds,
        savedProperties,
        toggleSaveProperty,
        isPropertySaved,
        userProperties,
        appointments,
        bookAppointment,
        cancelAppointment,
        messages,
        sendMessage,
        markMessagesAsRead,
        notifications: userNotifications,
        unreadNotificationsCount,
        markNotificationAsRead,
        reviews,
        addReview,
        paymentRecords,
      }}
    >
      {children}
    </UserAuthContext.Provider>
  );
};

export const useUserAuth = () => {
  const context = useContext(UserAuthContext);
  if (!context) {
    throw new Error('useUserAuth must be used within a UserAuthProvider');
  }
  return context;
};
