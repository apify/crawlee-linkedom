import http from 'node:http';
import type { AddressInfo } from 'node:net';

import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';

import { LinkeDOMCrawler, MemoryStorageBackend, serviceLocator } from '../src/index.js';

const router = new Map<string, http.RequestListener>();
router.set('/', (_req, res) => {
    res.setHeader('content-type', 'text/html; charset=utf-8');
    res.end(
        `<!DOCTYPE html><html><head><title>Example Domain</title></head><body><p>Hello, world!</p><p>Second</p></body></html>`,
    );
});
router.set('/sitemap.xml', (_req, res) => {
    res.setHeader('content-type', 'application/xml');
    res.end(`<?xml version="1.0"?><urlset><url><loc>https://example.com/a</loc></url></urlset>`);
});

for (const depth of [0, 1, 2]) {
    router.set(`/depth-${depth}`, (_req, res) => {
        res.setHeader('content-type', 'text/html; charset=utf-8');
        res.end(
            `<!DOCTYPE html><html><head><title>Depth ${depth}</title></head><body><a href="/depth-${depth + 1}">link</a></body></html>`,
        );
    });
}

let server: http.Server;
let url: string;

beforeAll(async () => {
    server = http.createServer((request, response) => {
        try {
            const requestUrl = new URL(request.url!, 'http://localhost');
            router.get(requestUrl.pathname)!(request, response);
        } catch {
            response.destroy();
        }
    });

    await new Promise<void>((resolve) =>
        server.listen(() => {
            url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
            resolve();
        }),
    );
});

afterAll(async () => {
    await new Promise((resolve) => server.close(resolve));
});

beforeEach(() => {
    serviceLocator.reset();
    serviceLocator.setStorageBackend(new MemoryStorageBackend());
});

test('exposes the parsed window and document', async () => {
    const results: string[] = [];

    const crawler = new LinkeDOMCrawler({
        maxRequestRetries: 0,
        requestHandler: ({ window, document, body }) => {
            results.push(window.document.title, document.querySelector('p')!.textContent!);
            expect(body).toContain('<title>Example Domain</title>');
        },
    });

    await crawler.run([url]);

    expect(results).toStrictEqual(['Example Domain', 'Hello, world!']);
});

test('querySelectorAll and querySelectorOne return DOM nodes', async () => {
    const results: unknown[] = [];

    const crawler = new LinkeDOMCrawler({
        maxRequestRetries: 0,
        requestHandler: async ({ querySelectorAll, querySelectorOne, parseWithCheerio }) => {
            const paragraphs = await querySelectorAll('p');
            results.push(Array.from(paragraphs, (p) => p.textContent));
            results.push((await querySelectorOne('title')).textContent);
            results.push((await parseWithCheerio())('p').last().text());
        },
    });

    await crawler.run([url]);

    expect(results).toStrictEqual([['Hello, world!', 'Second'], 'Example Domain', 'Second']);
});

test('parses XML responses', async () => {
    const locs: string[] = [];

    const crawler = new LinkeDOMCrawler({
        maxRequestRetries: 0,
        requestHandler: ({ document }) => {
            locs.push(...Array.from(document.querySelectorAll('loc'), (loc) => loc.textContent!));
        },
    });

    await crawler.run([`${url}/sitemap.xml`]);

    expect(locs).toStrictEqual(['https://example.com/a']);
});

test('enqueueLinks respects maxCrawlDepth', async () => {
    const titles: string[] = [];

    const crawler = new LinkeDOMCrawler({
        maxCrawlDepth: 1,
        maxRequestsPerCrawl: 10, // to avoid accidental runaway
        requestHandler: async ({ document, enqueueLinks }) => {
            titles.push(document.title);
            await enqueueLinks();
        },
    });

    await crawler.run([`${url}/depth-0`]);

    expect(titles).toEqual(['Depth 0', 'Depth 1']);
});

test('parsed members throw with skipNavigation', async () => {
    const errors: string[] = [];
    const failed: string[] = [];

    const crawler = new LinkeDOMCrawler({
        maxRequestRetries: 0,
        failedRequestHandler: ({ request }, error) => {
            failed.push(`${request.url}: ${error.message}`);
        },
        requestHandler: (context) => {
            try {
                void context.window;
            } catch (error) {
                errors.push((error as Error).message);
            }
        },
    });

    await crawler.run([{ url, skipNavigation: true }]);

    expect(failed).toStrictEqual([]);
    expect(errors).toStrictEqual(['The `window` property is not available - `skipNavigation` was used']);
});
