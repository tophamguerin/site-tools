// Image Audit: run via Claude in Chrome javascript_tool
// Checks all images on the page for common issues:
// broken src, missing alt text, oversized images, lazy loading.
//
// Usage: Send this file with the wrapper in _site-shared/references/discovery-protocol.md. Returns image issues.

// eslint-disable-next-line no-unused-vars
const imageAudit = () => {
  const images = [];
  const issues = [];

  document.querySelectorAll('img').forEach(img => {
    const isVisible = img.offsetParent !== null || img.offsetWidth > 0 || img.offsetHeight > 0;
    if (!isVisible) return;

    // Cut at the query string: the extension blanks out any value that has one.
    const src = (img.currentSrc || img.src || img.getAttribute('data-src') || '').split('?')[0];
    const alt = img.getAttribute('alt');
    const isDecorative = alt === '';
    const isBroken = img.complete && img.naturalWidth === 0 && src;
    const displayWidth = img.clientWidth;
    const displayHeight = img.clientHeight;
    const naturalWidth = img.naturalWidth;
    const naturalHeight = img.naturalHeight;

    const info = {
      src: src.slice(0, 200),
      alt: alt?.slice(0, 100),
      hasAlt: alt !== null,
      isDecorative,
      isBroken,
      displaySize: `${displayWidth}x${displayHeight}`,
      naturalSize: `${naturalWidth}x${naturalHeight}`,
      loading: img.loading || 'eager',
      role: img.getAttribute('role')
    };

    images.push(info);

    // Issue detection
    if (isBroken) {
      issues.push({
        severity: 'major',
        issue: 'Broken image (failed to load)',
        src: src.slice(0, 200),
        alt: alt?.slice(0, 60)
      });
    }

    if (alt === null && !isDecorative) {
      issues.push({
        severity: 'minor',
        issue: 'Missing alt attribute',
        src: src.slice(0, 200)
      });
    }

    if (alt && /\.(png|jpe?g|gif|webp|avif|svg)$/i.test(alt.trim())) {
      issues.push({
        severity: 'minor',
        issue: `Alt text is a file name: ${alt.slice(0, 60)}`,
        src: src.slice(0, 200)
      });
    }

    // Check for oversized images (natural size >> display size), allowing for sharp screens
    if (naturalWidth > 0 && displayWidth > 0) {
      const ratio = (naturalWidth * naturalHeight) / (displayWidth * displayHeight * (window.devicePixelRatio || 1) ** 2);
      if (ratio > 4) {
        issues.push({
          severity: 'minor',
          issue: `Image oversized: displaying at ${displayWidth}x${displayHeight} but natural size is ${naturalWidth}x${naturalHeight} (${ratio.toFixed(1)}x pixels)`,
          src: src.slice(0, 200)
        });
      }
    }
  });

  // Check background images in visible elements (basic check)
  const bgImageCount = [...document.querySelectorAll('*')]
    .filter(el => {
      const bg = getComputedStyle(el).backgroundImage;
      return bg && bg !== 'none' && el.offsetParent !== null;
    }).length;

  return {
    url: window.location.href,
    images,
    issues,
    summary: {
      totalImages: images.length,
      broken: images.filter(i => i.isBroken).length,
      missingAlt: images.filter(i => !i.hasAlt && !i.isDecorative).length,
      decorative: images.filter(i => i.isDecorative).length,
      oversized: issues.filter(i => i.issue.startsWith('Image oversized')).length,
      backgroundImages: bgImageCount,
      lazyLoaded: images.filter(i => i.loading === 'lazy').length
    }
  };
};
