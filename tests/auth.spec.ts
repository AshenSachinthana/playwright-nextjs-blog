import { test, expect } from '@playwright/test';

const BASE_URL = 'https://nextjs-project-khaki.vercel.app';

test.describe('Authentication', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('should display login and register links', async ({ page }) => {
    await expect(page.getByRole('link', { name: 'Login' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Register' })).toBeVisible();
  });

  test('should navigate to register page', async ({ page }) => {
    await page.getByRole('link', { name: 'Register' }).click();
    await expect(page.getByRole('textbox', { name: 'Enter Name' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Enter Email' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Enter Password' })).toBeVisible();
  });

  test('should show validation for empty registration form', async ({ page }) => {
    await page.getByRole('link', { name: 'Register' }).click();

    page.once('dialog', dialog => {
      expect(dialog.message()).toBeTruthy();
      dialog.dismiss();
    });

    await page.getByRole('button', { name: 'Submit' }).click();
  });

  test('should register new user successfully', async ({ page }) => {
    await page.getByRole('link', { name: 'Register' }).click();

    const timestamp = Date.now();
    await page.getByRole('textbox', { name: 'Enter Name' }).fill(`TestUser${timestamp}`);
    await page.getByRole('textbox', { name: 'Enter Email' }).fill(`test${timestamp}@example.com`);
    await page.getByRole('textbox', { name: 'Enter Password' }).fill('password123');

    page.once('dialog', dialog => {
      console.log(`Registration result: ${dialog.message()}`);
      dialog.accept();
    });

    await page.getByRole('button', { name: 'Submit' }).click();
  });

  test('should show validation for invalid email format', async ({ page }) => {
    await page.getByRole('link', { name: 'Register' }).click();

    await page.getByRole('textbox', { name: 'Enter Name' }).fill('Test User');
    await page.getByRole('textbox', { name: 'Enter Email' }).fill('invalid-email');
    await page.getByRole('textbox', { name: 'Enter Password' }).fill('password123');

    page.once('dialog', dialog => {
      expect(dialog.message()).toBeTruthy();
      dialog.dismiss();
    });

    await page.getByRole('button', { name: 'Submit' }).click();
  });

  test('should login with valid credentials', async ({ page }) => {
    await page.getByRole('link', { name: 'Login' }).click();

    await page.getByRole('textbox', { name: 'Enter Email' }).fill('abc@abc.com');
    await page.getByRole('textbox', { name: 'Enter Password' }).fill('123456');

    page.once('dialog', dialog => {
      console.log(`Login result: ${dialog.message()}`);
      dialog.accept();
    });

    await page.getByRole('button', { name: 'Submit' }).click();

    await expect(page.getByRole('link', { name: 'Post-Blog' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible();
  });

  test('should show error for invalid login credentials', async ({ page }) => {
    await page.getByRole('link', { name: 'Login' }).click();

    await page.getByRole('textbox', { name: 'Enter Email' }).fill('wrong@email.com');
    await page.getByRole('textbox', { name: 'Enter Password' }).fill('wrongpassword');

    page.once('dialog', dialog => {
      expect(dialog.message()).toBeTruthy();
      dialog.dismiss();
    });

    await page.getByRole('button', { name: 'Submit' }).click();
  });

  test('should logout successfully', async ({ page }) => {
    await page.getByRole('link', { name: 'Login' }).click();
    await page.getByRole('textbox', { name: 'Enter Email' }).fill('abc@abc.com');
    await page.getByRole('textbox', { name: 'Enter Password' }).fill('123456');

    page.once('dialog', dialog => {
      dialog.accept();
    });

    await page.getByRole('button', { name: 'Submit' }).click();
    await page.getByRole('button', { name: 'Logout' }).click();

    await expect(page.getByRole('link', { name: 'Login' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Register' })).toBeVisible();
  });
});