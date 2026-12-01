import { describe, expect, it } from 'vitest';
import { storyImageNames } from '~/utils/story-images';

describe('storyImageNames', () => {
  it('returns local photos in order of appearance', () => {
    const body = "Text\n\n![Rohling](./02-rohling.jpg)\n\nMehr\n\n![](./01-detail.jpg '500px')\n";
    expect(storyImageNames(body)).toEqual(['02-rohling.jpg', '01-detail.jpg']);
  });

  it('ignores remote URLs, absolute paths and photos inside HTML comments', () => {
    const body = [
      '<!-- Fotos im Text: ![Beschreibung](./01-rohling.jpg) -->',
      '![Logo](https://example.com/logo.jpg)',
      '![Icon](/favicon.png)',
      '![Steg](./IMG_3669.jpeg)',
    ].join('\n\n');
    expect(storyImageNames(body)).toEqual(['IMG_3669.jpeg']);
  });

  it('decodes URL-encoded file names and handles angle-bracket destinations', () => {
    expect(storyImageNames('![a](./mein%20foto.jpg) ![b](<./zweites foto.jpg>)')).toEqual([
      'mein foto.jpg',
      'zweites foto.jpg',
    ]);
  });

  it('returns an empty list for an empty or missing body', () => {
    expect(storyImageNames()).toEqual([]);
    expect(storyImageNames('Nur Text.')).toEqual([]);
  });
});
