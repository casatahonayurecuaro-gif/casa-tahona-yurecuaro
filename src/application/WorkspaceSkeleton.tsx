import ModuleSkeleton from './ModuleSkeleton';

export default function WorkspaceSkeleton() {
  return (
    <div className="ui-shell">
      <div className="ui-sidebar" aria-hidden="true">
        <div className="ui-sidebar-brand">
          <span className="ui-shell-placeholder ui-placeholder-brand" />
          <div className="ui-placeholder-identity">
            <span className="ui-shell-placeholder" /><span className="ui-shell-placeholder" />
          </div>
        </div>
        <div className="ui-nav">
          {[6, 4].map(count => (
            <div className="ui-nav-group ui-placeholder-nav" key={count}>
              <span className="ui-shell-placeholder ui-placeholder-section" />
              {Array.from({ length: count }, (_, index) => (
                <div className="ui-placeholder-link" key={index}>
                  <span className="ui-shell-placeholder" /><span className="ui-shell-placeholder" />
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="ui-sidebar-footer">
          <span className="ui-shell-placeholder ui-placeholder-avatar" />
          <div className="ui-placeholder-identity">
            <span className="ui-shell-placeholder" /><span className="ui-shell-placeholder" />
          </div>
        </div>
      </div>
      <div className="ui-workspace">
        <div className="ui-topbar" aria-hidden="true">
          <div className="ui-topbar-title">
            <div className="ui-shell-placeholder ui-menu-button" />
            <div className="ui-placeholder-identity ui-placeholder-title">
              <span className="ui-shell-placeholder" /><span className="ui-shell-placeholder" />
            </div>
          </div>
          <span className="ui-shell-placeholder ui-placeholder-branch" />
        </div>
        <div className="ui-main">
          <ModuleSkeleton label="Cargando Casa Tahona…" />
        </div>
      </div>
    </div>
  );
}
