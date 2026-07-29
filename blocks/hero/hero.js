import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

/**
 * Optimizes an <img> found inside a picture, preserving UE instrumentation.
 * @param {Element} picture
 * @param {Array} breakpoints
 * @returns {Element} the optimized <picture>
 */
function optimizePicture(picture, breakpoints) {
  const img = picture.querySelector('img');
  if (!img) return picture;
  const optimizedPicture = createOptimizedPicture(img.src, img.alt, false, breakpoints);
  moveInstrumentation(img, optimizedPicture.querySelector('img'));
  picture.replaceWith(optimizedPicture);
  return optimizedPicture;
}

/**
 * Decorates the background image row.
 * @param {Element} row
 */
function decorateImage(row) {
  if (!row) return;
  const picture = row.querySelector('picture');
  if (!picture) {
    row.remove();
    return;
  }
  optimizePicture(picture, [{ width: '2000' }]);
  row.className = 'hero-image';
}

/**
 * Decorates the logos row, adding a divider between logos.
 * @param {Element} row
 */
function decorateLogos(row) {
  if (!row) return;
  const pictures = [...row.querySelectorAll('picture')];
  if (!pictures.length) {
    row.remove();
    return;
  }
  row.className = 'hero-logos';
  pictures.forEach((picture, i) => {
    const optimizedPicture = optimizePicture(picture, [{ width: '300' }]);
    optimizedPicture.closest('div').className = 'hero-logo';
    if (i > 0) {
      const divider = document.createElement('span');
      divider.className = 'hero-logos-divider';
      optimizedPicture.closest('div').before(divider);
    }
  });
}

/**
 * Decorates the main content row: tag, title, description, CTAs, and note.
 * @param {Element} row
 */
function decorateContent(row) {
  if (!row) return;
  row.className = 'hero-content';
  const wrapper = row.firstElementChild || row;
  wrapper.classList.add('hero-content-inner');

  const children = [...wrapper.children];
  const ctas = [];
  let sawTitle = false;
  let sawCta = false;

  children.forEach((el) => {
    const isHeading = /^H[1-6]$/.test(el.tagName);
    const isCtaParagraph = el.tagName === 'P'
      && el.children.length === 1
      && el.firstElementChild.tagName === 'A'
      && el.textContent.trim() === el.firstElementChild.textContent.trim();

    if (isHeading) {
      el.classList.add('hero-title');
      sawTitle = true;
    } else if (isCtaParagraph) {
      const variant = ctas.length === 0 ? 'primary' : 'secondary';
      const link = el.querySelector('a');
      link.title = link.title || link.textContent;
      link.classList.add('button', variant);
      el.className = 'hero-cta-wrapper';
      ctas.push(el);
      sawCta = true;
    } else if (!sawTitle) {
      el.classList.add('hero-tag');
    } else if (!sawCta) {
      el.classList.add('hero-description');
    } else {
      el.classList.add('hero-note');
    }
  });

  if (ctas.length) {
    const ctaContainer = document.createElement('div');
    ctaContainer.className = 'hero-cta-container';
    ctaContainer.append(...ctas);
    const note = wrapper.querySelector('.hero-note');
    if (note) note.before(ctaContainer);
    else wrapper.append(ctaContainer);
  }
}

/**
 * loads and decorates the hero block
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  const [imageRow, logosRow, contentRow] = block.children;
  decorateImage(imageRow);
  decorateLogos(logosRow);
  decorateContent(contentRow);
}
