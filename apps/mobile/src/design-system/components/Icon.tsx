import {
  Activity,
  Ambulance,
  BadgeCheck,
  Bell,
  Bone,
  Box,
  Brain,
  BriefcaseMedical,
  ChartColumn,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleQuestionMark,
  CircleX,
  Clock,
  CornerUpLeft,
  CornerUpRight,
  CreditCard,
  Download,
  Droplet,
  Eye,
  EyeOff,
  FileHeart,
  FileText,
  HeartHandshake,
  HeartPulse,
  History,
  House,
  IdCard,
  Inbox,
  KeyRound,
  List,
  LoaderCircle,
  LocateFixed,
  LocateOff,
  Lock,
  LockOpen,
  LogOut,
  Mail,
  MapPin,
  MapPinOff,
  Menu,
  MessageCircle,
  Moon,
  Navigation,
  NotebookPen,
  Phone,
  Pill,
  Plus,
  Receipt,
  RefreshCw,
  RouteOff,
  Scale,
  Scan,
  ScanFace,
  Send,
  ServerCrash,
  Settings,
  Share2,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  ShieldPlus,
  Siren,
  Smartphone,
  Sparkles,
  Stethoscope,
  Timer,
  TriangleAlert,
  User,
  UserPlus,
  Users,
  WifiOff,
  Wind,
  X,
  type LucideIcon,
  type LucideProps,
} from 'lucide-react-native';
import { Platform } from 'react-native';
import { colors, sizing } from '../theme';

/**
 * Semantic icon registry. Features choose a name by meaning; the glyph and the
 * provider (Lucide, as in the Magic Patterns reference) stay private to the Design System.
 */
export const iconNames = {
  activity: Activity,
  add: Plus,
  ambulance: Ambulance,
  back: ChevronLeft,
  bloodType: Droplet,
  bone: Bone,
  box: Box,
  brain: Brain,
  breathing: Wind,
  call: Phone,
  care: HeartHandshake,
  chart: ChartColumn,
  check: Check,
  checkmark: Check,
  chevronDown: ChevronDown,
  chevronForward: ChevronRight,
  close: X,
  creditCard: CreditCard,
  darkMode: Moon,
  document: FileText,
  download: Download,
  error: CircleX,
  eye: Eye,
  eyeOff: EyeOff,
  faceId: ScanFace,
  heartRate: HeartPulse,
  help: CircleQuestionMark,
  history: History,
  home: House,
  idCard: IdCard,
  inbox: Inbox,
  key: KeyRound,
  list: List,
  loading: LoaderCircle,
  locate: LocateFixed,
  locateOff: LocateOff,
  location: MapPin,
  locationOff: MapPinOff,
  lockClosed: Lock,
  lockOpen: LockOpen,
  logOut: LogOut,
  mail: Mail,
  medical: BriefcaseMedical,
  medicalRecord: FileHeart,
  medication: Pill,
  menu: Menu,
  message: MessageCircle,
  navigation: Navigation,
  notes: NotebookPen,
  notifications: Bell,
  people: Users,
  person: User,
  personAdd: UserPlus,
  plus: Plus,
  receipt: Receipt,
  refresh: RefreshCw,
  routeOff: RouteOff,
  scan: Scan,
  send: Send,
  serverError: ServerCrash,
  settings: Settings,
  share: Share2,
  shield: Shield,
  shieldAlert: ShieldAlert,
  shieldCheck: ShieldCheck,
  shieldOff: ShieldOff,
  shieldPlus: ShieldPlus,
  siren: Siren,
  smartphone: Smartphone,
  sparkles: Sparkles,
  stethoscope: Stethoscope,
  success: CircleCheck,
  time: Clock,
  timer: Timer,
  turnLeft: CornerUpLeft,
  turnRight: CornerUpRight,
  verified: BadgeCheck,
  warning: TriangleAlert,
  weight: Scale,
  wifiOff: WifiOff,
} as const satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof iconNames;

export type IconProps = Omit<LucideProps, 'color' | 'size' | 'accessible' | 'accessibilityLabel' | 'className' | 'data-testid'> & {
  name: IconName;
  size?: number;
  color?: string;
  accessibilityLabel?: string;
  accessible?: boolean;
};

export function Icon({ name, size = sizing.iconMedium, color = colors.text, strokeWidth = 2, accessibilityLabel, accessible, ...props }: IconProps) {
  const Glyph = iconNames[name];
  const meaningful = accessible ?? Boolean(accessibilityLabel);

  return (
    <Glyph
      {...props}
      size={size}
      color={color}
      strokeWidth={strokeWidth}
      // react-native-svg forwards `accessible` to the DOM on the web, where React rejects it; the web relies on `aria-*` instead.
      accessible={meaningful && Platform.OS !== 'web' ? true : undefined}
      aria-label={meaningful ? accessibilityLabel : undefined}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={meaningful ? 'image' : undefined}
      // Lucide hides every glyph unless it detects its own a11y props; labelled icons must stay exposed.
      aria-hidden={!meaningful}
    />
  );
}
