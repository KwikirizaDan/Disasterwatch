/** The staff sections, in sidebar order. Moderators open events and reports; admins open all. */
export const SECTIONS = {
  events: { title: "Events", admin: false },
  reports: { title: "Field reports", admin: false },
  districts: { title: "Districts", admin: true },
  categories: { title: "Categories", admin: true },
  users: { title: "Users", admin: true },
};
