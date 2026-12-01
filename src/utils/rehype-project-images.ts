import type { RehypePlugin } from '@astrojs/markdown-remark';

/**
 * Rehype plugin for photos in the Markdown story of a project (src/data/projekte/<folder>/index.md).
 *
 * 1. Size: the image title sets a display width in px, e.g.
 *      ![Halterung für 6 Stege](./IMG_3669.jpeg '500px')
 *    Astro then generates the photo at that width (plus a 2× version for high-density screens) instead of the
 *    full column width. The title is removed (it would show up as a tooltip). Any other title is kept.
 * 2. Zoom: every local photo gets `data-fr-zoom="<file name>"`, so ProjectGallery.astro can open it in the
 *    gallery viewer on click (the gallery contains every JPEG of the folder).
 * 3. Caption: if the front matter has `captions: { <file name>: <text> }` for a photo that stands in its own
 *    paragraph, the paragraph becomes <figure class="fr-figure"> with the text as <figcaption> below the photo.
 *    The same captions are shown in the gallery viewer, so one entry describes the photo everywhere.
 * 4. Alt text: a photo without alt text (`![](./foto.jpg)`) gets its caption as alt text, if there is one.
 *
 * Runs before Astro's own `rehype-images` step, which forwards these properties to `getImage()`
 * (`width`, `densities`) and onto the rendered <img> (`data-fr-zoom`, `className`).
 */

const SIZE_TITLE = /^\s*(\d{2,4})\s*px\s*$/i;

interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

const isElement = (node: HastNode, tagName: string) => node.type === 'element' && node.tagName === tagName;
const isWhitespace = (node: HastNode) => node.type === 'text' && !node.value?.trim();

const walk = (node: HastNode, visit: (node: HastNode) => void) => {
  visit(node);
  node.children?.forEach((child) => walk(child, visit));
};

/** Sets size and zoom properties; returns the photo's file name, or undefined if it is not a local image. */
const prepareImage = (img: HastNode, captions: Record<string, unknown>): string | undefined => {
  const properties = img.properties ?? {};
  const { src, title } = properties;
  if (typeof src !== 'string' || /^[a-z]+:|^\//i.test(src)) return undefined; // only local, relative images

  const fileName = decodeURI(src).split('/').pop();
  properties['data-fr-zoom'] = fileName;
  const caption = fileName ? captions[fileName] : undefined;
  if (!properties.alt && typeof caption === 'string') properties.alt = caption;

  const size = typeof title === 'string' ? SIZE_TITLE.exec(title) : null;
  if (size) {
    properties.width = Number(size[1]);
    properties.densities = [1, 2];
    properties.className = ['fr-img-sized'];
    delete properties.title;
  }
  return fileName;
};

export const projectImagesRehypePlugin: RehypePlugin = () => (tree, file) => {
  if (!file.path?.replaceAll('\\', '/').includes('/src/data/projekte/')) return;

  const frontmatter = (file.data.astro?.frontmatter ?? {}) as { captions?: Record<string, unknown> };
  const captions = frontmatter.captions ?? {};

  walk(tree as HastNode, (node) => {
    if (!node.children) return;
    node.children = node.children.map((child) => {
      if (isElement(child, 'img')) {
        prepareImage(child, captions);
        return child;
      }
      // A paragraph that only contains one photo → <figure> with caption (if there is one).
      if (!isElement(child, 'p') || !child.children) return child;
      const content = child.children.filter((c) => !isWhitespace(c));
      if (content.length !== 1 || !isElement(content[0], 'img')) return child;

      const img = content[0];
      const fileName = prepareImage(img, captions);
      const caption = fileName ? captions[fileName] : undefined;
      if (typeof caption !== 'string' || !caption.trim()) return child;

      const width = img.properties?.width;
      return {
        type: 'element',
        tagName: 'figure',
        properties: {
          className: ['fr-figure'],
          ...(typeof width === 'number' ? { style: `max-width: ${width}px` } : {}),
        },
        children: [
          img,
          { type: 'element', tagName: 'figcaption', properties: {}, children: [{ type: 'text', value: caption }] },
        ],
      };
    });
  });
};
