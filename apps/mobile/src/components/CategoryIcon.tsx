import {
  Baby,
  Beer,
  BookOpen,
  Briefcase,
  Bus,
  Camera,
  Cigarette,
  Coffee,
  Cookie,
  Dumbbell,
  Fuel,
  Gift,
  GraduationCap,
  HardHat,
  House,
  Laptop,
  ParkingMeter,
  PartyPopper,
  PawPrint,
  Pill,
  Plane,
  Receipt,
  Scissors,
  Shield,
  Shirt,
  ShoppingCart,
  Smartphone,
  Tag,
  Truck,
  Users,
  Utensils,
  UtensilsCrossed,
  Wrench,
  type LucideIcon,
} from 'lucide-react-native'
import { StyleSheet, View } from 'react-native'

import { colors } from '@/lib/theme'

/**
 * Interim icon set (Lucide) keyed by the same names the database uses (`icon` columns).
 * Swap the implementation for the 31 illustrated SVGs from the prototype without touching callers.
 */
const ICONS: Record<string, LucideIcon> = {
  lunch: Utensils,
  fuel: Fuel,
  coffee: Coffee,
  tools: Wrench,
  snacks: Cookie,
  ride: Bus,
  food: UtensilsCrossed,
  groceries: ShoppingCart,
  cigarettes: Cigarette,
  drinks: Beer,
  gym: Dumbbell,
  phone: Smartphone,
  pets: PawPrint,
  gift: Gift,
  haircut: Scissors,
  medicine: Pill,
  clothes: Shirt,
  parking: ParkingMeter,
  rent: House,
  house: House,
  books: BookOpen,
  fun: PartyPopper,
  kids: Baby,
  bills: Receipt,
  laptop: Laptop,
  gear: Camera,
  bag: Briefcase,
  truck: Truck,
  shield: Shield,
  plane: Plane,
  tag: Tag,
  worker: HardHat,
  student: GraduationCap,
  family: Users,
}

interface Props {
  name: string
  size?: number
  /** Soft pastel circle behind the icon */
  background?: string
}

export function CategoryIcon({ name, size = 40, background = colors.beige }: Props) {
  const Icon = ICONS[name] ?? Tag
  return (
    <View
      style={[
        styles.circle,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: background },
      ]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Icon size={size * 0.52} color={colors.ink} strokeWidth={1.8} />
    </View>
  )
}

const styles = StyleSheet.create({ circle: { alignItems: 'center', justifyContent: 'center' } })
