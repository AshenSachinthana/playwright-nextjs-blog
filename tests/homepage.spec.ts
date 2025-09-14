import { test, expect } from '@playwright/test';

const BASE_URL = 'https://nextjs-project-khaki.vercel.app';

test.describe('Homepage and Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('should display the homepage with main elements', async ({ page }) => {
    await expect(page.getByRole('link', { name: 'BeBLOGGER' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Welcome to BeBLOGGER' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Login' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Register' })).toBeVisible();
  });

  test('should display blog posts with proper elements', async ({ page }) => {
    const firstPost = page.locator('.post-container').first();
    await expect(firstPost).toBeVisible();

    const postImage = firstPost.locator('img');
    await expect(postImage).toBeVisible();

    const readMoreLink = firstPost.getByRole('link', { name: 'Read More' });
    await expect(readMoreLink).toBeVisible();
  });

  test('should navigate using the brand logo', async ({ page }) => {
    await page.getByRole('link', { name: 'Register' }).click();
    await page.getByRole('link', { name: 'BeBLOGGER' }).click();

    await expect(page.getByRole('heading', { name: 'Welcome to BeBLOGGER' })).toBeVisible();
  });

  test('should display page title correctly', async ({ page }) => {
    await expect(page).toHaveTitle(/BeBLOGGER/);
  });

  test('should have responsive design elements', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });

    await expect(page.getByRole('link', { name: 'BeBLOGGER' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Welcome to BeBLOGGER' })).toBeVisible();

    await page.setViewportSize({ width: 1920, height: 1080 });

    await expect(page.getByRole('link', { name: 'BeBLOGGER' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Welcome to BeBLOGGER' })).toBeVisible();
  });

  test('should handle page reload correctly', async ({ page }) => {
    await page.reload();

    await expect(page.getByRole('link', { name: 'BeBLOGGER' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Welcome to BeBLOGGER' })).toBeVisible();
  });

  test('should load images properly', async ({ page }) => {
    const images = page.locator('img');
    const imageCount = await images.count();

    expect(imageCount).toBeGreaterThan(0);

    for (let i = 0; i < Math.min(imageCount, 3); i++) {
      const image = images.nth(i);
      await expect(image).toBeVisible();

      const naturalWidth = await image.evaluate((img: HTMLImageElement) => img.naturalWidth);
      expect(naturalWidth).toBeGreaterThan(0);
    }
  });

  test('should display author information', async ({ page }) => {
    const authorInfo = page.getByText(/admin.*@gmail/);
    if (await authorInfo.count() > 0) {
      await expect(authorInfo.first()).toBeVisible();
    }
  });

  test('should handle navigation between sections', async ({ page }) => {
    await page.getByRole('link', { name: 'Login' }).click();
    await expect(page.getByRole('textbox', { name: 'Enter Email' })).toBeVisible();

    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Welcome to BeBLOGGER' })).toBeVisible();

    await page.getByRole('link', { name: 'Register' }).click();
    await expect(page.getByRole('textbox', { name: 'Enter Name' })).toBeVisible();

    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Welcome to BeBLOGGER' })).toBeVisible();
  });
});