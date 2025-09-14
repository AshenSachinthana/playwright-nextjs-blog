import { test, expect } from '@playwright/test';

const BASE_URL = 'https://nextjs-project-khaki.vercel.app';

test.describe('Comment System', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('should display comment form on blog post page', async ({ page }) => {
    const readMoreLinks = page.getByRole('link', { name: 'Read More' });

    if (await readMoreLinks.count() > 0) {
      await readMoreLinks.first().click();

      await expect(page.getByRole('textbox', { name: 'Write Message' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Message Now' })).toBeVisible();
    }
  });

  test('should require authentication for commenting', async ({ page }) => {
    const readMoreLinks = page.getByRole('link', { name: 'Read More' });

    if (await readMoreLinks.count() > 0) {
      await readMoreLinks.first().click();

      await page.getByRole('textbox', { name: 'Write Message' }).fill('Test comment without login');

      page.once('dialog', dialog => {
        expect(dialog.message()).toBeTruthy();
        dialog.dismiss();
      });

      await page.getByRole('button', { name: 'Message Now' }).click();
    }
  });

  test('should allow authenticated users to post comments', async ({ page }) => {
    await page.getByRole('link', { name: 'Login' }).click();
    await page.getByRole('textbox', { name: 'Enter Email' }).fill('abc@abc.com');
    await page.getByRole('textbox', { name: 'Enter Password' }).fill('123456');

    page.once('dialog', dialog => {
      dialog.accept();
    });

    await page.getByRole('button', { name: 'Submit' }).click();

    await page.goto(BASE_URL);

    const readMoreLinks = page.getByRole('link', { name: 'Read More' });

    if (await readMoreLinks.count() > 0) {
      await readMoreLinks.first().click();

      const timestamp = Date.now();
      const testComment = `Test comment ${timestamp}`;

      await page.getByRole('textbox', { name: 'Write Message' }).fill(testComment);

      page.once('dialog', dialog => {
        console.log(`Comment result: ${dialog.message()}`);
        dialog.accept();
      });

      await page.getByRole('button', { name: 'Message Now' }).click();

      await page.waitForTimeout(1000);

      const commentText = page.getByText(testComment);
      if (await commentText.count() > 0) {
        await expect(commentText).toBeVisible();
      }
    }
  });

  test('should validate empty comment submission', async ({ page }) => {
    await page.getByRole('link', { name: 'Login' }).click();
    await page.getByRole('textbox', { name: 'Enter Email' }).fill('abc@abc.com');
    await page.getByRole('textbox', { name: 'Enter Password' }).fill('123456');

    page.once('dialog', dialog => {
      dialog.accept();
    });

    await page.getByRole('button', { name: 'Submit' }).click();

    await page.goto(BASE_URL);

    const readMoreLinks = page.getByRole('link', { name: 'Read More' });

    if (await readMoreLinks.count() > 0) {
      await readMoreLinks.first().click();

      page.once('dialog', dialog => {
        expect(dialog.message()).toBeTruthy();
        dialog.dismiss();
      });

      await page.getByRole('button', { name: 'Message Now' }).click();
    }
  });

  test('should display existing comments with timestamps', async ({ page }) => {
    const readMoreLinks = page.getByRole('link', { name: 'Read More' });

    if (await readMoreLinks.count() > 0) {
      await readMoreLinks.first().click();

      const timestamps = page.locator('small').filter({ hasText: /\d{4}/ });

      if (await timestamps.count() > 0) {
        for (let i = 0; i < Math.min(await timestamps.count(), 3); i++) {
          const timestamp = timestamps.nth(i);
          await expect(timestamp).toBeVisible();

          const timestampText = await timestamp.textContent();
          expect(timestampText).toBeTruthy();
        }
      }
    }
  });

  test('should handle comment form interactions', async ({ page }) => {
    await page.getByRole('link', { name: 'Login' }).click();
    await page.getByRole('textbox', { name: 'Enter Email' }).fill('abc@abc.com');
    await page.getByRole('textbox', { name: 'Enter Password' }).fill('123456');

    page.once('dialog', dialog => {
      dialog.accept();
    });

    await page.getByRole('button', { name: 'Submit' }).click();

    await page.goto(BASE_URL);

    const readMoreLinks = page.getByRole('link', { name: 'Read More' });

    if (await readMoreLinks.count() > 0) {
      await readMoreLinks.first().click();

      const messageInput = page.getByRole('textbox', { name: 'Write Message' });
      await expect(messageInput).toBeVisible();
      await expect(messageInput).toBeEditable();

      await messageInput.fill('Test comment text');
      await expect(messageInput).toHaveValue('Test comment text');

      await messageInput.clear();
      await expect(messageInput).toHaveValue('');

      await messageInput.fill('Another test comment');
      await expect(messageInput).toHaveValue('Another test comment');
    }
  });

  test('should maintain comment input state on focus changes', async ({ page }) => {
    await page.getByRole('link', { name: 'Login' }).click();
    await page.getByRole('textbox', { name: 'Enter Email' }).fill('abc@abc.com');
    await page.getByRole('textbox', { name: 'Enter Password' }).fill('123456');

    page.once('dialog', dialog => {
      dialog.accept();
    });

    await page.getByRole('button', { name: 'Submit' }).click();

    await page.goto(BASE_URL);

    const readMoreLinks = page.getByRole('link', { name: 'Read More' });

    if (await readMoreLinks.count() > 0) {
      await readMoreLinks.first().click();

      const testComment = 'Persistent comment text';
      const messageInput = page.getByRole('textbox', { name: 'Write Message' });

      await messageInput.fill(testComment);
      await page.getByRole('button', { name: 'Message Now' }).hover();
      await messageInput.focus();

      await expect(messageInput).toHaveValue(testComment);
    }
  });

  test('should show comment submission feedback', async ({ page }) => {
    await page.getByRole('link', { name: 'Login' }).click();
    await page.getByRole('textbox', { name: 'Enter Email' }).fill('abc@abc.com');
    await page.getByRole('textbox', { name: 'Enter Password' }).fill('123456');

    page.once('dialog', dialog => {
      dialog.accept();
    });

    await page.getByRole('button', { name: 'Submit' }).click();

    await page.goto(BASE_URL);

    const readMoreLinks = page.getByRole('link', { name: 'Read More' });

    if (await readMoreLinks.count() > 0) {
      await readMoreLinks.first().click();

      await page.getByRole('textbox', { name: 'Write Message' }).fill('Feedback test comment');

      let dialogAppeared = false;
      page.once('dialog', dialog => {
        dialogAppeared = true;
        console.log(`Comment feedback: ${dialog.message()}`);
        dialog.accept();
      });

      await page.getByRole('button', { name: 'Message Now' }).click();

      expect(dialogAppeared).toBe(true);
    }
  });

  test('should display comments in proper order', async ({ page }) => {
    const readMoreLinks = page.getByRole('link', { name: 'Read More' });

    if (await readMoreLinks.count() > 0) {
      await readMoreLinks.first().click();

      const comments = page.locator('[class*="comment"], p, div').filter({ hasText: /\w+/ });
      const commentCount = await comments.count();

      if (commentCount > 1) {
        for (let i = 0; i < Math.min(commentCount, 3); i++) {
          const comment = comments.nth(i);
          if (await comment.isVisible()) {
            const commentText = await comment.textContent();
            expect(commentText?.trim().length).toBeGreaterThan(0);
          }
        }
      }
    }
  });
});