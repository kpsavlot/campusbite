// where each role lands after login
export const ROLE_HOME = {
  CUSTOMER: "/restaurants",
  OWNER: "/owner",
  DELIVERY: "/delivery",
};

// the links each role sees in the navbar
export const NAV_LINKS = {
  CUSTOMER: [
    { to: "/restaurants", label: "Restaurants" },
    { to: "/cart", label: "Cart" },
    { to: "/orders", label: "My Orders" },
    { to: "/ai", label: "AI Insights" },
  ],
  OWNER: [
    { to: "/owner", label: "Dashboard" },
    { to: "/owner/menu", label: "Menu" },
    { to: "/owner/orders", label: "Orders" },
    { to: "/owner/returns", label: "Returns" },
  ],
  DELIVERY: [
    { to: "/delivery", label: "Deliveries" },
    { to: "/delivery/history", label: "History" },
  ],
};