import type { RehypePlugin } from '@astrojs/markdown-remark';

/**
 * Rehype plugin for photos in the Markdown story of a project (src/data/projekte/<folder>/index.md).
 *
 * 1. Size: the image title sets a display width in px, e.g.
 *      ![Halterung für 6 Stege](./IMG_3669.jpeg "500px")
 *    Astro then generates the photo at that width (plus a 2× version for high-density screens) instead of the
 *    full column width. The title is removed (it would show up as a tooltip). Any other title is kept.
 * 2. Zoom: every local photo gets `data-fr-zoom="<file name>"`, so ProjectGallery.astro can open it in the
 *    gallery viewer on click (the gallery contains every JPEG of the folder).
 *
 * Runs before Astro's own `rehype-images` step, which forwards these properties to `getImage()`
 * (`width`, `densities`) and onto the rendered <img> (`data-fr-zoom`, `className`).
 */

const SIZE_TITLE = /^\s*(\d{2,4})\s*px\s*$/i;

interface HastNode {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

const walk = (node: HastNode, visit: (node: HastNode) => void) => {
  visit(node);
  node.children?.forEach((child) => walk(child, visit));
};

export const projectImagesRehypePlugin: RehypePlugin = () => (tree, file) => {
  if (!file.path?.replaceAll('\\', '/').includes('/src/data/projekte/')) return;

  walk(tree as HastNode, (node) => {
    if (node.type !== 'element' || node.tagName !== 'img' || !node.properties) return;
    const { src, title } = node.properties;
    if (typeof src !== 'string' || /^[a-z]+:|^\//i.test(src)) return; // only local, relative images

    node.properties['data-fr-zoom'] = decodeURI(src).split('/').pop();

    const size = typeof title === 'string' ? SIZE_TITLE.exec(title) : null;
    if (size) {
      node.properties.width = Number(size[1]);
      node.properties.densities = [1, 2];
      node.properties.className = ['fr-img-sized'];
      delete node.properties.title;
    }
  });
};
