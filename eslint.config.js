import eslintConfig from '@open-wc/eslint-config';
import eslintConfigPrettier from 'eslint-config-prettier';

export default [
	...eslintConfig,
	eslintConfigPrettier,
	{
		files: ['scripts/**/*.js', 'share-card/*.mjs'],
		rules: {
			'import-x/no-extraneous-dependencies': [
				'error',
				{ devDependencies: true },
			],
		},
	},
	{
		files: ['demo/code-examples.js'],
		rules: {
			'import-x/no-unresolved': ['error', { ignore: ['^https://'] }],
		},
	},
	{
		ignores: [
			'node_modules/**',
			'coverage/**',
			'test-results/**',
			'playwright-report/**',
			'**/*.ts',
			'**/*.html',
			'_site/**',
		],
	},
];
