import type { ReactNode } from 'react';

// Both languages in the markup; global.css hides the one that is not html[data-lang]. Unlike
// useSiteLang (default language until mounted), the text is right from the first paint, so a
// React island does not change height when it hydrates (which would shift the sections below and
// spoil in-page anchor scrolling).
export default function T({ zh, en }: { zh: ReactNode; en: ReactNode }) {
  return (
    <>
      <span data-i18n="zh">{zh}</span>
      <span data-i18n="en">{en}</span>
    </>
  );
}
