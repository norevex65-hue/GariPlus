import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const COLORS = {
  background: '#071B45',
  surface: '#102957',
  raised: '#173565',
  border: '#28436E',
  text: '#F7F9FF',
  muted: '#B7C7E4',
  green: '#34B77A',
  orange: '#F5A33B',
};

const CATEGORIES = ['Tous', 'Berline', 'SUV / Van', 'Pickup'] as const;
type VehicleCategory = (typeof CATEGORIES)[number];

const VEHICLES: {
  category: Exclude<VehicleCategory, 'Tous'>;
  description: string;
  name: string;
  seats: number;
  transmission: string;
}[] = [
  {
    name: 'Toyota Corolla',
    category: 'Berline',
    description: 'Confortable pour vos déplacements en ville.',
    seats: 5,
    transmission: 'Manuelle',
  },
  {
    name: 'Toyota Noah',
    category: 'SUV / Van',
    description: 'Spacieuse pour les familles et les groupes.',
    seats: 7,
    transmission: 'Automatique',
  },
  {
    name: 'Toyota Hilux',
    category: 'Pickup',
    description: 'Pratique pour les trajets et le transport.',
    seats: 5,
    transmission: 'Manuelle',
  },
];

export default function VehiclesScreen() {
  const [category, setCategory] = useState<VehicleCategory>('Tous');
  const [search, setSearch] = useState('');
  const filteredVehicles = useMemo(() => {
    const query = search.trim().toLowerCase();
    return VEHICLES.filter((vehicle) => {
      const matchesCategory = category === 'Tous' || vehicle.category === category;
      const matchesSearch = !query || vehicle.name.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [category, search]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Retour à l’accueil"
            onPress={() => router.replace('/')}
            style={styles.backButton}>
            <Text style={styles.backArrow}>‹</Text>
            <Text style={styles.backText}>Accueil</Text>
          </Pressable>

          <View style={styles.header}>
            <Text style={styles.eyebrow}>CATALOGUE PUBLIC</Text>
            <Text style={styles.title}>Véhicules à Bukavu</Text>
            <Text style={styles.subtitle}>
              Parcourez les véhicules disponibles sans créer de compte.
            </Text>
          </View>

          <View style={styles.demoNotice}>
            <Text style={styles.demoNoticeTitle}>Catalogue de démonstration</Text>
            <Text style={styles.demoNoticeText}>
              Ces exemples illustrent le catalogue. Les annonces réelles apparaîtront lorsque les
              propriétaires ajouteront leurs véhicules.
            </Text>
          </View>

          <TextInput
            accessibilityLabel="Rechercher un véhicule"
            onChangeText={setSearch}
            placeholder="Rechercher un véhicule"
            placeholderTextColor="#8093B5"
            style={styles.searchInput}
            value={search}
          />

          <ScrollView
            horizontal
            contentContainerStyle={styles.categoryList}
            showsHorizontalScrollIndicator={false}>
            {CATEGORIES.map((item) => {
              const selected = category === item;
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  key={item}
                  onPress={() => setCategory(item)}
                  style={[styles.categoryChip, selected && styles.categoryChipSelected]}>
                  <Text style={[styles.categoryText, selected && styles.categoryTextSelected]}>
                    {item}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.vehicleList}>
            {filteredVehicles.length ? (
              filteredVehicles.map((vehicle) => (
                <VehicleCard
                  key={vehicle.name}
                  category={vehicle.category}
                  description={vehicle.description}
                  name={vehicle.name}
                  seats={vehicle.seats}
                  transmission={vehicle.transmission}
                  onAction={() =>
                    router.push({
                      pathname: '/account-form',
                      params: { mode: 'register', role: 'client', vehicle: vehicle.name },
                    })
                  }
                />
              ))
            ) : (
              <Text style={styles.emptyState}>Aucun véhicule ne correspond à cette recherche.</Text>
            )}
          </View>

          <View style={styles.ownerCallout}>
            <Text style={styles.ownerCalloutTitle}>Vous êtes propriétaire ou chauffeur ?</Text>
            <Text style={styles.ownerCalloutText}>
              Créez un compte pour accéder à votre espace de gestion.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/login', params: { mode: 'register' } })}
              style={({ pressed }) => [styles.accountButton, pressed && styles.pressed]}>
              <Text style={styles.accountButtonText}>Créer un compte</Text>
              <Text style={styles.accountArrow}>›</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

type VehicleCardProps = {
  category: Exclude<VehicleCategory, 'Tous'>;
  description: string;
  name: string;
  onAction: () => void;
  seats: number;
  transmission: string;
};

function VehicleCard({
  category,
  description,
  name,
  onAction,
  seats,
  transmission,
}: VehicleCardProps) {
  return (
    <View style={styles.vehicleCard}>
      <View style={styles.vehicleArtwork}>
        <Text style={styles.artworkLabel}>{category.toUpperCase()}</Text>
        <View style={styles.car}>
          <View style={styles.carRoof}>
            <View style={styles.carWindow} />
          </View>
          <View style={styles.carBody} />
          <View style={[styles.carWheel, styles.carWheelLeft]} />
          <View style={[styles.carWheel, styles.carWheelRight]} />
        </View>
        <View style={styles.demoBadge}>
          <Text style={styles.demoBadgeText}>DISPONIBLE · DÉMO</Text>
        </View>
      </View>

      <View style={styles.vehicleDetails}>
        <View style={styles.vehicleTitleRow}>
          <View style={styles.vehicleTitleWrap}>
            <Text style={styles.vehicleName}>{name}</Text>
            <Text style={styles.vehicleCategory}>{category}</Text>
          </View>
          <Text style={styles.vehicleArrow}>›</Text>
        </View>
        <Text style={styles.vehicleDescription}>{description}</Text>
        <View style={styles.vehicleMeta}>
          <Text style={styles.vehicleMetaText}>{seats} places</Text>
          <View style={styles.metaDivider} />
          <Text style={styles.vehicleMetaText}>{transmission}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Continuer avec ${name}`}
          onPress={onAction}
          style={({ pressed }) => [styles.vehicleAction, pressed && styles.pressed]}>
          <Text style={styles.vehicleActionText}>Réserver ce véhicule</Text>
          <Text style={styles.vehicleActionArrow}>›</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  content: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginBottom: 21,
  },
  backArrow: {
    color: COLORS.text,
    fontSize: 30,
    lineHeight: 32,
    marginRight: 7,
  },
  backText: {
    color: COLORS.muted,
    fontSize: 14,
    fontWeight: '600',
  },
  header: {
    marginBottom: 20,
  },
  eyebrow: {
    color: COLORS.green,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 8,
  },
  title: {
    color: COLORS.text,
    fontSize: 28,
    lineHeight: 35,
    fontWeight: '800',
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 6,
  },
  demoNotice: {
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#15365B',
    borderWidth: 1,
    borderColor: '#31567D',
    marginBottom: 16,
  },
  demoNoticeTitle: {
    color: COLORS.orange,
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 5,
  },
  demoNoticeText: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
  },
  searchInput: {
    minHeight: 50,
    paddingHorizontal: 15,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.text,
    fontSize: 14,
  },
  categoryList: {
    gap: 9,
    paddingVertical: 15,
  },
  categoryChip: {
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryChipSelected: {
    backgroundColor: COLORS.green,
    borderColor: COLORS.green,
  },
  categoryText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '600',
  },
  categoryTextSelected: {
    color: '#062B29',
    fontWeight: '800',
  },
  vehicleList: {
    gap: 14,
  },
  vehicleCard: {
    overflow: 'hidden',
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  vehicleArtwork: {
    height: 145,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DDEAF6',
  },
  artworkLabel: {
    position: 'absolute',
    top: 13,
    left: 15,
    color: '#4C6484',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  car: {
    width: 184,
    height: 73,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  carRoof: {
    width: 102,
    height: 37,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#345A82',
    borderTopLeftRadius: 33,
    borderTopRightRadius: 26,
    borderWidth: 3,
    borderColor: '#27486D',
  },
  carWindow: {
    width: 75,
    height: 22,
    backgroundColor: '#B9D2E5',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 18,
  },
  carBody: {
    width: 178,
    height: 31,
    marginTop: -1,
    borderRadius: 12,
    backgroundColor: '#416A95',
    borderWidth: 3,
    borderColor: '#27486D',
  },
  carWheel: {
    position: 'absolute',
    bottom: -3,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#182D4A',
    borderWidth: 4,
    borderColor: '#6685A5',
  },
  carWheelLeft: {
    left: 28,
  },
  carWheelRight: {
    right: 28,
  },
  demoBadge: {
    position: 'absolute',
    right: 13,
    top: 12,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  demoBadgeText: {
    color: '#4C6484',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  vehicleDetails: {
    padding: 15,
  },
  vehicleTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  vehicleTitleWrap: {
    flex: 1,
  },
  vehicleName: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '800',
  },
  vehicleCategory: {
    color: COLORS.green,
    fontSize: 11,
    fontWeight: '700',
    marginTop: 3,
  },
  vehicleArrow: {
    color: COLORS.muted,
    fontSize: 27,
  },
  vehicleDescription: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
  },
  vehicleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
  },
  vehicleMetaText: {
    color: '#D4E1F4',
    fontSize: 11,
    fontWeight: '600',
  },
  metaDivider: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: COLORS.orange,
  },
  emptyState: {
    padding: 20,
    color: COLORS.muted,
    fontSize: 14,
    textAlign: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
  },
  ownerCallout: {
    padding: 17,
    marginTop: 21,
    borderRadius: 19,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  ownerCalloutTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '800',
  },
  ownerCalloutText: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
    marginBottom: 13,
  },
  accountButton: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    borderRadius: 13,
    backgroundColor: COLORS.green,
  },
  pressed: {
    opacity: 0.8,
  },
  accountButtonText: {
    color: '#062B29',
    fontSize: 13,
    fontWeight: '800',
  },
  accountArrow: {
    color: '#062B29',
    fontSize: 22,
    fontWeight: '700',
  },
  vehicleAction: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    marginTop: 16,
    borderRadius: 13,
    backgroundColor: COLORS.green,
  },
  vehicleActionText: {
    color: '#062B29',
    fontSize: 13,
    fontWeight: '800',
  },
  vehicleActionArrow: {
    color: '#062B29',
    fontSize: 20,
    fontWeight: '700',
  },
});
