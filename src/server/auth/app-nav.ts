import type { MembershipRole } from "./rbac";
export type AppNavItem = {
  key: string;
  label: string;
  href: (slug: string) => string;
  roles: MembershipRole[] | "all_members";
  requiresManager?: boolean;
  /** Visible to org admins and active department managers */
  managerOrAdmin?: boolean;
};

export const APP_NAV_ITEMS: AppNavItem[] = [
  {
    key: "overview",
    label: "Overview",
    href: (slug) => `/org/${slug}/overview`,
    roles: "all_members",
  },
  {
    key: "scheduling",
    label: "Scheduling",
    href: (slug) => `/org/${slug}/scheduling`,
    roles: "all_members",
    requiresManager: true,
  },
  {
    key: "employees",
    label: "Employees",
    href: (slug) => `/org/${slug}/employees`,
    roles: ["org_admin"],
  },
  {
    key: "departments",
    label: "Departments",
    href: (slug) => `/org/${slug}/departments`,
    roles: ["org_admin"],
  },
  {
    key: "rules",
    label: "Rules",
    href: (slug) => `/org/${slug}/rules`,
    roles: "all_members",
    managerOrAdmin: true,
  },
  {
    key: "exceptions",
    label: "Exceptions",
    href: (slug) => `/org/${slug}/exceptions`,
    roles: "all_members",
    managerOrAdmin: true,
  },
  {
    key: "requests",
    label: "Requests",
    href: (slug) => `/org/${slug}/requests`,
    roles: "all_members",
  },
  {
    key: "reports",
    label: "Reports",
    href: (slug) => `/org/${slug}/reports`,
    roles: ["org_admin"],
  },
  {
    key: "settings",
    label: "Settings",
    href: (slug) => `/org/${slug}/settings`,
    roles: ["org_admin"],
  },
];

export function filterNavItemsForUser(input: {
  membershipRole: MembershipRole | null;
  isActiveManager: boolean;
}): AppNavItem[] {
  return APP_NAV_ITEMS.filter((item) => {
    if (item.roles !== "all_members") {
      if (!input.membershipRole || !item.roles.includes(input.membershipRole)) {
        return false;
      }
    }
    if (item.requiresManager && !input.isActiveManager) {
      return false;
    }
    if (
      item.managerOrAdmin &&
      !input.isActiveManager &&
      input.membershipRole !== "org_admin"
    ) {
      return false;
    }
    return true;
  });
}