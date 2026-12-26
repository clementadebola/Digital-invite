import { lookup } from 'node:dns/promises';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { BlockList, isIP } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import type { TemplateConfig } from '@/lib/types';

/** Set EXPORT_BROWSER to use a Chrome that is already installed. Otherwise Remotion downloads its own the first time. */
const browserExecutable = process.env.EXPORT_BROWSER || null;

export type ExportFormat = 'mp4' | 'png' | 'pdf';

let bundled: Promise<string> | null = null;
/** Bundling takes a few seconds, so keep the result for the life of the server (but rebuild while developing). */
function getBundle(): Promise<string> {
  if (!bundled || process.env.NODE_ENV !== 'production') {
    const root = process.cwd();
    bundled = bundle({
      entryPoint: path.join(root, 'remotion', 'index.ts'),
      webpackOverride: (config) => ({ ...config, resolve: { ...config.resolve, alias: { ...config.resolve?.alias, '@': root } } }),
    });
    bundled.catch(() => { bundled = null; });
  }
  return bundled;
}

const internal = new BlockList();
for (const [net, bits] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.168.0.0', 16], ['224.0.0.0', 3]] as const) internal.addSubnet(net, bits, 'ipv4');
for (const [net, bits] of [['::', 127], ['fc00::', 7], ['fe80::', 10]] as const) internal.addSubnet(net, bits, 'ipv6');

/** The photo address comes from the host and is opened by our server, so refuse anything on a private network. */
async function isPublicUrl(raw: string): Promise<boolean> {
  try {
    const { protocol, hostname } = new URL(raw);
    if (protocol !== 'https:' && protocol !== 'http:') return false;
    const host = hostname.replace(/^\[|\]$/g, '');
    const addresses = isIP(host) ? [{ address: host, family: isIP(host) }] : await lookup(host, { all: true });
    // An IPv4 address written as IPv6 (::ffff:…) is refused here; as a BlockList rule it would match every IPv4 address.
    return addresses.length > 0 && addresses.every(({ address, family }) => !/^::ffff:/i.test(address) && !internal.check(address, family === 6 ? 'ipv6' : 'ipv4'));
  } catch { return false; }
}

const MAX_PHOTO = 12 * 1024 * 1024;

/** Fetches the host's photo, checking every redirect. A missing or refused photo gives '', and the export is made without it. */
export async function loadPhoto(address: string): Promise<string> {
  try {
    let url = address;
    for (let hop = 0; hop < 4; hop += 1) {
      if (!(await isPublicUrl(url))) return '';
      const res = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(15_000) });
      const next = res.headers.get('location');
      if (res.status >= 300 && res.status < 400 && next) { url = new URL(next, url).href; continue; }
      const type = res.headers.get('content-type')?.split(';')[0] ?? '';
      if (!res.ok || !res.body || !/^image\/(jpeg|png|webp|gif|avif)$/.test(type)) return '';
      const chunks: Uint8Array[] = [];
      let size = 0;
      const reader = res.body.getReader();
      for (let part = await reader.read(); !part.done; part = await reader.read()) {
        size += part.value.length;
        if (size > MAX_PHOTO) { await reader.cancel(); return ''; }
        chunks.push(part.value);
      }
      return `data:${type};base64,${Buffer.concat(chunks).toString('base64')}`;
    }
  } catch { /* unreachable or too slow */ }
  return '';
}

/**
 * A one-page 5 x 7 in PDF holding the card at 300 dpi. Chrome's own PDF output draws the cloth
 * patterns at screen resolution, which looks soft on paper.
 */
function printPage(jpeg: Buffer, width: number, height: number): Buffer<ArrayBuffer> {
  const place = 'q 360 0 0 504 0 0 cm /Card Do Q';
  const objects = [
    ['<< /Type /Catalog /Pages 2 0 R >>'],
    ['<< /Type /Pages /Kids [3 0 R] /Count 1 >>'],
    ['<< /Type /Page /Parent 2 0 R /MediaBox [0 0 360 504] /Resources << /XObject << /Card 5 0 R >> >> /Contents 4 0 R >>'],
    [`<< /Length ${place.length} >>\nstream\n${place}\nendstream`],
    [`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`, jpeg, '\nendstream'],
  ];
  const parts = [Buffer.from('%PDF-1.4\n')];
  let size = parts[0].length;
  const offsets: number[] = [];
  const add = (chunk: string | Buffer) => { const bytes = Buffer.from(chunk as string); parts.push(bytes); size += bytes.length; };
  objects.forEach((object, index) => { offsets.push(size); add(`${index + 1} 0 obj\n`); object.forEach(add); add('\nendobj\n'); });
  const table = size;
  add(`xref\n0 6\n0000000000 65535 f \n${offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${table}\n%%EOF`);
  return Buffer.concat(parts);
}

const shared = globalThis as typeof globalThis & { inviteRendering?: boolean };
export class RenderBusyError extends Error {}

/** A render uses most of the machine, so the whole server makes one file at a time. */
export async function renderInvitation(templateId: string, config: TemplateConfig, format: ExportFormat): Promise<Buffer<ArrayBuffer>> {
  if (shared.inviteRendering) throw new RenderBusyError('Another file is being made. Try again in a minute');
  shared.inviteRendering = true;
  try { return await render(templateId, config, format); } finally { shared.inviteRendering = false; }
}

async function render(templateId: string, config: TemplateConfig, format: ExportFormat): Promise<Buffer<ArrayBuffer>> {
  // Only the video shows the photo.
  const photoUrl = format === 'mp4' && config.content.photoUrl ? await loadPhoto(config.content.photoUrl) : '';
  const safe = { ...config, content: { ...config.content, photoUrl } };
  const serveUrl = await getBundle();
  const folder = await mkdtemp(path.join(tmpdir(), 'invite-'));
  try {
    const output = path.join(folder, `invitation.${format}`);
    if (format === 'mp4') {
      const inputProps = { templateId, config: safe };
      const composition = await selectComposition({ browserExecutable, serveUrl, id: 'ClothVideo', inputProps });
      // 720 x 1280 is what WhatsApp keeps after its own compression.
      await renderMedia({ browserExecutable, composition, serveUrl, inputProps, codec: 'h264', scale: 2 / 3, crf: 22, muted: true, outputLocation: output });
    } else {
      const inputProps = { templateId, config: safe, width: format === 'pdf' ? 1500 : 1080 };
      const composition = await selectComposition({ browserExecutable, serveUrl, id: 'ClothCard', inputProps });
      await renderStill({ browserExecutable, composition, serveUrl, inputProps, imageFormat: format === 'pdf' ? 'jpeg' : 'png', ...(format === 'pdf' ? { jpegQuality: 95 } : {}), output });
    }
    const file = Buffer.from(await readFile(output));
    return format === 'pdf' ? printPage(file, 1500, 2100) : file;
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}
