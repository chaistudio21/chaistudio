import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import nodemailer from 'nodemailer';
import {
  DEFAULT_CONTACT_CONTENT,
  DEFAULT_HERO_BANNER,
  DEFAULT_SITE_CONTENT,
  DEFAULT_STUDIO_CONTENT,
  DEFAULT_VIDEOS,
  sanitizeImageUrl,
} from './src/data/siteDefaults.ts';
import type {
  ContactContent,
  HeroBannerContent,
  InquirySubmission,
  PortfolioVideo,
  SiteContentData,
  StudioContent,
} from './src/types.ts';

interface CmsStore extends SiteContentData {
  inquiries: InquirySubmission[];
}

interface AuthRecord {
  salt: string;
  hash: string;
  createdAt: string;
}

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), '.data');
const CMS_FILE = path.resolve(DATA_DIR, 'cms.json');
const AUTH_FILE = path.resolve(DATA_DIR, 'auth.json');
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

const sessions = new Map<string, number>();

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
}

function readCmsStore(): CmsStore {
  ensureDataDir();
  try {
    if (fs.existsSync(CMS_FILE)) {
      const raw = fs.readFileSync(CMS_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<CmsStore>;
      return {
        videos:
          Array.isArray(parsed.videos) && parsed.videos.length > 0
            ? parsed.videos
            : DEFAULT_VIDEOS.map((v) => ({ ...v })),
        studio: {
          ...DEFAULT_STUDIO_CONTENT,
          ...(parsed.studio ?? {}),
        },
        contact: {
          ...DEFAULT_CONTACT_CONTENT,
          ...(parsed.contact ?? {}),
        },
        banner: {
          ...DEFAULT_HERO_BANNER,
          ...(parsed.banner ?? {}),
        },
        inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      };
    }
  } catch {
    // Fallback to defaults on parse error
  }
  return {
    videos: DEFAULT_SITE_CONTENT.videos.map((v) => ({ ...v })),
    studio: { ...DEFAULT_SITE_CONTENT.studio },
    contact: { ...DEFAULT_SITE_CONTENT.contact },
    banner: { ...DEFAULT_SITE_CONTENT.banner },
    inquiries: [],
  };
}

function writeCmsStore(store: CmsStore): void {
  ensureDataDir();
  const tmpFile = path.resolve(DATA_DIR, `cms.${process.pid}.${Date.now()}.tmp`);
  fs.writeFileSync(tmpFile, JSON.stringify(store, null, 2), { mode: 0o600 });
  fs.renameSync(tmpFile, CMS_FILE);
}

function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSWORD || '').trim();
}

function readAuthRecord(): AuthRecord | null {
  try {
    if (fs.existsSync(AUTH_FILE)) {
      const raw = fs.readFileSync(AUTH_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<AuthRecord>;
      if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
        return {
          salt: parsed.salt,
          hash: parsed.hash,
          createdAt: parsed.createdAt || '',
        };
      }
    }
  } catch {
    // Ignore malformed auth file
  }
  return null;
}

function isAdminConfigured(): boolean {
  return Boolean(getEnvPasscode()) || Boolean(readAuthRecord());
}

function verifyPassword(candidate: string): boolean {
  const envPass = getEnvPasscode();
  if (envPass) {
    const a = crypto.createHash('sha256').update(candidate).digest();
    const b = crypto.createHash('sha256').update(envPass).digest();
    return crypto.timingSafeEqual(a, b);
  }
  const record = readAuthRecord();
  if (!record) return false;
  try {
    const derived = crypto.scryptSync(candidate, record.salt, 64);
    const stored = Buffer.from(record.hash, 'hex');
    if (derived.length !== stored.length) return false;
    return crypto.timingSafeEqual(derived, stored);
  } catch {
    return false;
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token || null;
}

function isTokenValid(token: string | null): boolean {
  if (!token) return false;
  const expiresAt = sessions.get(token);
  if (!expiresAt) return false;
  if (Date.now() > expiresAt) {
    sessions.delete(token);
    return false;
  }
  return true;
}

function issueSessionToken(): string {
  const now = Date.now();
  for (const [key, exp] of sessions.entries()) {
    if (now > exp) sessions.delete(key);
  }
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, now + SESSION_TTL_MS);
  return token;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!isTokenValid(token)) {
    res.status(401).json({ error: '관리자 인증이 필요합니다.' });
    return;
  }
  next();
}

function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isSafeWebUrl(value: string): boolean {
  const trimmed = value.trim();
  return /^https?:\/\//i.test(trimmed);
}

const INQUIRY_TYPE_LABELS: Record<InquirySubmission['type'], string> = {
  production: 'AI 영상 / 애니메이션 제작 의뢰',
  lecture: '기업 · 기관 · 대학 AI 실전 강의',
  consulting: 'AI 파이프라인 도입 컨설팅',
};

async function deliverInquiryEmail(params: {
  recipient: string;
  inquiry: InquirySubmission;
  originUrl: string;
}): Promise<{
  emailStatus: 'sent' | 'activation_required' | 'failed';
  provider: string;
  emailDetail: string;
}> {
  const { recipient, inquiry, originUrl } = params;
  const typeLabel = INQUIRY_TYPE_LABELS[inquiry.type] || inquiry.type;
  const safeName = stripHeaderBreaks(inquiry.name);
  const safeContact = stripHeaderBreaks(inquiry.contact);
  const subject = `[chAI Studio 빠른 문의] ${safeName} - ${typeLabel}`;

  const textBody = [
    'chAI Studio 홈페이지 빠른 문의가 접수되었습니다.',
    '',
    `성함 / 기관명: ${inquiry.name}`,
    `회신 연락처 / 이메일: ${inquiry.contact}`,
    `문의 유형: ${typeLabel}`,
    `접수 시각: ${inquiry.createdAt}`,
    '',
    '문의 내용:',
    inquiry.message,
  ].join('\n');

  const htmlBody = `
    <div style="font-family: 'Noto Sans KR', Arial, sans-serif; line-height: 1.6; color: #1f2937; max-width: 640px;">
      <h2 style="margin: 0 0 16px; color: #0b0e16;">chAI Studio 빠른 문의 접수</h2>
      <table style="border-collapse: collapse; width: 100%; margin-bottom: 16px;">
        <tr>
          <td style="padding: 8px 12px; border: 1px solid #e5e7eb; background: #f9fafb; width: 160px;"><strong>성함 / 기관명</strong></td>
          <td style="padding: 8px 12px; border: 1px solid #e5e7eb;">${escapeHtml(inquiry.name)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 12px; border: 1px solid #e5e7eb; background: #f9fafb;"><strong>회신 연락처</strong></td>
          <td style="padding: 8px 12px; border: 1px solid #e5e7eb;">${escapeHtml(inquiry.contact)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 12px; border: 1px solid #e5e7eb; background: #f9fafb;"><strong>문의 유형</strong></td>
          <td style="padding: 8px 12px; border: 1px solid #e5e7eb;">${escapeHtml(typeLabel)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 12px; border: 1px solid #e5e7eb; background: #f9fafb;"><strong>접수 시각</strong></td>
          <td style="padding: 8px 12px; border: 1px solid #e5e7eb;">${escapeHtml(inquiry.createdAt)}</td>
        </tr>
      </table>
      <div style="padding: 14px; border: 1px solid #e5e7eb; background: #f9fafb; white-space: pre-wrap;">${escapeHtml(inquiry.message)}</div>
    </div>
  `;

  // 1) Resend API if configured
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  if (resendKey) {
    try {
      const fromAddress =
        (process.env.RESEND_FROM_EMAIL || '').trim() || 'chAI Studio <onboarding@resend.dev>';
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(8000),
        body: JSON.stringify({
          from: fromAddress,
          to: [recipient],
          reply_to: isValidEmail(safeContact) ? safeContact : undefined,
          subject,
          text: textBody,
          html: htmlBody,
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        id?: string;
        message?: string;
      };
      if (response.ok) {
        return {
          emailStatus: 'sent',
          provider: 'resend',
          emailDetail: `${recipient} 메일함으로 정상 발송되었습니다.`,
        };
      }
      return {
        emailStatus: 'failed',
        provider: 'resend',
        emailDetail: payload.message || 'Resend 메일 발송에 실패했습니다.',
      };
    } catch (error) {
      return {
        emailStatus: 'failed',
        provider: 'resend',
        emailDetail: error instanceof Error ? error.message : 'Resend 연결 오류',
      };
    }
  }

  // 2) SMTP via Nodemailer if configured
  const smtpHost = (process.env.SMTP_HOST || '').trim();
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || '').trim();
  if (smtpHost && smtpUser && smtpPass) {
    try {
      const smtpPort = Number(process.env.SMTP_PORT) || 465;
      const smtpSecure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : smtpPort === 465;
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpSecure,
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 10000,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });
      await transporter.sendMail({
        from: (process.env.SMTP_FROM || '').trim() || `chAI Studio <${smtpUser}>`,
        to: recipient,
        replyTo: isValidEmail(safeContact) ? safeContact : undefined,
        subject,
        text: textBody,
        html: htmlBody,
      });
      return {
        emailStatus: 'sent',
        provider: 'smtp',
        emailDetail: `${recipient} 메일함으로 정상 발송되었습니다.`,
      };
    } catch (error) {
      return {
        emailStatus: 'failed',
        provider: 'smtp',
        emailDetail: error instanceof Error ? error.message : 'SMTP 발송 중 오류가 발생했습니다.',
      };
    }
  }

  // 3) FormSubmit AJAX relay fallback (short timeout; browser relay will also attempt if server IP is blocked)
  try {
    const referer = isSafeWebUrl(originUrl) ? originUrl : 'https://chai-studio.local/';
    const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(recipient)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Origin: referer.replace(/\/$/, ''),
        Referer: referer,
        'User-Agent': 'chAI-Studio-Mailer/1.0',
      },
      signal: AbortSignal.timeout(4000),
      body: JSON.stringify({
        name: inquiry.name,
        contact: inquiry.contact,
        inquiryType: typeLabel,
        message: inquiry.message,
        submittedAt: inquiry.createdAt,
        _subject: subject,
        _template: 'table',
        _captcha: 'false',
        ...(isValidEmail(safeContact) ? { email: safeContact, _replyto: safeContact } : {}),
      }),
    });

    const data = (await response.json().catch(() => ({}))) as {
      success?: boolean | string;
      message?: string;
    };
    const isSuccess = data.success === true || data.success === 'true';
    const rawMsg = typeof data.message === 'string' ? data.message : '';

    if (response.ok && isSuccess) {
      return {
        emailStatus: 'sent',
        provider: 'formsubmit',
        emailDetail: `${recipient} 메일함으로 정상 발송되었습니다.`,
      };
    }

    if (/activat|confirm/i.test(rawMsg)) {
      return {
        emailStatus: 'activation_required',
        provider: 'formsubmit',
        emailDetail: `${recipient} 메일함으로 최초 인증(Activate Form) 메일이 전송되었습니다. 메일함에서 인증 링크를 한 번 클릭하면 이후 즉시 수신됩니다.`,
      };
    }

    return {
      emailStatus: 'failed',
      provider: 'formsubmit',
      emailDetail:
        rawMsg ||
        '외부 메일 릴레이가 차단되었거나 메일 서버 설정(SMTP)이 필요합니다. 관리자 화면에서도 접수 내역을 확인할 수 있습니다.',
    };
  } catch (error) {
    return {
      emailStatus: 'failed',
      provider: 'formsubmit',
      emailDetail:
        error instanceof Error
          ? error.message
          : '메일 서버 연결에 실패했습니다. 관리자 화면에서 접수 내역을 확인할 수 있습니다.',
    };
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '6mb' }));

  // Public content endpoint
  app.get('/api/content', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const store = readCmsStore();
    res.json({
      hasPersistedData: fs.existsSync(CMS_FILE),
      videos: store.videos,
      studio: store.studio,
      contact: store.contact,
      banner: store.banner,
    });
  });

  // Public quick inquiry endpoint -> saves + dispatches email to joakorea21@naver.com (or configured contact email)
  app.post('/api/inquiry', async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const contact = typeof body?.contact === 'string' ? body.contact.trim() : '';
    const type = typeof body?.type === 'string' ? body.type : 'production';
    const message = typeof body?.message === 'string' ? body.message.trim() : '';

    if (!name || name.length > 120) {
      res.status(400).json({ error: '성함 / 기관명을 정확히 입력해 주세요.' });
      return;
    }
    if (!contact || contact.length > 160) {
      res.status(400).json({ error: '회신 연락처 또는 이메일을 입력해 주세요.' });
      return;
    }
    if (type !== 'production' && type !== 'lecture' && type !== 'consulting') {
      res.status(400).json({ error: '유효하지 않은 문의 유형입니다.' });
      return;
    }
    if (!message || message.length > 4000) {
      res.status(400).json({ error: '문의 내용을 4,000자 이내로 입력해 주세요.' });
      return;
    }

    const store = readCmsStore();
    const configuredRecipient =
      (process.env.INQUIRY_TO_EMAIL || '').trim() || store.contact.email.trim();
    const recipient = isValidEmail(configuredRecipient)
      ? configuredRecipient
      : 'joakorea21@naver.com';

    const inquiry: InquirySubmission = {
      id: `${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      name,
      contact,
      type,
      message,
      createdAt: new Date().toISOString(),
    };

    const host = req.get('x-forwarded-host') || req.get('host') || '';
    const proto = req.get('x-forwarded-proto') || req.protocol || 'https';
    const originUrl =
      (process.env.APP_URL || '').trim() || (host ? `${proto}://${host}/` : 'https://chai-studio.local/');

    const delivery = await deliverInquiryEmail({
      recipient,
      inquiry,
      originUrl,
    });

    inquiry.emailStatus = delivery.emailStatus;
    inquiry.emailDetail = delivery.emailDetail;

    store.inquiries = [inquiry, ...store.inquiries].slice(0, 200);
    writeCmsStore(store);

    res.json({
      ok: true,
      inquiry,
      recipient,
      emailSent: delivery.emailStatus === 'sent',
      emailStatus: delivery.emailStatus,
      emailDetail: delivery.emailDetail,
      provider: delivery.provider,
    });
  });

  // Admin auth status
  app.get('/api/admin/status', (req, res) => {
    const token = extractBearerToken(req);
    res.json({
      configured: isAdminConfigured(),
      usingEnvPasscode: Boolean(getEnvPasscode()),
      authenticated: isTokenValid(token),
    });
  });

  // First-run admin password claim (only works when ADMIN_PASSWORD env is unset AND no auth.json exists)
  app.post('/api/admin/setup', (req, res) => {
    if (isAdminConfigured()) {
      res.status(409).json({ error: '관리자 비밀번호가 이미 설정되어 있습니다.' });
      return;
    }
    const body = req.body as Record<string, unknown> | undefined;
    const password = typeof body?.password === 'string' ? body.password.trim() : '';
    if (password.length < 4 || password.length > 128) {
      res.status(400).json({ error: '비밀번호는 4자 이상 128자 이하로 설정해 주세요.' });
      return;
    }

    ensureDataDir();
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(password, salt, 64).toString('hex');
    const record: AuthRecord = {
      salt,
      hash,
      createdAt: new Date().toISOString(),
    };

    try {
      fs.writeFileSync(AUTH_FILE, JSON.stringify(record, null, 2), { flag: 'wx', mode: 0o600 });
    } catch {
      res.status(409).json({ error: '관리자 비밀번호가 이미 설정되어 있습니다.' });
      return;
    }

    const token = issueSessionToken();
    res.json({ token });
  });

  // Admin login
  app.post('/api/admin/login', (req, res) => {
    if (!isAdminConfigured()) {
      res.status(400).json({ error: '최초 관리자 비밀번호 설정이 필요합니다.' });
      return;
    }
    const body = req.body as Record<string, unknown> | undefined;
    const password = typeof body?.password === 'string' ? body.password.trim() : '';
    if (!password || !verifyPassword(password)) {
      res.status(401).json({ error: '비밀번호가 일치하지 않습니다.' });
      return;
    }
    const token = issueSessionToken();
    res.json({ token });
  });

  // Admin logout
  app.post('/api/admin/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) sessions.delete(token);
    res.json({ ok: true });
  });

  // Protected admin endpoints
  app.get('/api/admin/inquiries', requireAdmin, (_req, res) => {
    const store = readCmsStore();
    res.json({ inquiries: store.inquiries });
  });

  app.delete('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const targetId = String(req.params.id || '');
    const store = readCmsStore();
    store.inquiries = store.inquiries.filter((item) => item.id !== targetId);
    writeCmsStore(store);
    res.json({ inquiries: store.inquiries });
  });

  app.put('/api/admin/videos', requireAdmin, (req, res) => {
    const body = req.body as { videos?: unknown } | undefined;
    if (!Array.isArray(body?.videos)) {
      res.status(400).json({ error: '영상 목록 형식이 올바르지 않습니다.' });
      return;
    }
    const sanitized: PortfolioVideo[] = body.videos
      .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
      .map((item) => {
        const url = typeof item.url === 'string' && isSafeWebUrl(item.url) ? item.url.trim() : '';
        const title = typeof item.title === 'string' ? item.title.trim() : '';
        const id = typeof item.id === 'string' ? item.id.trim() : 'U9ZUWtdDu3w';
        const category = typeof item.category === 'string' ? item.category.trim() : 'AI Video';
        const thumb = typeof item.thumb === 'string' ? sanitizeImageUrl(item.thumb) : '';
        const isShort = Boolean(item.isShort);
        return { id, url, title, category, thumb, isShort };
      })
      .filter((item) => Boolean(item.url) && Boolean(item.title));

    const store = readCmsStore();
    store.videos = sanitized;
    writeCmsStore(store);
    res.json({ videos: store.videos });
  });

  app.put('/api/admin/studio', requireAdmin, (req, res) => {
    const body = req.body as Partial<StudioContent> | undefined;
    const store = readCmsStore();
    const nextStudio: StudioContent = {
      headline:
        typeof body?.headline === 'string' ? body.headline.slice(0, 500) : store.studio.headline,
      description:
        typeof body?.description === 'string'
          ? body.description.slice(0, 5000)
          : store.studio.description,
      stat1Val:
        typeof body?.stat1Val === 'string' ? body.stat1Val.slice(0, 40) : store.studio.stat1Val,
      stat2Val:
        typeof body?.stat2Val === 'string' ? body.stat2Val.slice(0, 40) : store.studio.stat2Val,
      stat3Val:
        typeof body?.stat3Val === 'string' ? body.stat3Val.slice(0, 40) : store.studio.stat3Val,
      stat4Val:
        typeof body?.stat4Val === 'string' ? body.stat4Val.slice(0, 40) : store.studio.stat4Val,
    };
    store.studio = nextStudio;
    writeCmsStore(store);
    res.json({ studio: store.studio });
  });

  app.put('/api/admin/contact', requireAdmin, (req, res) => {
    const body = req.body as Partial<ContactContent> | undefined;
    const store = readCmsStore();
    const nextEmail =
      typeof body?.email === 'string' && isValidEmail(body.email.trim())
        ? body.email.trim()
        : store.contact.email;
    const nextContact: ContactContent = {
      kicker:
        typeof body?.kicker === 'string' ? body.kicker.slice(0, 120) : store.contact.kicker,
      headline:
        typeof body?.headline === 'string' ? body.headline.slice(0, 300) : store.contact.headline,
      description:
        typeof body?.description === 'string'
          ? body.description.slice(0, 2000)
          : store.contact.description,
      email: nextEmail,
      phone: typeof body?.phone === 'string' ? body.phone.slice(0, 60) : store.contact.phone,
    };
    store.contact = nextContact;
    writeCmsStore(store);
    res.json({ contact: store.contact });
  });

  app.put('/api/admin/banner', requireAdmin, (req, res) => {
    const body = req.body as Partial<HeroBannerContent> | undefined;
    const store = readCmsStore();
    const rawBg = typeof body?.backgroundUrl === 'string' ? body.backgroundUrl.trim() : '';
    const safeBg = rawBg ? sanitizeImageUrl(rawBg) : DEFAULT_HERO_BANNER.backgroundUrl;
    if (rawBg && !safeBg) {
      res.status(400).json({ error: '배경 이미지 URL 또는 이미지 파일 형식이 올바르지 않습니다.' });
      return;
    }

    const nextBanner: HeroBannerContent = {
      kicker: typeof body?.kicker === 'string' ? body.kicker.slice(0, 120) : store.banner.kicker,
      headline:
        typeof body?.headline === 'string' ? body.headline.slice(0, 400) : store.banner.headline,
      highlightWords:
        typeof body?.highlightWords === 'string'
          ? body.highlightWords.slice(0, 300)
          : store.banner.highlightWords,
      backgroundUrl: safeBg || DEFAULT_HERO_BANNER.backgroundUrl,
    };
    store.banner = nextBanner;
    writeCmsStore(store);
    res.json({ banner: store.banner });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { maxAge: '1h', setHeaders: (res, filePath) => {
      if (filePath.endsWith('index.html')) {
        res.setHeader('Cache-Control', 'no-store');
      }
    } }));
    app.get('/{*path}', (_req, res) => {
      res.setHeader('Cache-Control', 'no-store');
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`chAI Studio server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
