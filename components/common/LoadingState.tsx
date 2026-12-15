type SkeletonLayout = 'table' | 'cards' | 'checkout' | 'dashboard' | 'form';

function SkeletonRows() {
  return (
    <div className="ui-skeleton-table">
      <div className="ui-skeleton-row ui-skeleton-head">
        <span /><span /><span />
      </div>
      {[0, 1, 2, 3].map(row => (
        <div key={row} className="ui-skeleton-row">
          <span /><span /><span />
        </div>
      ))}
    </div>
  );
}

function SkeletonCards() {
  return (
    <div className="ui-skeleton-cards">
      {[0, 1, 2, 3].map(card => (
        <div key={card} className="ui-skeleton-card"><span /><span /></div>
      ))}
    </div>
  );
}

export default function LoadingState({
  label = 'Cargando datos…',
  compact = false,
  layout = 'table',
}: {
  label?: string;
  compact?: boolean;
  layout?: SkeletonLayout;
}) {
  return (
    <div className="ui-skeleton" role="status">
      <span className="sr-only">{label}</span>
      <div className={`ui-skeleton-body ui-skeleton-${layout}`} aria-hidden="true">
        {!compact && <div className="ui-skeleton-toolbar"><span /><span /></div>}
        {layout === 'table' && <SkeletonRows />}
        {layout === 'cards' && <SkeletonCards />}
        {layout === 'dashboard' && (
          <>
            <SkeletonCards />
            <div className="ui-skeleton-columns">
              <div className="ui-skeleton-chart" /><div className="ui-skeleton-chart" />
            </div>
          </>
        )}
        {layout === 'checkout' && (
          <div className="ui-skeleton-columns">
            <SkeletonCards />
            <SkeletonRows />
          </div>
        )}
        {layout === 'form' && (
          <div className="ui-skeleton-form-fields"><span /><span /><span /><span /></div>
        )}
      </div>
    </div>
  );
}
