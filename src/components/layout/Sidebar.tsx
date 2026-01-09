import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import useValidatedRoles from "@/hooks/useValidatedRoles";
import {
  Building2,
  LayoutDashboard,
  Users,
  UserCheck,
  FileSearch,
  Settings,
  ChevronLeft,
  ChevronRight,
  Map,
  MapPin,
  Banknote,
} from "lucide-react";

interface SidebarProps {
  collapsed: boolean;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  isMobile: boolean;
}

const Sidebar = ({
  collapsed,
  open,
  onToggle,
  onClose,
  isMobile,
}: SidebarProps) => {
  const { user } = useAuth();
  // Fetch validated roles; shared/cached by React Query to avoid duplicate calls
  const { roles, isLoading: rolesLoading } = useValidatedRoles(true);
  const location = useLocation();

  const navigationItems = [
    {
      title: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
      roles: ["admin", "employee", "super_admin"],
    },
    {
      title: "Cash & Cheque Norms",
      href: "/cash-norms",
      icon: Banknote,
      roles: ["admin", "employee", "super_admin"],
    },
    {
      title: "Scorecard",
      href: "/scorecard",
      icon: FileSearch,
      roles: ["admin", "employee", "super_admin"],
    },
    {
      title: "Employees",
      href: "/employees",
      icon: Users,
      roles: ["admin", "super_admin"],
    },
    // {
    //   title: "Audit Logs",
    //   href: "/audit-logs",
    //   icon: FileSearch,
    //   roles: ["super_admin"],
    // },
    // Master data section (label injected at render time before Branches)
    { title: "States", href: "/states", icon: Map, roles: ["super_admin"] },
    { title: "Cities", href: "/cities", icon: MapPin, roles: ["super_admin"] },
    {
      title: "Branches",
      href: "/branches",
      icon: Building2,
      roles: ["super_admin"],
    },
    {
      title: "Scoring Master",
      href: "/scoring-master",
      icon: Settings,
      roles: ["admin", "super_admin"],
    },
  ];

  const filteredItems = navigationItems.filter((item) => {
    if (!user) return false;
    if (!roles) return false; // wait until roles loaded
    return item.roles.some((r) => roles.includes(r));
  });

  const isActive = (path: string) => location.pathname === path;

  const handleNavClick = () => {
    if (isMobile) {
      onClose();
    }
  };

  return (
    <div
      className={cn(
        "fixed top-0 left-0 bottom-0 z-50 overflow-hidden bg-card/50 backdrop-blur-sm border-r border-border/50 transition-all duration-300 flex flex-col",
        isMobile
          ? cn(
              "w-64",
              open ? "translate-x-0" : "-translate-x-full"
            )
          : collapsed
          ? "w-16"
          : "w-64"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border/50">
        {(!collapsed || (isMobile && open)) && (
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-semibold text-sm">Audit CRM</h2>
              <p className="text-xs text-muted-foreground capitalize">Panel</p>
            </div>
          </div>
        )}

        <button
          onClick={isMobile ? onClose : onToggle}
          className="p-2 rounded-md hover:bg-muted/50 transition-colors"
        >
          {isMobile ? (
            <ChevronLeft className="w-4 h-4" />
          ) : collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {filteredItems.map((item) => {
          const IconComponent = item.icon;
          const active = isActive(item.href);
          const isFirstMaster =
            (item.title === "Scoring Master" && roles?.includes("admin")) ||
            (item.title === "States" && roles?.includes("super_admin"));

          return (
            <div key={item.href}>
              {isFirstMaster && (!collapsed || isMobile) && (
                <div className="mt-4 mb-1 px-3 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                  Master
                </div>
              )}
              <NavLink
                to={item.href}
                className={cn("sidebar-nav-item", active && "active")}
                onClick={handleNavClick}
              >
                <IconComponent
                  className={cn(
                    "w-5 h-5",
                    collapsed && !isMobile ? "mx-auto" : "mr-3"
                  )}
                />
                {(!collapsed || isMobile) && (
                  <span className="font-medium">{item.title}</span>
                )}
              </NavLink>
            </div>
          );
        })}
      </nav>

      {/* User Info */}
      {(!collapsed || isMobile) && user && (
        <div className="p-4 border-t border-border/50">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
              <UserCheck className="w-4 h-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user.name}</p>
              <p className="text-xs text-muted-foreground truncate">
                {user.email}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sidebar;
