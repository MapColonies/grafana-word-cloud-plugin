import { test, expect } from '@grafana/plugin-e2e';

test('should display "No data" when panel data is empty', async ({
  gotoPanelEditPage,
  readProvisionedDashboard,
}) => {
  const dashboard = await readProvisionedDashboard({ fileName: 'dashboard.json' });
  const panelEditPage = await gotoPanelEditPage({ dashboard, id: '2' });
  await expect(panelEditPage.panel.locator).toContainText('No data');
});

test('should render SVG word cloud from seeded PostgreSQL data and show tooltip on hover', async ({
  gotoPanelEditPage,
  readProvisionedDashboard,
  page,
}) => {
  const dashboard = await readProvisionedDashboard({ fileName: 'dashboard.json' });
  await gotoPanelEditPage({ dashboard, id: '1' });

  const words = page.getByTestId('wordcloud-word');
  await expect(words.first()).toBeVisible();
  expect(await words.count()).toBeGreaterThan(5);

  await words.first().hover();
  await expect(page.getByTestId('wordcloud-tooltip')).toBeVisible();
});

test('should render tokenized log words from PostgreSQL log_messages', async ({
  gotoPanelEditPage,
  readProvisionedDashboard,
  page,
}) => {
  const dashboard = await readProvisionedDashboard({ fileName: 'dashboard.json' });
  await gotoPanelEditPage({ dashboard, id: '3' });

  const words = page.getByTestId('wordcloud-word');
  await expect(words.first()).toBeVisible();
  expect(await words.count()).toBeGreaterThan(3);
});

test('should render Hebrew / RTL and Unicode terms cleanly', async ({
  gotoPanelEditPage,
  readProvisionedDashboard,
  page,
}) => {
  const dashboard = await readProvisionedDashboard({ fileName: 'dashboard.json' });
  await gotoPanelEditPage({ dashboard, id: '4' });

  const words = page.getByTestId('wordcloud-word');
  await expect(words.first()).toBeVisible();
  await expect(page.locator('[data-testid="wordcloud-word"][data-word="מיפוי"]')).toBeVisible();
});

test('should render Elasticsearch Terms aggregation word cloud', async ({
  gotoPanelEditPage,
  readProvisionedDashboard,
  page,
}) => {
  const dashboard = await readProvisionedDashboard({ fileName: 'dashboard.json' });
  await gotoPanelEditPage({ dashboard, id: '6' });

  const words = page.getByTestId('wordcloud-word');
  await expect(words.first()).toBeVisible();
  expect(await words.count()).toBeGreaterThan(5);
});
