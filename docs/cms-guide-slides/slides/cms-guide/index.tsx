import type { DesignSystem, Page, SlideMeta } from '@open-slide/core';
import { useSlidePageNumber } from '@open-slide/core';

import shot01 from './assets/01-content-works-list.png';
import shot02 from './assets/02-project-fields.png';
import shot03 from './assets/03-fields-scrolled.png';
import shot04 from './assets/04-create-new-dialog.png';
import shot05 from './assets/05-about-blocks.png';
import shot06 from './assets/06-globals-settings.png';
import shot07 from './assets/07-assets-library.png';

// ─── Panel-tweakable design tokens ────────────────────────────────────────────
export const design: DesignSystem = {
  palette: {
    bg: '#ffffff',
    text: '#131316',
    accent: '#2452e8',
  },
  fonts: {
    display:
      '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", system-ui, sans-serif',
    body: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", system-ui, sans-serif',
  },
  typeScale: {
    hero: 172,
    body: 34,
  },
  radius: 14,
};

// ─── Local (non-tweakable) constants ──────────────────────────────────────────
const palette = {
  bg: design.palette.bg,
  text: design.palette.text,
  accent: design.palette.accent,
  muted: '#6b6b72',
  faint: '#a2a2a8',
  line: 'rgba(19,19,22,0.12)',
  lineSoft: 'rgba(19,19,22,0.06)',
  surface: '#f7f7f5',
  good: '#177a4a',
  goodBg: '#e9f6ef',
  bad: '#b23a2e',
  badBg: '#fbeceA',
};

const font = {
  sans: design.fonts.body,
  mono: '"SF Mono", "JetBrains Mono", ui-monospace, Menlo, monospace',
};

const PAD = 120;

const fill = {
  width: '100%',
  height: '100%',
  background: 'var(--osd-bg)',
  color: 'var(--osd-text)',
  fontFamily: 'var(--osd-font-body)',
  letterSpacing: '-0.01em',
  position: 'relative' as const,
  overflow: 'hidden',
};

// ─── Corner registration ticks (quiet nod to the site's grid aesthetic) ──────
const CornerTick = ({ top, left }: { top: number; left: number }) => (
  <div
    style={{
      position: 'absolute',
      top,
      left,
      width: 12,
      height: 12,
      pointerEvents: 'none',
    }}
  >
    <div
      style={{
        position: 'absolute',
        top: 5,
        left: 0,
        width: 12,
        height: 1,
        background: palette.line,
      }}
    />
    <div
      style={{
        position: 'absolute',
        left: 5,
        top: 0,
        width: 1,
        height: 12,
        background: palette.line,
      }}
    />
  </div>
);

const CornerTicks = () => (
  <>
    <CornerTick top={40} left={40} />
    <CornerTick top={40} left={1868} />
    <CornerTick top={1028} left={40} />
    <CornerTick top={1028} left={1868} />
  </>
);

// ─── Shared chrome ────────────────────────────────────────────────────────────
const Eyebrow = ({ children }: { children: React.ReactNode }) => (
  <div
    style={{
      fontFamily: font.mono,
      fontSize: 22,
      letterSpacing: '0.18em',
      textTransform: 'uppercase',
      color: 'var(--osd-accent)',
      fontWeight: 600,
    }}
  >
    {children}
  </div>
);

const PageHeading = ({
  eyebrow,
  title,
  intro,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
}) => (
  <div>
    <Eyebrow>{eyebrow}</Eyebrow>
    <h2
      style={{
        margin: '18px 0 0',
        fontFamily: 'var(--osd-font-display)',
        fontSize: 68,
        fontWeight: 800,
        letterSpacing: '-0.03em',
        lineHeight: 1.04,
        color: 'var(--osd-text)',
      }}
    >
      {title}
    </h2>
    {intro && (
      <p
        style={{
          margin: '20px 0 0',
          fontSize: 30,
          lineHeight: 1.45,
          color: palette.muted,
          maxWidth: 1360,
        }}
      >
        {intro}
      </p>
    )}
  </div>
);

const Footer = ({ label }: { label: string }) => {
  const { current, total } = useSlidePageNumber();
  return (
    <div
      style={{
        position: 'absolute',
        left: PAD,
        right: PAD,
        bottom: 48,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontFamily: font.mono,
        fontSize: 20,
        color: palette.faint,
      }}
    >
      <span>{label}</span>
      <span>
        {String(current).padStart(2, '0')} / {String(total).padStart(2, '0')}
      </span>
    </div>
  );
};

const Frame = ({
  src,
  alt,
  width,
  caption,
}: {
  src: string;
  alt: string;
  width: number;
  caption?: string;
}) => {
  const height = width / 1.9515;
  return (
    <div style={{ width, flexShrink: 0 }}>
      <div
        style={{
          width,
          height,
          borderRadius: 10,
          border: `1px solid ${palette.line}`,
          boxShadow: '0 30px 60px -30px rgba(19,19,22,0.28)',
          overflow: 'hidden',
        }}
      >
        <img src={src} alt={alt} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
      {caption && (
        <div
          style={{
            marginTop: 16,
            fontFamily: font.mono,
            fontSize: 20,
            color: palette.faint,
            letterSpacing: '0.01em',
          }}
        >
          {caption}
        </div>
      )}
    </div>
  );
};

const Chip = ({
  children,
  tone = 'neutral',
}: {
  children: React.ReactNode;
  tone?: 'neutral' | 'accent';
}) => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      fontFamily: font.mono,
      fontSize: 22,
      fontWeight: 600,
      padding: '6px 16px',
      borderRadius: 999,
      border: `1px solid ${tone === 'accent' ? 'var(--osd-accent)' : palette.line}`,
      color: tone === 'accent' ? 'var(--osd-accent)' : palette.text,
      background: tone === 'accent' ? 'rgba(36,82,232,0.07)' : palette.surface,
      whiteSpace: 'nowrap',
    }}
  >
    {children}
  </span>
);

// ─── Slide 1: Cover ──────────────────────────────────────────────────────────
const Cover: Page = () => (
  <div style={fill}>
    <CornerTicks />
    <div
      style={{
        position: 'absolute',
        inset: 0,
        padding: `${PAD}px`,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Eyebrow>Storyblok CMS guide</Eyebrow>
        <div
          style={{
            fontFamily: font.mono,
            fontSize: 22,
            color: palette.faint,
          }}
        >
          Prepared for Ben Haworth
        </div>
      </div>

      <div>
        <h1
          style={{
            margin: 0,
            fontFamily: 'var(--osd-font-display)',
            fontSize: 118,
            fontWeight: 800,
            letterSpacing: '-0.035em',
            lineHeight: 1.03,
            color: palette.text,
          }}
        >
          Editing
          <br />
          benhaworth.info
        </h1>
        <p
          style={{
            marginTop: 40,
            fontSize: 34,
            lineHeight: 1.5,
            color: palette.muted,
            maxWidth: 1200,
          }}
        >
          A plain-English guide to updating your portfolio through Storyblok —
          no code required.
        </p>
      </div>

      <div style={{ display: 'flex', gap: 56, fontFamily: font.mono, fontSize: 22, color: palette.faint }}>
        <span><span style={{ color: 'var(--osd-accent)' }}>01</span> the CMS map</span>
        <span><span style={{ color: 'var(--osd-accent)' }}>02</span> editing projects</span>
        <span><span style={{ color: 'var(--osd-accent)' }}>03</span> pages &amp; assets</span>
        <span><span style={{ color: 'var(--osd-accent)' }}>04</span> do&apos;s &amp; don&apos;ts</span>
      </div>
    </div>
  </div>
);

// ─── Slide 2: How the CMS maps to the site ───────────────────────────────────
const MapRow = ({
  field,
  arrow,
  result,
}: {
  field: string;
  arrow: string;
  result: string;
}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 28,
      padding: '26px 0',
      borderBottom: `1px solid ${palette.lineSoft}`,
    }}
  >
    <div style={{ width: 420, flexShrink: 0 }}>
      <Chip tone="accent">{field}</Chip>
    </div>
    <div style={{ width: 48, textAlign: 'center', color: palette.faint, fontSize: 30, flexShrink: 0 }}>
      {arrow}
    </div>
    <div style={{ fontSize: 32, lineHeight: 1.4, color: palette.text }}>{result}</div>
  </div>
);

const Mapping: Page = () => (
  <div style={fill}>
    <CornerTicks />
    <div style={{ position: 'absolute', inset: 0, padding: `100px ${PAD}px` }}>
      <PageHeading
        eyebrow="01 / the big picture"
        title="How the CMS maps to the site"
        intro="Four fields do almost all the work. Once these click, everything else in Storyblok is just filling in a form."
      />
      <div style={{ marginTop: 56 }}>
        <MapRow field="Works folder — order" arrow="→" result="Sets the order projects scroll past in the homepage strip." />
        <MapRow field="Description" arrow="→" result="The short caption shown under a project in the grid." />
        <MapRow field="Info" arrow="→" result="The longer text shown in the project's detail drawer, once opened." />
        <MapRow field="No Info written" arrow="→" result="That project isn't clickable — it shows in the strip but stays flat." />
      </div>
    </div>
    <Footer label="benhaworth.info · Storyblok guide" />
  </div>
);

// ─── Slide 3: Tour — Content & the works folder ──────────────────────────────
const Tour: Page = () => (
  <div style={fill}>
    <CornerTicks />
    <div style={{ position: 'absolute', inset: 0, padding: `100px ${PAD}px` }}>
      <PageHeading
        eyebrow="02 / finding your way around"
        title="Content → Works"
        intro="Every project lives in one place. This is the only folder you need for day-to-day edits."
      />
      <div style={{ marginTop: 48, display: 'flex', gap: 56, alignItems: 'flex-start' }}>
        <div style={{ width: 480, display: 'flex', flexDirection: 'column', gap: 28, paddingTop: 8 }}>
          <div style={{ display: 'flex', gap: 20 }}>
            <Chip tone="accent">1</Chip>
            <p style={{ margin: 0, fontSize: 28, lineHeight: 1.45, color: palette.text }}>
              Click <b>Content</b> in the left sidebar.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 20 }}>
            <Chip tone="accent">2</Chip>
            <p style={{ margin: 0, fontSize: 28, lineHeight: 1.45, color: palette.text }}>
              Open the <b>Works</b> folder — every project is a row here.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 20 }}>
            <Chip tone="accent">3</Chip>
            <p style={{ margin: 0, fontSize: 28, lineHeight: 1.45, color: palette.text }}>
              This list order is the strip order on the live site.
            </p>
          </div>
        </div>
        <Frame src={shot01} alt="Storyblok Content section showing the Works folder list" width={1000} caption="app.storyblok.com — Content → Works" />
      </div>
    </div>
    <Footer label="benhaworth.info · Storyblok guide" />
  </div>
);

// ─── Slide 4: Opening & editing a project ────────────────────────────────────
const Editing: Page = () => (
  <div style={fill}>
    <CornerTicks />
    <div style={{ position: 'absolute', inset: 0, padding: `100px ${PAD}px` }}>
      <PageHeading
        eyebrow="02 / finding your way around"
        title="Opening a project"
        intro="Click any row to open its fields. These four are the ones you'll touch most."
      />
      <div style={{ marginTop: 44, display: 'flex', gap: 56, alignItems: 'flex-start' }}>
        <Frame src={shot02} alt="A project's fields: Title, Year, Description, Categories, Cover" width={880} caption="Title · Year · Description · Categories · Cover" />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 22, paddingTop: 8 }}>
          <FieldNote label="Title / Year" text="Plain text — shown exactly as typed." />
          <FieldNote label="Description" text="Short caption under the project in the grid. Keep it to one line." />
          <FieldNote label="Info (below, not pictured)" text="Longer write-up shown in the project's detail drawer — separate from Description." />
          <FieldNote label="Categories" text="Tags used for filtering. Pick as many as apply." />
        </div>
      </div>
    </div>
    <Footer label="benhaworth.info · Storyblok guide" />
  </div>
);

const FieldNote = ({ label, text }: { label: string; text: string }) => (
  <div style={{ borderLeft: `3px solid var(--osd-accent)`, paddingLeft: 24 }}>
    <div style={{ fontFamily: font.mono, fontSize: 22, fontWeight: 700, color: palette.text }}>{label}</div>
    <div style={{ fontSize: 26, lineHeight: 1.4, color: palette.muted, marginTop: 6 }}>{text}</div>
  </div>
);

// ─── Slide 5: Covers & media ──────────────────────────────────────────────────
const Media: Page = () => (
  <div style={fill}>
    <CornerTicks />
    <div style={{ position: 'absolute', inset: 0, padding: `100px ${PAD}px` }}>
      <PageHeading
        eyebrow="02 / finding your way around"
        title="Covers, playback & the gallery"
        intro="Scroll down inside a project to reach these — they control how it looks in the homepage strip."
      />
      <div style={{ marginTop: 44, display: 'flex', gap: 56, alignItems: 'flex-start' }}>
        <Frame src={shot03} alt="Scrolled fields: Info, Size, Cover Playback, Gallery, Grid Aspect" width={880} caption="Info · Size · Cover Playback · Gallery · Grid Aspect" />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 20, paddingTop: 8 }}>
          <FieldNote label="Cover" text="An image, MP4 or GIF — drop in any of the three." />
          <FieldNote label="Cover Playback" text="Loop (always playing) or Play on hover — pick per project." />
          <FieldNote label="Size" text="Small / Medium / Large — how much room it takes in the strip." />
          <FieldNote label="Grid Aspect" text="Crop ratio, e.g. 558:691 — leave empty to use the image's natural shape." />
          <FieldNote label="Gallery" text="Extra images/video shown inside the project's drawer." />
        </div>
      </div>
    </div>
    <Footer label="benhaworth.info · Storyblok guide" />
  </div>
);

// ─── Slide 6: Adding a new project ───────────────────────────────────────────
const NewProject: Page = () => (
  <div style={fill}>
    <CornerTicks />
    <div style={{ position: 'absolute', inset: 0, padding: `100px ${PAD}px` }}>
      <PageHeading
        eyebrow="03 / adding work"
        title="Adding a new project"
        intro="From inside the Works folder, use Create new — it lands at the bottom of the list until you drag it into place."
      />
      <div style={{ marginTop: 44, display: 'flex', gap: 56, alignItems: 'flex-start' }}>
        <div style={{ width: 480, display: 'flex', flexDirection: 'column', gap: 28, paddingTop: 8 }}>
          <div style={{ display: 'flex', gap: 20 }}>
            <Chip tone="accent">1</Chip>
            <p style={{ margin: 0, fontSize: 28, lineHeight: 1.45, color: palette.text }}>
              Click <b>+ Create new → Story</b>.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 20 }}>
            <Chip tone="accent">2</Chip>
            <p style={{ margin: 0, fontSize: 28, lineHeight: 1.45, color: palette.text }}>
              Name it, keep the parent folder as <b>Works</b>, set content type to <b>Project</b>.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 20 }}>
            <Chip tone="accent">3</Chip>
            <p style={{ margin: 0, fontSize: 28, lineHeight: 1.45, color: palette.text }}>
              It appears at the bottom of the Works list — drag it to reorder.
            </p>
          </div>
        </div>
        <Frame src={shot04} alt="The New Content Story dialog, filled in with a project name and Project content type" width={1000} caption="+ Create new → Story" />
      </div>
    </div>
    <Footer label="benhaworth.info · Storyblok guide" />
  </div>
);

// ─── Slide 7: Pages & globals ─────────────────────────────────────────────────
const PagesGlobals: Page = () => (
  <div style={fill}>
    <CornerTicks />
    <div style={{ position: 'absolute', inset: 0, padding: `100px ${PAD}px` }}>
      <PageHeading
        eyebrow="04 / the rest of the site"
        title="Pages & site-wide settings"
        intro="Two more places worth knowing — the About page's blocks, and the Globals folder for site-wide text."
      />
      <div style={{ marginTop: 44, display: 'flex', gap: 48, alignItems: 'flex-start' }}>
        <Frame src={shot05} alt="The About story's content blocks: About Intro, Services List, Clients List, Contact List" width={780} caption="Content → About" />
        <Frame src={shot06} alt="Globals → Settings: Site Title, Seo Description, Location Label, Nav" width={780} caption="Content → Globals → Settings" />
      </div>
    </div>
    <Footer label="benhaworth.info · Storyblok guide" />
  </div>
);

// ─── Slide 8: Assets library ──────────────────────────────────────────────────
const AssetsLib: Page = () => (
  <div style={fill}>
    <CornerTicks />
    <div style={{ position: 'absolute', inset: 0, padding: `100px ${PAD}px` }}>
      <PageHeading
        eyebrow="05 / media"
        title="The Assets library"
        intro="Every image and video in one searchable grid — this is where a cover or gallery item comes from."
      />
      <div style={{ marginTop: 44, display: 'flex', gap: 56, alignItems: 'flex-start' }}>
        <Frame src={shot07} alt="The Assets library grid, showing image and video thumbnails" width={1000} caption="Assets → All Assets" />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 22, paddingTop: 8 }}>
          <FieldNote label="Browsing" text="Search or scroll the grid — hover a video tile to preview it." />
          <FieldNote label="Uploading" text="Upload files, or drag files straight onto the grid." />
          <FieldNote label="Video guidance" text="MP4 only, ideally under ~4MB, so covers stay fast to load." />
        </div>
      </div>
    </div>
    <Footer label="benhaworth.info · Storyblok guide" />
  </div>
);

// ─── Slide 9: Do's & don'ts ───────────────────────────────────────────────────
const RuleRow = ({ tone, text }: { tone: 'good' | 'bad'; text: string }) => (
  <div style={{ display: 'flex', gap: 18, alignItems: 'flex-start' }}>
    <span
      style={{
        flexShrink: 0,
        width: 34,
        height: 34,
        borderRadius: '50%',
        background: tone === 'good' ? palette.goodBg : palette.badBg,
        color: tone === 'good' ? palette.good : palette.bad,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 20,
        fontWeight: 800,
      }}
    >
      {tone === 'good' ? '✓' : '✕'}
    </span>
    <p style={{ margin: 0, fontSize: 28, lineHeight: 1.45, color: palette.text, paddingTop: 2 }}>{text}</p>
  </div>
);

const DosDonts: Page = () => (
  <div style={fill}>
    <CornerTicks />
    <div style={{ position: 'absolute', inset: 0, padding: `100px ${PAD}px` }}>
      <PageHeading eyebrow="06 / before you go" title="Do's &amp; don'ts" />
      <div style={{ marginTop: 56, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
          <div style={{ fontFamily: font.mono, fontSize: 24, fontWeight: 700, color: palette.good, letterSpacing: '0.04em' }}>DO</div>
          <RuleRow tone="good" text="Save often — edits only take effect once you hit Save." />
          <RuleRow tone="good" text="Keep everything as a draft for now — publishing is limited on this plan." />
          <RuleRow tone="good" text="Rebuild the site to see your changes on the live preview." />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
          <div style={{ fontFamily: font.mono, fontSize: 24, fontWeight: 700, color: palette.bad, letterSpacing: '0.04em' }}>DON&apos;T</div>
          <RuleRow tone="bad" text="Delete the MOTION STUDY 01 / 02 demo projects until we've reviewed them together." />
          <RuleRow tone="bad" text="Worry about breaking anything — every edit can be undone from History." />
        </div>
      </div>
    </div>
    <Footer label="benhaworth.info · Storyblok guide" />
  </div>
);

export const meta: SlideMeta = {
  title: 'Editing benhaworth.info — Storyblok guide',
  createdAt: '2026-07-21T16:13:43.044Z',
};

export default [
  Cover,
  Mapping,
  Tour,
  Editing,
  Media,
  NewProject,
  PagesGlobals,
  AssetsLib,
  DosDonts,
] satisfies Page[];
