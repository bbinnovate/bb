import {
  BarChart3,
  CalendarCheck,
  Camera,
  Compass,
  Globe,
  IndianRupee,
  LineChart,
  Megaphone,
  MessagesSquare,
  Search,
  Sparkles,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { plain } from "@/lib/cms/marks";

// The names `icon` can have in content/ads.ts.
const icons: Record<string, LucideIcon> = {
  barChart: BarChart3,
  lineChart: LineChart,
  rupee: IndianRupee,
  people: Users,
  bolt: Zap,
  sparkles: Sparkles,
  globe: Globe,
  search: Search,
  compass: Compass,
  camera: Camera,
  calendar: CalendarCheck,
  messages: MessagesSquare,
  megaphone: Megaphone,
};
export const iconOf = (name: string): LucideIcon =>
  icons[plain(name)] ?? Sparkles;
