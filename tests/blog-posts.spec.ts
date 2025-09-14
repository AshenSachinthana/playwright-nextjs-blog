import { test, expect } from '@playwright/test';

const BASE_URL = 'https://nextjs-project-khaki.vercel.app';

test.describe('Blog Post Interactions', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('should display blog posts on homepage', async ({ page }) => {
    const posts = page.locator('.post-container');
    await expect(posts.first()).toBeVisible();

    const postTitle = page.getByRole('heading').first();
    await expect(postTitle).toBeVisible();
  });

  test('should display post images', async ({ page }) => {
    const postImages = page.locator('img[alt]');
    if (await postImages.count() > 0) {
      await expect(postImages.first()).toBeVisible();

      const firstImage = postImages.first();
      const naturalWidth = await firstImage.evaluate((img: HTMLImageElement) => img.naturalWidth);
      expect(naturalWidth).toBeGreaterThan(0);
    }
  });

  test('should navigate to individual blog post', async ({ page }) => {
    const readMoreLinks = page.getByRole('link', { name: 'Read More' });

    if (await readMoreLinks.count() > 0) {
      await readMoreLinks.first().click();

      await expect(page.getByRole('textbox', { name: 'Write Message' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Message Now' })).toBeVisible();
    }
  });

  test('should display post metadata', async ({ page }) => {
    const authorInfo = page.getByText(/admin.*@gmail/);
    if (await authorInfo.count() > 0) {
      await expect(authorInfo.first()).toBeVisible();
    }

    const dateInfo = page.locator('small').first();
    if (await dateInfo.count() > 0) {
      await expect(dateInfo).toBeVisible();
    }
  });

  test('should handle post interactions without login', async ({ page }) => {
    const readMoreLinks = page.getByRole('link', { name: 'Read More' });

    if (await readMoreLinks.count() > 0) {
      await readMoreLinks.first().click();

      const messageInput = page.getByRole('textbox', { name: 'Write Message' });
      if (await messageInput.count() > 0) {
        await messageInput.fill('Test comment');

        page.once('dialog', dialog => {
          expect(dialog.message()).toBeTruthy();
          dialog.dismiss();
        });

        await page.getByRole('button', { name: 'Message Now' }).click();
      }
    }
  });

  test('should display post content properly', async ({ page }) => {
    const posts = page.locator('.post-container');

    if (await posts.count() > 0) {
      const firstPost = posts.first();

      const postTitle = firstPost.locator('h2, h3, h4').first();
      if (await postTitle.count() > 0) {
        await expect(postTitle).toBeVisible();

        const titleText = await postTitle.textContent();
        expect(titleText?.length).toBeGreaterThan(0);
      }
    }
  });

  test('should handle image loading errors gracefully', async ({ page }) => {
    const images = page.locator('img');

    for (let i = 0; i < Math.min(await images.count(), 3); i++) {
      const image = images.nth(i);
      await expect(image).toBeVisible();

      const hasError = await image.evaluate((img: HTMLImageElement) => {
        return img.complete && img.naturalWidth === 0;
      });

      if (hasError) {
        console.log(`Image ${i} failed to load properly`);
      }
    }
  });

  test('should show post excerpt or description', async ({ page }) => {
    const postDescriptions = page.locator('p, div').filter({ hasText: /Read More/ });

    if (await postDescriptions.count() > 0) {
      const firstDescription = postDescriptions.first();
      await expect(firstDescription).toBeVisible();

      const descriptionText = await firstDescription.textContent();
      expect(descriptionText?.length).toBeGreaterThan(0);
    }
  });

  test('should maintain consistent layout across posts', async ({ page }) => {
    const posts = page.locator('.post-container');
    const postCount = await posts.count();

    if (postCount > 1) {
      for (let i = 0; i < Math.min(postCount, 3); i++) {
        const post = posts.nth(i);
        await expect(post).toBeVisible();

        const boundingBox = await post.boundingBox();
        expect(boundingBox?.width).toBeGreaterThan(0);
        expect(boundingBox?.height).toBeGreaterThan(0);
      }
    }
  });

  test('should handle scroll behavior for long content', async ({ page }) => {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

    await page.waitForTimeout(1000);

    const scrollPosition = await page.evaluate(() => window.pageYOffset);
    expect(scrollPosition).toBeGreaterThan(0);

    await page.evaluate(() => window.scrollTo(0, 0));

    await page.waitForTimeout(500);

    const topPosition = await page.evaluate(() => window.pageYOffset);
    expect(topPosition).toBe(0);
  });
});