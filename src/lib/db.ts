import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import type { LeadRecord } from "./types";

const dataDir = path.join(process.cwd(), "data");
const thumbsDir = path.join(dataDir, "thumbs");
const dbPath = path.join(dataDir, "leads.db");

let db: DatabaseSync | null = null;

function ensureStore() {
  fs.mkdirSync(thumbsDir, { recursive: true });
  if (!db) {
    db = new DatabaseSync(dbPath);
    db.exec(`
      CREATE TABLE IF NOT EXISTS leads (
        id TEXT PRIMARY KEY,
        created_at TEXT NOT NULL,
        owner_name TEXT NOT NULL,
        business_name TEXT NOT NULL,
        contact TEXT NOT NULL,
        wall_size TEXT,
        notes TEXT,
        style_id TEXT,
        style_name TEXT,
        business_type TEXT,
        tagline TEXT,
        palette_id TEXT,
        mode TEXT,
        thumbnail_file TEXT
      )
    `);
  }
  return db;
}

export function saveThumbnail(id: string, dataUrl: string) {
  const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/);
  if (!match) return null;
  const ext = match[1] === "jpeg" ? "jpg" : match[1];
  const filename = `${id}.${ext}`;
  fs.writeFileSync(path.join(thumbsDir, filename), Buffer.from(match[2], "base64"));
  return filename;
}

export function thumbnailPath(filename: string) {
  return path.join(thumbsDir, filename);
}

export function insertLead(lead: Omit<LeadRecord, "thumbnailUrl"> & { thumbnailFile: string | null }) {
  const store = ensureStore();
  store
    .prepare(
      `INSERT INTO leads (
        id, created_at, owner_name, business_name, contact, wall_size, notes,
        style_id, style_name, business_type, tagline, palette_id, mode, thumbnail_file
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      lead.id,
      lead.createdAt,
      lead.ownerName,
      lead.businessName,
      lead.contact,
      lead.wallSize,
      lead.notes,
      lead.styleId,
      lead.styleName,
      lead.businessType,
      lead.tagline,
      lead.paletteId,
      lead.mode,
      lead.thumbnailFile,
    );
}

export function listLeads(): LeadRecord[] {
  const store = ensureStore();
  const rows = store
    .prepare(
      `SELECT id, created_at, owner_name, business_name, contact, wall_size, notes,
              style_id, style_name, business_type, tagline, palette_id, mode, thumbnail_file
       FROM leads ORDER BY created_at DESC`,
    )
    .all() as Array<Record<string, string | null>>;

  return rows.map((row) => ({
    id: String(row.id),
    createdAt: String(row.created_at),
    ownerName: String(row.owner_name),
    businessName: String(row.business_name),
    contact: String(row.contact),
    wallSize: String(row.wall_size ?? ""),
    notes: String(row.notes ?? ""),
    styleId: String(row.style_id ?? ""),
    styleName: String(row.style_name ?? ""),
    businessType: String(row.business_type ?? ""),
    tagline: String(row.tagline ?? ""),
    paletteId: String(row.palette_id ?? ""),
    mode: String(row.mode ?? ""),
    thumbnailUrl: row.thumbnail_file ? `/api/leads/thumb/${row.id}` : null,
  }));
}

export function getLeadThumb(id: string) {
  const store = ensureStore();
  const row = store.prepare(`SELECT thumbnail_file FROM leads WHERE id = ?`).get(id) as
    | { thumbnail_file: string | null }
    | undefined;
  if (!row?.thumbnail_file) return null;
  const filePath = thumbnailPath(row.thumbnail_file);
  if (!fs.existsSync(filePath)) return null;
  return {
    filePath,
    bytes: fs.readFileSync(filePath),
    contentType: row.thumbnail_file.endsWith(".png")
      ? "image/png"
      : row.thumbnail_file.endsWith(".webp")
        ? "image/webp"
        : "image/jpeg",
  };
}
