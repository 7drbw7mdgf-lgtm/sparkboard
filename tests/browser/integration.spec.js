import { test, expect } from '@playwright/test';

test('workspace links skip the landing page before Sparkboard loads', async ({ page }) => {
  await page.goto('/?workspace=1');
  await page.waitForFunction(async () => (await import('/src/state.js')).state.ready);
  const boardId = await page.evaluate(async () => (await import('/src/state.js')).state.board.id);

  for (const search of ['workspace=1&', '']) {
    let resume;
    const held = new Promise((resolve) => (resume = resolve));
    await page.route('**/app.js', async (route) => {
      await held;
      await route.continue();
    });
    try {
      await page.goto('/?' + search + 'board=' + boardId, { waitUntil: 'commit' });
      await expect(page.getByText('Opening board…', { exact: true })).toBeVisible();
      await expect(page.locator('#start-screen')).toBeHidden();
    } finally {
      resume();
    }
    await expect(page.getByText('Opening board…', { exact: true })).toBeHidden();
    await expect(page.locator('#start-screen')).toBeHidden();
    await expect(page.locator('#canvas')).toBeVisible();
    await page.unroute('**/app.js');
  }
});

for (const compact of [false, true]) {
  test(`Benchline returns to the board that launched it (${compact ? 'phone' : 'desktop'})`, async ({
    page,
    context,
  }) => {
    if (compact) await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/?workspace=1');
    await page.waitForFunction(async () => (await import('/src/state.js')).state.ready);
    const getBoardId = () => import('/src/state.js').then(({ state }) => state.board?.id);
    const origin = await page.evaluate(getBoardId);
    await page.getByRole('link', { name: 'Open Benchline project planner' }).click();
    const back = page.getByRole('link', { name: 'Back to Sparkboard' });
    await expect(back).toHaveAttribute('href', '/?workspace=1&board=' + origin);

    const otherTab = await context.newPage();
    await otherTab.goto('/?workspace=1');
    await otherTab.waitForFunction(async () => (await import('/src/state.js')).state.ready);
    await otherTab.evaluate(async () => (await import('/src/boards.js')).createBoard());
    expect(await otherTab.evaluate(getBoardId)).not.toBe(origin);
    if (!compact) await otherTab.evaluate(() => localStorage.setItem('sparkboard.open-tabs', '[]'));

    await back.click();
    await page.waitForFunction(async () => (await import('/src/state.js')).state.ready);
    expect(await page.evaluate(getBoardId)).toBe(origin);
    await expect(page.locator('#canvas')).toBeVisible();
  });
}

test('creating and opening a task saves the board and returns to the linked card', async ({
  page,
}) => {
  await page.goto('/?workspace=1');
  await page.locator('#mindmap-toolbar').getByRole('button', { name: /Task/ }).click();
  await page.getByLabel('Task name').fill('Prepare handoff');
  await page.getByRole('button', { name: 'Create and open in Benchline' }).click();
  await expect(page.locator('#task-detail-title')).toHaveValue('Prepare handoff');

  const back = page.getByRole('link', { name: 'Back to Sparkboard' });
  const source = page.getByRole('link', { name: 'Open source board' });
  const expectedHref = await source.getAttribute('href');
  await expect(back).toHaveAttribute('href', expectedHref);
  await back.click();
  await page.waitForFunction(async () => (await import('/src/state.js')).state.ready);
  const node = new URL(expectedHref, page.url()).searchParams.get('node');
  const selected = await page.evaluate(async () => [
    ...(await import('/src/state.js')).state.selected,
  ]);
  expect(selected).toEqual([node]);
  await expect(page.locator('.spark-task-tag')).toContainText('Open in Benchline');
});

for (const separateTab of [false, true]) {
  test(`linked task opens in Benchline, saves changes and returns to its exact board (${separateTab ? 'other tab' : 'same tab'})`, async ({
    page,
  }) => {
    await page.goto('/?workspace=1');
    await page.waitForFunction(async () => (await import('/src/state.js')).state.ready);
    const origin = await page.evaluate(async () => {
      const { state } = await import('/src/state.js');
      const { commit } = await import('/src/history.js');
      const { publishTask } = await import('/src/task-bridge.js');
      const { flushSaves } = await import('/src/boards.js');
      const task = {
        id: 'integration-task',
        name: 'Linked experiment',
        boardId: state.board.id,
        nodeId: 'integration-node',
        notes: 'Keep the linked details',
        priority: 'High',
      };
      commit(() =>
        state.board.objects.push({
          id: task.nodeId,
          type: 'shape',
          x: 200,
          y: 200,
          w: 220,
          h: 90,
          text: task.name,
          color: '#e8edff',
          sparkTask: task,
        }),
      );
      publishTask(task);
      await flushSaves();
      return task;
    });
    // Follow the same link provided on the canvas; existing canvas pan remains untouched.
    const boardPage = page;
    if (separateTab) {
      const href = await page.locator('.spark-task-tag').getAttribute('href');
      page = await page.context().newPage();
      await page.goto(href);
    } else await page.locator('.spark-task-tag').filter({ hasText: 'Benchline' }).click();
    await expect(page.locator('#task-detail-title')).toHaveValue(origin.name);
    await page.locator('#task-detail-title').fill('Updated linked experiment');
    await page.getByRole('button', { name: 'Mark Complete', exact: true }).click();
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            JSON.parse(localStorage.getItem('sparkboard.sai.task-state.v1'))?.['integration-task']
              ?.completion,
        ),
      )
      .toBe(100);
    if (separateTab) {
      await expect(boardPage.locator('.spark-task-tag')).toContainText('Complete');
      await expect(boardPage.locator('[data-id="integration-node"]')).toContainText(
        'Updated linked experiment',
      );
    }
    await page.getByRole('link', { name: 'Open source board' }).click();
    await page.waitForURL((url) => url.pathname === '/' && url.searchParams.has('board'));
    await page.waitForLoadState('domcontentloaded');
    await page.waitForFunction(async () => (await import('/src/state.js')).state.ready);
    await expect
      .poll(() =>
        page.evaluate(async () => {
          const { state } = await import('/src/state.js');
          return {
            boardId: state.board?.id,
            text: state.board?.objects.find((item) => item.id === 'integration-node')?.text,
            selected: state.selected.has('integration-node'),
          };
        }),
      )
      .toEqual({ boardId: origin.boardId, text: 'Updated linked experiment', selected: true });
    await expect(page.locator('.spark-task-tag')).toContainText('Complete');
  });
}
