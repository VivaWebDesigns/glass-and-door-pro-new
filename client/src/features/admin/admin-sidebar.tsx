import { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  Users,
  FileText,
  Settings,
  LogOut,
  User,
  ChevronDown,
  Globe,
  FileCode,
  Image,
  SearchIcon,
  SquarePen,
  Menu as MenuIcon,
  PanelRight,
  Database,
  Palette,
  Type,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetTrigger, SheetContent, SheetTitle, SheetClose } from "@/components/ui/sheet";
import "./admin-shell.css";
import { UserProfileDialog } from "@/components/shared/user-profile-dialog";
import type { AdminPermission } from "@shared/types";
import type { User as AppUser } from "@shared/schema";

const adminLogo = "/images/glass-door-pro/brand/site-icon-512-tight.png";

interface NavItem {
  title: string;
  href: string;
  icon: React.ElementType;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

function buildNavGroups(
  user: AppUser | null,
  hasAdminPermission: (permission: AdminPermission) => boolean,
): NavGroup[] {
  const groups: NavGroup[] = [
    ...(hasAdminPermission("content")
      ? ([
          {
            label: "Content",
            items: [
              {
                title: "CMS Overview",
                href: "/admin/cms",
                icon: Globe,
              },
              {
                title: "Pages",
                href: "/admin/cms/pages",
                icon: FileCode,
              },
              {
                title: "Forms",
                href: "/admin/forms",
                icon: SquarePen,
              },
              {
                title: "Media",
                href: "/admin/cms/media",
                icon: Image,
              },
              {
                title: "SEO",
                href: "/admin/cms/seo",
                icon: SearchIcon,
              },
            ],
          },
        ] satisfies NavGroup[])
      : []),
    ...(hasAdminPermission("design")
      ? ([
          {
            label: "Design",
            items: [
              {
                title: "Branding",
                href: "/admin/design/branding",
                icon: Image,
              },
              {
                title: "Color Palette",
                href: "/admin/design/colors",
                icon: Palette,
              },
              {
                title: "Typography",
                href: "/admin/design/typography",
                icon: Type,
              },
              {
                title: "Menus",
                href: "/admin/cms/menus",
                icon: MenuIcon,
              },
              {
                title: "Sidebars & Widgets",
                href: "/admin/cms/sidebars",
                icon: PanelRight,
              },
            ],
          },
        ] satisfies NavGroup[])
      : []),
    ...(user?.role === "admin"
      ? ([
          {
            label: "System",
            items: [
              {
                title: "Documentation",
                href: "/admin/docs",
                icon: FileText,
              },
              {
                title: "System Backups",
                href: "/admin/system/backups",
                icon: Database,
              },
              {
                title: "System Users",
                href: "/admin/users",
                icon: Users,
              },
              {
                title: "Settings",
                href: "/admin/settings",
                icon: Settings,
              },
            ],
          },
        ] satisfies NavGroup[])
      : []),
  ];

  return groups;
}

interface AdminSidebarProps {
  children: React.ReactNode;
}

const EXACT_ONLY_ROUTES = ["/admin", "/admin/cms"];

function isRouteActive(location: string, href?: string) {
  return Boolean(
    href && (location === href || (!EXACT_ONLY_ROUTES.includes(href) && location.startsWith(href))),
  );
}

function navTestId(title: string) {
  return `link-admin-${title.toLowerCase().replace(/\s+/g, "-")}`;
}

export function AdminSidebar({ children }: AdminSidebarProps) {
  const [location] = useLocation();
  const { user, logout, hasAdminPermission } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);
  const navGroups = buildNavGroups(user, hasAdminPermission);

  function navLink(item: NavItem, showIcon = false) {
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={isRouteActive(location, item.href) ? "page" : undefined}
        className="admin-nav-link"
        data-testid={navTestId(item.title)}
      >
        {showIcon && <item.icon className="h-4 w-4" />}
        {item.title}
      </Link>
    );
  }

  return (
    <div className="admin-shell min-h-screen">
      <header className="flex items-center gap-2 border-b bg-white px-4 py-3 lg:gap-8 lg:px-[4vw] lg:py-4">
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label="Open navigation"
              data-testid="button-toggle-sidebar"
            >
              <MenuIcon className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="overflow-y-auto" aria-describedby={undefined}>
            <SheetTitle>Glass &amp; Door Pro</SheetTitle>
            <nav aria-label="Admin">
              {navGroups.map((group) => (
                <div key={group.label} className="mt-6 space-y-1">
                  <h3 className="px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {group.label}
                  </h3>
                  {group.items.map((item) => (
                    <SheetClose key={item.href} asChild>
                      {navLink(item, true)}
                    </SheetClose>
                  ))}
                </div>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
        <div
          data-testid="text-admin-title"
          className="flex items-center gap-2 whitespace-nowrap font-heading text-base font-extrabold tracking-tight lg:text-lg"
        >
          <img
            src={adminLogo}
            alt=""
            className="h-8 w-8 object-contain lg:h-9 lg:w-9"
            data-testid="img-admin-logo"
          />
          Glass &amp; Door Pro
        </div>
        <nav
          className="hidden items-center gap-1 lg:flex"
          data-testid="nav-admin-sidebar"
          aria-label="Admin"
        >
          {navGroups.map((group) =>
            group.label === "Content" ? (
              group.items.map((item) => navLink(item))
            ) : (
              <DropdownMenu key={group.label}>
                <DropdownMenuTrigger
                  className="admin-nav-link"
                  data-active={group.items.some((item) => isRouteActive(location, item.href))}
                >
                  {group.label}
                  <ChevronDown className="h-3 w-3" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  {group.items.map((item) => (
                    <DropdownMenuItem key={item.href} asChild>
                      {navLink(item, true)}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ),
          )}
        </nav>
        {user && (
          <DropdownMenu>
            <DropdownMenuTrigger
              className="ml-auto flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#e1f5fa] text-sm font-bold uppercase text-[#0f6f85]"
              aria-label="Account menu"
            >
              {user.profileImageUrl ? (
                <img src={user.profileImageUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                [user.firstName?.[0], user.lastName?.[0]].join("") || <User className="h-4 w-4" />
              )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>
                <span data-testid="text-sidebar-username">
                  {user.firstName} {user.lastName}
                </span>
                <span
                  className="block text-xs font-normal capitalize text-muted-foreground"
                  data-testid="badge-sidebar-role"
                >
                  {user.role}
                </span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={() => setProfileOpen(true)}
                data-testid="button-sidebar-profile"
              >
                <User className="mr-2 h-4 w-4" /> My Profile
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => logout.mutate()}
                data-testid="button-sidebar-logout"
              >
                <LogOut className="mr-2 h-4 w-4" /> Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </header>
      <main className="min-w-0 overflow-x-auto">{children}</main>
      <UserProfileDialog open={profileOpen} onOpenChange={setProfileOpen} />
    </div>
  );
}
