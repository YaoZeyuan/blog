const visible = new Map();
const maxActivePreviews = 2;

function updatePreviews() {
  const ranked = [...visible].sort((a, b) => b[1] - a[1]);
  ranked.forEach(([preview], index) => {
    if (index < maxActivePreviews) preview.showSlide();
    else preview.showCover();
  });
}

if ('IntersectionObserver' in window && 'customElements' in window) {
  const visibility = new IntersectionObserver(entries => {
    for (const { target, isIntersecting, intersectionRatio } of entries) {
      if (target.isConnected && isIntersecting && intersectionRatio > 0) {
        visible.set(target, intersectionRatio);
      } else {
        visible.delete(target);
        target.showCover();
      }
    }
    updatePreviews();
  }, { threshold: [0, 0.25, 0.5, 0.75, 1] });

  customElements.define('ppt-preview', class extends HTMLElement {
    connectedCallback() {
      visibility.observe(this);
    }

    disconnectedCallback() {
      visibility.unobserve(this);
      visible.delete(this);
      this.showCover();
      updatePreviews();
    }

    showSlide() {
      if (this.frame) return;
      const frame = document.createElement('iframe');
      frame.tabIndex = -1;
      frame.title = 'PPT 第一页预览';
      frame.src = this.dataset.src;
      frame.addEventListener('load', () => {
        const doc = frame.contentDocument;
        if (frame !== this.frame || !doc) return;
        // Slidev mounts its Vue layouts asynchronously, after the HTML has loaded.
        const reveal = () => {
          if (doc.querySelector('[data-slidev-no="1"] > *')) {
            frame.classList.add('ready');
            this.slideObserver.disconnect();
            this.slideObserver = null;
          }
        };
        this.slideObserver = new MutationObserver(reveal);
        this.slideObserver.observe(doc.body, { childList: true, subtree: true });
        reveal();
      }, { once: true });
      this.frame = frame;
      this.append(frame);
    }

    showCover() {
      this.slideObserver?.disconnect();
      this.slideObserver = null;
      this.frame?.remove();
      this.frame = null;
    }
  });
}
