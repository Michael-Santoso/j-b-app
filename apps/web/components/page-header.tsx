type PageHeaderProps = {
  eyebrow: string;
  title: string;
  description: string;
  onToggleSidebar?: () => void;
  sidebarOpen?: boolean;
};

export function PageHeader({
  eyebrow,
  title,
  description,
  onToggleSidebar,
  sidebarOpen,
}: PageHeaderProps) {
  return (
    <div className="topbar">
      <div className="topbar-copy">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {onToggleSidebar ? (
        <button className="sidebar-toggle" type="button" onClick={onToggleSidebar}>
          {sidebarOpen ? "Close Menu" : "Open Menu"}
        </button>
      ) : null}
    </div>
  );
}
