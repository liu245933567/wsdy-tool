import { NavPortal } from "../nav-portal";

interface FirstChildLayoutProps {
  sidebarWidth?: number;
  children: React.ReactNode;
  sidebar?: React.ReactNode;
  navPortal?: React.ReactNode;
}

export const FirstChildLayout = ({
  children,
  sidebar,
  // sidebarWidth = 224,
  navPortal,
}: FirstChildLayoutProps) => {
  return (
    <div className="flex flex-grow overflow-hidden">
      <aside className="hidden h-full flex-shrink-0 overflow-x-auto overflow-y-auto border-r-small border-r-default-200 md:block dark:border-r-default-100 w-56">
        {sidebar}
        <NavPortal>{navPortal}</NavPortal>
      </aside>

      <div className="flex-auto overflow-y-auto p-4">{children}</div>
    </div>
  );
};
