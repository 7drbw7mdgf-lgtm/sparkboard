import { test, expect } from '@playwright/test';

for (const width of [1280, 390]) {
  test(`email sign-in and guest access work at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    const requests = [];
    await page.route('https://*.supabase.co/auth/v1/otp?*', async (route) => {
      requests.push(route.request().postDataJSON());
      await route.fulfill(
        requests.length === 1
          ? { status: 429, json: { code: 'over_email_send_rate_limit', msg: 'Rate limited' } }
          : { json: {} },
      );
    });

    await page.goto('/');
    await page.getByRole('link', { name: 'Sign in', exact: true }).click();
    const title = page.getByRole('heading', { name: 'Sign in to Sparkboard' });
    await expect(title).toBeFocused();
    await expect(title).toBeInViewport();

    const email = page.getByRole('textbox', { name: 'Email address' });
    const send = page.getByRole('button', { name: 'Send sign-in link' });
    await email.fill('first@example.com');
    await send.click();
    await expect(page.locator('#start-feedback')).toContainText('Too many requests');
    await send.click();
    const inbox = page.getByRole('heading', { name: 'Check your inbox' });
    await expect(inbox).toBeFocused();
    await expect(page.locator('#start-sent-to')).toHaveText('first@example.com');

    await page.getByRole('button', { name: 'Resend link' }).click();
    await expect(page.locator('#start-feedback')).toContainText('A fresh sign-in link');
    await page.getByRole('button', { name: 'Change email' }).click();
    await expect(email).toBeFocused();
    await email.fill('second@example.com');
    await send.click();
    await expect(page.locator('#start-sent-to')).toHaveText('second@example.com');
    expect(requests.map((request) => request.email)).toEqual([
      'first@example.com',
      'first@example.com',
      'first@example.com',
      'second@example.com',
    ]);
    expect(requests[0].code_challenge_method).toBe('s256');

    await page.getByRole('button', { name: 'Continue without an account' }).click();
    await expect(page.locator('#canvas')).toBeVisible();
    await page.getByRole('button', { name: 'Sign in to Sparkboard' }).click();
    await expect(title).toBeFocused();
    await expect(title).toBeInViewport();
  });
}

test('an expired email link returns a guest to sign-in and clears callback details', async ({
  page,
}) => {
  await page.addInitScript(() => sessionStorage.setItem('sparkboard.guest-session', 'yes'));
  await page.goto('/#error=access_denied&error_code=otp_expired&error_description=Expired');
  await expect(page.getByRole('heading', { name: 'Sign in to Sparkboard' })).toBeFocused();
  await expect(page.locator('#start-feedback')).toContainText('This sign-in link has expired');
  await expect(page).toHaveURL(new URL('/', page.url()).href);
});

test('an email callback opens the workspace, persists the session and supports sign-out', async ({
  page,
}) => {
  const authUrl = 'https://*.supabase.co/auth/v1/';
  const user = { id: '6df19d25-e335-41c2-a384-b2079ffd1f03', email: 'member@example.com' };
  const token = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const accessToken = [
    token({ alg: 'HS256', typ: 'JWT' }),
    token({ sub: user.id, exp: Math.floor(Date.now() / 1000) + 3600 }),
    'test',
  ].join('.');

  await page.route(authUrl + 'otp?*', (route) => route.fulfill({ json: {} }));
  await page.route(authUrl + 'token?grant_type=pkce', async (route) => {
    expect(route.request().postDataJSON()).toMatchObject({
      auth_code: 'test-code',
      code_verifier: expect.any(String),
    });
    await route.fulfill({
      json: { access_token: accessToken, refresh_token: 'test-refresh', expires_in: 3600, user },
    });
  });
  await page.route(authUrl + 'logout?scope=local', (route) => route.fulfill({ status: 204 }));

  await page.goto('/#start-auth');
  await page.getByRole('textbox', { name: 'Email address' }).fill(user.email);
  await page.getByRole('button', { name: 'Send sign-in link' }).click();
  await expect(page.getByRole('heading', { name: 'Check your inbox' })).toBeFocused();
  await page.goto('/?code=test-code');
  await expect(page).toHaveURL(new URL('/', page.url()).href);
  await expect(page.locator('#canvas')).toBeVisible();

  await page.reload();
  await page.getByRole('button', { name: 'Your account' }).click();
  await expect(page.getByRole('dialog')).toContainText(user.email);
  await page.getByRole('button', { name: 'Sign out of this browser' }).click();
  await expect(page.getByRole('link', { name: 'Sign in', exact: true })).toBeVisible();
  await expect(page.locator('#canvas')).toHaveJSProperty('inert', true);
});
