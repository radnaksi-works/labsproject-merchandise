import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { useCallback, useEffect, useState, type ChangeEvent } from 'react';
import { formatIdr } from '../../lib/currency';
import { useStorefront } from '../../state/storefront';
import {
  idr,
  type GarmentCategory,
  type GarmentSilhouette,
  type GarmentView,
  type SizeCode,
} from '../../types/catalog';
import type {
  StorefrontConfig,
  StorefrontFaqConfig,
  StorefrontLookbookFrameConfig,
  StorefrontProductConfig,
} from '../../types/storefront';

type EditorSection = 'general' | 'hero-lookbook' | 'products' | 'info-faq';

const ALL_SIZES: readonly SizeCode[] = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];
const CATEGORIES: readonly GarmentCategory[] = ['Hoodie', 'Baby Tee', 'T-Shirt', 'Knitwear'];
const SILHOUETTES: readonly { readonly id: GarmentSilhouette; readonly label: string }[] = [
  { id: 'boxy-hoodie', label: 'Boxy Hoodie (S–2XL)' },
  { id: 'baby-tee', label: 'Baby Tee (S–XL)' },
  { id: 'regular-tee', label: 'Regular T-Shirt (XS–3XL)' },
];

interface StorefrontEditorTabProps {
  readonly onSessionExpired: () => void;
}

export function StorefrontEditorTab({ onSessionExpired }: StorefrontEditorTabProps) {
  const { applyConfig } = useStorefront();
  const [section, setSection] = useState<EditorSection>('general');
  const [draft, setDraft] = useState<StorefrontConfig | null>(null);
  const [defaultConfig, setDefaultConfig] = useState<StorefrontConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [hasUnsaved, setHasUnsaved] = useState(false);
  const [feedback, setFeedback] = useState<{
    readonly tone: 'success' | 'error';
    readonly message: string;
  } | null>(null);
  const [expandedProductSlug, setExpandedProductSlug] = useState<string | null>(null);

  const loadConfig = useCallback(async () => {
    setIsLoading(true);
    setFeedback(null);
    try {
      const response = await fetch('/api/admin/config', {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (response.status === 401) {
        onSessionExpired();
        return;
      }
      if (!response.ok) {
        throw new Error('Unable to load storefront configuration.');
      }
      const data = (await response.json()) as {
        readonly config?: StorefrontConfig;
        readonly defaultConfig?: StorefrontConfig;
      };
      if (data.config) {
        setDraft(data.config);
        setExpandedProductSlug(data.config.products[0]?.slug ?? null);
      }
      if (data.defaultConfig) {
        setDefaultConfig(data.defaultConfig);
      }
      setHasUnsaved(false);
    } catch {
      setFeedback({
        tone: 'error',
        message: 'Failed to load storefront settings from server.',
      });
    } finally {
      setIsLoading(false);
    }
  }, [onSessionExpired]);

  useEffect(() => {
    void loadConfig();
  }, [loadConfig]);

  const updateDraft = (updater: (prev: StorefrontConfig) => StorefrontConfig) => {
    setDraft((prev) => (prev ? updater(prev) : prev));
    setHasUnsaved(true);
    setFeedback(null);
  };

  const uploadImage = async (
    file: File,
    folder: 'products' | 'editorial' | 'preloader',
    key: string,
    onSuccess: (url: string) => void,
  ) => {
    setUploadingKey(key);
    setFeedback(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);

      const response = await fetch('/api/admin/upload', {
        method: 'POST',
        credentials: 'same-origin',
        body: formData,
      });
      if (response.status === 401) {
        onSessionExpired();
        return;
      }
      const data = (await response.json().catch(() => ({}))) as {
        readonly url?: string;
        readonly error?: string;
      };
      if (!response.ok || !data.url) {
        setFeedback({
          tone: 'error',
          message: data.error ?? 'Image upload failed.',
        });
        return;
      }
      onSuccess(data.url);
      setFeedback({
        tone: 'success',
        message: 'Image uploaded. Click Save & publish live to make it visible on the storefront.',
      });
    } catch {
      setFeedback({
        tone: 'error',
        message: 'Network error while uploading image.',
      });
    } finally {
      setUploadingKey(null);
    }
  };

  const handleFileInput = (
    event: ChangeEvent<HTMLInputElement>,
    folder: 'products' | 'editorial' | 'preloader',
    key: string,
    onSuccess: (url: string) => void,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }
    void uploadImage(file, folder, key, onSuccess);
  };

  const handleSave = async () => {
    if (!draft) {
      return;
    }
    setIsSaving(true);
    setFeedback(null);
    try {
      const response = await fetch('/api/admin/config', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config: draft }),
      });
      if (response.status === 401) {
        onSessionExpired();
        return;
      }
      const data = (await response.json().catch(() => ({}))) as {
        readonly config?: StorefrontConfig;
        readonly error?: string;
      };
      if (!response.ok || !data.config) {
        setFeedback({
          tone: 'error',
          message: data.error ?? 'Unable to save storefront changes.',
        });
        return;
      }
      setDraft(data.config);
      applyConfig(data.config);
      setHasUnsaved(false);
      setFeedback({
        tone: 'success',
        message: 'Storefront updated and published live.',
      });
    } catch {
      setFeedback({
        tone: 'error',
        message: 'Network error while saving storefront settings.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetToDefaults = () => {
    if (!defaultConfig) {
      return;
    }
    setDraft(defaultConfig);
    setHasUnsaved(true);
    setFeedback({
      tone: 'success',
      message: 'Loaded default PO 1 content. Click Save & publish live to apply.',
    });
  };

  const updateProduct = (
    index: number,
    updater: (product: StorefrontProductConfig) => StorefrontProductConfig,
  ) => {
    updateDraft((prev) => ({
      ...prev,
      products: prev.products.map((p, idx) => (idx === index ? updater(p) : p)),
    }));
  };

  const handleAddProduct = () => {
    if (!draft || draft.products.length >= 20) {
      return;
    }
    const nextNum = String(draft.products.length + 1).padStart(2, '0');
    const newSlug = `wisperia-drop-${Date.now().toString(36).slice(-4)}`;
    const newProduct: StorefrontProductConfig = {
      index: nextNum,
      slug: newSlug,
      name: 'Wisperia Knitwear',
      category: 'Knitwear',
      silhouette: 'boxy-hoodie',
      colorLabel: 'Cream Navy',
      fitLabel: 'Relaxed Fit',
      fabric: '12gg Cotton Knit',
      craftMethod: 'Jacquard knit pattern',
      artworkNote: 'PO 2 edition knitwear.',
      sizes: ['S', 'M', 'L', 'XL'],
      soldOutSizes: [],
      soldOut: false,
      hidden: true,
      retailPriceIdr: 199000,
      images: [
        {
          view: 'front',
          src: '/images/products/boxy-hoodie-front.png',
          alt: 'Wisperia Knitwear front view',
        },
      ],
    };
    updateDraft((prev) => ({
      ...prev,
      products: [...prev.products, newProduct],
    }));
    setExpandedProductSlug(newSlug);
  };

  const handleRemoveProduct = (index: number) => {
    if (!draft || draft.products.length <= 1) {
      return;
    }
    updateDraft((prev) => ({
      ...prev,
      products: prev.products
        .filter((_, idx) => idx !== index)
        .map((p, idx) => ({ ...p, index: String(idx + 1).padStart(2, '0') })),
    }));
  };

  const updateLookbookFrame = (
    index: number,
    updater: (frame: StorefrontLookbookFrameConfig) => StorefrontLookbookFrameConfig,
  ) => {
    updateDraft((prev) => ({
      ...prev,
      lookbookFrames: prev.lookbookFrames.map((f, idx) => (idx === index ? updater(f) : f)),
    }));
  };

  const handleAddLookbookFrame = () => {
    if (!draft || draft.lookbookFrames.length >= 12) {
      return;
    }
    const num = String(draft.lookbookFrames.length + 1).padStart(2, '0');
    const firstSlug = draft.products[0]?.slug ?? 'wisperia-boxy-hoodie';
    updateDraft((prev) => ({
      ...prev,
      lookbookFrames: [
        ...prev.lookbookFrames,
        {
          id: `plate-${Date.now().toString(36).slice(-4)}`,
          plate: `PLATE ${num}`,
          title: `New Plate ${num}`,
          caption: 'Campaign lookbook frame.',
          location: 'Jakarta',
          src: '/images/editorial/hero-campaign.jpg',
          alt: `WISPERIA lookbook plate ${num}`,
          featuredSlug: firstSlug,
        },
      ],
    }));
  };

  const updateFaq = (
    index: number,
    updater: (faq: StorefrontFaqConfig) => StorefrontFaqConfig,
  ) => {
    updateDraft((prev) => ({
      ...prev,
      faqs: prev.faqs.map((f, idx) => (idx === index ? updater(f) : f)),
    }));
  };

  const handleAddFaq = () => {
    if (!draft || draft.faqs.length >= 20) {
      return;
    }
    updateDraft((prev) => ({
      ...prev,
      faqs: [
        ...prev.faqs,
        {
          id: `faq-${Date.now().toString(36).slice(-4)}`,
          question: 'New question',
          answer: 'Write the answer here.',
        },
      ],
    }));
  };

  if (isLoading || !draft) {
    return (
      <div className="border border-[var(--color-border)] bg-[#F4F4F2] p-10 text-center text-xs text-[var(--color-ink-muted)]">
        Loading storefront editor
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="sticky top-16 z-20 flex flex-wrap items-center justify-between gap-4 border border-[#1A2C5E] bg-[#FFFFFF] px-5 py-4">
        <div className="space-y-0.5">
          <p className="font-mono-meta text-xs font-semibold text-[#1A2C5E]">
            Storefront content editor
          </p>
          <p className="text-xs text-[var(--color-ink-muted)]">
            {hasUnsaved
              ? 'Unsaved edits — click Save & publish live to update the website.'
              : 'All changes synced with the live storefront.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleResetToDefaults}
            disabled={isSaving || !defaultConfig}
            className="inline-flex h-9 items-center gap-2 border border-[var(--color-border-hover)] bg-[#FFFFFF] px-3 text-xs font-medium text-[#1A2C5E] transition-colors duration-150 hover:border-[#1A2C5E] hover:bg-[#F4F4F2] disabled:opacity-50"
          >
            <RotateCcw className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span>Reset defaults</span>
          </button>

          <button
            type="button"
            onClick={() => {
              void handleSave();
            }}
            disabled={isSaving}
            className="inline-flex h-9 items-center gap-2 border border-[#1A2C5E] bg-[#1A2C5E] px-4 text-xs font-medium text-[#FFFFFF] transition-colors duration-150 hover:bg-[#FBE773] hover:text-[#1A2C5E] disabled:opacity-50"
          >
            <Save className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span>{isSaving ? 'Publishing' : 'Save & publish live'}</span>
          </button>
        </div>
      </div>

      {feedback ? (
        <div
          role={feedback.tone === 'error' ? 'alert' : 'status'}
          className={`flex items-center gap-2 border px-4 py-3 text-xs font-medium ${
            feedback.tone === 'error'
              ? 'border-[#1A2C5E] bg-[#FBE773] text-[#1A2C5E]'
              : 'border-[#1A2C5E] bg-[#F4F4F2] text-[#1A2C5E]'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>{feedback.message}</span>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2 border-b border-[var(--color-border)] pb-4">
        {(
          [
            { id: 'general', label: 'PO Switch & General' },
            { id: 'hero-lookbook', label: 'Hero & Lookbook Images' },
            { id: 'products', label: `Products & Prices (${draft.products.length})` },
            { id: 'info-faq', label: 'Info & FAQ' },
          ] as const
        ).map((tab) => {
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={active}
              onClick={() => setSection(tab.id)}
              className={`h-9 border px-4 text-xs font-medium transition-colors duration-150 ${
                active
                  ? 'border-[#1A2C5E] bg-[#1A2C5E] text-[#FFFFFF]'
                  : 'border-[var(--color-border-hover)] bg-[#FFFFFF] text-[#1A2C5E] hover:border-[#1A2C5E]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {section === 'general' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-5 border border-[var(--color-border)] bg-[#FFFFFF] p-6">
            <div className="space-y-1">
              <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
                Pre-order master switch
              </p>
              <h3 className="text-base font-semibold text-[#1A2C5E]">
                Checkout status
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                aria-pressed={draft.poOpen}
                onClick={() => updateDraft((prev) => ({ ...prev, poOpen: true }))}
                className={`border p-4 text-left text-xs font-medium transition-colors duration-150 ${
                  draft.poOpen
                    ? 'border-[#1A2C5E] bg-[#1A2C5E] text-[#FFFFFF]'
                    : 'border-[var(--color-border-hover)] bg-[#FFFFFF] text-[#1A2C5E] hover:border-[#1A2C5E]'
                }`}
              >
                <div className="font-mono-meta font-semibold">PO OPEN</div>
                <p className="mt-1 opacity-80">Buyers can add to bag &amp; pay via Midtrans</p>
              </button>

              <button
                type="button"
                aria-pressed={!draft.poOpen}
                onClick={() => updateDraft((prev) => ({ ...prev, poOpen: false }))}
                className={`border p-4 text-left text-xs font-medium transition-colors duration-150 ${
                  !draft.poOpen
                    ? 'border-[#1A2C5E] bg-[#FBE773] text-[#1A2C5E]'
                    : 'border-[var(--color-border-hover)] bg-[#FFFFFF] text-[#1A2C5E] hover:border-[#1A2C5E]'
                }`}
              >
                <div className="font-mono-meta font-semibold">PO CLOSED</div>
                <p className="mt-1 opacity-80">Catalog stays visible; checkout is locked</p>
              </button>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="editor-po-closed-msg"
                className="block text-xs font-medium text-[#1A2C5E]"
              >
                Message shown when PO is closed
              </label>
              <textarea
                id="editor-po-closed-msg"
                rows={2}
                maxLength={240}
                value={draft.poClosedMessage}
                onChange={(e) =>
                  updateDraft((prev) => ({ ...prev, poClosedMessage: e.target.value }))
                }
                className="w-full border border-[var(--color-border-hover)] bg-[#FFFFFF] p-3 text-xs text-[#1A2C5E] focus:border-[#1A2C5E]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="editor-edition"
                className="block text-xs font-medium text-[#1A2C5E]"
              >
                Header edition label
              </label>
              <input
                id="editor-edition"
                type="text"
                maxLength={40}
                value={draft.editionLabel}
                onChange={(e) =>
                  updateDraft((prev) => ({ ...prev, editionLabel: e.target.value }))
                }
                className="h-10 w-full border border-[var(--color-border-hover)] bg-[#FFFFFF] px-3 text-xs text-[#1A2C5E] focus:border-[#1A2C5E]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="editor-marquee"
                className="block text-xs font-medium text-[#1A2C5E]"
              >
                Running marquee ticker text
              </label>
              <input
                id="editor-marquee"
                type="text"
                maxLength={260}
                value={draft.marqueeText}
                onChange={(e) =>
                  updateDraft((prev) => ({ ...prev, marqueeText: e.target.value }))
                }
                className="h-10 w-full border border-[var(--color-border-hover)] bg-[#FFFFFF] px-3 text-xs text-[#1A2C5E] focus:border-[#1A2C5E]"
              />
            </div>
          </div>

          <div className="space-y-5 border border-[var(--color-border)] bg-[#FFFFFF] p-6">
            <div className="space-y-1">
              <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
                Divisi 4 animation slot
              </p>
              <h3 className="text-base font-semibold text-[#1A2C5E]">
                Loading screen mascot / animation
              </h3>
              <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
                Upload a transparent GIF, animated WebP, or PNG (max 4 MB). Leave empty to show the minimal WISPERIA wordmark preloader.
              </p>
            </div>

            <div className="flex h-44 items-center justify-center border border-[var(--color-border)] bg-[#1A2C5E] p-4">
              {draft.preloaderAssetUrl ? (
                <img
                  src={draft.preloaderAssetUrl}
                  alt="Preloader animation preview"
                  className="max-h-36 max-w-full object-contain"
                />
              ) : (
                <div className="text-center">
                  <p className="font-mono-meta text-xs text-[#B3B7E1]">Minimal wordmark mode</p>
                  <p className="mt-1 text-lg font-semibold uppercase tracking-[0.25em] text-[#FBE773]">
                    WISPERIA
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex h-9 cursor-pointer items-center gap-2 border border-[#1A2C5E] bg-[#1A2C5E] px-4 text-xs font-medium text-[#FFFFFF] transition-colors duration-150 hover:bg-[#FBE773] hover:text-[#1A2C5E]">
                <Upload className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>
                  {uploadingKey === 'preloader' ? 'Uploading' : 'Upload GIF / WebP / PNG'}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="hidden"
                  onChange={(e) =>
                    handleFileInput(e, 'preloader', 'preloader', (url) =>
                      updateDraft((prev) => ({ ...prev, preloaderAssetUrl: url })),
                    )
                  }
                />
              </label>

              {draft.preloaderAssetUrl ? (
                <button
                  type="button"
                  onClick={() => updateDraft((prev) => ({ ...prev, preloaderAssetUrl: '' }))}
                  className="inline-flex h-9 items-center gap-2 border border-[var(--color-border-hover)] bg-[#FFFFFF] px-3 text-xs font-medium text-[#1A2C5E] hover:border-[#1A2C5E]"
                >
                  <Trash2 className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  <span>Remove animation</span>
                </button>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {section === 'hero-lookbook' ? (
        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-6 border border-[var(--color-border)] bg-[#FFFFFF] p-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="space-y-1">
                <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
                  Homepage hero
                </p>
                <h3 className="text-base font-semibold text-[#1A2C5E]">
                  Hero headline &amp; campaign photo
                </h3>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#1A2C5E]">Eyebrow label</label>
                <input
                  type="text"
                  maxLength={80}
                  value={draft.hero.eyebrow}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, eyebrow: e.target.value },
                    }))
                  }
                  className="h-10 w-full border border-[var(--color-border-hover)] bg-[#FFFFFF] px-3 text-xs text-[#1A2C5E]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#1A2C5E]">Main headline</label>
                <input
                  type="text"
                  maxLength={140}
                  value={draft.hero.title}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, title: e.target.value },
                    }))
                  }
                  className="h-10 w-full border border-[var(--color-border-hover)] bg-[#FFFFFF] px-3 text-xs text-[#1A2C5E]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#1A2C5E]">Subtitle</label>
                <textarea
                  rows={2}
                  maxLength={320}
                  value={draft.hero.subtitle}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, subtitle: e.target.value },
                    }))
                  }
                  className="w-full border border-[var(--color-border-hover)] bg-[#FFFFFF] p-3 text-xs text-[#1A2C5E]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#1A2C5E]">Bottom spec caption</label>
                <input
                  type="text"
                  maxLength={120}
                  value={draft.hero.captionLeft}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, captionLeft: e.target.value },
                    }))
                  }
                  className="h-10 w-full border border-[var(--color-border-hover)] bg-[#FFFFFF] px-3 text-xs text-[#1A2C5E]"
                />
              </div>
            </div>

            <div className="space-y-3 lg:col-span-5">
              <div className="overflow-hidden border border-[var(--color-border)] bg-[#F4F4F2]">
                <img
                  src={draft.hero.imageSrc}
                  alt={draft.hero.imageAlt}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>

              <label className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 border border-[#1A2C5E] bg-[#1A2C5E] px-4 text-xs font-medium text-[#FFFFFF] transition-colors duration-150 hover:bg-[#FBE773] hover:text-[#1A2C5E]">
                <Upload className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>
                  {uploadingKey === 'hero' ? 'Uploading photo' : 'Upload new hero photo'}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) =>
                    handleFileInput(e, 'editorial', 'hero', (url) =>
                      updateDraft((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, imageSrc: url },
                      })),
                    )
                  }
                />
              </label>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-[#1A2C5E]">
                Visual catalog / lookbook plates ({draft.lookbookFrames.length})
              </h3>
              <button
                type="button"
                onClick={handleAddLookbookFrame}
                disabled={draft.lookbookFrames.length >= 12}
                className="inline-flex h-9 items-center gap-2 border border-[#1A2C5E] bg-[#FFFFFF] px-4 text-xs font-medium text-[#1A2C5E] hover:bg-[#FBE773] disabled:opacity-50"
              >
                <Plus className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>Add lookbook plate</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {draft.lookbookFrames.map((frame, idx) => (
                <div
                  key={frame.id}
                  className="space-y-4 border border-[var(--color-border)] bg-[#FFFFFF] p-5"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3">
                    <span className="font-mono-meta text-xs font-semibold text-[#1A2C5E]">
                      {frame.plate}
                    </span>
                    {draft.lookbookFrames.length > 1 ? (
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((prev) => ({
                            ...prev,
                            lookbookFrames: prev.lookbookFrames.filter((_, i) => i !== idx),
                          }))
                        }
                        className="inline-flex items-center gap-1 text-xs text-[var(--color-ink-muted)] hover:text-[#1A2C5E]"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    ) : null}
                  </div>

                  <div className="grid grid-cols-12 gap-4">
                    <div className="col-span-5 space-y-2">
                      <img
                        src={frame.src}
                        alt={frame.alt}
                        className="aspect-[3/4] w-full border border-[var(--color-border)] bg-[#F4F4F2] object-cover"
                      />
                      <label className="inline-flex h-8 w-full cursor-pointer items-center justify-center gap-1 border border-[var(--color-border-hover)] bg-[#FFFFFF] px-2 text-xs font-medium text-[#1A2C5E] hover:border-[#1A2C5E] hover:bg-[#F4F4F2]">
                        <Upload className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                        <span>{uploadingKey === `lb-${idx}` ? 'Uploading' : 'Change photo'}</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={(e) =>
                            handleFileInput(e, 'editorial', `lb-${idx}`, (url) =>
                              updateLookbookFrame(idx, (f) => ({ ...f, src: url })),
                            )
                          }
                        />
                      </label>
                    </div>

                    <div className="col-span-7 space-y-2">
                      <input
                        type="text"
                        value={frame.title}
                        maxLength={80}
                        onChange={(e) =>
                          updateLookbookFrame(idx, (f) => ({ ...f, title: e.target.value }))
                        }
                        placeholder="Plate title"
                        className="h-9 w-full border border-[var(--color-border-hover)] px-3 text-xs text-[#1A2C5E]"
                      />
                      <input
                        type="text"
                        value={frame.location}
                        maxLength={80}
                        onChange={(e) =>
                          updateLookbookFrame(idx, (f) => ({ ...f, location: e.target.value }))
                        }
                        placeholder="Location"
                        className="h-9 w-full border border-[var(--color-border-hover)] px-3 text-xs text-[#1A2C5E]"
                      />
                      <textarea
                        rows={2}
                        value={frame.caption}
                        maxLength={200}
                        onChange={(e) =>
                          updateLookbookFrame(idx, (f) => ({ ...f, caption: e.target.value }))
                        }
                        placeholder="Caption"
                        className="w-full border border-[var(--color-border-hover)] p-2 text-xs text-[#1A2C5E]"
                      />
                      <select
                        value={frame.featuredSlug}
                        onChange={(e) =>
                          updateLookbookFrame(idx, (f) => ({
                            ...f,
                            featuredSlug: e.target.value,
                          }))
                        }
                        className="h-9 w-full border border-[var(--color-border-hover)] bg-[#FFFFFF] px-2 text-xs text-[#1A2C5E]"
                      >
                        {draft.products.map((p) => (
                          <option key={p.slug} value={p.slug}>
                            Linked: {p.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {section === 'products' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[var(--color-ink-muted)]">
              Edit garment photos, retail IDR prices (synced automatically to Midtrans checkout), visibility, or sold-out sizes.
            </p>
            <button
              type="button"
              onClick={handleAddProduct}
              disabled={draft.products.length >= 20}
              className="inline-flex h-9 items-center gap-2 border border-[#1A2C5E] bg-[#1A2C5E] px-4 text-xs font-medium text-[#FFFFFF] hover:bg-[#FBE773] hover:text-[#1A2C5E] disabled:opacity-50"
            >
              <Plus className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>Add product (e.g. PO 2 Knitwear)</span>
            </button>
          </div>

          <div className="space-y-3">
            {draft.products.map((product, idx) => {
              const isOpen = expandedProductSlug === product.slug;
              const thumb = product.images[0];
              return (
                <div
                  key={product.slug}
                  className="border border-[var(--color-border)] bg-[#FFFFFF]"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedProductSlug(isOpen ? null : product.slug)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[#F4F4F2]"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      {thumb ? (
                        <img
                          src={thumb.src}
                          alt={thumb.alt}
                          className="h-12 w-12 shrink-0 border border-[var(--color-border)] bg-[#F4F4F2] object-contain p-1"
                        />
                      ) : null}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
                            {product.index}
                          </span>
                          <span className="truncate text-sm font-semibold text-[#1A2C5E]">
                            {product.name}
                          </span>
                          {product.hidden ? (
                            <span className="font-mono-meta border border-[var(--color-border)] bg-[#F4F4F2] px-2 py-0.5 text-xs text-[var(--color-ink-muted)]">
                              Hidden draft
                            </span>
                          ) : null}
                          {product.soldOut ? (
                            <span className="font-mono-meta border border-[#1A2C5E] bg-[#1A2C5E] px-2 py-0.5 text-xs text-[#FFFFFF]">
                              Sold out
                            </span>
                          ) : null}
                        </div>
                        <p className="font-mono-meta mt-0.5 text-xs text-[var(--color-ink-muted)]">
                          {product.category} · {formatIdr(idr(Math.max(0, product.retailPriceIdr)))} · {product.sizes.join(', ')}
                        </p>
                      </div>
                    </div>

                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-[var(--color-ink-muted)]" strokeWidth={1.5} />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-[var(--color-ink-muted)]" strokeWidth={1.5} />
                    )}
                  </button>

                  {isOpen ? (
                    <div className="space-y-6 border-t border-[var(--color-border)] p-5">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-[#1A2C5E]">
                            Product name
                          </label>
                          <input
                            type="text"
                            maxLength={80}
                            value={product.name}
                            onChange={(e) =>
                              updateProduct(idx, (p) => ({ ...p, name: e.target.value }))
                            }
                            className="h-9 w-full border border-[var(--color-border-hover)] px-3 text-xs text-[#1A2C5E]"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-[#1A2C5E]">
                            Retail price (IDR)
                          </label>
                          <input
                            type="number"
                            min={1000}
                            max={50000000}
                            step={1000}
                            value={product.retailPriceIdr}
                            onChange={(e) => {
                              const nextPrice = Number(e.target.value);
                              if (Number.isFinite(nextPrice)) {
                                updateProduct(idx, (p) => ({
                                  ...p,
                                  retailPriceIdr: Math.max(0, Math.round(nextPrice)),
                                }));
                              }
                            }}
                            className="font-mono-meta h-9 w-full border border-[var(--color-border-hover)] px-3 text-xs text-[#1A2C5E]"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-[#1A2C5E]">
                            Category
                          </label>
                          <select
                            value={product.category}
                            onChange={(e) =>
                              updateProduct(idx, (p) => ({
                                ...p,
                                category: e.target.value as GarmentCategory,
                              }))
                            }
                            className="h-9 w-full border border-[var(--color-border-hover)] bg-[#FFFFFF] px-3 text-xs text-[#1A2C5E]"
                          >
                            {CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-[#1A2C5E]">
                            Size chart silhouette
                          </label>
                          <select
                            value={product.silhouette}
                            onChange={(e) =>
                              updateProduct(idx, (p) => ({
                                ...p,
                                silhouette: e.target.value as GarmentSilhouette,
                              }))
                            }
                            className="h-9 w-full border border-[var(--color-border-hover)] bg-[#FFFFFF] px-3 text-xs text-[#1A2C5E]"
                          >
                            {SILHOUETTES.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-[#1A2C5E]">
                            Color label
                          </label>
                          <input
                            type="text"
                            maxLength={60}
                            value={product.colorLabel}
                            onChange={(e) =>
                              updateProduct(idx, (p) => ({ ...p, colorLabel: e.target.value }))
                            }
                            className="h-9 w-full border border-[var(--color-border-hover)] px-3 text-xs text-[#1A2C5E]"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-[#1A2C5E]">
                            Fit label
                          </label>
                          <input
                            type="text"
                            maxLength={40}
                            value={product.fitLabel}
                            onChange={(e) =>
                              updateProduct(idx, (p) => ({ ...p, fitLabel: e.target.value }))
                            }
                            className="h-9 w-full border border-[var(--color-border-hover)] px-3 text-xs text-[#1A2C5E]"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-[#1A2C5E]">
                            Fabric
                          </label>
                          <input
                            type="text"
                            maxLength={80}
                            value={product.fabric}
                            onChange={(e) =>
                              updateProduct(idx, (p) => ({ ...p, fabric: e.target.value }))
                            }
                            className="h-9 w-full border border-[var(--color-border-hover)] px-3 text-xs text-[#1A2C5E]"
                          />
                        </div>

                        <div className="space-y-1 sm:col-span-2">
                          <label className="block text-xs font-medium text-[#1A2C5E]">
                            Craft method
                          </label>
                          <input
                            type="text"
                            maxLength={120}
                            value={product.craftMethod}
                            onChange={(e) =>
                              updateProduct(idx, (p) => ({ ...p, craftMethod: e.target.value }))
                            }
                            className="h-9 w-full border border-[var(--color-border-hover)] px-3 text-xs text-[#1A2C5E]"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="block text-xs font-medium text-[#1A2C5E]">
                          Artwork / detail note
                        </label>
                        <input
                          type="text"
                          maxLength={200}
                          value={product.artworkNote}
                          onChange={(e) =>
                            updateProduct(idx, (p) => ({ ...p, artworkNote: e.target.value }))
                          }
                          className="h-9 w-full border border-[var(--color-border-hover)] px-3 text-xs text-[#1A2C5E]"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-4 border-y border-[var(--color-border)] py-4 md:grid-cols-2">
                        <div className="space-y-2">
                          <p className="text-xs font-medium text-[#1A2C5E]">
                            Enabled sizes (click to include/remove)
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {ALL_SIZES.map((size) => {
                              const enabled = product.sizes.includes(size);
                              return (
                                <button
                                  key={size}
                                  type="button"
                                  aria-pressed={enabled}
                                  onClick={() =>
                                    updateProduct(idx, (p) => {
                                      if (enabled && p.sizes.length <= 1) {
                                        return p;
                                      }
                                      const nextSizes = enabled
                                        ? p.sizes.filter((s) => s !== size)
                                        : ALL_SIZES.filter(
                                            (s) => p.sizes.includes(s) || s === size,
                                          );
                                      return {
                                        ...p,
                                        sizes: nextSizes,
                                        soldOutSizes: p.soldOutSizes.filter((s) =>
                                          nextSizes.includes(s),
                                        ),
                                      };
                                    })
                                  }
                                  className={`font-mono-meta h-8 min-w-10 border px-2 text-xs font-medium ${
                                    enabled
                                      ? 'border-[#1A2C5E] bg-[#1A2C5E] text-[#FFFFFF]'
                                      : 'border-[var(--color-border)] bg-[#F4F4F2] text-[var(--color-ink-muted)]'
                                  }`}
                                >
                                  {size}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <p className="text-xs font-medium text-[#1A2C5E]">
                            Mark individual sizes Sold Out
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {product.sizes.map((size) => {
                              const isOut = product.soldOutSizes.includes(size);
                              return (
                                <button
                                  key={size}
                                  type="button"
                                  aria-pressed={isOut}
                                  onClick={() =>
                                    updateProduct(idx, (p) => ({
                                      ...p,
                                      soldOutSizes: isOut
                                        ? p.soldOutSizes.filter((s) => s !== size)
                                        : [...p.soldOutSizes, size],
                                    }))
                                  }
                                  className={`font-mono-meta h-8 min-w-10 border px-2 text-xs font-medium ${
                                    isOut
                                      ? 'border-[#1A2C5E] bg-[#FBE773] text-[#1A2C5E] line-through'
                                      : 'border-[var(--color-border-hover)] bg-[#FFFFFF] text-[#1A2C5E]'
                                  }`}
                                >
                                  {size}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-medium text-[#1A2C5E]">
                            Garment images ({product.images.length})
                          </p>
                          <label className="inline-flex h-8 cursor-pointer items-center gap-2 border border-[#1A2C5E] bg-[#FFFFFF] px-3 text-xs font-medium text-[#1A2C5E] hover:bg-[#FBE773]">
                            <ImageIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                            <span>
                              {uploadingKey === `prod-add-${idx}`
                                ? 'Uploading'
                                : 'Add image'}
                            </span>
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              className="hidden"
                              onChange={(e) =>
                                handleFileInput(e, 'products', `prod-add-${idx}`, (url) =>
                                  updateProduct(idx, (p) => ({
                                    ...p,
                                    images: [
                                      ...p.images,
                                      {
                                        view: p.images.length === 0 ? 'front' : 'back',
                                        src: url,
                                        alt: `${p.name} view`,
                                      },
                                    ],
                                  })),
                                )
                              }
                            />
                          </label>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                          {product.images.map((img, imgIdx) => (
                            <div
                              key={`${img.src}-${imgIdx}`}
                              className="space-y-2 border border-[var(--color-border)] bg-[#F4F4F2] p-3"
                            >
                              <div className="flex h-36 items-center justify-center bg-[#FFFFFF] p-2">
                                <img
                                  src={img.src}
                                  alt={img.alt}
                                  className="max-h-full max-w-full object-contain"
                                />
                              </div>

                              <div className="flex items-center justify-between gap-2">
                                <select
                                  value={img.view}
                                  onChange={(e) =>
                                    updateProduct(idx, (p) => ({
                                      ...p,
                                      images: p.images.map((entry, i) =>
                                        i === imgIdx
                                          ? { ...entry, view: e.target.value as GarmentView }
                                          : entry,
                                      ),
                                    }))
                                  }
                                  className="h-8 border border-[var(--color-border-hover)] bg-[#FFFFFF] px-2 text-xs text-[#1A2C5E]"
                                >
                                  <option value="front">Front</option>
                                  <option value="back">Back</option>
                                </select>

                                <label className="inline-flex h-8 cursor-pointer items-center gap-1 border border-[var(--color-border-hover)] bg-[#FFFFFF] px-2 text-xs font-medium text-[#1A2C5E] hover:border-[#1A2C5E]">
                                  <Upload className="h-3.5 w-3.5" strokeWidth={1.5} />
                                  <span>
                                    {uploadingKey === `prod-${idx}-${imgIdx}`
                                      ? 'Saving'
                                      : 'Replace'}
                                  </span>
                                  <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp"
                                    className="hidden"
                                    onChange={(e) =>
                                      handleFileInput(
                                        e,
                                        'products',
                                        `prod-${idx}-${imgIdx}`,
                                        (url) =>
                                          updateProduct(idx, (p) => ({
                                            ...p,
                                            images: p.images.map((entry, i) =>
                                              i === imgIdx ? { ...entry, src: url } : entry,
                                            ),
                                          })),
                                      )
                                    }
                                  />
                                </label>

                                {product.images.length > 1 ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateProduct(idx, (p) => ({
                                        ...p,
                                        images: p.images.filter((_, i) => i !== imgIdx),
                                      }))
                                    }
                                    className="p-1 text-[var(--color-ink-muted)] hover:text-[#1A2C5E]"
                                    aria-label="Remove product image"
                                  >
                                    <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                                  </button>
                                ) : null}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4">
                        <div className="flex flex-wrap items-center gap-4">
                          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#1A2C5E]">
                            <input
                              type="checkbox"
                              checked={product.soldOut}
                              onChange={(e) =>
                                updateProduct(idx, (p) => ({ ...p, soldOut: e.target.checked }))
                              }
                            />
                            <span>Mark entire product Sold Out</span>
                          </label>

                          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#1A2C5E]">
                            <input
                              type="checkbox"
                              checked={product.hidden}
                              onChange={(e) =>
                                updateProduct(idx, (p) => ({ ...p, hidden: e.target.checked }))
                              }
                            />
                            <span>Hide from storefront (draft)</span>
                          </label>
                        </div>

                        {draft.products.length > 1 ? (
                          <button
                            type="button"
                            onClick={() => handleRemoveProduct(idx)}
                            className="inline-flex h-8 items-center gap-1 border border-[var(--color-border-hover)] px-3 text-xs text-[var(--color-ink-muted)] hover:border-[#1A2C5E] hover:text-[#1A2C5E]"
                          >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                            <span>Delete product</span>
                          </button>
                        ) : null}
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {section === 'info-faq' ? (
        <div className="space-y-6">
          <div className="space-y-4 border border-[var(--color-border)] bg-[#FFFFFF] p-6">
            <div className="space-y-1">
              <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
                /info announcement banner
              </p>
              <h3 className="text-base font-semibold text-[#1A2C5E]">
                How to order notice
              </h3>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-[#1A2C5E]">Banner title</label>
              <input
                type="text"
                maxLength={120}
                value={draft.infoNotice.title}
                onChange={(e) =>
                  updateDraft((prev) => ({
                    ...prev,
                    infoNotice: { ...prev.infoNotice, title: e.target.value },
                  }))
                }
                className="h-10 w-full border border-[var(--color-border-hover)] px-3 text-xs text-[#1A2C5E]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-[#1A2C5E]">Banner message</label>
              <textarea
                rows={3}
                maxLength={500}
                value={draft.infoNotice.body}
                onChange={(e) =>
                  updateDraft((prev) => ({
                    ...prev,
                    infoNotice: { ...prev.infoNotice, body: e.target.value },
                  }))
                }
                className="w-full border border-[var(--color-border-hover)] p-3 text-xs text-[#1A2C5E]"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-[#1A2C5E]">
                FAQ items ({draft.faqs.length})
              </h3>
              <button
                type="button"
                onClick={handleAddFaq}
                disabled={draft.faqs.length >= 20}
                className="inline-flex h-9 items-center gap-2 border border-[#1A2C5E] bg-[#FFFFFF] px-4 text-xs font-medium text-[#1A2C5E] hover:bg-[#FBE773] disabled:opacity-50"
              >
                <Plus className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>Add FAQ</span>
              </button>
            </div>

            <div className="space-y-3">
              {draft.faqs.map((faq, idx) => (
                <div
                  key={faq.id}
                  className="space-y-3 border border-[var(--color-border)] bg-[#FFFFFF] p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
                      FAQ {String(idx + 1).padStart(2, '0')}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((prev) => ({
                          ...prev,
                          faqs: prev.faqs.filter((_, i) => i !== idx),
                        }))
                      }
                      className="inline-flex items-center gap-1 text-xs text-[var(--color-ink-muted)] hover:text-[#1A2C5E]"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Remove</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    maxLength={160}
                    value={faq.question}
                    onChange={(e) =>
                      updateFaq(idx, (f) => ({ ...f, question: e.target.value }))
                    }
                    placeholder="Question"
                    className="h-9 w-full border border-[var(--color-border-hover)] px-3 text-xs font-medium text-[#1A2C5E]"
                  />
                  <textarea
                    rows={2}
                    maxLength={600}
                    value={faq.answer}
                    onChange={(e) =>
                      updateFaq(idx, (f) => ({ ...f, answer: e.target.value }))
                    }
                    placeholder="Answer"
                    className="w-full border border-[var(--color-border-hover)] p-3 text-xs text-[#1A2C5E]"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
