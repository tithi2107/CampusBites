import {
  LayoutDashboard,
  UtensilsCrossed,
  ShoppingCart,
  ClipboardList,
  History,
  MessageSquare,
  User,
  ChefHat,
  CalendarClock,
  QrCode,
  Boxes,
  BarChart3,
  Trash2,
  Star,
  UserX,
} from "lucide-react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

const STUDENT_LINKS = [
  { to: "/student", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/student/menu", label: "Menu", icon: UtensilsCrossed },
  { to: "/student/cart", label: "Cart", icon: ShoppingCart },
  { to: "/student/orders", label: "My Orders", icon: ClipboardList },
  { to: "/student/history", label: "Order History", icon: History },
  { to: "/student/feedback", label: "Feedback", icon: MessageSquare },
  { to: "/student/profile", label: "Profile", icon: User },
];

const STAFF_LINKS = [
  { to: "/staff", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/staff/menu", label: "Menu Management", icon: UtensilsCrossed },
  { to: "/staff/orders", label: "Order Management", icon: ClipboardList },
  { to: "/staff/kitchen", label: "Kitchen Queue", icon: ChefHat },
  { to: "/staff/pickup-slots", label: "Pickup Slots", icon: CalendarClock },
  { to: "/staff/verify-token", label: "Token Verification", icon: QrCode },
  { to: "/staff/inventory", label: "Inventory", icon: Boxes },
  { to: "/staff/sales", label: "Sales Records", icon: BarChart3 },
  { to: "/staff/wastage", label: "Food Wastage", icon: Trash2 },
  { to: "/staff/feedback", label: "Feedback", icon: Star },
  { to: "/staff/no-shows", label: "No-Show Management", icon: UserX },
];

export default function Layout({ role, title, children }) {
  const links = role === "staff" ? STAFF_LINKS : STUDENT_LINKS;

  return (
    <div className="app-layout">
      <Sidebar links={links} />
      <div className="main-area">
        <Topbar title={title} />
        <div className="page-content">{children}</div>
      </div>
    </div>
  );
}
