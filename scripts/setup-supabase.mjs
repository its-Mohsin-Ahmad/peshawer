import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';
import pg from 'pg';
import { createClient } from '@supabase/supabase-js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const dbUrl = process.env.SUPABASE_DB_URL;
const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!dbUrl || !supabaseUrl || !serviceRoleKey) {
  console.error('Missing SUPABASE_DB_URL, SUPABASE_URL, or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

// 1. Apply schema.sql via PostgreSQL connection
const schemaSql = fs.readFileSync(path.join(rootDir, 'supabase', 'schema.sql'), 'utf8');
const client = new pg.Client({
  connectionString: dbUrl,
  ssl: { rejectUnauthorized: false },
});

console.log('Connecting to PostgreSQL...');
await client.connect();
await client.query(schemaSql);
await client.end();
console.log('Schema applied successfully.');

// 2. Bundle initialData.ts using esbuild
const outFile = path.join(rootDir, '.tmp-initial-data.mjs');
await esbuild.build({
  entryPoints: [path.join(rootDir, 'src', 'data', 'initialData.ts')],
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: outFile,
});

const initialData = await import(`file://${outFile.replace(/\\/g, '/')}`);
fs.unlinkSync(outFile);

// 3. Seed data via Supabase service_role client
const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const upsertOrThrow = async (table, rows, onConflict = 'id') => {
  if (!rows || rows.length === 0) return;
  const { error } = await supabase.from(table).upsert(rows, { onConflict });
  if (error) {
    throw new Error(`Failed seeding ${table}: ${error.message}`);
  }
  console.log(`Seeded ${table}: ${rows.length} row(s)`);
};

await upsertOrThrow(
  'properties',
  initialData.initialProperties.map((p) => ({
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
  }))
);

await upsertOrThrow(
  'projects',
  initialData.initialProjects.map((p) => ({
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
  }))
);

await upsertOrThrow(
  'hero_slides',
  initialData.initialHeroSlides.map((s) => ({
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
  }))
);

await upsertOrThrow(
  'page_heroes',
  Object.values(initialData.initialPageHeroes).map((h) => ({
    page_path: h.pagePath,
    page_name: h.pageName,
    title: h.title,
    subtitle: h.subtitle,
    image: h.image,
    overlay_opacity: h.overlayOpacity ?? 0.5,
  })),
  'page_path'
);

await upsertOrThrow(
  'inquiries',
  initialData.initialInquiries.map((i) => ({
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
  }))
);

await upsertOrThrow(
  'appointments',
  initialData.initialAppointments.map((a) => ({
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
  }))
);

await upsertOrThrow(
  'contact_messages',
  initialData.initialMessages.map((m) => ({
    id: m.id,
    full_name: m.fullName,
    email: m.email,
    phone: m.phone,
    subject: m.subject,
    message: m.message,
    read: m.read,
    created_at: m.createdAt,
  }))
);

await upsertOrThrow(
  'blogs',
  initialData.initialBlogPosts.map((b) => ({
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
  }))
);

await upsertOrThrow(
  'testimonials',
  initialData.initialTestimonials.map((t) => ({
    id: t.id,
    name: t.name,
    role: t.role,
    feedback: t.feedback,
    project_name: t.projectName,
    avatar: t.avatar ?? null,
    rating: t.rating,
    date: t.date,
    approved: t.approved,
  }))
);

await upsertOrThrow('site_settings', [
  {
    id: 'default',
    data: initialData.initialSiteSettings,
  },
]);

await upsertOrThrow('audit_logs', [
  {
    id: 'log-1',
    timestamp: new Date().toISOString(),
    action: 'System Initialized',
    actor: 'System',
    details: 'Initial verified database seeded in Supabase with 4 development projects.',
  },
]);

await upsertOrThrow('profiles', [
  {
    id: 'usr-mohsin-ahmad-01',
    full_name: 'Mohsin Ahmad',
    email: 'mohsin@peshawer.com',
    phone: '+92 300 1234567',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=faces&q=80',
    city: 'Peshawar',
    address: 'University Town, Peshawar',
    role: 'customer',
    provider: 'email',
    saved_property_ids: ['prop-town-garden-villa', 'prop-glamorous-heights-apt'],
    owned_property_ids: ['prop-town-garden-villa'],
    status: 'active',
  },
  {
    id: 'usr-ali-khan-02',
    full_name: 'Ali Khan',
    email: 'ali.khan.peshawar@gmail.com',
    phone: '+92 312 9876543',
    avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=faces&q=80',
    city: 'Peshawar',
    address: 'Sector F-4, Phase 6, Hayatabad, Peshawar',
    role: 'investor',
    provider: 'google',
    saved_property_ids: ['prop-kalam-cottage-chalet'],
    owned_property_ids: ['prop-corner-apartments-kalam'],
    status: 'active',
  },
]);

// 4. Ensure Admin auth user exists in Supabase Auth
const adminEmail = process.env.ADMIN_EMAIL || 'info@peshawars.com';
const adminPassword = process.env.ADMIN_PASSWORD || 'khan1122';

const { data: usersList, error: listError } = await supabase.auth.admin.listUsers();
if (listError) throw listError;

const existingAdmin = usersList.users.find(
  (u) => (u.email || '').toLowerCase() === adminEmail.toLowerCase()
);

if (!existingAdmin) {
  const { error: createErr } = await supabase.auth.admin.createUser({
    email: adminEmail,
    password: adminPassword,
    email_confirm: true,
    app_metadata: { role: 'admin' },
    user_metadata: { full_name: 'PESHAWER REAL ESTATE Admin' },
  });
  if (createErr) throw createErr;
  console.log(`Created Supabase Admin auth user: ${adminEmail}`);
} else {
  const { error: updErr } = await supabase.auth.admin.updateUserById(existingAdmin.id, {
    password: adminPassword,
    email_confirm: true,
    app_metadata: { ...existingAdmin.app_metadata, role: 'admin' },
  });
  if (updErr) throw updErr;
  console.log(`Updated Supabase Admin auth user: ${adminEmail}`);
}

console.log('Supabase setup & seed completed successfully!');
