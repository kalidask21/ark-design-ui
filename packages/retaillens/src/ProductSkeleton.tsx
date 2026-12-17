/** Placeholder card shown while a results page loads. Hidden from assistive technology. */
export function ProductSkeleton() {
  return (
    <div className="product skeleton" aria-hidden="true">
      <div className="art" />
      <span className="bone short" />
      <span className="bone" />
      <span className="bone price" />
    </div>
  );
}
