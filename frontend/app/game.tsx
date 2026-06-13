import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export const RECIPES = [
  // Western
  { id: 'pizza',        name: 'Pizza',          emoji: '🍕', color: '#FF6B6B', bgColor: '#FFF5F5' },
  { id: 'burger',       name: 'Burger',         emoji: '🍔', color: '#FFB347', bgColor: '#FFFAF0' },
  { id: 'fries',        name: 'French Fries',   emoji: '🍟', color: '#F4D03F', bgColor: '#FFFEF0' },
  { id: 'icecream',     name: 'Ice Cream',      emoji: '🍦', color: '#9B59B6', bgColor: '#F9F0FF' },
  { id: 'tacos',        name: 'Tacos',          emoji: '🌮', color: '#FF7675', bgColor: '#FFF5F5' },
  { id: 'pancakes',     name: 'Pancakes',       emoji: '🥞', color: '#D4A96A', bgColor: '#FFF8EE' },
  { id: 'ramen',        name: 'Ramen',          emoji: '🍜', color: '#3498DB', bgColor: '#EFF8FF' },
  { id: 'cupcake',      name: 'Cupcake',        emoji: '🧁', color: '#E91E8C', bgColor: '#FFF0FB' },
  // Indian
  { id: 'biryani',      name: 'Biryani',        emoji: '🫕', color: '#E67E22', bgColor: '#FFF7F0' },
  { id: 'butterchicken',name: 'Butter Chicken', emoji: '🍗', color: '#E74C3C', bgColor: '#FFF5F5' },
  { id: 'samosa',       name: 'Samosa',         emoji: '🥟', color: '#D4AC0D', bgColor: '#FFFEF0' },
  { id: 'dosa',         name: 'Dosa',           emoji: '🫓', color: '#27AE60', bgColor: '#F0FFF5' },
  { id: 'gulabjamun',   name: 'Gulab Jamun',    emoji: '🍮', color: '#C0392B', bgColor: '#FFF5F5' },
  { id: 'paneertikka',  name: 'Paneer Tikka',   emoji: '🍢', color: '#8E44AD', bgColor: '#F9F0FF' },
  { id: 'mangolassi',   name: 'Mango Lassi',    emoji: '🥭', color: '#F39C12', bgColor: '#FFFBF0' },
];

const SECTION_LABELS = [
  { label: '🌍 World Kitchen', ids: ['pizza','burger','fries','icecream','tacos','pancakes','ramen','cupcake'] },
  { label: '🇮🇳 Indian Kitchen', ids: ['biryani','butterchicken','samosa','dosa','gulabjamun','paneertikka','mangolassi'] },
];

export default function GameScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#555" />
        </TouchableOpacity>
        <Text style={styles.chefEmoji}>👨‍🍳</Text>
        <Text style={styles.title}>Bimiboo Kitchen!</Text>
        <Text style={styles.subtitle}>Pick a recipe to cook</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {SECTION_LABELS.map((section) => {
          const sectionRecipes = RECIPES.filter((r) => section.ids.includes(r.id));
          return (
            <View key={section.label} style={styles.section}>
              <Text style={styles.sectionLabel}>{section.label}</Text>
              <View style={styles.grid}>
                {sectionRecipes.map((recipe) => (
                  <TouchableOpacity
                    key={recipe.id}
                    style={[styles.card, { backgroundColor: recipe.bgColor, borderColor: recipe.color }]}
                    onPress={() => router.push({ pathname: '/cook', params: { id: recipe.id } })}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.cardEmoji}>{recipe.emoji}</Text>
                    <Text style={[styles.cardName, { color: recipe.color }]}>{recipe.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          );
        })}
        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF9E6' },
  header: {
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 16,
    paddingHorizontal: 20,
  },
  backBtn: {
    position: 'absolute',
    left: 20,
    top: 8,
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
  },
  chefEmoji: { fontSize: 48, marginBottom: 4 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#333' },
  subtitle: { fontSize: 14, color: '#888', marginTop: 2 },
  scroll: { paddingHorizontal: 16 },
  section: { marginBottom: 8 },
  sectionLabel: {
    fontSize: 17,
    fontWeight: '700',
    color: '#444',
    marginBottom: 10,
    marginTop: 8,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  card: {
    width: '47%',
    paddingVertical: 18,
    borderRadius: 20,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  cardEmoji: { fontSize: 48 },
  cardName: { fontSize: 13, fontWeight: '700', marginTop: 6, textAlign: 'center' },
});
