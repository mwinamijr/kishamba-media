// Single source of truth for the publisher's identity. Everything here was
// verified on Kishamba Media's own public profiles (Instagram bio, YouTube
// channel page) on 4 Dec 2026 — keep it that way: only add a handle once
// it is confirmed to belong to them.
export const SITE = {
  name: "Kishamba Media",
  tagline: "Habari, Michezo na Burudani",
  // From the YouTube channel description.
  mission:
    "Kituo cha maisha na michezo — dira yetu ni kuendeleza na kuwasilisha matangazo ya kiwango cha dunia kwa soko la ndani na la kimataifa.",
  contact: {
    address: "Kinondoni Mwananyamala, Dar es Salaam, Plot No 12, Block No 31",
    phone: "+255 754 675 410",
    email: "kishambamedia2023@gmail.com",
  },
  youtube: {
    handle: "@kishambamedia",
    channelId: "UCxig2NryBR8F_D3KuZTl1zg",
    url: "https://www.youtube.com/@kishambamedia",
    subscribeUrl: "https://www.youtube.com/@kishambamedia?sub_confirmation=1",
  },
  social: [
    {
      name: "YouTube",
      href: "https://www.youtube.com/@kishambamedia",
      path: "M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z",
    },
    {
      name: "Instagram",
      href: "https://www.instagram.com/kishambamedia/",
      path: "M7 2C4.24 2 2 4.24 2 7v10c0 2.76 2.24 5 5 5h10c2.76 0 5-2.24 5-5V7c0-2.76-2.24-5-5-5H7zm10 2a1 1 0 110 2 1 1 0 010-2zm-5 3a5 5 0 110 10 5 5 0 010-10zm0 2a3 3 0 100 6 3 3 0 000-6z",
    },
    {
      name: "Facebook",
      href: "https://www.facebook.com/kishambamedia",
      path: "M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 5 3.66 9.13 8.44 9.88v-6.99H7.9v-2.89h2.54V9.79c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.23.2 2.23.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.44 2.89h-2.34v6.99C18.34 21.13 22 17 22 12z",
    },
  ],
  // Platform vendor credit. Set href to Techdometz's real site/contact once it exists.
  builtBy: { name: "Techdometz Media", href: null as string | null },
} as const;
