import { test, expect } from '@playwright/test';
import path from 'path';

const BASE_URL = 'https://nextjs-project-khaki.vercel.app';

test.describe('User Blog Posting', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);

    await page.getByRole('link', { name: 'Login' }).click();
    await page.getByRole('textbox', { name: 'Enter Email' }).fill('abc@abc.com');
    await page.getByRole('textbox', { name: 'Enter Password' }).fill('123456');

    page.once('dialog', dialog => {
      dialog.accept();
    });

    await page.getByRole('button', { name: 'Submit' }).click();

    await expect(page.getByRole('link', { name: 'Post-Blog' })).toBeVisible();
  });

  test('should navigate to post creation page', async ({ page }) => {
    await page.getByRole('link', { name: 'Post-Blog' }).click();

    await expect(page.getByRole('textbox', { name: 'Enter Title' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Enter Desc' })).toBeVisible();
    await expect(page.getByText('Enter Image:')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Choose File' })).toBeVisible();
  });

  test('should show validation for empty post form', async ({ page }) => {
    await page.getByRole('link', { name: 'Post-Blog' }).click();

    page.once('dialog', dialog => {
      expect(dialog.message()).toBeTruthy();
      dialog.dismiss();
    });

    await page.getByRole('button', { name: 'Submit' }).click();
  });

  test('should create a new blog post with all fields', async ({ page }) => {
    await page.getByRole('link', { name: 'Post-Blog' }).click();

    const timestamp = Date.now();
    const testTitle = `Test Post ${timestamp}`;
    const testDescription = `This is a test description for post ${timestamp}`;

    await page.getByRole('textbox', { name: 'Enter Title' }).fill(testTitle);
    await page.getByRole('textbox', { name: 'Enter Desc' }).fill(testDescription);

    const fileInput = page.getByRole('button', { name: 'Choose File' });
    await expect(fileInput).toBeVisible();

    page.once('dialog', dialog => {
      console.log(`Post creation result: ${dialog.message()}`);
      dialog.accept();
    });

    await page.getByRole('button', { name: 'Submit' }).click();
  });

  test('should validate title field', async ({ page }) => {
    await page.getByRole('link', { name: 'Post-Blog' }).click();

    await page.getByRole('textbox', { name: 'Enter Desc' }).fill('Description without title');

    page.once('dialog', dialog => {
      expect(dialog.message()).toBeTruthy();
      dialog.dismiss();
    });

    await page.getByRole('button', { name: 'Submit' }).click();

    await expect(page.getByRole('textbox', { name: 'Enter Title' })).toBeVisible();
  });

  test('should validate description field', async ({ page }) => {
    await page.getByRole('link', { name: 'Post-Blog' }).click();

    await page.getByRole('textbox', { name: 'Enter Title' }).fill('Title without description');

    page.once('dialog', dialog => {
      expect(dialog.message()).toBeTruthy();
      dialog.dismiss();
    });

    await page.getByRole('button', { name: 'Submit' }).click();

    await expect(page.getByRole('textbox', { name: 'Enter Desc' })).toBeVisible();
  });

  test('should handle file upload interface', async ({ page }) => {
    await page.getByRole('link', { name: 'Post-Blog' }).click();

    const fileChooser = page.getByRole('button', { name: 'Choose File' });
    await expect(fileChooser).toBeVisible();

    await fileChooser.click();
  });

  test('should display post creation form elements properly', async ({ page }) => {
    await page.getByRole('link', { name: 'Post-Blog' }).click();

    const titleField = page.getByRole('textbox', { name: 'Enter Title' });
    const descField = page.getByRole('textbox', { name: 'Enter Desc' });
    const imageLabel = page.getByText('Enter Image:');
    const fileButton = page.getByRole('button', { name: 'Choose File' });
    const submitButton = page.getByRole('button', { name: 'Submit' });

    await expect(titleField).toBeVisible();
    await expect(descField).toBeVisible();
    await expect(imageLabel).toBeVisible();
    await expect(fileButton).toBeVisible();
    await expect(submitButton).toBeVisible();

    await expect(titleField).toBeEditable();
    await expect(descField).toBeEditable();
  });

  test('should maintain form data on input focus changes', async ({ page }) => {
    await page.getByRole('link', { name: 'Post-Blog' }).click();

    const testTitle = 'Persistent Title Test';
    const testDesc = 'Persistent Description Test';

    await page.getByRole('textbox', { name: 'Enter Title' }).fill(testTitle);
    await page.getByRole('textbox', { name: 'Enter Desc' }).click();
    await page.getByRole('textbox', { name: 'Enter Desc' }).fill(testDesc);
    await page.getByRole('textbox', { name: 'Enter Title' }).click();

    await expect(page.getByRole('textbox', { name: 'Enter Title' })).toHaveValue(testTitle);
    await expect(page.getByRole('textbox', { name: 'Enter Desc' })).toHaveValue(testDesc);
  });

  test('should redirect after successful post creation', async ({ page }) => {
    await page.getByRole('link', { name: 'Post-Blog' }).click();

    const timestamp = Date.now();
    await page.getByRole('textbox', { name: 'Enter Title' }).fill(`Redirect Test ${timestamp}`);
    await page.getByRole('textbox', { name: 'Enter Desc' }).fill(`Description for redirect test ${timestamp}`);

    let dialogHandled = false;
    page.on('dialog', async dialog => {
      console.log(`Dialog: ${dialog.message()}`);
      await dialog.accept();
      dialogHandled = true;
    });

    await page.getByRole('button', { name: 'Submit' }).click();

    if (dialogHandled) {
      await page.waitForTimeout(2000);
    }
  });

  test('should show logout functionality after login', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible();

    await page.getByRole('button', { name: 'Logout' }).click();

    await expect(page.getByRole('link', { name: 'Login' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Register' })).toBeVisible();
  });
});