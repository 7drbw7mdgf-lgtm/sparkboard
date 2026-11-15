import { test, expect } from '@playwright/test';

for (const touch of [false, true]) {
  test.describe(touch ? 'touch canvas' : 'mouse canvas', () => {
    test.use({
      hasTouch: touch,
      viewport: touch ? { width: 390, height: 844 } : { width: 1093, height: 769 },
    });

    test('a double press removes one bend and can be undone', async ({ page }) => {
      await page.goto('/?workspace=1');
      await expect(page.locator('#canvas')).not.toHaveAttribute('aria-busy', 'true');
      await page.evaluate(async () => {
        const { state } = await import('/src/state.js');
        const { render } = await import('/src/rendering.js');
        const { applyView } = await import('/src/viewport.js');
        state.board.objects = [
          { id: 'source', type: 'sticky', x: 90, y: 200, w: 75, h: 65, text: 'Source' },
          { id: 'target', type: 'sticky', x: 260, y: 200, w: 75, h: 65, text: 'Target' },
          {
            id: 'edge',
            type: 'connector',
            from: 'source',
            to: 'target',
            route: 'elbow',
            waypoints: [
              { x: 135, y: 390 },
              { x: 235, y: 390 },
            ],
          },
        ];
        state.selected = new Set(['edge']);
        state.view = { x: 0, y: 0, z: 1 };
        applyView();
        render();
      });

      const bends = page.locator('[data-connector-waypoint]');
      await expect(bends).toHaveCount(2);
      if (touch) {
        await page.touchscreen.tap(135, 390);
        expect(await bends.count()).toBe(2);
        await page.touchscreen.tap(135, 390);
      } else {
        await page.mouse.click(135, 390);
        await expect(bends).toHaveCount(2);
        await page.mouse.move(135, 390);
        await page.mouse.down();
        await page.mouse.move(135, 420);
        await page.mouse.up();
        await expect(bends.first()).toHaveAttribute('cy', '420');
        await page.mouse.dblclick(135, 420);
      }
      await expect(bends).toHaveCount(1);
      await expect(bends.first()).toHaveAttribute('cx', '235');
      await expect(page.locator('#objects .object')).toHaveCount(2);

      const restored = await page.evaluate(async () => {
        const { undo } = await import('/src/history.js');
        const { state } = await import('/src/state.js');
        undo();
        return state.board.objects.find((item) => item.id === 'edge').waypoints.length;
      });
      expect(restored).toBe(2);
    });
  });
}
