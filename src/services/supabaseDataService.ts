import { supabase, isSupabaseConfigured } from '../lib/supabase';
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
} from '../types';

// =============================================================================
// Row <-> Domain Mappers
// =============================================================================

export const mapPropertyFromDb = (row: any): Property => ({
  id: row.id,
  title: row.title,
  slug: row.slug,
  purpose: row.purpose,
  category: row.category,
  pricePKR: Number(row.price_pkr ?? 0),
  location: row.location ?? '',
  address: row.address ?? '',
  city: row.city ?? 'Peshawar',
  area: Number(row.area ?? 0),
  areaUnit: row.area_unit ?? 'Marla',
  bedrooms: row.bedrooms ?? undefined,
  bathrooms: row.bathrooms ?? undefined,
  featured: Boolean(row.featured),
  published: Boolean(row.published),
  status: row.status ?? 'Available',
  featuredImage: row.featured_image ?? '',
  gallery: Array.isArray(row.gallery) ? row.gallery : [],
  description: row.description ?? '',
  features: Array.isArray(row.features) ? row.features : [],
  yearBuilt: row.year_built ?? undefined,
  parkingSpaces: row.parking_spaces ?? undefined,
  verified: Boolean(row.verified),
  createdAt: row.created_at ?? new Date().toISOString(),
  updatedAt: row.updated_at ?? new Date().toISOString(),
});

export const mapPropertyToDb = (p: Property) => ({
  id: p.id,
  title: p.title,
  slug: p.slug,
  purpose: p.purpose,
  category: p.category,
  price_pkr: p.pricePKR,
  location: p.location,
  address: p.address,
  city: p.city,
  area: p.area,
  area_unit: p.areaUnit,
  bedrooms: p.bedrooms ?? null,
  bathrooms: p.bathrooms ?? null,
  featured: p.featured,
  published: p.published,
  status: p.status,
  featured_image: p.featuredImage,
  gallery: p.gallery || [],
  description: p.description,
  features: p.features || [],
  year_built: p.yearBuilt ?? null,
  parking_spaces: p.parkingSpaces ?? null,
  verified: p.verified,
  created_at: p.createdAt,
  updated_at: p.updatedAt,
});

export const mapProjectFromDb = (row: any): Project => ({
  id: row.id,
  name: row.name,
  slug: row.slug,
  location: row.location ?? '',
  city: row.city ?? 'Peshawar',
  tagline: row.tagline ?? '',
  description: row.description ?? '',
  coverImage: row.cover_image ?? '',
  heroImage: row.hero_image ?? '',
  renderBuildingImage: row.render_building_image ?? '',
  hasVideo: Boolean(row.has_video),
  videoUrl: row.video_url ?? undefined,
  videoPoster: row.video_poster ?? undefined,
  videoTitle: row.video_title ?? undefined,
  videoDescription: row.video_description ?? undefined,
  gallery: row.gallery || { all: [], exterior: [], interior: [] },
  apartments: Array.isArray(row.apartments) ? row.apartments : [],
  amenities: Array.isArray(row.amenities) ? row.amenities : [],
  status: row.status ?? 'Booking Open',
  verifiedApproval: row.verified_approval ?? undefined,
  featured: Boolean(row.featured),
  published: Boolean(row.published),
  constructionProgress: row.construction_progress ?? 0,
  constructionStatus: row.construction_status ?? undefined,
  constructionLastUpdated: row.construction_last_updated ?? undefined,
  constructionProgressPublished: row.construction_progress_published ?? true,
  constructionDescription: row.construction_description ?? undefined,
  constructionPhotos: Array.isArray(row.construction_photos) ? row.construction_photos : [],
  progressHistory: Array.isArray(row.progress_history) ? row.progress_history : [],
});

export const mapProjectToDb = (p: Project) => ({
  id: p.id,
  name: p.name,
  slug: p.slug,
  location: p.location,
  city: p.city,
  tagline: p.tagline,
  description: p.description,
  cover_image: p.coverImage,
  hero_image: p.heroImage,
  render_building_image: p.renderBuildingImage,
  has_video: p.hasVideo,
  video_url: p.videoUrl ?? null,
  video_poster: p.videoPoster ?? null,
  video_title: p.videoTitle ?? null,
  video_description: p.videoDescription ?? null,
  gallery: p.gallery,
  apartments: p.apartments || [],
  amenities: p.amenities || [],
  status: p.status,
  verified_approval: p.verifiedApproval ?? null,
  featured: p.featured,
  published: p.published,
  construction_progress: p.constructionProgress ?? 0,
  construction_status: p.constructionStatus ?? null,
  construction_last_updated: p.constructionLastUpdated ?? null,
  construction_progress_published: p.constructionProgressPublished ?? true,
  construction_description: p.constructionDescription ?? null,
  construction_photos: p.constructionPhotos || [],
  progress_history: p.progressHistory || [],
  updated_at: new Date().toISOString(),
});

export const mapHeroSlideFromDb = (row: any): HeroSlide => ({
  id: row.id,
  title: row.title,
  subtitle: row.subtitle ?? '',
  image: row.image,
  ctaPrimaryText: row.cta_primary_text ?? '',
  ctaPrimaryLink: row.cta_primary_link ?? '/',
  ctaSecondaryText: row.cta_secondary_text ?? '',
  ctaSecondaryLink: row.cta_secondary_link ?? '/',
  active: Boolean(row.active),
  order: Number(row.sort_order ?? 1),
});

export const mapHeroSlideToDb = (s: HeroSlide) => ({
  id: s.id,
  title: s.title,
  subtitle: s.subtitle,
  image: s.image,
  cta_primary_text: s.ctaPrimaryText,
  cta_primary_link: s.ctaPrimaryLink,
  cta_secondary_text: s.ctaSecondaryText,
  cta_secondary_link: s.ctaSecondaryLink,
  active: s.active,
  sort_order: s.order,
});

export const mapPageHeroFromDb = (row: any): PageHero => ({
  pagePath: row.page_path,
  pageName: row.page_name,
  title: row.title,
  subtitle: row.subtitle ?? '',
  image: row.image,
  overlayOpacity: row.overlay_opacity !== null ? Number(row.overlay_opacity) : 0.5,
});

export const mapPageHeroToDb = (h: PageHero) => ({
  page_path: h.pagePath,
  page_name: h.pageName,
  title: h.title,
  subtitle: h.subtitle,
  image: h.image,
  overlay_opacity: h.overlayOpacity ?? 0.5,
});

export const mapInquiryFromDb = (row: any): Inquiry => ({
  id: row.id,
  name: row.name,
  phone: row.phone,
  email: row.email ?? '',
  itemType: row.item_type ?? 'general',
  itemTitle: row.item_title ?? '',
  itemId: row.item_id ?? undefined,
  preferredContact: row.preferred_contact ?? 'phone',
  message: row.message ?? '',
  status: row.status ?? 'New',
  internalNotes: row.internal_notes ?? undefined,
  createdAt: row.created_at ?? new Date().toISOString(),
});

export const mapInquiryToDb = (i: Inquiry) => ({
  id: i.id,
  name: i.name,
  phone: i.phone,
  email: i.email,
  item_type: i.itemType,
  item_title: i.itemTitle,
  item_id: i.itemId ?? null,
  preferred_contact: i.preferredContact,
  message: i.message,
  status: i.status,
  internal_notes: i.internalNotes ?? null,
  created_at: i.createdAt,
});

export const mapAppointmentFromDb = (row: any): Appointment => ({
  id: row.id,
  name: row.name,
  phone: row.phone,
  email: row.email ?? '',
  projectName: row.project_name ?? '',
  preferredDate: row.preferred_date ?? '',
  preferredTime: row.preferred_time ?? '',
  notes: row.notes ?? undefined,
  status: row.status ?? 'Pending',
  createdAt: row.created_at ?? new Date().toISOString(),
});

export const mapAppointmentToDb = (a: Appointment) => ({
  id: a.id,
  name: a.name,
  phone: a.phone,
  email: a.email,
  project_name: a.projectName,
  preferred_date: a.preferredDate,
  preferred_time: a.preferredTime,
  notes: a.notes ?? null,
  status: a.status,
  created_at: a.createdAt,
});

export const mapContactMessageFromDb = (row: any): ContactMessage => ({
  id: row.id,
  fullName: row.full_name,
  email: row.email ?? '',
  phone: row.phone ?? '',
  subject: row.subject ?? '',
  message: row.message ?? '',
  read: Boolean(row.read),
  createdAt: row.created_at ?? new Date().toISOString(),
});

export const mapContactMessageToDb = (m: ContactMessage) => ({
  id: m.id,
  full_name: m.fullName,
  email: m.email,
  phone: m.phone,
  subject: m.subject,
  message: m.message,
  read: m.read,
  created_at: m.createdAt,
});

export const mapBlogFromDb = (row: any): BlogPost => ({
  id: row.id,
  title: row.title,
  slug: row.slug,
  category: row.category ?? 'Market Guides',
  excerpt: row.excerpt ?? '',
  content: row.content ?? '',
  coverImage: row.cover_image ?? '',
  author: row.author ?? 'PESHAWER REAL ESTATE',
  publishedAt: row.published_at ?? '',
  readingTime: row.reading_time ?? '5 min read',
  published: Boolean(row.published),
});

export const mapBlogToDb = (b: BlogPost) => ({
  id: b.id,
  title: b.title,
  slug: b.slug,
  category: b.category,
  excerpt: b.excerpt,
  content: b.content,
  cover_image: b.coverImage,
  author: b.author,
  published_at: b.publishedAt,
  reading_time: b.readingTime,
  published: b.published,
});

export const mapTestimonialFromDb = (row: any): Testimonial => ({
  id: row.id,
  name: row.name,
  role: row.role ?? '',
  feedback: row.feedback ?? '',
  projectName: row.project_name ?? '',
  avatar: row.avatar ?? undefined,
  rating: Number(row.rating ?? 5),
  date: row.date ?? '',
  approved: Boolean(row.approved),
});

export const mapTestimonialToDb = (t: Testimonial) => ({
  id: t.id,
  name: t.name,
  role: t.role,
  feedback: t.feedback,
  project_name: t.projectName,
  avatar: t.avatar ?? null,
  rating: t.rating,
  date: t.date,
  approved: t.approved,
});

// =============================================================================
// Supabase Fetch & Mutation Helpers
// =============================================================================

export const supabaseDataService = {
  async fetchPublicData() {
    if (!isSupabaseConfigured || !supabase) return null;

    const [
      propertiesRes,
      projectsRes,
      heroSlidesRes,
      pageHeroesRes,
      blogsRes,
      testimonialsRes,
      settingsRes,
    ] = await Promise.all([
      supabase.from('properties').select('*').order('created_at', { ascending: false }),
      supabase.from('projects').select('*').order('id', { ascending: true }),
      supabase.from('hero_slides').select('*').order('sort_order', { ascending: true }),
      supabase.from('page_heroes').select('*'),
      supabase.from('blogs').select('*').order('published_at', { ascending: false }),
      supabase.from('testimonials').select('*').order('date', { ascending: false }),
      supabase.from('site_settings').select('*').eq('id', 'default').maybeSingle(),
    ]);

    const pageHeroesMap: Record<string, PageHero> = {};
    if (pageHeroesRes.data) {
      for (const row of pageHeroesRes.data) {
        const mapped = mapPageHeroFromDb(row);
        pageHeroesMap[mapped.pagePath] = mapped;
      }
    }

    return {
      properties: propertiesRes.data?.length ? propertiesRes.data.map(mapPropertyFromDb) : null,
      projects: projectsRes.data?.length ? projectsRes.data.map(mapProjectFromDb) : null,
      heroSlides: heroSlidesRes.data?.length ? heroSlidesRes.data.map(mapHeroSlideFromDb) : null,
      pageHeroes: Object.keys(pageHeroesMap).length ? pageHeroesMap : null,
      blogs: blogsRes.data?.length ? blogsRes.data.map(mapBlogFromDb) : null,
      testimonials: testimonialsRes.data?.length
        ? testimonialsRes.data.map(mapTestimonialFromDb)
        : null,
      settings: (settingsRes.data?.data as SiteSettings) || null,
    };
  },

  async fetchAdminData() {
    if (!isSupabaseConfigured || !supabase) return null;

    const [inquiriesRes, appointmentsRes, messagesRes, auditLogsRes] = await Promise.all([
      supabase.from('inquiries').select('*').order('created_at', { ascending: false }),
      supabase.from('appointments').select('*').order('created_at', { ascending: false }),
      supabase.from('contact_messages').select('*').order('created_at', { ascending: false }),
      supabase.from('audit_logs').select('*').order('timestamp', { ascending: false }).limit(100),
    ]);

    return {
      inquiries: inquiriesRes.data ? inquiriesRes.data.map(mapInquiryFromDb) : null,
      appointments: appointmentsRes.data ? appointmentsRes.data.map(mapAppointmentFromDb) : null,
      messages: messagesRes.data ? messagesRes.data.map(mapContactMessageFromDb) : null,
      auditLogs: auditLogsRes.data
        ? (auditLogsRes.data.map((l) => ({
          id: l.id,
          timestamp: l.timestamp,
          action: l.action,
          actor: l.actor,
          details: l.details,
        })) as AuditLog[])
        : null,
    };
  },

  async upsert(table: string, row: Record<string, any>, onConflict = 'id'): Promise<{ ok: boolean; error?: string }> {
    if (!isSupabaseConfigured || !supabase) {
      return { ok: false, error: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.' };
    }
    const { error } = await supabase.from(table).upsert(row, { onConflict });
    if (error) {
      console.error(`[Supabase] upsert ${table} error:`, error.message);
      return { ok: false, error: error.message };
    }
    return { ok: true };
  },

  async insert(table: string, row: Record<string, any>): Promise<{ ok: boolean; error?: string }> {
    if (!isSupabaseConfigured || !supabase) {
      return { ok: false, error: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.' };
    }
    const { error } = await supabase.from(table).insert(row);
    if (error) {
      console.error(`[Supabase] insert ${table} error:`, error.message);
      return { ok: false, error: error.message };
    }
    return { ok: true };
  },

  async update(table: string, id: string, updates: Record<string, any>): Promise<{ ok: boolean; error?: string }> {
    if (!isSupabaseConfigured || !supabase) {
      return { ok: false, error: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.' };
    }
    const { error } = await supabase.from(table).update(updates).eq('id', id);
    if (error) {
      console.error(`[Supabase] update ${table} error:`, error.message);
      return { ok: false, error: error.message };
    }
    return { ok: true };
  },

  async remove(table: string, id: string): Promise<{ ok: boolean; error?: string }> {
    if (!isSupabaseConfigured || !supabase) {
      return { ok: false, error: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.' };
    }
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) {
      console.error(`[Supabase] delete ${table} error:`, error.message);
      return { ok: false, error: error.message };
    }
    return { ok: true };
  },
};
