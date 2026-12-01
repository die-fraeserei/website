/**
 * File names of the local photos used in a Markdown story, in order of appearance:
 * `![…](./01-rohling.jpg '500px')` → `01-rohling.jpg`. Photos inside HTML comments (template hints), remote URLs and
 * absolute paths are ignored. Pure function (no Astro imports), so it can be unit-tested.
 */
export const storyImageNames = (body = ''): string[] =>
  [...body.replace(/<!--[\s\S]*?-->/g, '').matchAll(/!\[[^\]]*\]\(\s*(?:<([^>]+)>|([^)\s]+))/g)]
    .map((match) => match[1] ?? match[2])
    .filter((src) => !/^[a-z]+:|^\//i.test(src)) // only local, relative images
    .map((src) => decodeURI(src).split('/').pop() ?? '');
