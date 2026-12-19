import {
  ArrowDown,
  ArrowUp,
  Image as ImageIcon,
  Inbox,
  KeyRound,
  Pencil,
  PlusCircle,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { VideoThumbnail } from '../components/VideoThumbnail';
import {
  HERO_BG_URL,
  extractYoutubeId,
  getYoutubeDefaultThumb,
  readFileAsDataUrl,
  sanitizeImageUrl,
} from '../data/defaults';
import type {
  ContactContent,
  HeroBannerContent,
  InquirySubmission,
  PageRoute,
  PortfolioVideo,
  StudioContent,
} from '../types';

interface AdminPageProps {
  adminToken: string | null;
  onAuthTokenChange: (token: string | null) => void;
  videos: PortfolioVideo[];
  onChangeVideos: (next: PortfolioVideo[]) => Promise<void>;
  studio: StudioContent;
  onSaveStudio: (next: StudioContent) => Promise<void>;
  contact: ContactContent;
  onSaveContact: (next: ContactContent) => Promise<void>;
  banner: HeroBannerContent;
  onSaveBanner: (next: HeroBannerContent) => Promise<void>;
  onNavigate: (route: PageRoute) => void;
}

interface AdminAuthStatus {
  configured: boolean;
  usingEnvPasscode: boolean;
  authenticated: boolean;
}

const INQUIRY_TYPE_LABEL: Record<InquirySubmission['type'], string> = {
  production: 'AI 영상 / 애니메이션 제작',
  lecture: '기업 · 기관 · 대학 강의',
  consulting: 'AI 파이프라인 컨설팅',
};

export function AdminPage({
  adminToken,
  onAuthTokenChange,
  videos,
  onChangeVideos,
  studio,
  onSaveStudio,
  contact,
  onSaveContact,
  banner,
  onSaveBanner,
  onNavigate,
}: AdminPageProps) {
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  // Add video form state
  const [newUrl, setNewUrl] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newThumbUrl, setNewThumbUrl] = useState('');
  const [newThumbFile, setNewThumbFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [videoSavedNotice, setVideoSavedNotice] = useState(false);

  // Inline edit state
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editUrl, setEditUrl] = useState('');
  const [editThumbUrl, setEditThumbUrl] = useState('');
  const [editThumbFile, setEditThumbFile] = useState<File | null>(null);

  // Banner editor state
  const [bannerDraft, setBannerDraft] = useState<HeroBannerContent>(banner);
  const [bannerFileKey, setBannerFileKey] = useState(0);
  const [bannerPreviewError, setBannerPreviewError] = useState(false);
  const [bannerNotice, setBannerNotice] = useState<{ ok: boolean; text: string } | null>(null);

  // Studio editor state
  const [studioDraft, setStudioDraft] = useState<StudioContent>(studio);
  const [studioNotice, setStudioNotice] = useState<{ ok: boolean; text: string } | null>(null);

  // Contact editor state
  const [contactDraft, setContactDraft] = useState<ContactContent>(contact);
  const [contactNotice, setContactNotice] = useState<{ ok: boolean; text: string } | null>(null);

  // Received inquiries
  const [inquiries, setInquiries] = useState<InquirySubmission[]>([]);
  const [inquiriesLoading, setInquiriesLoading] = useState(false);

  const isUnlocked = Boolean(adminToken);

  const fetchAuthStatus = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/status', {
        headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : undefined,
      });
      if (response.ok) {
        const data = (await response.json()) as AdminAuthStatus;
        setAuthStatus(data);
        if (adminToken && !data.authenticated) {
          onAuthTokenChange(null);
        }
      }
    } catch {
      setAuthStatus({ configured: true, usingEnvPasscode: false, authenticated: false });
    }
  }, [adminToken, onAuthTokenChange]);

  const fetchInquiries = useCallback(async () => {
    if (!adminToken) return;
    setInquiriesLoading(true);
    try {
      const response = await fetch('/api/admin/inquiries', {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (response.ok) {
        const data = (await response.json()) as { inquiries?: InquirySubmission[] };
        if (Array.isArray(data.inquiries)) {
          setInquiries(data.inquiries);
        }
      }
    } catch {
      // Ignore fetch errors
    } finally {
      setInquiriesLoading(false);
    }
  }, [adminToken]);

  useEffect(() => {
    void fetchAuthStatus();
  }, [fetchAuthStatus]);

  useEffect(() => {
    if (adminToken) {
      void fetchInquiries();
    } else {
      setInquiries([]);
    }
  }, [adminToken, fetchInquiries]);

  useEffect(() => {
    setStudioDraft(studio);
  }, [studio]);

  useEffect(() => {
    setContactDraft(contact);
  }, [contact]);

  useEffect(() => {
    setBannerDraft(banner);
    setBannerPreviewError(false);
  }, [banner]);

  const handleSetupSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = passwordInput.trim();
    if (trimmed.length < 4) {
      setAuthError('비밀번호는 4자 이상으로 설정해 주세요.');
      return;
    }
    if (trimmed !== confirmPasswordInput.trim()) {
      setAuthError('비밀번호 확인이 일치하지 않습니다.');
      return;
    }

    setAuthBusy(true);
    setAuthError(null);
    try {
      const response = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: trimmed }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        token?: string;
        error?: string;
      };
      if (!response.ok || !data.token) {
        setAuthError(data.error || '비밀번호 설정에 실패했습니다.');
        void fetchAuthStatus();
        return;
      }
      setPasswordInput('');
      setConfirmPasswordInput('');
      onAuthTokenChange(data.token);
      setAuthStatus({ configured: true, usingEnvPasscode: false, authenticated: true });
    } catch {
      setAuthError('서버 통신 중 오류가 발생했습니다.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLoginSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = passwordInput.trim();
    if (!trimmed) {
      setAuthError('비밀번호를 입력해 주세요.');
      return;
    }

    setAuthBusy(true);
    setAuthError(null);
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: trimmed }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        token?: string;
        error?: string;
      };
      if (!response.ok || !data.token) {
        setAuthError(data.error || '비밀번호가 일치하지 않습니다.');
        return;
      }
      setPasswordInput('');
      onAuthTokenChange(data.token);
    } catch {
      setAuthError('서버 통신 중 오류가 발생했습니다.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    if (adminToken) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      }).catch(() => {});
    }
    setPasswordInput('');
    onAuthTokenChange(null);
  };

  const handleAddVideo = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedUrl = newUrl.trim();
    const trimmedTitle = newTitle.trim();
    if (!trimmedUrl || !trimmedTitle) return;

    const extractedId = extractYoutubeId(trimmedUrl) || 'U9ZUWtdDu3w';
    const isShort = trimmedUrl.includes('shorts');

    let thumb = newThumbUrl.trim() ? newThumbUrl.trim() : getYoutubeDefaultThumb(extractedId);
    if (newThumbFile) {
      thumb = await readFileAsDataUrl(newThumbFile);
    }

    const nextVideos: PortfolioVideo[] = [
      {
        id: extractedId,
        url: trimmedUrl,
        title: trimmedTitle,
        category: isShort ? 'SHORTS' : 'AI Video',
        thumb,
        isShort,
      },
      ...videos,
    ];

    try {
      await onChangeVideos(nextVideos);
      setNewUrl('');
      setNewTitle('');
      setNewThumbUrl('');
      setNewThumbFile(null);
      setFileInputKey((k) => k + 1);
      setEditingIndex(null);
      setVideoSavedNotice(true);
      window.setTimeout(() => setVideoSavedNotice(false), 2000);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : '저장에 실패했습니다.');
    }
  };

  const startEditing = (index: number) => {
    if (editingIndex === index) {
      setEditingIndex(null);
      return;
    }
    const target = videos[index];
    setEditingIndex(index);
    setEditTitle(target.title);
    setEditUrl(target.url);
    setEditThumbUrl(target.thumb.startsWith('data:') ? '' : target.thumb);
    setEditThumbFile(null);
  };

  const resetEditThumbToYoutube = (index: number) => {
    const id = extractYoutubeId(editUrl) || videos[index].id;
    setEditThumbUrl(getYoutubeDefaultThumb(id));
    setEditThumbFile(null);
  };

  const saveEditedVideo = async (index: number) => {
    const current = videos[index];
    const nextUrl = editUrl.trim() || current.url;
    const nextId = extractYoutubeId(nextUrl) || current.id;
    const isShort = nextUrl.includes('shorts');
    let nextThumb = editThumbUrl.trim() || current.thumb;

    if (editThumbFile) {
      nextThumb = await readFileAsDataUrl(editThumbFile);
    }

    const updated = videos.map((video, idx) =>
      idx === index
        ? {
            ...video,
            id: nextId,
            url: nextUrl,
            title: editTitle.trim() || video.title,
            thumb: nextThumb,
            isShort,
            category: isShort ? 'SHORTS' : video.category || 'AI Video',
          }
        : video,
    );

    await onChangeVideos(updated);
    setEditingIndex(null);
  };

  const moveVideo = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= videos.length) return;
    const next = [...videos];
    [next[index], next[target]] = [next[target], next[index]];
    setEditingIndex(null);
    await onChangeVideos(next);
  };

  const deleteVideo = async (index: number) => {
    const next = videos.filter((_, idx) => idx !== index);
    setEditingIndex(null);
    await onChangeVideos(next);
  };

  const handleBannerFileChange = async (file: File | null) => {
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    setBannerDraft((prev) => ({ ...prev, backgroundUrl: dataUrl }));
    setBannerPreviewError(false);
  };

  const handleBannerSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await onSaveBanner(bannerDraft);
      setBannerNotice({ ok: true, text: '첫페이지 배너가 반영되었습니다.' });
      window.setTimeout(() => setBannerNotice(null), 2500);
    } catch (error) {
      setBannerNotice({
        ok: false,
        text: error instanceof Error ? error.message : '배너 저장에 실패했습니다.',
      });
    }
  };

  const handleStudioSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await onSaveStudio(studioDraft);
      setStudioNotice({ ok: true, text: 'chAI Studio 소개 내용이 반영되었습니다.' });
      window.setTimeout(() => setStudioNotice(null), 2500);
    } catch (error) {
      setStudioNotice({
        ok: false,
        text: error instanceof Error ? error.message : '저장에 실패했습니다.',
      });
    }
  };

  const handleContactSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await onSaveContact(contactDraft);
      setContactNotice({ ok: true, text: 'Contact 상단 문구 및 연락처가 반영되었습니다.' });
      window.setTimeout(() => setContactNotice(null), 2500);
    } catch (error) {
      setContactNotice({
        ok: false,
        text: error instanceof Error ? error.message : '저장에 실패했습니다.',
      });
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    if (!adminToken) return;
    const response = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (response.ok) {
      const data = (await response.json()) as { inquiries?: InquirySubmission[] };
      if (Array.isArray(data.inquiries)) {
        setInquiries(data.inquiries);
      }
    }
  };

  const previewBannerBg = sanitizeImageUrl(bannerDraft.backgroundUrl) || HERO_BG_URL;

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 md:px-8 py-8 sm:py-12">
      {!isUnlocked ? (
        <section className="max-w-md mx-auto my-4 sm:my-8">
          {authStatus === null ? (
            <div className="bg-dark-surface-container border border-dark-outline-variant rounded-xl sm:rounded-lg p-6 sm:p-8 text-center">
              <p className="font-body text-sm text-dark-on-surface-variant">
                관리자 인증 상태를 확인하고 있습니다...
              </p>
            </div>
          ) : !authStatus.configured ? (
            <form
              onSubmit={handleSetupSubmit}
              className="bg-dark-surface-container border border-dark-outline-variant rounded-xl sm:rounded-lg p-6 sm:p-8 flex flex-col gap-6"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded bg-dark-surface-container-high border border-brand-cyan/40 flex items-center justify-center text-brand-cyan shrink-0">
                  <ShieldCheck className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="flex flex-col">
                  <span className="font-label text-xs tracking-wider text-brand-cyan">
                    FIRST-RUN ADMIN SETUP
                  </span>
                  <h1 className="font-headline text-xl sm:text-2xl font-semibold text-dark-on-surface">
                    최초 관리자 비밀번호 설정
                  </h1>
                </div>
              </div>

              <p className="font-body text-sm leading-relaxed text-dark-on-surface-variant">
                최초 접속을 위한 관리자 비밀번호를 설정해 주세요. 설정된 비밀번호는 서버에 안전하게 암호화되어 저장되며 이후 로그인에 사용됩니다.
              </p>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-sm font-medium text-dark-on-surface">
                  새 관리자 비밀번호 (4자 이상)
                </span>
                <div className="relative flex items-center">
                  <KeyRound
                    className="w-4 h-4 absolute left-3.5 text-dark-outline pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="password"
                    autoComplete="new-password"
                    required
                    value={passwordInput}
                    onChange={(event) => setPasswordInput(event.target.value)}
                    placeholder="비밀번호 입력"
                    className="w-full min-h-[44px] rounded bg-dark-surface-container-lowest border border-dark-outline-variant pl-10 pr-4 py-2.5 text-base sm:text-sm text-dark-on-surface placeholder-dark-outline focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan focus:outline-none"
                  />
                </div>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-sm font-medium text-dark-on-surface">
                  비밀번호 확인
                </span>
                <div className="relative flex items-center">
                  <KeyRound
                    className="w-4 h-4 absolute left-3.5 text-dark-outline pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="password"
                    autoComplete="new-password"
                    required
                    value={confirmPasswordInput}
                    onChange={(event) => setConfirmPasswordInput(event.target.value)}
                    placeholder="비밀번호 다시 입력"
                    className="w-full min-h-[44px] rounded bg-dark-surface-container-lowest border border-dark-outline-variant pl-10 pr-4 py-2.5 text-base sm:text-sm text-dark-on-surface placeholder-dark-outline focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan focus:outline-none"
                  />
                </div>
              </label>

              {authError && (
                <span role="alert" className="font-body text-sm text-dark-error">
                  {authError}
                </span>
              )}

              <div className="flex items-center justify-end gap-2">
                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full sm:w-auto min-h-[48px] sm:min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded bg-dark-primary-container text-dark-on-primary-container hover:bg-brand-blue disabled:opacity-60 font-label text-sm font-medium cursor-pointer whitespace-nowrap"
                >
                  <span>{authBusy ? '설정 중...' : '비밀번호 설정 후 접속'}</span>
                </button>
              </div>
            </form>
          ) : (
            <form
              onSubmit={handleLoginSubmit}
              className="bg-dark-surface-container border border-dark-outline-variant rounded-xl sm:rounded-lg p-6 sm:p-8 flex flex-col gap-6"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded bg-dark-surface-container-high border border-brand-cyan/40 flex items-center justify-center text-brand-cyan shrink-0">
                  <ShieldCheck className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="flex flex-col">
                  <span className="font-label text-xs tracking-wider text-brand-cyan">
                    ADMIN ACCESS
                  </span>
                  <h1 className="font-headline text-xl sm:text-2xl font-semibold text-dark-on-surface">
                    관리자 비밀번호 접속
                  </h1>
                </div>
              </div>

              <p className="font-body text-sm leading-relaxed text-dark-on-surface-variant">
                첫페이지 상단 배너, Portfolio 영상, chAI Studio 세부 소개, Contact 상단 문구 및 문의 내역을 관리할 수 있습니다.
              </p>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-sm font-medium text-dark-on-surface">
                  관리자 비밀번호
                </span>
                <div className="relative flex items-center">
                  <KeyRound
                    className="w-4 h-4 absolute left-3.5 text-dark-outline pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="password"
                    autoComplete="current-password"
                    value={passwordInput}
                    onChange={(event) => setPasswordInput(event.target.value)}
                    placeholder="비밀번호 입력"
                    className="w-full min-h-[44px] rounded bg-dark-surface-container-lowest border border-dark-outline-variant pl-10 pr-4 py-2.5 text-base sm:text-sm text-dark-on-surface placeholder-dark-outline focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan focus:outline-none"
                  />
                </div>
                {authError && (
                  <span role="alert" className="font-body text-sm text-dark-error">
                    {authError}
                  </span>
                )}
              </label>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full sm:w-auto min-h-[48px] sm:min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded bg-dark-primary-container text-dark-on-primary-container hover:bg-brand-blue disabled:opacity-60 font-label text-sm font-medium cursor-pointer whitespace-nowrap"
                >
                  <span>{authBusy ? '확인 중...' : '관리자 접속'}</span>
                </button>
              </div>
            </form>
          )}
        </section>
      ) : (
        <section className="flex flex-col gap-6 sm:gap-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 sm:pb-6 border-b border-dark-outline-variant">
            <div className="flex flex-col gap-1">
              <span className="font-label text-xs tracking-wider text-brand-cyan">
                CONTENT MANAGEMENT SYSTEM
              </span>
              <h1 className="font-headline text-2xl sm:text-[28px] md:text-[32px] leading-tight sm:leading-[40px] tracking-tight font-semibold text-dark-on-surface">
                chAI Studio 통합 관리자
              </h1>
            </div>
            <div className="grid grid-cols-2 sm:flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('portfolio')}
                className="min-h-[44px] px-4 py-2 rounded bg-dark-surface-container border border-dark-outline-variant hover:border-brand-cyan font-label text-sm font-medium text-dark-on-surface cursor-pointer whitespace-nowrap text-center"
              >
                Portfolio 확인
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="min-h-[44px] px-4 py-2 rounded bg-dark-surface-container-high border border-dark-outline-variant hover:border-dark-error font-label text-sm font-medium text-dark-on-surface-variant cursor-pointer whitespace-nowrap text-center"
              >
                잠금 (로그아웃)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Banner + Portfolio Video Manager + Inquiries */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              {/* Top Hero Banner Editor */}
              <form
                onSubmit={handleBannerSubmit}
                className="bg-dark-surface-container border border-dark-outline-variant rounded-lg sm:rounded-md p-5 sm:p-6 flex flex-col gap-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="w-5 h-5 text-brand-cyan shrink-0" aria-hidden="true" />
                    <h2 className="font-headline text-lg sm:text-xl font-semibold text-dark-on-surface">
                      첫페이지 상단 배너 관리
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setBannerDraft((prev) => ({ ...prev, backgroundUrl: HERO_BG_URL }));
                      setBannerFileKey((k) => k + 1);
                      setBannerPreviewError(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-dark-surface-container-high border border-dark-outline-variant hover:border-brand-cyan font-label text-xs text-dark-on-surface-variant cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>기본 배경</span>
                  </button>
                </div>

                <div className="relative h-28 rounded overflow-hidden border border-dark-outline-variant bg-dark-surface-container-lowest">
                  {!bannerPreviewError ? (
                    <img
                      src={previewBannerBg}
                      alt="배너 배경 미리보기"
                      referrerPolicy="no-referrer"
                      onError={() => setBannerPreviewError(true)}
                      className="w-full h-full object-cover opacity-75"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-dark-on-surface-variant">
                      배경 이미지 미리보기 불가 (기본 그리드 배경 적용)
                    </div>
                  )}
                  <div className="absolute inset-0 bg-dark-surface-container-lowest/45 flex flex-col justify-center px-4">
                    <span className="font-label text-[10px] tracking-wider text-brand-cyan truncate">
                      {bannerDraft.kicker}
                    </span>
                    <p className="font-display text-sm sm:text-base font-bold text-white truncate">
                      {bannerDraft.headline}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-xs text-dark-on-surface-variant">
                      배너 상단 소제목 (영문 라벨)
                    </span>
                    <input
                      type="text"
                      value={bannerDraft.kicker}
                      onChange={(event) =>
                        setBannerDraft({ ...bannerDraft, kicker: event.target.value })
                      }
                      className="w-full min-h-[44px] rounded bg-dark-surface-container-lowest border border-dark-outline-variant px-4 py-2.5 text-base sm:text-sm text-dark-on-surface focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-xs text-dark-on-surface-variant">
                      컬러 강조 단어 (쉼표 구분, 나머지는 흰색)
                    </span>
                    <input
                      type="text"
                      value={bannerDraft.highlightWords}
                      onChange={(event) =>
                        setBannerDraft({ ...bannerDraft, highlightWords: event.target.value })
                      }
                      placeholder="차이나는, 차근차근"
                      className="w-full min-h-[44px] rounded bg-dark-surface-container-lowest border border-dark-outline-variant px-4 py-2.5 text-base sm:text-sm text-dark-on-surface placeholder-dark-outline focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan focus:outline-none"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs text-dark-on-surface-variant">
                    배너 메인 슬로건 문구 (줄바꿈 지원)
                  </span>
                  <textarea
                    rows={2}
                    value={bannerDraft.headline}
                    onChange={(event) =>
                      setBannerDraft({ ...bannerDraft, headline: event.target.value })
                    }
                    className="w-full rounded bg-dark-surface-container-lowest border border-dark-outline-variant px-4 py-2.5 text-base sm:text-sm text-dark-on-surface focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan focus:outline-none"
                  />
                </label>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-xs text-dark-on-surface-variant">
                      배경 이미지 URL
                    </span>
                    <input
                      type="text"
                      value={
                        bannerDraft.backgroundUrl.startsWith('data:')
                          ? ''
                          : bannerDraft.backgroundUrl
                      }
                      onChange={(event) => {
                        setBannerPreviewError(false);
                        setBannerDraft({ ...bannerDraft, backgroundUrl: event.target.value });
                      }}
                      placeholder="https://... (직접 업로드 시 비워두기)"
                      className="w-full min-h-[44px] rounded bg-dark-surface-container-lowest border border-dark-outline-variant px-4 py-2.5 text-base sm:text-sm text-dark-on-surface placeholder-dark-outline focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-xs text-dark-on-surface-variant">
                      또는 배경 이미지 파일 업로드
                    </span>
                    <input
                      key={bannerFileKey}
                      type="file"
                      accept="image/*"
                      onChange={(event) => {
                        void handleBannerFileChange(event.target.files?.[0] ?? null);
                      }}
                      className="w-full min-h-[44px] rounded bg-dark-surface-container-lowest border border-dark-outline-variant px-2 py-2 text-sm text-dark-on-surface-variant file:mr-2 file:px-2.5 file:py-1 file:rounded file:border-0 file:bg-dark-surface-container-high file:text-dark-on-surface"
                    />
                  </label>
                </div>

                <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  {bannerNotice ? (
                    <span
                      className={`font-label text-xs ${
                        bannerNotice.ok ? 'text-success' : 'text-dark-error'
                      }`}
                      role="status"
                    >
                      {bannerNotice.text}
                    </span>
                  ) : (
                    <span className="hidden sm:inline" />
                  )}
                  <button
                    type="submit"
                    className="w-full sm:w-auto sm:ml-auto min-h-[48px] sm:min-h-[44px] px-6 py-2.5 rounded bg-dark-primary-container text-dark-on-primary-container hover:bg-brand-blue font-label text-sm font-medium cursor-pointer whitespace-nowrap"
                  >
                    첫페이지 배너 저장
                  </button>
                </div>
              </form>

              {/* Add New Video Form */}
              <form
                onSubmit={handleAddVideo}
                className="bg-dark-surface-container border border-dark-outline-variant rounded-lg sm:rounded-md p-5 sm:p-6 flex flex-col gap-4"
              >
                <h2 className="font-headline text-lg sm:text-xl font-semibold text-dark-on-surface">
                  새 YouTube 영상 추가
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-xs text-dark-on-surface-variant">
                      YouTube URL
                    </span>
                    <input
                      type="url"
                      required
                      value={newUrl}
                      onChange={(event) => setNewUrl(event.target.value)}
                      placeholder="https://youtu.be/..."
                      className="w-full min-h-[44px] rounded bg-dark-surface-container-lowest border border-dark-outline-variant px-4 py-2.5 text-base sm:text-sm text-dark-on-surface placeholder-dark-outline focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-xs text-dark-on-surface-variant">
                      작품 제목
                    </span>
                    <input
                      type="text"
                      required
                      value={newTitle}
                      onChange={(event) => setNewTitle(event.target.value)}
                      placeholder="예: AI 브랜드 필름 12"
                      className="w-full min-h-[44px] rounded bg-dark-surface-container-lowest border border-dark-outline-variant px-4 py-2.5 text-base sm:text-sm text-dark-on-surface placeholder-dark-outline focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-xs text-dark-on-surface-variant">
                      썸네일 URL (비워두면 유튜브 썸네일 자동 적용)
                    </span>
                    <input
                      type="text"
                      value={newThumbUrl}
                      onChange={(event) => setNewThumbUrl(event.target.value)}
                      placeholder="https://... 또는 비워두기"
                      className="w-full min-h-[44px] rounded bg-dark-surface-container-lowest border border-dark-outline-variant px-4 py-2.5 text-base sm:text-sm text-dark-on-surface placeholder-dark-outline focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-xs text-dark-on-surface-variant">
                      또는 썸네일 이미지 직접 업로드
                    </span>
                    <input
                      key={fileInputKey}
                      type="file"
                      accept="image/*"
                      onChange={(event) => setNewThumbFile(event.target.files?.[0] ?? null)}
                      className="w-full min-h-[44px] rounded bg-dark-surface-container-lowest border border-dark-outline-variant px-2 py-2 text-sm text-dark-on-surface-variant file:mr-2 file:px-2.5 file:py-1 file:rounded file:border-0 file:bg-dark-surface-container-high file:text-dark-on-surface"
                    />
                  </label>
                </div>

                <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
                  {videoSavedNotice ? (
                    <span className="font-label text-xs text-success" role="status">
                      저장되었습니다.
                    </span>
                  ) : (
                    <span className="hidden sm:inline" />
                  )}
                  <button
                    type="submit"
                    className="w-full sm:w-auto sm:ml-auto min-h-[48px] sm:min-h-[44px] inline-flex items-center justify-center gap-1.5 px-6 py-2.5 rounded bg-dark-primary-container text-dark-on-primary-container hover:bg-brand-blue font-label text-sm font-medium cursor-pointer whitespace-nowrap"
                  >
                    <PlusCircle className="w-4 h-4" aria-hidden="true" />
                    <span>새 영상 추가</span>
                  </button>
                </div>
              </form>

              {/* Reorderable Video List */}
              <div className="bg-dark-surface-container border border-dark-outline-variant rounded-lg sm:rounded-md p-5 sm:p-6 flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-headline text-lg sm:text-xl font-semibold text-dark-on-surface">
                    노출 순서 변경 및 목록 관리
                  </h2>
                  <span className="font-label text-xs text-brand-cyan">
                    위/아래 버튼으로 순서 즉시 반영
                  </span>
                </div>

                <div className="flex flex-col gap-2.5 sm:gap-2">
                  {videos.map((video, idx) => {
                    const isEditing = editingIndex === idx;
                    return (
                      <div
                        key={`${video.id}-${idx}`}
                        className={`flex flex-col gap-3 sm:gap-2 p-3.5 sm:p-4 rounded bg-dark-surface-container-low border ${
                          isEditing ? 'border-brand-cyan' : 'border-dark-outline-variant'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                            <span className="font-label text-xs text-brand-cyan tabular-nums shrink-0">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <VideoThumbnail
                              src={video.thumb}
                              videoId={video.id}
                              title={video.title}
                              className="w-20 h-11 object-cover rounded border border-dark-outline-variant shrink-0 bg-dark-surface-container-lowest"
                            />
                            <div className="flex flex-col min-w-0">
                              <span className="font-body text-sm text-dark-on-surface truncate">
                                {video.title}
                              </span>
                              <span className="font-label text-xs text-dark-on-surface-variant truncate">
                                {video.url}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center justify-end gap-1.5 sm:gap-1 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-dark-outline-variant/50">
                            <button
                              type="button"
                              onClick={() => startEditing(idx)}
                              aria-label="제목/링크/썸네일 편집"
                              className="px-3 sm:px-2 h-10 sm:h-8 rounded bg-dark-surface-container border border-dark-outline-variant hover:border-brand-cyan font-label text-xs text-dark-on-surface flex items-center gap-1 cursor-pointer whitespace-nowrap"
                            >
                              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>편집</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                void moveVideo(idx, -1);
                              }}
                              disabled={idx === 0}
                              aria-label="위로 이동"
                              className="w-10 h-10 sm:w-8 sm:h-8 rounded bg-dark-surface-container border border-dark-outline-variant hover:border-brand-cyan disabled:opacity-40 flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ArrowUp className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                void moveVideo(idx, 1);
                              }}
                              disabled={idx === videos.length - 1}
                              aria-label="아래로 이동"
                              className="w-10 h-10 sm:w-8 sm:h-8 rounded bg-dark-surface-container border border-dark-outline-variant hover:border-brand-cyan disabled:opacity-40 flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ArrowDown className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                void deleteVideo(idx);
                              }}
                              aria-label="삭제"
                              className="w-10 h-10 sm:w-8 sm:h-8 rounded bg-dark-surface-container border border-dark-outline-variant hover:border-dark-error text-dark-error flex items-center justify-center cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        {isEditing && (
                          <div className="pt-3 mt-1 border-t border-dark-outline-variant grid grid-cols-1 md:grid-cols-2 gap-3">
                            <label className="flex flex-col gap-1">
                              <span className="font-label text-xs text-dark-on-surface-variant">
                                작품 제목
                              </span>
                              <input
                                type="text"
                                value={editTitle}
                                onChange={(event) => setEditTitle(event.target.value)}
                                className="w-full min-h-[44px] sm:min-h-0 rounded bg-dark-surface-container-lowest border border-dark-outline-variant px-3 py-2 sm:px-2.5 sm:py-1.5 text-base sm:text-sm text-dark-on-surface focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan focus:outline-none"
                              />
                            </label>
                            <label className="flex flex-col gap-1">
                              <span className="font-label text-xs text-dark-on-surface-variant">
                                원본 YouTube 링크
                              </span>
                              <input
                                type="url"
                                value={editUrl}
                                onChange={(event) => setEditUrl(event.target.value)}
                                className="w-full min-h-[44px] sm:min-h-0 rounded bg-dark-surface-container-lowest border border-dark-outline-variant px-3 py-2 sm:px-2.5 sm:py-1.5 text-base sm:text-sm text-dark-on-surface focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan focus:outline-none"
                              />
                            </label>
                            <label className="flex flex-col gap-1">
                              <span className="font-label text-xs text-dark-on-surface-variant">
                                썸네일 URL
                              </span>
                              <input
                                type="text"
                                value={editThumbUrl}
                                onChange={(event) => setEditThumbUrl(event.target.value)}
                                placeholder="이미지 URL 또는 비워두기"
                                className="w-full min-h-[44px] sm:min-h-0 rounded bg-dark-surface-container-lowest border border-dark-outline-variant px-3 py-2 sm:px-2.5 sm:py-1.5 text-base sm:text-sm text-dark-on-surface focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan focus:outline-none"
                              />
                            </label>
                            <label className="flex flex-col gap-1">
                              <span className="font-label text-xs text-dark-on-surface-variant">
                                새 썸네일 이미지 업로드
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(event) =>
                                  setEditThumbFile(event.target.files?.[0] ?? null)
                                }
                                className="w-full min-h-[44px] sm:min-h-0 rounded bg-dark-surface-container-lowest border border-dark-outline-variant px-2 py-2 sm:py-1 text-sm text-dark-on-surface-variant file:mr-2 file:px-2 file:py-0.5 file:rounded file:border-0 file:bg-dark-surface-container-high file:text-dark-on-surface"
                              />
                            </label>
                            <div className="md:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => resetEditThumbToYoutube(idx)}
                                className="min-h-[44px] sm:min-h-0 px-3 py-2 sm:px-2.5 sm:py-1 rounded bg-dark-surface-container border border-dark-outline-variant hover:border-brand-cyan font-label text-xs text-dark-on-surface-variant cursor-pointer whitespace-nowrap"
                              >
                                유튜브 기본 썸네일로 되돌리기
                              </button>
                              <div className="grid grid-cols-2 sm:flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setEditingIndex(null)}
                                  className="min-h-[44px] sm:min-h-0 px-4 py-2 sm:py-1 rounded bg-dark-surface-container border border-dark-outline-variant font-label text-xs text-dark-on-surface-variant cursor-pointer whitespace-nowrap"
                                >
                                  취소
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    void saveEditedVideo(idx);
                                  }}
                                  className="min-h-[44px] sm:min-h-0 px-4 py-2 sm:py-1 rounded bg-dark-primary-container text-dark-on-primary-container hover:bg-brand-blue font-label text-xs cursor-pointer whitespace-nowrap"
                                >
                                  변경 저장
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Studio & Contact Content Editor + Inquiry Inbox */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              {/* Studio Editor */}
              <form
                onSubmit={handleStudioSubmit}
                className="bg-dark-surface-container border border-dark-outline-variant rounded-lg sm:rounded-md p-5 sm:p-6 flex flex-col gap-4"
              >
                <h2 className="font-headline text-lg sm:text-xl font-semibold text-dark-on-surface">
                  chAI Studio 메뉴 수시 업데이트
                </h2>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs text-dark-on-surface-variant">
                    메인 타이틀
                  </span>
                  <textarea
                    rows={2}
                    value={studioDraft.headline}
                    onChange={(event) =>
                      setStudioDraft({ ...studioDraft, headline: event.target.value })
                    }
                    className="w-full rounded bg-dark-surface-container-lowest border border-dark-outline-variant px-4 py-2.5 text-base sm:text-sm text-dark-on-surface focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs text-dark-on-surface-variant">
                    스튜디오 세부 설명 (약 10줄 내외 · 줄바꿈 그대로 반영)
                  </span>
                  <textarea
                    rows={10}
                    value={studioDraft.description}
                    onChange={(event) =>
                      setStudioDraft({ ...studioDraft, description: event.target.value })
                    }
                    placeholder="1천 편이 넘는 제작 경험과 스튜디오 소개 세부 내역을 입력하세요."
                    className="w-full rounded bg-dark-surface-container-lowest border border-dark-outline-variant px-4 py-2.5 text-base sm:text-sm leading-relaxed text-dark-on-surface placeholder-dark-outline focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan focus:outline-none"
                  />
                </label>
                <div className="grid grid-cols-2 gap-2.5 sm:gap-2">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-xs text-dark-on-surface-variant">
                      애니메이션 제작
                    </span>
                    <input
                      type="text"
                      value={studioDraft.stat1Val}
                      onChange={(event) =>
                        setStudioDraft({ ...studioDraft, stat1Val: event.target.value })
                      }
                      className="w-full min-h-[44px] rounded bg-dark-surface-container-lowest border border-dark-outline-variant px-4 py-2 text-base sm:text-sm text-dark-on-surface tabular-nums focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-xs text-dark-on-surface-variant">
                      강의 경험
                    </span>
                    <input
                      type="text"
                      value={studioDraft.stat2Val}
                      onChange={(event) =>
                        setStudioDraft({ ...studioDraft, stat2Val: event.target.value })
                      }
                      className="w-full min-h-[44px] rounded bg-dark-surface-container-lowest border border-dark-outline-variant px-4 py-2 text-base sm:text-sm text-dark-on-surface tabular-nums focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-xs text-dark-on-surface-variant">
                      AI영상 제작
                    </span>
                    <input
                      type="text"
                      value={studioDraft.stat3Val}
                      onChange={(event) =>
                        setStudioDraft({ ...studioDraft, stat3Val: event.target.value })
                      }
                      className="w-full min-h-[44px] rounded bg-dark-surface-container-lowest border border-dark-outline-variant px-4 py-2 text-base sm:text-sm text-dark-on-surface tabular-nums focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-xs text-dark-on-surface-variant">
                      숨고 AI 분야
                    </span>
                    <input
                      type="text"
                      value={studioDraft.stat4Val}
                      onChange={(event) =>
                        setStudioDraft({ ...studioDraft, stat4Val: event.target.value })
                      }
                      className="w-full min-h-[44px] rounded bg-dark-surface-container-lowest border border-dark-outline-variant px-4 py-2 text-base sm:text-sm text-dark-on-surface tabular-nums focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan focus:outline-none"
                    />
                  </label>
                </div>
                <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  {studioNotice ? (
                    <span
                      className={`font-label text-xs ${
                        studioNotice.ok ? 'text-success' : 'text-dark-error'
                      }`}
                      role="status"
                    >
                      {studioNotice.text}
                    </span>
                  ) : (
                    <span className="hidden sm:inline" />
                  )}
                  <button
                    type="submit"
                    className="w-full sm:w-auto sm:ml-auto min-h-[48px] sm:min-h-[44px] px-6 py-2.5 rounded bg-dark-primary-container text-dark-on-primary-container hover:bg-brand-blue font-label text-sm font-medium cursor-pointer whitespace-nowrap"
                  >
                    chAI Studio 저장
                  </button>
                </div>
              </form>

              {/* Contact Editor */}
              <form
                onSubmit={handleContactSubmit}
                className="bg-dark-surface-container border border-dark-outline-variant rounded-lg sm:rounded-md p-5 sm:p-6 flex flex-col gap-4"
              >
                <h2 className="font-headline text-lg sm:text-xl font-semibold text-dark-on-surface">
                  Contact 메뉴 수시 업데이트
                </h2>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs text-dark-on-surface-variant">
                    상단 영문 라벨
                  </span>
                  <input
                    type="text"
                    value={contactDraft.kicker}
                    onChange={(event) =>
                      setContactDraft({ ...contactDraft, kicker: event.target.value })
                    }
                    className="w-full min-h-[44px] rounded bg-dark-surface-container-lowest border border-dark-outline-variant px-4 py-2.5 text-base sm:text-sm text-dark-on-surface focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs text-dark-on-surface-variant">
                    상단 메인 제목
                  </span>
                  <input
                    type="text"
                    value={contactDraft.headline}
                    onChange={(event) =>
                      setContactDraft({ ...contactDraft, headline: event.target.value })
                    }
                    className="w-full min-h-[44px] rounded bg-dark-surface-container-lowest border border-dark-outline-variant px-4 py-2.5 text-base sm:text-sm text-dark-on-surface focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs text-dark-on-surface-variant">
                    상단 안내 문구
                  </span>
                  <textarea
                    rows={3}
                    value={contactDraft.description}
                    onChange={(event) =>
                      setContactDraft({ ...contactDraft, description: event.target.value })
                    }
                    className="w-full rounded bg-dark-surface-container-lowest border border-dark-outline-variant px-4 py-2.5 text-base sm:text-sm text-dark-on-surface focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs text-dark-on-surface-variant">
                    수신 이메일 (빠른 문의 발송 주소)
                  </span>
                  <input
                    type="email"
                    value={contactDraft.email}
                    onChange={(event) =>
                      setContactDraft({ ...contactDraft, email: event.target.value })
                    }
                    className="w-full min-h-[44px] rounded bg-dark-surface-container-lowest border border-dark-outline-variant px-4 py-2.5 text-base sm:text-sm text-dark-on-surface focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs text-dark-on-surface-variant">연락처</span>
                  <input
                    type="text"
                    value={contactDraft.phone}
                    onChange={(event) =>
                      setContactDraft({ ...contactDraft, phone: event.target.value })
                    }
                    className="w-full min-h-[44px] rounded bg-dark-surface-container-lowest border border-dark-outline-variant px-4 py-2.5 text-base sm:text-sm text-dark-on-surface tabular-nums focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan focus:outline-none"
                  />
                </label>
                <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  {contactNotice ? (
                    <span
                      className={`font-label text-xs ${
                        contactNotice.ok ? 'text-success' : 'text-dark-error'
                      }`}
                      role="status"
                    >
                      {contactNotice.text}
                    </span>
                  ) : (
                    <span className="hidden sm:inline" />
                  )}
                  <button
                    type="submit"
                    className="w-full sm:w-auto sm:ml-auto min-h-[48px] sm:min-h-[44px] px-6 py-2.5 rounded bg-dark-surface-container-high border border-dark-outline-variant hover:border-brand-cyan text-dark-on-surface font-label text-sm font-medium cursor-pointer whitespace-nowrap"
                  >
                    Contact 저장
                  </button>
                </div>
              </form>

              {/* Received Inquiries Archive */}
              <div className="bg-dark-surface-container border border-dark-outline-variant rounded-lg sm:rounded-md p-5 sm:p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Inbox className="w-5 h-5 text-brand-cyan shrink-0" aria-hidden="true" />
                    <h2 className="font-headline text-lg sm:text-xl font-semibold text-dark-on-surface">
                      접수된 빠른 문의 내역
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      void fetchInquiries();
                    }}
                    className="px-2.5 py-1 rounded bg-dark-surface-container-high border border-dark-outline-variant hover:border-brand-cyan font-label text-xs text-dark-on-surface-variant cursor-pointer whitespace-nowrap"
                  >
                    새로고침
                  </button>
                </div>

                {inquiriesLoading ? (
                  <p className="font-body text-sm text-dark-on-surface-variant">불러오는 중...</p>
                ) : inquiries.length === 0 ? (
                  <p className="font-body text-sm text-dark-on-surface-variant">
                    아직 접수된 문의가 없습니다.
                  </p>
                ) : (
                  <div className="flex flex-col gap-3 max-h-[420px] overflow-y-auto pr-1">
                    {inquiries.map((item) => (
                      <article
                        key={item.id}
                        className="rounded border border-dark-outline-variant bg-dark-surface-container-low p-3.5 flex flex-col gap-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-col gap-0.5 min-w-0">
                            <span className="font-body text-sm font-semibold text-dark-on-surface truncate">
                              {item.name} · {item.contact}
                            </span>
                            <div className="flex flex-wrap items-center gap-1.5 text-xs text-dark-on-surface-variant">
                              <span>{INQUIRY_TYPE_LABEL[item.type] || item.type}</span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">
                                {new Date(item.createdAt).toLocaleString('ko-KR')}
                              </span>
                              {item.emailStatus && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span
                                    className={
                                      item.emailStatus === 'sent'
                                        ? 'text-success'
                                        : item.emailStatus === 'activation_required'
                                          ? 'text-warning'
                                          : 'text-dark-error'
                                    }
                                  >
                                    {item.emailStatus === 'sent'
                                      ? '메일 발송 완료'
                                      : item.emailStatus === 'activation_required'
                                        ? '메일 인증 대기'
                                        : '발송 확인 필요'}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              void handleDeleteInquiry(item.id);
                            }}
                            aria-label="문의 내역 삭제"
                            className="w-8 h-8 rounded bg-dark-surface-container border border-dark-outline-variant hover:border-dark-error text-dark-error flex items-center justify-center shrink-0 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <p className="font-body text-xs leading-relaxed text-dark-on-surface-variant whitespace-pre-line break-keep">
                          {item.message}
                        </p>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
