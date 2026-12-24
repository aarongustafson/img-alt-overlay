import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('shows one complete unpkg overlay with its declared image asset', () => {
	const catalog = JSON.parse(readFileSync('examples/catalog.json', 'utf8'));
	const example = catalog.examples.find(
		({ id }) => id === 'load-the-registration-entry-point',
	);
	const snippet = document.createElement('template');
	snippet.innerHTML = example.sources.map(({ code }) => code).join('\n');
	expect(snippet.content.querySelectorAll('img-alt-overlay')).toHaveLength(1);
	expect(snippet.content.querySelector('img').getAttribute('src')).toBe(
		'../examples/assets/bicycle.svg',
	);
	expect(snippet.content.querySelector('script').getAttribute('src')).toBe(
		'https://unpkg.com/@aarongustafson/img-alt-overlay@latest/define.js?module',
	);
});

it('links to the component CDN demo even when descriptions appear on another site', () => {
	const catalog = JSON.parse(readFileSync('examples/catalog.json', 'utf8'));
	const example = catalog.examples.find(
		({ id }) => id === 'loading-failure-and-long-descriptions',
	);
	const description = document.createElement('template');
	description.innerHTML = example.description;
	const href = description.content.querySelector('a').getAttribute('href');
	expect(new URL(href, 'https://storybook.example/iframe.html').href).toBe(
		'https://aarongustafson.github.io/img-alt-overlay/demo/esm.html',
	);
	const native = document.createElement('template');
	native.innerHTML = readFileSync('demo/index.html', 'utf8');
	expect(
		[...native.content.querySelectorAll('a')]
			.find((link) => link.textContent === 'versioned CDN example')
			.getAttribute('href'),
	).toBe(href);
});

it('publishes the full image walkthrough with responsive assets, translations and useful failure states', () => {
	const catalog = JSON.parse(readFileSync('examples/catalog.json', 'utf8'));
	expect(catalog.examples.map(({ id }) => id)).toEqual([
		'start-with-an-image',
		'translate-the-controls-fr-example',
		'translate-the-controls-ar-example',
		'keep-responsive-images-and-links',
		'theme-the-overlay-example',
		'inset-example',
		'site-style-example',
		'slide-up-example',
		'leave-decorative-images-alone',
		'loading-failure-and-long-descriptions',
		'import-and-register-the-class',
		'load-the-registration-entry-point',
	]);
	expect(
		catalog.examples.filter(({ storybook }) => storybook !== false),
	).toHaveLength(10);
	expect(catalog.assets).toEqual([
		{ file: 'media/bicycle.svg', output: 'examples/assets/bicycle.svg' },
	]);
	expect(readFileSync('examples/assets/bicycle.svg')).toEqual(
		readFileSync('examples/media/bicycle.svg'),
	);
	const get = (id) => catalog.examples.find((example) => example.id === id);
	for (const [id, lang, wording] of [
		['translate-the-controls-fr-example', 'fr', 'Voir le texte alternatif'],
		['translate-the-controls-ar-example', 'ar', 'عرض النص البديل'],
	]) {
		const example = get(id);
		expect(example.lang).toBe(lang);
		expect(example.html).toContain(wording);
		expect(example.html).not.toMatch(/\blang=/);
	}
	const linked = document.createElement('template');
	linked.innerHTML = get('keep-responsive-images-and-links').html;
	for (const [selector, attribute] of [
		['a', 'href'],
		['source', 'srcset'],
		['img', 'src'],
	])
		expect(
			linked.content.querySelector(selector).getAttribute(attribute),
		).toBe('../examples/assets/bicycle.svg');
	expect(linked.content.querySelector('source').media).toBe(
		'(min-width: 40em)',
	);
	expect(get('leave-decorative-images-alone').html).toContain('alt=""');
	expect(get('leave-decorative-images-alone').html).toContain('id="missing"');
	expect(get('leave-decorative-images-alone').sources[0].code).not.toContain(
		'id="missing"',
	);
	expect(get('loading-failure-and-long-descriptions').html).toContain(
		'missing-image.svg',
	);
	expect(get('loading-failure-and-long-descriptions').html).toContain(
		'The front wheel points slightly',
	);
	expect(get('slide-up-example').styles).toContain(
		'prefers-reduced-motion: no-preference',
	);
	const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
	for (const file of ['examples/catalog.json', 'examples/assets/bicycle.svg'])
		expect(pkg.files).toContain(file);
	expect(pkg.exports['./examples/catalog.json']).toBe(
		'./examples/catalog.json',
	);
});
