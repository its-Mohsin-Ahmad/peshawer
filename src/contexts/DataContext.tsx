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
  mapInquiryToDb,
  mapAppointmentToDb,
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

    const loadAdmin = async () => {
      try {
        const { data: { session } } = await sb.auth.getSession();
        const email = session?.user?.email?.toLowerCase();
        const isAdmin = email === 'info@peshawars.com' || session?.user?.app_metadata?.role === 'admin';
        if (!isAdmin) return;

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
    };
  }, []);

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

  // Property handlers
  const addProperty = (newProp: Omit<Property, 'id' | 'createdAt' | 'updatedAt'>) => {
    const id = 'prop-' + Date.now();
    const created = new Date().toISOString();
    const prop: Property = { ...newProp, id, createdAt: created, updatedAt: created };
    setProperties((prev) => [prop, ...prev]);
    supabaseDataService.upsert('properties', mapPropertyToDb(prop));
    addAuditLog('Created Property', `Added listing: ${prop.title}`);
  };

  const updateProperty = (id: string, updates: Partial<Property>) => {
    const updatedAt = new Date().toISOString();
    setProperties((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const updated = { ...p, ...updates, updatedAt };
          supabaseDataService.upsert('properties', mapPropertyToDb(updated));
          return updated;
        }
        return p;
      })
    );
    addAuditLog('Updated Property', `Updated property ID ${id}`);
  };

  const deleteProperty = (id: string) => {
    const target = properties.find((p) => p.id === id);
    setProperties((prev) => prev.filter((p) => p.id !== id));
    supabaseDataService.remove('properties', id);
    addAuditLog('Deleted Property', `Deleted listing: ${target?.title || id}`);
  };

  // Project handlers
  const updateProject = (id: string, updates: Partial<Project>) => {
    setProjects((prev) =>
      prev.map((proj) => {
        if (proj.id === id) {
          const updated = { ...proj, ...updates };
          supabaseDataService.upsert('projects', mapProjectToDb(updated));
          return updated;
        }
        return proj;
      })
    );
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
    setProjects((prev) =>
      prev.map((proj) => {
        if (proj.slug === 'town-garden') {
          const updated: Project = {
            ...proj,
            videoUrl: videoData.videoUrl !== undefined ? videoData.videoUrl : proj.videoUrl,
            videoPoster: videoData.videoPoster !== undefined ? videoData.videoPoster : proj.videoPoster,
            videoTitle: videoData.videoTitle !== undefined ? videoData.videoTitle : proj.videoTitle,
            videoDescription:
              videoData.videoDescription !== undefined
                ? videoData.videoDescription
                : proj.videoDescription,
            hasVideo: videoData.hasVideo !== undefined ? videoData.hasVideo : proj.hasVideo,
          };
          supabaseDataService.upsert('projects', mapProjectToDb(updated));
          return updated;
        }
        return proj;
      })
    );
    addAuditLog('Updated Town Garden Video', 'Updated primary project video settings');
  };

  // Apartment handlers
  const addApartmentToProject = (projectId: string, apt: Omit<ApartmentPlan, 'id'>) => {
    const aptId = 'apt-' + Date.now();
    const fullApt: ApartmentPlan = { ...apt, id: aptId };
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === projectId) {
          const updated = { ...p, apartments: [...p.apartments, fullApt] };
          supabaseDataService.upsert('projects', mapProjectToDb(updated));
          return updated;
        }
        return p;
      })
    );
    addAuditLog('Added Apartment', `Added ${fullApt.title} to project ${projectId}`);
  };

  const updateApartment = (
    projectId: string,
    apartmentId: string,
    updates: Partial<ApartmentPlan>
  ) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === projectId) {
          const updated = {
            ...p,
            apartments: p.apartments.map((a) => (a.id === apartmentId ? { ...a, ...updates } : a)),
          };
          supabaseDataService.upsert('projects', mapProjectToDb(updated));
          return updated;
        }
        return p;
      })
    );
    addAuditLog('Updated Apartment', `Updated apartment ${apartmentId} in project ${projectId}`);
  };

  const deleteApartment = (projectId: string, apartmentId: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === projectId) {
          const updated = {
            ...p,
            apartments: p.apartments.filter((a) => a.id !== apartmentId),
          };
          supabaseDataService.upsert('projects', mapProjectToDb(updated));
          return updated;
        }
        return p;
      })
    );
    addAuditLog('Deleted Apartment', `Deleted apartment ${apartmentId} from project ${projectId}`);
  };

  // Hero management
  const updateHeroSlide = (id: string, updates: Partial<HeroSlide>) => {
    setHeroSlides((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          const updated = { ...s, ...updates };
          supabaseDataService.upsert('hero_slides', mapHeroSlideToDb(updated));
          return updated;
        }
        return s;
      })
    );
    addAuditLog('Updated Hero Slide', `Updated slide ${id}`);
  };

  const addHeroSlide = (slide: Omit<HeroSlide, 'id'>) => {
    const newSlide: HeroSlide = { ...slide, id: 'slide-' + Date.now() };
    setHeroSlides((prev) => [...prev, newSlide]);
    supabaseDataService.upsert('hero_slides', mapHeroSlideToDb(newSlide));
    addAuditLog('Added Hero Slide', `Added new hero carousel slide`);
  };

  const deleteHeroSlide = (id: string) => {
    setHeroSlides((prev) => prev.filter((s) => s.id !== id));
    supabaseDataService.remove('hero_slides', id);
    addAuditLog('Deleted Hero Slide', `Removed hero slide ${id}`);
  };

  const updatePageHero = (path: string, updates: Partial<PageHero>) => {
    setPageHeroes((prev) => {
      const existing = prev[path] || {
        pagePath: path,
        pageName: path,
        title: '',
        subtitle: '',
        image: '/assets/hero/slide1.jpg',
      };
      const updated = { ...existing, ...updates };
      supabaseDataService.upsert('page_heroes', mapPageHeroToDb(updated), 'page_path');
      return {
        ...prev,
        [path]: updated,
      };
    });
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
      prev.map((inq) => {
        if (inq.id === id) {
          const updated = { ...inq, status, ...(notes !== undefined ? { internalNotes: notes } : {}) };
          supabaseDataService.update('inquiries', id, {
            status,
            ...(notes !== undefined ? { internal_notes: notes } : {}),
          });
          return updated;
        }
        return inq;
      })
    );
    addAuditLog('Updated Inquiry', `Marked inquiry ${id} as ${status}`);
  };

  const deleteInquiry = (id: string) => {
    setInquiries((prev) => prev.filter((i) => i.id !== id));
    supabaseDataService.remove('inquiries', id);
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
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    supabaseDataService.update('appointments', id, { status });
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
    supabaseDataService.update('contact_messages', id, { read: true });
  };

  // Blogs
  const addBlog = (blog: Omit<BlogPost, 'id' | 'publishedAt'>) => {
    const newPost: BlogPost = {
      ...blog,
      id: 'blog-' + Date.now(),
      publishedAt: new Date().toISOString().split('T')[0],
    };
    setBlogs((prev) => [newPost, ...prev]);
    supabaseDataService.upsert('blogs', mapBlogToDb(newPost));
    addAuditLog('Published Blog', `Created blog post: ${blog.title}`);
  };

  const updateBlog = (id: string, updates: Partial<BlogPost>) => {
    setBlogs((prev) =>
      prev.map((b) => {
        if (b.id === id) {
          const updated = { ...b, ...updates };
          supabaseDataService.upsert('blogs', mapBlogToDb(updated));
          return updated;
        }
        return b;
      })
    );
    addAuditLog('Updated Blog', `Modified blog ${id}`);
  };

  const deleteBlog = (id: string) => {
    setBlogs((prev) => prev.filter((b) => b.id !== id));
    supabaseDataService.remove('blogs', id);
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
    supabaseDataService.upsert('testimonials', mapTestimonialToDb(newTest));
  };

  const updateTestimonial = (id: string, updates: Partial<Testimonial>) => {
    setTestimonials((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const updated = { ...t, ...updates };
          supabaseDataService.upsert('testimonials', mapTestimonialToDb(updated));
          return updated;
        }
        return t;
      })
    );
  };

  // Settings
  const updateSettings = (updates: Partial<SiteSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...updates };
      supabaseDataService.upsert('site_settings', {
        id: 'default',
        data: updated,
        updated_at: new Date().toISOString(),
      });
      return updated;
    });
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

