import { describe, expect, it } from 'vitest';
import { projectImagesRehypePlugin } from '~/utils/rehype-project-images';

type Node = { type: string; tagName?: string; value?: string; properties?: Record<string, unknown>; children?: Node[] };

const img = (src: string, alt = '', title?: string): Node => ({
  type: 'element',
  tagName: 'img',
  properties: { src, alt, ...(title ? { title } : {}) },
  children: [],
});
const p = (...children: Node[]): Node => ({ type: 'element', tagName: 'p', properties: {}, children });
const text = (value: string): Node => ({ type: 'text', value });

/** Runs the plugin on a tree, as Astro would for src/data/projekte/<folder>/index.md. */
const run = (
  children: Node[],
  captions?: Record<string, string>,
  path = '/repo/src/data/projekte/2026-01-x/index.md'
) => {
  const tree: Node = { type: 'root', children };
  const transform = (projectImagesRehypePlugin as unknown as () => (tree: Node, file: unknown) => void)();
  transform(tree, { path, data: { astro: { frontmatter: { captions } } } });
  return tree.children!;
};

describe('projectImagesRehypePlugin', () => {
  it('marks local photos for the zoom viewer', () => {
    const [para] = run([p(img('./01-rohling.jpg', 'Rohling'))]);
    expect(para.children![0].properties).toMatchObject({ 'data-fr-zoom': '01-rohling.jpg', alt: 'Rohling' });
  });

  it('turns a "500px" title into a sized image and removes the title', () => {
    const [para] = run([p(img('./foto.jpg', 'Foto', '500px'))]);
    const { properties } = para.children![0];
    expect(properties).toMatchObject({ width: 500, densities: [1, 2], className: ['fr-img-sized'] });
    expect(properties).not.toHaveProperty('title');
  });

  it('keeps other titles', () => {
    const [para] = run([p(img('./foto.jpg', 'Foto', 'Ein Tooltip'))]);
    expect(para.children![0].properties).toMatchObject({ title: 'Ein Tooltip' });
    expect(para.children![0].properties).not.toHaveProperty('width');
  });

  it('wraps a photo with a caption in <figure> with <figcaption>, limited to its width', () => {
    const [figure] = run([p(text('\n'), img('./foto.jpg', 'Foto', '400px'), text(' '))], { 'foto.jpg': 'Bildtext' });
    expect(figure.tagName).toBe('figure');
    expect(figure.properties).toEqual({ className: ['fr-figure'], style: 'max-width: 400px' });
    expect(figure.children!.map((c) => c.tagName)).toEqual(['img', 'figcaption']);
    expect(figure.children![1].children).toEqual([{ type: 'text', value: 'Bildtext' }]);
  });

  it('uses the caption as alt text when the photo has none', () => {
    const [figure] = run([p(img('./foto.jpg'))], { 'foto.jpg': 'Bildtext' });
    expect(figure.children![0].properties).toMatchObject({ alt: 'Bildtext' });
  });

  it('leaves paragraphs with text around the photo and photos without caption alone', () => {
    const [mixed, plain] = run([p(text('Siehe '), img('./foto.jpg')), p(img('./ohne.jpg', 'Ohne'))], {
      'foto.jpg': 'Bildtext',
    });
    expect(mixed.tagName).toBe('p');
    expect(plain.tagName).toBe('p');
  });

  it('ignores remote images and files outside src/data/projekte', () => {
    const [remote] = run([p(img('https://example.com/a.jpg', 'A'))]);
    expect(remote.children![0].properties).not.toHaveProperty('data-fr-zoom');
    const [other] = run([p(img('./a.jpg', 'A'))], {}, '/repo/src/data/post/a.md');
    expect(other.children![0].properties).not.toHaveProperty('data-fr-zoom');
  });
});
