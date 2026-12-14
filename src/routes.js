import React from "react";
import LegacySupportRedirect from "components/Support/LegacySupportRedirect";

const Dashboard = React.lazy(() => import("views/Dashboard.js"));
const Notifications = React.lazy(() => import("views/Notifications.js"));
const UserPage = React.lazy(() => import("views/UserPage.js"));
const Users = React.lazy(() => import("views/Users.js"));
const PromoCodes = React.lazy(() => import("views/PromoCodes.js"));
const Products = React.lazy(() => import("components/Products/ProductsPage"));
const Categories = React.lazy(() => import("views/Categories.js"));
const Tickets = React.lazy(() => import("views/Tickets.js"));
const Support = React.lazy(() => import("components/Support/SupportPage"));
const WhatsApp = React.lazy(() => import("components/Support/WhatsAppPage"));
const SellerProductManagement = React.lazy(() => import("views/SellerProductManagement.js"));
const SellerSubcategoryManagement = React.lazy(() => import("views/SellerSubcategoryManagement.js"));
const SellerOrders = React.lazy(() => import("views/SellerOrders.js"));
const Orders = React.lazy(() => import("views/Orders.js"));
const Cart = React.lazy(() => import("views/Cart"));
const OrderDetails = React.lazy(() => import("views/OrderDetails"));
const EditOrder = React.lazy(() => import("views/EditOrder"));
const MesobFinancial = React.lazy(() => import("views/MesobFinancial"));

// import EditOrder from "views/EditOrder";

var dashRoutes = [
  {
    path: "/dashboard",
    name: "Dashboard",
    icon: "design_app",
    component: <Dashboard />,
    layout: "/admin",
    allowedRoles: [0],
  },
  {
    path: "/orders",
    name: "Orders",
    icon: "shopping_box",
    component: <Orders />,
    layout: "/admin",
    allowedRoles: [0],
  },
  {
    path: "/cart",
    name: "Cart",
    icon: "shopping_cart-simple",
    component: <Cart />,
    layout: "/admin",
    allowedRoles: [0],
  },
  {
    path: "/products",
    name: "Products",
    icon: "shopping_bag-16",
    component: <Products />,
    layout: "/admin",
  },
  {
    path: "/products",
    name: "Products",
    icon: "shopping_bag-16",
    component: <Products />,
    layout: "/seller",
    allowedRoles: [2],
  },
  {
    path: "/seller-products",
    name: "Product Management",
    icon: "ui-1_simple-add",
    component: <SellerProductManagement />,
    layout: "/seller",
    allowedRoles: [2],
  },
  {
    path: "/seller-products",
    name: "Product Management",
    icon: "ui-1_simple-add",
    component: <SellerProductManagement />,
    layout: "/admin",
    allowedRoles: [2],
  },
  {
    path: "/seller-subcategories",
    name: "Subcategory Management",
    icon: "design_bullet-list-67",
    component: <SellerSubcategoryManagement />,
    layout: "/seller",
    allowedRoles: [2],
  },
  {
    path: "/seller-orders",
    name: "My Orders",
    icon: "shopping_box",
    component: <SellerOrders />,
    layout: "/seller",
    allowedRoles: [2],
  },
  {
    path: "/categories",
    name: "Categories",
    icon: "design_bullet-list-67",
    component: <Categories />,
    layout: "/admin",
    allowedRoles: [0],
  },
  // Tickets has two tabs: email/web tickets, and live chat with app customers.
  // The badge counts unread chat messages.
  {
    path: "/tickets",
    name: "Tickets",
    icon: "ui-2_chat-round",
    component: <Tickets />,
    layout: "/admin",
    allowedRoles: [0],
    supportBadge: true,
  },
  // Both chat routes render the same page, which stays mounted when moving
  // between the list and a conversation. "chat" outranks "/tickets/:id".
  {
    path: "/tickets/chat",
    name: "Live Chat",
    invisible: true,
    component: <Support />,
    layout: "/admin",
    allowedRoles: [0],
  },
  {
    path: "/tickets/chat/:userId",
    name: "Live Chat",
    invisible: true,
    component: <Support />,
    layout: "/admin",
    allowedRoles: [0],
  },
  // WhatsApp tab (third tab under Tickets). Must stay above "/tickets/:id".
  {
    path: "/tickets/whatsapp",
    name: "WhatsApp",
    invisible: true,
    component: <WhatsApp />,
    layout: "/admin",
    allowedRoles: [0],
  },
  {
    path: "/tickets/whatsapp/:phone",
    name: "WhatsApp",
    invisible: true,
    component: <WhatsApp />,
    layout: "/admin",
    allowedRoles: [0],
  },
  {
    path: "/tickets/:id",
    name: "Ticket Detail",
    invisible: true,
    component: <Tickets />,
    layout: "/admin",
    allowedRoles: [0],
  },
  // Old Support links (bookmarks, desktop notifications) land on Live chat.
  {
    path: "/support",
    name: "Live Chat",
    invisible: true,
    component: <LegacySupportRedirect />,
    layout: "/admin",
    allowedRoles: [0],
  },
  {
    path: "/support/:userId",
    name: "Live Chat",
    invisible: true,
    component: <LegacySupportRedirect />,
    layout: "/admin",
    allowedRoles: [0],
  },
  {
    path: "/promo-codes",
    name: "Promo Codes",
    icon: "shopping_tag-content",
    component: <PromoCodes />,
    layout: "/admin",
    allowedRoles: [0],
  },
  {
    path: "/users",
    name: "Users",
    icon: "users_single-02",
    component: <Users />,
    layout: "/admin",
    allowedRoles: [0],
  },
  {
    path: "/notifications",
    name: "Notifications",
    icon: "ui-1_bell-53",
    component: <Notifications />,
    layout: "/admin",
    allowedRoles: [0],
  },
  {
    path: "/order/details/:id",
    name: "Order Details",
    component: <OrderDetails />,
    layout: "/admin",
    invisible: true,
  },
  {
    path: "/order/details/:id",
    name: "Order Details",
    component: <OrderDetails />,
    layout: "/seller",
    invisible: true,
  },
  {
    path: "/order/edit/:id", 
    name: "Edit Order",
    component: <EditOrder />,
    layout: "/admin",
    invisible: true,
  },
  {
    path: "/MesobFinancial",
    name: "Financial Report",
    icon: "business_money-coins",
    component: <MesobFinancial />,
    layout: "/admin",
    allowedRoles: [0],
  },
];
export default dashRoutes;