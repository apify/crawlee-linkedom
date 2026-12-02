import { defineConfig } from '@apify/oxlint-config';

// Mirrors the crawlee monorepo's config, minus its monorepo-only plugin and overrides.
export default defineConfig({
    ignorePatterns: ['**/node_modules', '**/dist', '**/*.d.ts'],
    rules: {
        'import/extensions': ['error', 'always', { ignorePackages: true, checkTypeImports: true }],
        'no-undef': 'off',
        'no-console': 'off',
        'no-throw-literal': 'error',
        eqeqeq: ['error', 'smart'],
        yoda: 'error',
        'no-underscore-dangle': ['error', { enforceInClassFields: true, enforceInMethodNames: true }],

        'typescript/consistent-type-imports': ['error', { disallowTypeAnnotations: false }],
        'typescript/consistent-type-definitions': ['error', 'interface'],
        'typescript/no-explicit-any': 'off',
        'typescript/ban-ts-comment': 'off',
        'typescript/no-unused-vars': 'off',
        'typescript/no-empty-function': 'off',
        'typescript/no-empty-object-type': 'off',
        'typescript/no-empty-interface': 'off',
        'typescript/no-inferrable-types': 'off',
        'typescript/consistent-type-assertions': 'error',
        'typescript/only-throw-error': 'error',
        'typescript/no-deprecated': 'warn',
        'typescript/prefer-find': 'error',
        'typescript/prefer-string-starts-ends-with': 'error',
        'typescript/no-duplicate-type-constituents': 'error',
        'typescript/consistent-type-exports': 'error',
        'typescript/prefer-optional-chain': 'error',
        'typescript/prefer-regexp-exec': 'error',
        'typescript/no-misused-promises': ['error', { checksVoidReturn: { arguments: false } }],
        'typescript/no-unnecessary-template-expression': 'error',
        'typescript/no-unnecessary-boolean-literal-compare': 'error',
        'typescript/return-await': 'off',
        'typescript/use-unknown-in-catch-callback-variable': 'off',
        'typescript/no-unnecessary-condition': 'off',
        'typescript/no-confusing-void-expression': 'off',
        'typescript/switch-exhaustiveness-check': 'off',
        'typescript/no-unnecessary-type-assertion': 'off',
        'typescript/no-unsafe-type-assertion': 'off',
        'typescript/promise-function-async': 'off',
        'typescript/require-await': 'off',
        'typescript/strict-void-return': 'off',
        'typescript/prefer-readonly-parameter-types': 'off',
        'typescript/no-use-before-define': 'off',

        'import/no-duplicates': 'error',
        'import/no-default-export': 'off',

        'unicorn/filename-case': ['error', { case: 'kebabCase' }],

        'prefer-destructuring': 'off',
    },
    overrides: [
        {
            files: ['test/**/*'],
            rules: {
                'typescript/consistent-type-imports': 'off',
                'typescript/no-floating-promises': 'off',
                'typescript/no-deprecated': 'off',
                'no-empty': 'off',
                'vitest/no-conditional-expect': 'off',
            },
        },
    ],
});
