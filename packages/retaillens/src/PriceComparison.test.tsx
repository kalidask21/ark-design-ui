import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { PriceComparison, type Comparison } from './PriceComparison';
afterEach(cleanup);
const comparison: Comparison = {
  referencePriceCents: 150,
  offers: [
    { id: 'a', retailer: 'amazon', priceCents: 100, currency: 'USD' },
    { id: 'w', retailer: 'walmart', priceCents: 150, currency: 'USD' },
  ],
};
it('highlights the cheapest vendor and handles ties without claiming live prices', () => {
  const { rerender } = render(<PriceComparison comparison={comparison} priceCents={150} />);
  expect(screen.getByText('Lowest in-stock demo price')).toBeVisible();
  expect(screen.getAllByText('Amazon').length).toBeGreaterThan(0);
  rerender(
    <PriceComparison
      comparison={{
        ...comparison,
        offers: comparison.offers.map((o) => ({ ...o, priceCents: 100 })),
      }}
      priceCents={150}
    />,
  );
  expect(screen.getByText('Joint lowest in-stock demo price')).toBeVisible();
});
it('suppresses incomplete or stale comparisons', () => {
  const { container, rerender } = render(
    <PriceComparison comparison={comparison} priceCents={200} />,
  );
  expect(container).toBeEmptyDOMElement();
  rerender(
    <PriceComparison
      comparison={{ ...comparison, offers: comparison.offers.slice(0, 1) }}
      priceCents={150}
    />,
  );
  expect(container).toBeEmptyDOMElement();
});
