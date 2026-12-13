// Create-event options, word for word from the prototype.
export const eventTypes = ["Wedding", "Child naming", "Burial", "Birthday", "Other"] as const;
export type EventType = (typeof eventTypes)[number];

export const titleLabels: Record<EventType, string> = {
  Wedding: "Couple’s names",
  "Child naming": "Baby’s name",
  Burial: "Name of the deceased",
  Birthday: "Celebrant",
  Other: "Event name",
};

export const sectionsByType: Record<EventType, string[]> = {
  Wedding: ["Countdown", "Love story", "Photo gallery", "Groomsmen", "Bridal train", "Programme", "Venue & map", "Dress code", "Gift registry", "Contributions", "Group chat", "Well wishes", "RSVP"],
  "Child naming": ["Countdown", "Baby’s names", "Photo gallery", "Godparents", "Programme", "Venue & map", "Dress code", "Gift list", "Contributions", "Group chat", "Wishes", "RSVP"],
  Burial: ["Countdown", "Life story", "Photo gallery", "Family", "Programme", "Venue & map", "Dress code", "Condolence contributions", "Condolence chat", "Condolence messages", "RSVP"],
  Birthday: ["Countdown", "About", "Photo gallery", "Programme", "Venue & map", "Dress code", "Wish list", "Contributions", "Group chat", "Birthday wishes", "RSVP"],
  Other: ["Countdown", "About", "Photo gallery", "Programme", "Venue & map", "Dress code", "Contributions", "Group chat", "Messages", "RSVP"],
};

export const listingOptions = [
  { v: "Public", l: "Public, listed on YIN" },
  { v: "Unlisted", l: "Only people with the link" },
] as const;
export const wallOptions = ["Names and amounts", "Names only", "Hidden"] as const;
export const anonOptions = ["Allowed", "Not allowed"] as const;
