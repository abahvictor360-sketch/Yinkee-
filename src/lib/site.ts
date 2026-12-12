export const site = {
  name: "YIN",
  tagline: "Smooth event, happy guests!",
  phone: "0813 361 8599",
  phoneIntl: "+2348133618599",
  email: "yinkee025@gmail.com",
  whatsapp: "https://wa.me/2348133618599",
};

// Navigation labels from the prototype.
export const nav = [
  { label: "Events", href: "/#events" },
  { label: "Planning & ushering", href: "/#services" },
  { label: "Plan & budget", href: "/plan" },
  { label: "Vendors & venues", href: "/vendors" },
  { label: "Pricing", href: "/pricing" },
  { label: "My dashboard", href: "/dashboard" },
];

export const eventTypes = [
  "Weddings",
  "Child naming",
  "Burials & memorials",
  "Birthdays & thanksgivings",
];

export const bookingServices = ["Full event planning", "Ushering", "Decor & setup", "Day-of coordination"] as const;
export const bookingEventTypes = ["Wedding", "Child naming", "Burial", "Birthday", "Date", "Other"] as const;
