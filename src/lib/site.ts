export const site = {
  name: "YIN",
  tagline: "Smooth event, happy guests!",
  phone: "0813 361 8599",
  phoneIntl: "+2348133618599",
  email: "yinkee025@gmail.com",
  whatsapp: "https://wa.me/2348133618599",
  city: "Lagos · Abuja · Ibadan · Enugu",
};

export const nav = [
  { label: "Home", href: "/" },
  { label: "Events", href: "/#events" },
  { label: "Planning & ushering", href: "/#services" },
  { label: "Gallery", href: "/#gallery" },
  { label: "Contact", href: "/#contact" },
];

export const eventTypes = [
  "Weddings",
  "Child naming",
  "Burials & memorials",
  "Birthdays & thanksgivings",
];

export const bookingServices = ["Full event planning", "Ushering", "Decor & setup", "Day-of coordination"] as const;
export const bookingEventTypes = ["Wedding", "Child naming", "Burial", "Birthday", "Thanksgiving", "Other"] as const;
