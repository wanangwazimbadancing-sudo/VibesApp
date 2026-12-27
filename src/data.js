export const BRAND_COLOR = "#ffffff";

export const liveVideos = [
  require("../assets/Clothes.mp4"),
  require("../assets/Game.mp4"),
  require("../assets/Studio.mp4"),
];

export const liveThumbnails = [
  require("../assets/live-home.jpg"),
  require("../assets/iPhone.jpg"),
  require("../assets/store-electronics.jpg"),
];

export const liveTrades = [
  {
    id: 1,
    host: "Wanangwa zimba",
    title: "Modern home finds and styling",
    viewers: 248,
    language: "English",
    productId: 1,
  },
  {
    id: 2,
    host: "Wanangwa omega zimba",
    title: "Building a clean workspace",
    viewers: 132,
    language: "English",
    productId: 2,
  },
  {
    id: 3,
    host: "Happy zimba",
    title: "Motivation and mindset",
    viewers: 876,
    language: "English",
    productId: 3,
  },
  {
    id: 4,
    host: "J cole",
    title: "Drawing anime artwork live",
    viewers: 94,
    language: "English",
    productId: 4,
  },
  {
    id: 5,
    host: "Morgan Reed",
    title: "Favorite tech gear and reviews",
    viewers: 521,
    language: "English",
    productId: 5,
  },
  {
    id: 6,
    host: "Casey Rivera",
    title: "A live city photography walk",
    viewers: 307,
    language: "English",
    productId: 6,
  },
  {
    id: 7,
    host: "Riley Chen",
    title: "Styling the new collection",
    viewers: 116,
    language: "English",
    productId: 1,
  },
  {
    id: 8,
    host: "Avery Brooks",
    title: "Live tech setup tour",
    viewers: 403,
    language: "English",
    productId: 2,
  },
].map((trade, index) => ({
  ...trade,
  video: liveVideos[index % liveVideos.length],
  thumbnail: liveThumbnails[index % liveThumbnails.length],
}));

export const stores = [
  {
    id: 1,
    name: "Everyday Tech",
    location: "Featured electronics",
    image: require("../assets/store-electronics.jpg"),
  },
  {
    id: 2,
    name: "The Work Space",
    location: "Home and office",
    image: require("../assets/iPhone.jpg"),
  },
  {
    id: 3,
    name: "Born to Win",
    location: "Featured collection",
    image: require("../assets/store-winner.jpg"),
  },
];

export const storeProducts = [
  {
    id: 1,
    title: "Modern home",
    category: "Home and lifestyle",
    price: 250,
    image: require("../assets/store-home.jpg"),
  },
  {
    id: 2,
    title: "Workspace setup",
    category: "Technology",
    price: 450,
    image: require("../assets/iPhone.jpg"),
  },
  {
    id: 3,
    title: "Motivation",
    category: "Lifestyle",
    price: 25,
    image: require("../assets/store-winner.jpg"),
  },
  {
    id: 4,
    title: "Anime artwork",
    category: "Art and design",
    price: 35,
    image: require("../assets/store-anime.jpg"),
  },
  {
    id: 5,
    title: "Tech collection",
    category: "Technology",
    price: 120,
    image: require("../assets/store-electronics.jpg"),
  },
  {
    id: 6,
    title: "City view",
    category: "Photography",
    price: 75,
    image: require("../assets/store-city.jpg"),
  },
];

export const storePriceRanges = [
  { value: "all", label: "All items", min: 0, max: 500 },
  { value: "under-50", label: "Under $50", min: 0, max: 49 },
  { value: "50-99", label: "$50 - $99", min: 50, max: 99 },
  { value: "100-249", label: "$100 - $249", min: 100, max: 249 },
  { value: "250-plus", label: "$250+", min: 250, max: 500 },
];

export const initialSearchHistory = [
  "Hoodies",
  "Trousers for men",
  "Blue jeans",
  "Watches for women",
];

export const storeCategories = [
  { value: "all", label: "All" },
  { value: "Home and lifestyle", label: "Home" },
  { value: "Technology", label: "Tech" },
  { value: "Lifestyle", label: "Lifestyle" },
  { value: "Art and design", label: "Art" },
  { value: "Photography", label: "Photo" },
];

export const tabs = [
  { label: "Home", icon: "home-outline", activeIcon: "home" },
  { label: "Search", icon: "search" },
  { label: "Chat", icon: "chatbubble-outline", activeIcon: "chatbubble" },
  { label: "Profile", icon: "person-circle-outline" },
];

export const creatorSubscriptionTiers = [
  { id: "min-vibe", name: "Min Vibe", price: 1 },
  { id: "common-vibe", name: "Common Vibe", price: 2 },
  { id: "absolute-vibe", name: "Absolute Vibe", price: 20 },
  { id: "elite-sub", name: "Elite Sub", price: 150 },
];

export const createActions = [
  {
    id: "product",
    title: "Upload a product",
    description: "Add product details, pricing, and delivery options.",
    icon: "cube-outline",
  },
  {
    id: "video",
    title: "Post a video",
    description: "Record a video or upload one from your device.",
    icon: "videocam-outline",
  },
  {
    id: "live",
    title: "Go live",
    description: "Set up a live session and choose what to sell.",
    icon: "radio-outline",
  },
  {
    id: "advertise",
    title: "Advertise",
    description: "Plan an ad campaign for one of your products.",
    icon: "megaphone-outline",
  },
];

export const liveCategories = ["Fashion", "Beauty", "Home", "Technology", "Lifestyle"];
export const liveAgeLimits = ["No age restriction", "13+", "16+", "18+"];
export const deliveryOptions = ["Home delivery", "Pickup", "Courier"];

export const subscriptionPlans = [
  {
    id: "basic",
    name: "Recruit Basic",
    monthlyPrice: 16,
    annualPrice: 16,
    description:
      "Get started with essential tools to manage your team efficiently.",
    features: [
      "Access to core HR features",
      "Employee record management",
      "Basic reporting tools",
      "Manage up to 10 team members",
    ],
  },
  {
    id: "talent",
    name: "Talent Pro",
    monthlyPrice: 29,
    annualPrice: 19,
    badge: "Save 15%",
    description:
      "A comprehensive solution for growing teams, offering enhanced features.",
    features: [
      "Access to core HR features",
      "Employee record management",
      "Basic reporting tools",
      "Manage up to 10 team members",
      "Track employee attendance",
      "Assign and monitor tasks",
    ],
  },
  {
    id: "master",
    name: "HR Master",
    monthlyPrice: 35,
    annualPrice: 35,
    popular: true,
    description:
      "Maximize team performance with premium tools and full customization.",
    features: [
      "Access to core HR features",
      "Employee record management",
      "Basic reporting tools",
      "Manage up to 10 team members",
      "Track employee attendance",
      "Assign and monitor tasks",
      "Email support",
    ],
  },
];
