import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Property,
  Project,
  HeroSlide,
  PageHero,
  Inquiry,
  Appointment,
  ContactMessage,
  BlogPost,
  Testimonial,
  SiteSettings,
  AuditLog,
  ApartmentPlan,
} from '../types';
import {
  initialProperties,
  initialProjects,
  initialHeroSlides,
  initialPageHeroes,
  initialInquiries,
  initialAppointments,
  initialMessages,
  initialBlogPosts,
  initialTestimonials,
  initialSiteSettings,
} from '../data/initialData';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  supabaseDataService,
  mapPropertyToDb,
  mapProjectToDb,
  mapHeroSlideToDb,
  mapPageHeroToDb,
  mapInquiryFromDb,
  mapInquiryToDb,
  mapAppointmentFromDb,
  mapAppointmentToDb,
  mapContactMessageFromDb,
  mapContactMessageToDb,
  mapBlogToDb,
  mapTestimonialToDb,
} from '../services/supabaseDataService';

interface DataContextType {
  properties: Property[];
  projects: Project[];
  heroSlides: HeroSlide[];
  pageHeroes: Record<string, PageHero>;
  inquiries: Inquiry[];
  appointments: Appointment[];
  messages: ContactMessage[];
  blogs: BlogPost[];
  testimonials: Testimonial[];
  settings: SiteSettings;
  auditLogs: AuditLog[];

  // Property Actions
  addProperty: (property: Omit<Property, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateProperty: (id: string, updates: Partial<Property>) => void;
  deleteProperty: (id: string) => void;

  // Project Actions
  updateProject: (id: string, updates: Partial<Project>) => void;
  updateTownGardenVideo: (videoData: {
    videoUrl?: string;
    videoPoster?: string;
    videoTitle?: string;
    videoDescription?: string;
    hasVideo?: boolean;
  }) => void;

  // Apartment & Payment Plan Actions
  addApartmentToProject: (projectId: string, apt: Omit<ApartmentPlan, 'id'>) => void;
  updateApartment: (projectId: string, apartmentId: string, updates: Partial<ApartmentPlan>) => void;
  deleteApartment: (projectId: string, apartmentId: string) => void;

  // Hero Management
  updateHeroSlide: (id: string, updates: Partial<HeroSlide>) => void;
  addHeroSlide: (slide: Omit<HeroSlide, 'id'>) => void;
  deleteHeroSlide: (id: string) => void;
  updatePageHero: (path: string, updates: Partial<PageHero>) => void;

  // Inquiries & Forms
  addInquiry: (inquiry: Omit<Inquiry, 'id' | 'createdAt' | 'status'>) => void;
  updateInquiryStatus: (id: string, status: Inquiry['status'], notes?: string) => void;
  deleteInquiry: (id: string) => void;

  addAppointment: (appointment: Omit<Appointment, 'id' | 'createdAt' | 'status'>) => void;
  updateAppointmentStatus: (id: string, status: Appointment['status']) => void;

  addContactMessage: (msg: Omit<ContactMessage, 'id' | 'createdAt' | 'read'>) => void;
  markMessageAsRead: (id: string) => void;
  replyToUserMessage: (msg: ContactMessage, replyContent: string) => Promise<boolean>;

  // Blogs
  addBlog: (blog: Omit<BlogPost, 'id' | 'publishedAt'>) => void;
  updateBlog: (id: string, updates: Partial<BlogPost>) => void;
  deleteBlog: (id: string) => void;

  // Testimonials
  addTestimonial: (test: Omit<Testimonial, 'id' | 'date'>) => void;
  updateTestimonial: (id: string, updates: Partial<Testimonial>) => void;

  // Settings
  updateSettings: (updates: Partial<SiteSettings>) => void;

  // Reset to default
  resetAllData: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const STORAGE_KEY = 'PESHAWER_REAL_ESTATE_V7_STORE';

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [properties, setProperties] = useState<Property[]>(() => {
    // Clean out legacy stores
    try {
      localStorage.removeItem('PESHAWER_REAL_ESTATE_V4_STORE_PROPERTIES');
      localStorage.removeItem('PESHAWER_REAL_ESTATE_V5_STORE_PROPERTIES');
      localStorage.removeItem('PESHAWER_REAL_ESTATE_V6_STORE_PROPERTIES');
    } catch {
      // ignore
    }
    const validIds = new Set(initialProperties.map((p) => p.id));
    const sanitizeKalam = (str?: string) => {
      if (!str) return str;
      return str
        .replace(/Kalam,\s*S?wat/gi, 'Kalam')
        .replace(/Kalam\s+S?wat/gi, 'Kalam')
        .replace(/,\s*S?wat/gi, '')
        .trim();
    };

    const saved = localStorage.getItem(`${STORAGE_KEY}_PROPERTIES`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Property[];
        const filtered = parsed
          .filter((p) => validIds.has(p.id) || p.id.startsWith('custom-'))
          .map((p) => ({
            ...p,
            location: sanitizeKalam(p.location) || p.location,
            city: sanitizeKalam(p.city) || p.city,
            address: sanitizeKalam(p.address) || p.address,
          }));
        if (filtered.length > 0) return filtered;
      } catch (e) {
        console.error(e);
      }
    }
    return initialProperties;
  });

  const [projects, setProjects] = useState<Project[]>(() => {
    try {
      localStorage.removeItem('PESHAWER_REAL_ESTATE_V4_STORE_PROJECTS');
      localStorage.removeItem('PESHAWER_REAL_ESTATE_V5_STORE_PROJECTS');
      localStorage.removeItem('PESHAWER_REAL_ESTATE_V6_STORE_PROJECTS');
    } catch {
      // ignore
    }

    const saved = localStorage.getItem(`${STORAGE_KEY}_PROJECTS`);
    if (saved) {
      try {
        const list: Project[] = JSON.parse(saved);
        return list.map((p) => {
          if (p.id === 'proj-4' || p.slug === 'glamorous-heights') {
            const initialGH = initialProjects.find((ip) => ip.id === 'proj-4');
            return initialGH ? { ...p, ...initialGH } : p;
          }
          if (p.slug === 'kalam-cottages' || p.id === 'proj-2') {
            return {
              ...p,
              renderBuildingImage: '/assets/buildings/kalam-cottage.png',
            };
          }
          return p;
        });
      } catch {
        return initialProjects;
      }
    }
    return initialProjects;
  });

  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_HERO_SLIDES`);
    return saved ? JSON.parse(saved) : initialHeroSlides;
  });

  const [pageHeroes, setPageHeroes] = useState<Record<string, PageHero>>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_PAGE_HEROES`);
    return saved ? JSON.parse(saved) : initialPageHeroes;
  });

  const [inquiries, setInquiries] = useState<Inquiry[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_INQUIRIES`);
    return saved ? JSON.parse(saved) : initialInquiries;
  });

  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_APPOINTMENTS`);
    return saved ? JSON.parse(saved) : initialAppointments;
  });

  const [messages, setMessages] = useState<ContactMessage[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_MESSAGES`);
    return saved ? JSON.parse(saved) : initialMessages;
  });

  const [blogs, setBlogs] = useState<BlogPost[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_BLOGS`);
    return saved ? JSON.parse(saved) : initialBlogPosts;
  });

  const [testimonials, setTestimonials] = useState<Testimonial[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_TESTIMONIALS`);
    return saved ? JSON.parse(saved) : initialTestimonials;
  });

  const [settings, setSettings] = useState<SiteSettings>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_SETTINGS`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        parsed.email = 'info@peshawars.com';
        // Ensure WhatsApp and inquiries are always updated to 03117000900
        if (!parsed.whatsapp || parsed.whatsapp.includes('8593450')) {
          parsed.whatsapp = '03117000900';
        }
        if (parsed.whatsappSettings) {
          parsed.whatsappSettings.showNumberLabel = false;
        }
        if (!parsed.whatsappSettings || parsed.whatsappSettings.phoneNumber?.includes('8593450')) {
          parsed.whatsappSettings = {
            ...initialSiteSettings.whatsappSettings,
            ...parsed.whatsappSettings,
            phoneNumber: '03117000900',
            intlNumber: '923117000900',
          };
        }
        return parsed;
      } catch {
        return initialSiteSettings;
      }
    }
    return initialSiteSettings;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_AUDIT_LOGS`);
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: 'log-1',
            timestamp: new Date().toISOString(),
            action: 'System Initialized',
            actor: 'System',
            details: 'Initial verified database loaded with 4 development projects.',
          },
        ];
  });

  // Sync states to localStorage
  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_PROPERTIES`, JSON.stringify(properties));
  }, [properties]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_PROJECTS`, JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_HERO_SLIDES`, JSON.stringify(heroSlides));
  }, [heroSlides]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_PAGE_HEROES`, JSON.stringify(pageHeroes));
  }, [pageHeroes]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_INQUIRIES`, JSON.stringify(inquiries));
  }, [inquiries]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_APPOINTMENTS`, JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_MESSAGES`, JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_BLOGS`, JSON.stringify(blogs));
  }, [blogs]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_TESTIMONIALS`, JSON.stringify(testimonials));
  }, [testimonials]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_SETTINGS`, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_AUDIT_LOGS`, JSON.stringify(auditLogs));
  }, [auditLogs]);

  // Hydrate from Supabase on mount and on auth state changes
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    const sb = supabase;

    let cancelled = false;

    const loadPublic = async () => {
      try {
        const data = await supabaseDataService.fetchPublicData();
        if (cancelled || !data) return;
        if (data.properties) setProperties(data.properties);
        if (data.projects) setProjects(data.projects);
        if (data.heroSlides) setHeroSlides(data.heroSlides);
        if (data.pageHeroes) setPageHeroes(data.pageHeroes);
        if (data.blogs) setBlogs(data.blogs);
        if (data.testimonials) setTestimonials(data.testimonials);
        if (data.settings) setSettings(data.settings);
      } catch (err) {
        console.error('[Supabase] Failed loading public data:', err);
      }
    };

    let adminChannel: ReturnType<typeof sb.channel> | null = null;

    const subscribeAdminRealtime = () => {
      if (adminChannel) return;
      adminChannel = sb
        .channel('admin-live-leads')
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'contact_messages' },
          (payload) => {
            const incoming = mapContactMessageFromDb(payload.new);
            setMessages((prev) => (prev.some((m) => m.id === incoming.id) ? prev : [incoming, ...prev]));
            emitAdminToast('success', 'New Client Message!', `${incoming.fullName}: ${incoming.subject}`);
          }
        )
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'appointments' },
          (payload) => {
            const incoming = mapAppointmentFromDb(payload.new);
            setAppointments((prev) => (prev.some((a) => a.id === incoming.id) ? prev : [incoming, ...prev]));
            emitAdminToast('success', 'New Appointment Request!', `${incoming.name} requested a visit for ${incoming.projectName}.`);
          }
        )
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'inquiries' },
          (payload) => {
            const incoming = mapInquiryFromDb(payload.new);
            setInquiries((prev) => (prev.some((i) => i.id === incoming.id) ? prev : [incoming, ...prev]));
            emitAdminToast('success', 'New Property Inquiry!', `${incoming.name} inquired about ${incoming.itemTitle}.`);
          }
        )
        .subscribe();
    };

    const loadAdmin = async () => {
      try {
        const { data: { session } } = await sb.auth.getSession();
        const email = session?.user?.email?.toLowerCase();
        const isAdmin = email === 'info@peshawars.com' || session?.user?.app_metadata?.role === 'admin';
        if (!isAdmin) return;

        subscribeAdminRealtime();

        const adminData = await supabaseDataService.fetchAdminData();
        if (cancelled || !adminData) return;
        if (adminData.inquiries) setInquiries(adminData.inquiries);
        if (adminData.appointments) setAppointments(adminData.appointments);
        if (adminData.messages) setMessages(adminData.messages);
        if (adminData.auditLogs) setAuditLogs(adminData.auditLogs);
      } catch (err) {
        console.error('[Supabase] Failed loading admin data:', err);
      }
    };

    loadPublic();
    loadAdmin();

    const { data: authSub } = sb.auth.onAuthStateChange((_event, session) => {
      const email = session?.user?.email?.toLowerCase();
      if (email === 'info@peshawars.com' || session?.user?.app_metadata?.role === 'admin') {
        loadAdmin();
      }
    });

    return () => {
      cancelled = true;
      authSub.subscription.unsubscribe();
      if (adminChannel) sb.removeChannel(adminChannel);
    };
  }, []);

  const emitAdminToast = (type: 'success' | 'error', title: string, message: string) => {
    window.dispatchEvent(
      new CustomEvent('peshawer_admin_toast', {
        detail: { type, title, message },
      })
    );
  };

  const persistWithToast = async (
    op: Promise<{ ok: boolean; error?: string }>,
    successTitle: string,
    successMessage: string
  ) => {
    const res = await op;
    if (res.ok) {
      emitAdminToast('success', successTitle, successMessage);
    } else {
      emitAdminToast(
        'error',
        'Save Failed',
        res.error || 'Could not save changes to Supabase. Please check your connection or re-login.'
      );
    }
  };

  const addAuditLog = (action: string, details: string) => {
    const newLog: AuditLog = {
      id: 'log-' + Date.now(),
      timestamp: new Date().toISOString(),
      action,
      actor: 'Admin',
      details,
    };
    setAuditLogs((prev) => [newLog, ...prev.slice(0, 99)]);
    supabaseDataService.insert('audit_logs', newLog);
  };

  const notifyUsers = async (
    userId: string,
    title: string,
    description: string,
    type: 'appointment' | 'message' | 'property' | 'system',
    link: string
  ) => {
    if (!isSupabaseConfigured || !supabase) return;
    const nowIso = new Date().toISOString();
    await supabase.from('user_notifications').insert({
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      user_id: userId,
      title,
      description,
      timestamp: 'Just now',
      read: false,
      type,
      link,
      created_at: nowIso,
    });
  };

  // Property handlers
  const addProperty = (newProp: Omit<Property, 'id' | 'createdAt' | 'updatedAt'>) => {
    const id = 'prop-' + Date.now();
    const created = new Date().toISOString();
    const prop: Property = { ...newProp, id, createdAt: created, updatedAt: created };
    setProperties((prev) => [prop, ...prev]);
    persistWithToast(
      supabaseDataService.upsert('properties', mapPropertyToDb(prop)),
      'Property Published!',
      `"${prop.title}" has been saved permanently.`
    );
    if (prop.published) {
      notifyUsers(
        'all',
        'New Property Listed!',
        `${prop.title} in ${prop.location} is now available.`,
        'property',
        `/properties/${prop.slug}`
      );
    }
    addAuditLog('Created Property', `Added listing: ${prop.title}`);
  };

  const updateProperty = (id: string, updates: Partial<Property>) => {
    const updatedAt = new Date().toISOString();
    const current = properties.find((p) => p.id === id);
    if (current) {
      const updated = { ...current, ...updates, updatedAt };
      setProperties((prev) => prev.map((p) => (p.id === id ? updated : p)));
      persistWithToast(
        supabaseDataService.upsert('properties', mapPropertyToDb(updated)),
        'Property Saved!',
        `"${updated.title}" changes saved permanently.`
      );
    }
    addAuditLog('Updated Property', `Updated property ID ${id}`);
  };

  const deleteProperty = (id: string) => {
    const target = properties.find((p) => p.id === id);
    setProperties((prev) => prev.filter((p) => p.id !== id));
    persistWithToast(
      supabaseDataService.remove('properties', id),
      'Property Deleted',
      `"${target?.title || id}" removed from database.`
    );
    addAuditLog('Deleted Property', `Deleted listing: ${target?.title || id}`);
  };

  // Project handlers
  const updateProject = (id: string, updates: Partial<Project>) => {
    const current = projects.find((proj) => proj.id === id);
    if (current) {
      const updated = { ...current, ...updates };
      setProjects((prev) => prev.map((proj) => (proj.id === id ? updated : proj)));
      persistWithToast(
        supabaseDataService.upsert('projects', mapProjectToDb(updated)),
        'Project Saved!',
        `"${updated.name}" updated permanently in database.`
      );
      if (updates.constructionProgress !== undefined || updates.status !== undefined) {
        notifyUsers(
          'all',
          `Project Update: ${updated.name}`,
          `${updated.name} is now ${updated.constructionProgress ?? current.constructionProgress ?? 0}% complete (${updated.status}).`,
          'property',
          `/projects/${updated.slug}`
        );
      }
    }
    addAuditLog('Updated Project', `Modified project details for ID ${id}`);
  };

  // Town Garden exclusive video handler
  const updateTownGardenVideo = (videoData: {
    videoUrl?: string;
    videoPoster?: string;
    videoTitle?: string;
    videoDescription?: string;
    hasVideo?: boolean;
  }) => {
    const current = projects.find((proj) => proj.slug === 'town-garden');
    if (current) {
      const updated: Project = {
        ...current,
        videoUrl: videoData.videoUrl !== undefined ? videoData.videoUrl : current.videoUrl,
        videoPoster: videoData.videoPoster !== undefined ? videoData.videoPoster : current.videoPoster,
        videoTitle: videoData.videoTitle !== undefined ? videoData.videoTitle : current.videoTitle,
        videoDescription:
          videoData.videoDescription !== undefined
            ? videoData.videoDescription
            : current.videoDescription,
        hasVideo: videoData.hasVideo !== undefined ? videoData.hasVideo : current.hasVideo,
      };
      setProjects((prev) => prev.map((proj) => (proj.slug === 'town-garden' ? updated : proj)));
      persistWithToast(
        supabaseDataService.upsert('projects', mapProjectToDb(updated)),
        'Video Settings Saved!',
        'Town Garden video configuration saved permanently.'
      );
    }
    addAuditLog('Updated Town Garden Video', 'Updated primary project video settings');
  };

  // Apartment handlers
  const addApartmentToProject = (projectId: string, apt: Omit<ApartmentPlan, 'id'>) => {
    const aptId = 'apt-' + Date.now();
    const fullApt: ApartmentPlan = { ...apt, id: aptId };
    const current = projects.find((p) => p.id === projectId);
    if (current) {
      const updated = { ...current, apartments: [...current.apartments, fullApt] };
      setProjects((prev) => prev.map((p) => (p.id === projectId ? updated : p)));
      persistWithToast(
        supabaseDataService.upsert('projects', mapProjectToDb(updated)),
        'Unit Plan Added!',
        `"${fullApt.title}" added and saved permanently.`
      );
    }
    addAuditLog('Added Apartment', `Added ${fullApt.title} to project ${projectId}`);
  };

  const updateApartment = (
    projectId: string,
    apartmentId: string,
    updates: Partial<ApartmentPlan>
  ) => {
    const current = projects.find((p) => p.id === projectId);
    if (current) {
      const updated = {
        ...current,
        apartments: current.apartments.map((a) => (a.id === apartmentId ? { ...a, ...updates } : a)),
      };
      setProjects((prev) => prev.map((p) => (p.id === projectId ? updated : p)));
      persistWithToast(
        supabaseDataService.upsert('projects', mapProjectToDb(updated)),
        'Payment Plan Saved!',
        'Unit & payment plan changes saved permanently.'
      );
    }
    addAuditLog('Updated Apartment', `Updated apartment ${apartmentId} in project ${projectId}`);
  };

  const deleteApartment = (projectId: string, apartmentId: string) => {
    const current = projects.find((p) => p.id === projectId);
    if (current) {
      const updated = {
        ...current,
        apartments: current.apartments.filter((a) => a.id !== apartmentId),
      };
      setProjects((prev) => prev.map((p) => (p.id === projectId ? updated : p)));
      persistWithToast(
        supabaseDataService.upsert('projects', mapProjectToDb(updated)),
        'Unit Plan Removed',
        'Unit plan removed and database updated.'
      );
    }
    addAuditLog('Deleted Apartment', `Deleted apartment ${apartmentId} from project ${projectId}`);
  };

  // Hero management
  const updateHeroSlide = (id: string, updates: Partial<HeroSlide>) => {
    const current = heroSlides.find((s) => s.id === id);
    if (current) {
      const updated = { ...current, ...updates };
      setHeroSlides((prev) => prev.map((s) => (s.id === id ? updated : s)));
      persistWithToast(
        supabaseDataService.upsert('hero_slides', mapHeroSlideToDb(updated)),
        'Hero Slide Saved!',
        'Homepage carousel slide saved permanently.'
      );
    }
    addAuditLog('Updated Hero Slide', `Updated slide ${id}`);
  };

  const addHeroSlide = (slide: Omit<HeroSlide, 'id'>) => {
    const newSlide: HeroSlide = { ...slide, id: 'slide-' + Date.now() };
    setHeroSlides((prev) => [...prev, newSlide]);
    persistWithToast(
      supabaseDataService.upsert('hero_slides', mapHeroSlideToDb(newSlide)),
      'Hero Slide Added!',
      'New hero slide saved permanently.'
    );
    addAuditLog('Added Hero Slide', `Added new hero carousel slide`);
  };

  const deleteHeroSlide = (id: string) => {
    setHeroSlides((prev) => prev.filter((s) => s.id !== id));
    persistWithToast(
      supabaseDataService.remove('hero_slides', id),
      'Hero Slide Deleted',
      'Hero slide removed from database.'
    );
    addAuditLog('Deleted Hero Slide', `Removed hero slide ${id}`);
  };

  const updatePageHero = (path: string, updates: Partial<PageHero>) => {
    const existing = pageHeroes[path] || {
      pagePath: path,
      pageName: path,
      title: '',
      subtitle: '',
      image: '/assets/hero/slide1.jpg',
    };
    const updated = { ...existing, ...updates };
    setPageHeroes((prev) => ({
      ...prev,
      [path]: updated,
    }));
    persistWithToast(
      supabaseDataService.upsert('page_heroes', mapPageHeroToDb(updated), 'page_path'),
      'Page Banner Saved!',
      `Banner for "${updated.pageName || path}" saved permanently.`
    );
    addAuditLog('Updated Page Hero', `Updated hero configuration for route ${path}`);
  };

  // Inquiries
  const addInquiry = (inq: Omit<Inquiry, 'id' | 'createdAt' | 'status'>) => {
    const newInquiry: Inquiry = {
      ...inq,
      id: 'inq-' + Date.now(),
      status: 'New',
      createdAt: new Date().toISOString(),
    };
    setInquiries((prev) => [newInquiry, ...prev]);
    supabaseDataService.insert('inquiries', mapInquiryToDb(newInquiry));
  };

  const updateInquiryStatus = (id: string, status: Inquiry['status'], notes?: string) => {
    setInquiries((prev) =>
      prev.map((inq) =>
        inq.id === id
          ? { ...inq, status, ...(notes !== undefined ? { internalNotes: notes } : {}) }
          : inq
      )
    );
    persistWithToast(
      supabaseDataService.update('inquiries', id, {
        status,
        ...(notes !== undefined ? { internal_notes: notes } : {}),
      }),
      'Inquiry Updated!',
      `Inquiry status changed to ${status}.`
    );
    addAuditLog('Updated Inquiry', `Marked inquiry ${id} as ${status}`);
  };

  const deleteInquiry = (id: string) => {
    setInquiries((prev) => prev.filter((i) => i.id !== id));
    persistWithToast(
      supabaseDataService.remove('inquiries', id),
      'Inquiry Deleted',
      'Inquiry removed from database.'
    );
  };

  // Appointments
  const addAppointment = (apt: Omit<Appointment, 'id' | 'createdAt' | 'status'>) => {
    const newApt: Appointment = {
      ...apt,
      id: 'apt-' + Date.now(),
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };
    setAppointments((prev) => [newApt, ...prev]);
    supabaseDataService.insert('appointments', mapAppointmentToDb(newApt));
  };

  const updateAppointmentStatus = (id: string, status: Appointment['status']) => {
    const targetApt = appointments.find((a) => a.id === id);
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    persistWithToast(
      supabaseDataService.update('appointments', id, { status }),
      'Appointment Updated!',
      `Appointment marked as ${status}.`
    );
    if (isSupabaseConfigured && supabase) {
      const sb = supabase;
      sb.from('user_appointments').update({ status }).eq('id', id).then(() => {});
      if (targetApt?.email && targetApt.email !== 'Not specified') {
        sb
          .from('profiles')
          .select('id')
          .ilike('email', targetApt.email.trim())
          .maybeSingle()
          .then(({ data: prof }) => {
            if (prof?.id) {
              notifyUsers(
                prof.id,
                `Appointment ${status}`,
                `Your site visit for ${targetApt.projectName} (${targetApt.preferredDate}) is now ${status}.`,
                'appointment',
                '/user/appointments'
              );
            }
          });
      }
    }
    addAuditLog('Updated Appointment', `Status of appointment ${id} set to ${status}`);
  };

  // Contact messages
  const addContactMessage = (msg: Omit<ContactMessage, 'id' | 'createdAt' | 'read'>) => {
    const newMsg: ContactMessage = {
      ...msg,
      id: 'msg-' + Date.now(),
      read: false,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [newMsg, ...prev]);
    supabaseDataService.insert('contact_messages', mapContactMessageToDb(newMsg));
  };

  const markMessageAsRead = (id: string) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, read: true } : m)));
    persistWithToast(
      supabaseDataService.update('contact_messages', id, { read: true }),
      'Message Marked Seen',
      'Client message marked as seen.'
    );
    // Sync Seen status back to user_messages so user sees WhatsApp blue double-ticks
    if (isSupabaseConfigured && supabase && id.startsWith('cm-')) {
      const userMsgId = id.slice(3);
      supabase.from('user_messages').update({ read: true }).eq('id', userMsgId).then(() => {});
    }
  };

  const replyToUserMessage = async (msg: ContactMessage, replyContent: string): Promise<boolean> => {
    const cleanReply = replyContent.trim();
    if (!cleanReply) return false;
    if (!isSupabaseConfigured || !supabase) {
      emitAdminToast('error', 'Reply Failed', 'Supabase is not configured.');
      return false;
    }

    const { data: prof } = await supabase
      .from('profiles')
      .select('id')
      .ilike('email', (msg.email || '').trim())
      .maybeSingle();

    if (!prof?.id) {
      emitAdminToast(
        'error',
        'No Registered User Found',
        `No client dashboard account found for ${msg.email || 'this sender'}. Contact them by phone/email instead.`
      );
      return false;
    }

    const nowIso = new Date().toISOString();
    const { error } = await supabase.from('user_messages').insert({
      id: `msg-reply-${Date.now()}`,
      user_id: prof.id,
      sender_name: 'Peshawer Realty Advisory',
      sender_role: 'Agent',
      property_title: msg.subject || 'Client Inquiry',
      content: cleanReply,
      timestamp: nowIso,
      read: false,
      created_at: nowIso,
    });

    if (error) {
      emitAdminToast('error', 'Reply Failed', error.message);
      return false;
    }

    await notifyUsers(
      prof.id,
      'New Reply from Peshawer Realty',
      cleanReply.length > 90 ? cleanReply.slice(0, 87) + '...' : cleanReply,
      'message',
      '/user/messages'
    );

    if (!msg.read) {
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, read: true } : m)));
      supabaseDataService.update('contact_messages', msg.id, { read: true });
      if (msg.id.startsWith('cm-')) {
        supabase.from('user_messages').update({ read: true }).eq('id', msg.id.slice(3)).then(() => {});
      }
    }

    emitAdminToast('success', 'Reply Sent!', `Your reply was delivered to ${msg.fullName}'s dashboard.`);
    addAuditLog('Replied to Client', `Replied to ${msg.fullName} (${msg.email})`);
    return true;
  };

  // Blogs
  const addBlog = (blog: Omit<BlogPost, 'id' | 'publishedAt'>) => {
    const newPost: BlogPost = {
      ...blog,
      id: 'blog-' + Date.now(),
      publishedAt: new Date().toISOString().split('T')[0],
    };
    setBlogs((prev) => [newPost, ...prev]);
    persistWithToast(
      supabaseDataService.upsert('blogs', mapBlogToDb(newPost)),
      'Blog Published!',
      `"${blog.title}" saved permanently.`
    );
    if (blog.published) {
      notifyUsers(
        'all',
        'New Real Estate Guide!',
        blog.title,
        'property',
        `/blogs/${blog.slug}`
      );
    }
    addAuditLog('Published Blog', `Created blog post: ${blog.title}`);
  };

  const updateBlog = (id: string, updates: Partial<BlogPost>) => {
    const current = blogs.find((b) => b.id === id);
    if (current) {
      const updated = { ...current, ...updates };
      setBlogs((prev) => prev.map((b) => (b.id === id ? updated : b)));
      persistWithToast(
        supabaseDataService.upsert('blogs', mapBlogToDb(updated)),
        'Blog Saved!',
        `"${updated.title}" updated permanently.`
      );
    }
    addAuditLog('Updated Blog', `Modified blog ${id}`);
  };

  const deleteBlog = (id: string) => {
    setBlogs((prev) => prev.filter((b) => b.id !== id));
    persistWithToast(
      supabaseDataService.remove('blogs', id),
      'Blog Deleted',
      'Blog post removed from database.'
    );
    addAuditLog('Deleted Blog', `Removed blog ${id}`);
  };

  // Testimonials
  const addTestimonial = (test: Omit<Testimonial, 'id' | 'date'>) => {
    const newTest: Testimonial = {
      ...test,
      id: 'test-' + Date.now(),
      date: new Date().toISOString().split('T')[0],
    };
    setTestimonials((prev) => [newTest, ...prev]);
    persistWithToast(
      supabaseDataService.upsert('testimonials', mapTestimonialToDb(newTest)),
      'Testimonial Added!',
      'Client review saved permanently.'
    );
  };

  const updateTestimonial = (id: string, updates: Partial<Testimonial>) => {
    const current = testimonials.find((t) => t.id === id);
    if (current) {
      const updated = { ...current, ...updates };
      setTestimonials((prev) => prev.map((t) => (t.id === id ? updated : t)));
      persistWithToast(
        supabaseDataService.upsert('testimonials', mapTestimonialToDb(updated)),
        'Testimonial Saved!',
        'Client review updated permanently.'
      );
    }
  };

  // Settings
  const updateSettings = (updates: Partial<SiteSettings>) => {
    const updated = { ...settings, ...updates };
    setSettings(updated);
    persistWithToast(
      supabaseDataService.upsert('site_settings', {
        id: 'default',
        data: updated,
        updated_at: new Date().toISOString(),
      }),
      'Settings Saved!',
      'Platform & WhatsApp settings saved permanently.'
    );
    addAuditLog('Updated Settings', 'Updated company profile and contact settings');
  };

  const resetAllData = () => {
    localStorage.clear();
    setProperties(initialProperties);
    setProjects(initialProjects);
    setHeroSlides(initialHeroSlides);
    setPageHeroes(initialPageHeroes);
    setInquiries(initialInquiries);
    setAppointments(initialAppointments);
    setMessages(initialMessages);
    setBlogs(initialBlogPosts);
    setTestimonials(initialTestimonials);
    setSettings(initialSiteSettings);
    addAuditLog('Data Reset', 'Restored system to initial default state');
  };

  return (
    <DataContext.Provider
      value={{
        properties,
        projects,
        heroSlides,
        pageHeroes,
        inquiries,
        appointments,
        messages,
        blogs,
        testimonials,
        settings,
        auditLogs,
        addProperty,
        updateProperty,
        deleteProperty,
        updateProject,
        updateTownGardenVideo,
        addApartmentToProject,
        updateApartment,
        deleteApartment,
        updateHeroSlide,
        addHeroSlide,
        deleteHeroSlide,
        updatePageHero,
        addInquiry,
        updateInquiryStatus,
        deleteInquiry,
        addAppointment,
        updateAppointmentStatus,
        addContactMessage,
        markMessageAsRead,
        replyToUserMessage,
        addBlog,
        updateBlog,
        deleteBlog,
        addTestimonial,
        updateTestimonial,
        updateSettings,
        resetAllData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

