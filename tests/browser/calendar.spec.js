import { test, expect } from '@playwright/test';

test('the week grid lines up with the hour axis and schedules an afternoon task', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1093, height: 769 });
  await page.goto('/sai/');
  const sidebar = page.getByRole('navigation', { name: 'Benchline navigation' });
  await sidebar.getByRole('button', { name: 'Calendar' }).click();
  await page.getByRole('combobox', { name: 'Calendar time view' }).selectOption('week');

  const hours = page.locator('.benchline-calendar-hours');
  const axis = hours.locator(':scope > div').first();
  const grid = hours.locator(':scope > div').nth(1);
  const gridRows = grid.locator(':scope > div').first().locator(':scope > div');
  const afternoon = axis.getByText('1 PM', { exact: true });
  await afternoon.scrollIntoViewIfNeeded();
  const hourHeight = (await afternoon.locator('..').boundingBox()).height;
  expect((await grid.boundingBox()).height).toBe(24 * hourHeight);
  expect((await gridRows.nth(13).boundingBox()).height).toBe(hourHeight);

  const monday = await page.locator('.benchline-calendar-day-heading').first().boundingBox();
  const row = await gridRows.nth(13).boundingBox();
  const x = monday.x + monday.width / 2;
  await page.mouse.move(x, row.y + 2);
  await page.mouse.down();
  await page.mouse.move(x, row.y + hourHeight * 1.5 + 2, { steps: 8 });
  await page.mouse.up();

  const task = page.locator('.benchline-calendar-timed-event').filter({ hasText: '13:00 - 14:30' });
  await expect(task).toContainText('New task 1:00 PM');
});
