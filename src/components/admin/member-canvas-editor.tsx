'use client';

import { useState } from 'react';
import { Eye, Loader2, Mail, ExternalLink, GraduationCap, Monitor, Smartphone, Tablet } from 'lucide-react';
import { definitions, slugify } from '@/lib/content';
import type { Collection, ContentData, ContentRecord } from '@/types/content';
import { adminRequest, errorMessage } from './api';
import { FieldInput, fieldDefault } from './fields';
import { Notice } from './ui';

// ─── Layout helpers ────────────────────────────────────────────────────────

type CardSize    = 'small' | 'medium' | 'large';
type PortraitRatio = 'square' | 'portrait' | 'wide' | 'circle';
type CardStyle   = 'default' | 'minimal' | 'bordered' | 'elevated';
type AccentColor = 'teal' | 'navy' | 'gold' | 'none';
type Viewport    = 'desktop' | 'tablet' | 'mobile';

function str(data: ContentData, key: string, fb = '') {
  const v = data[key];
  return typeof v === 'string' ? v : fb;
}
function bool(data: ContentData, key: string, fb = false) {
  const v = data[key];
  return typeof v === 'boolean' ? v : fb;
}
function list(data: ContentData, key: string): string[] {
  const v = data[key];
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
}

// ─── Portrait preview ─────────────────────────────────────────────────────

function PortraitPreview({ src, name, ratio, accent }: { src: string; name: string; ratio: PortraitRatio; accent: AccentColor }) {
  const ratioMap: Record<PortraitRatio, string> = { square: '1/1', portrait: '4/5', wide: '3/2', circle: '1/1' };
  const isCircle = ratio === 'circle';
  return (
    <div className="canvas-portrait-wrap" style={{ aspectRatio: ratioMap[ratio], borderRadius: isCircle ? '50%' : '6px', overflow: 'hidden', background: 'var(--light-teal)', border: `2px solid var(--${accent === 'none' ? 'border' : accent})`, maxWidth: isCircle ? '180px' : '100%', margin: isCircle ? '0 auto' : undefined }}>
      {src
        ? <img src={src} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--teal)', fontSize: 48, fontWeight: 700 }}>{name.charAt(0).toUpperCase()}</div>}
    </div>
  );
}

// ─── Live card preview ─────────────────────────────────────────────────────

function CardPreview({ data, title, viewport }: { data: ContentData; title: string; viewport: Viewport }) {
  const size: CardSize      = (str(data, 'card_size') as CardSize)      || 'medium';
  const ratio: PortraitRatio  = (str(data, 'portrait_ratio') as PortraitRatio) || 'portrait';
  const style: CardStyle    = (str(data, 'card_style') as CardStyle)    || 'default';
  const accent: AccentColor  = (str(data, 'accent_color') as AccentColor) || 'teal';
  const showChips            = bool(data, 'show_research_chips', true);
  const showSocial           = bool(data, 'show_social_links', false);
  const chips                = list(data, 'research_interests').slice(0, 3);
  const image                = str(data, 'profile_image');

  const widthMap: Record<CardSize, number> = { small: 200, medium: 260, large: 320 };
  const cardWidth = viewport === 'mobile' ? '100%' : widthMap[size];

  const elevatedShadow = style === 'elevated' ? '0 8px 24px rgba(13,39,73,0.12)' : style === 'bordered' ? 'none' : '0 2px 8px rgba(13,39,73,0.06)';
  const borderColor = style === 'minimal' ? 'transparent' : accent === 'none' ? 'var(--border)' : style === 'bordered' ? `var(--${accent})` : 'var(--border)';
  const borderWidth = style === 'bordered' ? '2px' : '1px';
  const accentVar = accent === 'none' ? 'var(--teal)' : `var(--${accent})`;

  return (
    <div className="canvas-card-preview" style={{ width: cardWidth, minWidth: 160, background: '#fff', borderRadius: 8, overflow: 'hidden', border: `${borderWidth} solid ${borderColor}`, boxShadow: elevatedShadow, fontFamily: 'var(--font-sans)', transition: 'all 200ms ease' }}>
      <PortraitPreview src={image} name={title} ratio={ratio} accent={accent} />
      <div style={{ padding: style === 'minimal' ? '14px 16px' : '18px 20px' }}>
        <h3 style={{ margin: '0 0 4px', fontSize: size === 'large' ? '1.1rem' : '0.95rem', color: 'var(--navy)', fontWeight: 700, lineHeight: 1.3 }}>{title || 'Member Name'}</h3>
        <p style={{ margin: '0 0 3px', fontSize: 12, fontWeight: 700, color: accentVar }}>{str(data, 'designation') || 'Designation'}</p>
        <p style={{ margin: 0, fontSize: 11.5, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}>
          <GraduationCap size={11} />{str(data, 'department') || 'Department'}
        </p>
        {showChips && chips.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 10 }}>
            {chips.map(chip => <span key={chip} style={{ fontSize: 10, fontWeight: 600, background: '#F1F4F7', border: '1px solid var(--border)', borderRadius: 3, padding: '3px 7px', color: '#344255' }}>{chip}</span>)}
          </div>
        )}
        {showSocial && (str(data, 'email') || str(data, 'linkedin_url')) && (
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            {str(data, 'email') && <a href={`mailto:${str(data, 'email')}`} style={{ fontSize: 11, color: accentVar, display: 'flex', alignItems: 'center', gap: 3 }}><Mail size={11} />Email</a>}
            {str(data, 'linkedin_url') && <a href={str(data, 'linkedin_url')} style={{ fontSize: 11, color: accentVar, display: 'flex', alignItems: 'center', gap: 3 }}><ExternalLink size={11} />LinkedIn</a>}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Detail page preview ──────────────────────────────────────────────────

function DetailPreview({ data, title }: { data: ContentData; title: string }) {
  const ratio: PortraitRatio  = (str(data, 'portrait_ratio') as PortraitRatio) || 'portrait';
  const accent: AccentColor  = (str(data, 'accent_color') as AccentColor) || 'teal';
  const image                = str(data, 'profile_image');
  const chips                = list(data, 'research_interests');
  const accentVar            = accent === 'none' ? 'var(--teal)' : `var(--${accent})`;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 32, alignItems: 'start', fontFamily: 'var(--font-sans)', padding: '8px 0' }}>
      <PortraitPreview src={image} name={title} ratio={ratio} accent={accent} />
      <div>
        <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: accentVar, margin: '0 0 8px' }}>{str(data, 'category') || 'Faculty'}</p>
        <h2 style={{ margin: '0 0 6px', fontSize: '1.4rem', color: 'var(--navy)' }}>{title || 'Member Name'}</h2>
        <p style={{ margin: '0 0 3px', fontSize: 13, fontWeight: 700, color: accentVar }}>{str(data, 'designation') || 'Designation'}</p>
        <p style={{ margin: '0 0 12px', fontSize: 12.5, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 5 }}><GraduationCap size={12} />{str(data, 'department') || 'Department'}</p>
        {chips.length > 0 && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>{chips.map(c => <span key={c} style={{ fontSize: 11, fontWeight: 600, background: '#F1F4F7', border: '1px solid var(--border)', borderRadius: 3, padding: '3px 8px' }}>{c}</span>)}</div>}
        {str(data, 'biography') && <p style={{ fontSize: 13.5, color: '#344255', lineHeight: 1.65, margin: 0, maxHeight: 80, overflow: 'hidden', maskImage: 'linear-gradient(180deg,#000 60%,transparent)' }}>{str(data, 'biography')}</p>}
        <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
          {str(data, 'email') && <span style={{ fontSize: 11, background: '#fff', border: '1px solid var(--border)', borderRadius: 4, padding: '5px 10px', display: 'flex', alignItems: 'center', gap: 5, color: 'var(--navy)' }}><Mail size={11} />Email</span>}
          {str(data, 'linkedin_url') && <span style={{ fontSize: 11, background: '#fff', border: '1px solid var(--border)', borderRadius: 4, padding: '5px 10px', display: 'flex', alignItems: 'center', gap: 5, color: 'var(--navy)' }}><ExternalLink size={11} />LinkedIn</span>}
        </div>
      </div>
    </div>
  );
}

// ─── Layout controls panel ────────────────────────────────────────────────

function LayoutPanel({ data, onChange }: { data: ContentData; onChange: (key: string, value: unknown) => void }) {
  const layoutFields = definitions.members.fields.filter(f =>
    ['card_size','portrait_ratio','card_style','show_research_chips','show_social_links','accent_color'].includes(f.key));

  const labels: Record<string, string> = {
    card_size: 'Card size',
    portrait_ratio: 'Portrait shape',
    card_style: 'Card style',
    show_research_chips: 'Show research chips',
    show_social_links: 'Show social links on card',
    accent_color: 'Accent colour',
  };

  return (
    <div className="canvas-layout-panel">
      <p className="canvas-panel-label">LAYOUT</p>
      {layoutFields.map(field => (
        <div key={field.key} className="canvas-layout-row">
          {field.kind !== 'checkbox' && <label className="canvas-field-label" htmlFor={`layout-${field.key}`}>{labels[field.key] ?? field.label}</label>}
          <FieldInput
            field={{ ...field, key: field.key }}
            value={data[field.key]}
            onChange={value => onChange(field.key, value)}
          />
        </div>
      ))}
    </div>
  );
}

// ─── Main canvas editor ───────────────────────────────────────────────────

export function MemberCanvasEditor({ record, onSaved, onCancel }: {
  record: ContentRecord | null;
  onSaved: (record: ContentRecord) => void;
  onCancel: () => void;
}) {
  const definition = definitions.members;
  const contentFields = definition.fields.filter(f =>
    !['card_size','portrait_ratio','card_style','show_research_chips','show_social_links','accent_color'].includes(f.key));

  const [title, setTitle]       = useState(record?.title ?? '');
  const [slug, setSlug]         = useState(record?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(!!record);
  const [order, setOrder]       = useState(record?.display_order ?? 0);
  const [featured, setFeatured] = useState(record?.is_featured ?? false);
  const [data, setData]         = useState<ContentData>(() => {
    const base: ContentData = {};
    for (const field of definition.fields) base[field.key] = fieldDefault(field);
    // sensible layout defaults
    base.card_size            = 'medium';
    base.portrait_ratio       = 'portrait';
    base.card_style           = 'default';
    base.show_research_chips  = true;
    base.show_social_links    = false;
    base.accent_color         = 'teal';
    return { ...base, ...(record?.data ?? {}) };
  });

  const [tab, setTab]           = useState<'content' | 'layout'>('content');
  const [previewMode, setPreviewMode] = useState<'card' | 'detail'>('card');
  const [viewport, setViewport] = useState<Viewport>('desktop');
  const [busy, setBusy]         = useState<'draft' | 'publish' | null>(null);
  const [error, setError]       = useState('');

  function setField(key: string, value: unknown) {
    setData(current => ({ ...current, [key]: value }));
  }

  async function save(intent: 'draft' | 'publish') {
    if (busy) return;
    setError(''); setBusy(intent);
    try {
      const result = await adminRequest<{ record: ContentRecord }>('/api/admin/content/members', {
        method: 'POST',
        body: JSON.stringify({ intent, record: { id: record?.id, title, slug, status: record?.status ?? 'draft', display_order: order, is_featured: featured, data } }),
      });
      onSaved(result.record);
    } catch (cause) { setError(errorMessage(cause)); setBusy(null); }
  }

  const viewportWidths: Record<Viewport, string> = { desktop: '100%', tablet: '480px', mobile: '320px' };

  return (
    <div className="canvas-editor">
      {/* ── Left pane: fields ── */}
      <div className="canvas-fields">
        <div className="canvas-tabs">
          <button className={`canvas-tab ${tab === 'content' ? 'active' : ''}`} onClick={() => setTab('content')}>Content</button>
          <button className={`canvas-tab ${tab === 'layout' ? 'active' : ''}`} onClick={() => setTab('layout')}><Eye size={14} />Appearance</button>
        </div>

        {error && <Notice>{error}</Notice>}

        {tab === 'content' && (
          <div className="canvas-content-fields">
            {/* envelope */}
            <div className="admin-field">
              <label className="admin-label" htmlFor="ce-title">Name</label>
              <input id="ce-title" className="admin-input" value={title} required maxLength={240} disabled={!!busy}
                onChange={e => { setTitle(e.target.value); if (!slugTouched) setSlug(slugify(e.target.value)); }} />
            </div>
            <div className="admin-field">
              <label className="admin-label" htmlFor="ce-slug">Slug</label>
              <input id="ce-slug" className="admin-input" value={slug} required maxLength={160} pattern="[a-z0-9]+(-[a-z0-9]+)*" disabled={!!busy}
                onChange={e => { setSlugTouched(true); setSlug(e.target.value); }} />
              <p className="admin-field-help">URL: /members/{slug || '…'}</p>
            </div>
            <div className="canvas-two-col">
              <div className="admin-field">
                <label className="admin-label" htmlFor="ce-order">Order</label>
                <input id="ce-order" className="admin-input" type="number" min={0} max={100000} value={order} disabled={!!busy}
                  onChange={e => setOrder(Number(e.target.value))} />
              </div>
              <div className="admin-field admin-field-check">
                <FieldInput field={{ key: 'is_featured', label: 'Featured', kind: 'checkbox' }} value={featured} onChange={v => setFeatured(v === true)} disabled={!!busy} />
              </div>
            </div>
            {/* content fields */}
            {contentFields.map(field => (
              <div className="admin-field" key={field.key}>
                {field.kind !== 'checkbox' && <label className="admin-label" htmlFor={`ce-${field.key}`}>{field.label}</label>}
                <FieldInput field={field} value={data[field.key]} onChange={v => setField(field.key, v)} disabled={!!busy} />
              </div>
            ))}
          </div>
        )}

        {tab === 'layout' && <LayoutPanel data={data} onChange={setField} />}

        {/* actions */}
        <div className="canvas-actions">
          <button type="button" className="admin-button admin-button-secondary" onClick={onCancel} disabled={!!busy}>Cancel</button>
          <button type="button" className="admin-button admin-button-secondary" disabled={!!busy || !title || !slug} onClick={() => void save('draft')}>
            {busy === 'draft' ? <><Loader2 size={15} className="admin-spin" />Saving…</> : 'Save draft'}
          </button>
          <button type="button" className="admin-button" disabled={!!busy || !title || !slug} onClick={() => void save('publish')}>
            {busy === 'publish' ? <><Loader2 size={15} className="admin-spin" />Publishing…</> : 'Save & publish'}
          </button>
        </div>
      </div>

      {/* ── Right pane: live preview ── */}
      <div className="canvas-preview">
        <div className="canvas-preview-toolbar">
          <div className="canvas-preview-modes">
            <button className={previewMode === 'card' ? 'active' : ''} onClick={() => setPreviewMode('card')}>Card view</button>
            <button className={previewMode === 'detail' ? 'active' : ''} onClick={() => setPreviewMode('detail')}>Detail page</button>
          </div>
          <div className="canvas-viewport-buttons">
            <button aria-label="Desktop" className={viewport === 'desktop' ? 'active' : ''} onClick={() => setViewport('desktop')}><Monitor size={15} /></button>
            <button aria-label="Tablet" className={viewport === 'tablet' ? 'active' : ''} onClick={() => setViewport('tablet')}><Tablet size={15} /></button>
            <button aria-label="Mobile" className={viewport === 'mobile' ? 'active' : ''} onClick={() => setViewport('mobile')}><Smartphone size={15} /></button>
          </div>
        </div>

        <div className="canvas-preview-stage">
          <div className="canvas-preview-frame" style={{ maxWidth: viewportWidths[viewport], transition: 'max-width 280ms ease' }}>
            {previewMode === 'card'
              ? <CardPreview data={data} title={title} viewport={viewport} />
              : <DetailPreview data={data} title={title} />}
          </div>
        </div>

        {/* colour swatch quick-picks */}
        <div className="canvas-quick-accents">
          <span>Accent</span>
          {(['teal','navy','gold','none'] as AccentColor[]).map(color => (
            <button key={color} aria-label={`Accent: ${color}`} className={`canvas-accent-swatch canvas-accent-${color} ${str(data,'accent_color','teal') === color ? 'active' : ''}`}
              onClick={() => setField('accent_color', color)} />
          ))}
        </div>

        {/* size quick-picks */}
        <div className="canvas-quick-sizes">
          <span>Card size</span>
          {(['small','medium','large'] as CardSize[]).map(size => (
            <button key={size} className={str(data,'card_size','medium') === size ? 'active' : ''} onClick={() => setField('card_size', size)}>{size}</button>
          ))}
        </div>

        {/* portrait shape quick-picks */}
        <div className="canvas-quick-shapes">
          <span>Portrait</span>
          {(['square','portrait','wide','circle'] as PortraitRatio[]).map(shape => (
            <button key={shape} className={str(data,'portrait_ratio','portrait') === shape ? 'active' : ''} onClick={() => setField('portrait_ratio', shape)}>{shape}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
