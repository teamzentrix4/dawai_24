export const CONTENT_TYPES = [
  ["HOME_HERO", "Home hero"], ["QUICK_ACTION", "Quick action"], ["WHY_FEATURE", "Why choose feature"],
  ["ADVANTAGE", "Advantage"], ["TESTIMONIAL", "Testimonial"], ["NEWS", "News"],
  ["KNOW_MORE", "Home information"], ["FAQ", "FAQ"], ["BLOG", "Blog"], ["POLICY", "Policy"],
  ["HELP_TOPIC", "Help topic"], ["ABOUT_SECTION", "About section"], ["ABOUT_STAT", "About statistic"],
  ["HEALTH_CONDITION", "Health condition"], ["DISEASE", "Disease"], ["SALT", "Salt / composition"],
];

export const BANNER_PLACEMENTS = [
  { value: "HOME_HERO", label: "Homepage — top hero banner", page: "Homepage", path: "/", description: "Full-width banner displayed at the top of the homepage." },
  { value: "HOME_PROMO", label: "Homepage — promotional carousel", page: "Homepage", path: "/", description: "Displayed inside the homepage promotional carousel." },
  { value: "CATEGORY", label: "Categories — header banner", page: "Categories", path: "/categories", description: "Displayed above the category directory and category browsing pages." },
];

export const contentTypeLabel = (value) => CONTENT_TYPES.find(([key]) => key === value)?.[1] || value.replaceAll("_", " ");
export const bannerPlacement = (value) => BANNER_PLACEMENTS.find((item) => item.value === value) || { value, label: value.replaceAll("_", " "), page: "Website", path: "/", description: "Website banner placement." };
