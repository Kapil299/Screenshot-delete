import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Animated,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

// ─── Types ───────────────────────────────────────────────────────────────────

type Option = { id: string; emoji: string; label: string };
type Step   = { instruction: string; correctId: string; options: Option[] };
type Recipe = {
  name: string; emoji: string; color: string; bgColor: string;
  cookingEmoji: string; steps: Step[];
};

// ─── Recipe Data ─────────────────────────────────────────────────────────────

const RECIPES: Record<string, Recipe> = {
  pizza: {
    name: 'Pizza', emoji: '🍕', color: '#FF6B6B', bgColor: '#FFF5F5', cookingEmoji: '🍽️',
    steps: [
      { instruction: 'Flatten the pizza dough!', correctId: 'dough',
        options: [{ id:'dough',emoji:'🫓',label:'Dough'},{id:'bread',emoji:'🥖',label:'Bread'},{id:'onion',emoji:'🧅',label:'Onion'},{id:'cheese',emoji:'🧀',label:'Cheese'}] },
      { instruction: 'Spread tomato sauce!', correctId: 'sauce',
        options: [{id:'honey',emoji:'🍯',label:'Honey'},{id:'sauce',emoji:'🍅',label:'Tomato Sauce'},{id:'milk',emoji:'🥛',label:'Milk'},{id:'juice',emoji:'🧃',label:'Juice'}] },
      { instruction: 'Sprinkle mozzarella cheese!', correctId: 'cheese',
        options: [{id:'banana',emoji:'🍌',label:'Banana'},{id:'blueberry',emoji:'🫐',label:'Blueberry'},{id:'cheese',emoji:'🧀',label:'Cheese'},{id:'broccoli',emoji:'🥦',label:'Broccoli'}] },
      { instruction: 'Add mushrooms & bell peppers!', correctId: 'mushroom',
        options: [{id:'mushroom',emoji:'🍄',label:'Mushroom'},{id:'corn',emoji:'🌽',label:'Corn'},{id:'orange',emoji:'🍊',label:'Orange'},{id:'eggplant',emoji:'🍆',label:'Eggplant'}] },
      { instruction: 'Bake in the hot oven!', correctId: 'oven',
        options: [{id:'freeze',emoji:'❄️',label:'Freeze'},{id:'oven',emoji:'🔥',label:'Bake!'},{id:'water',emoji:'💧',label:'Water'},{id:'blow',emoji:'🌬️',label:'Blow'}] },
    ],
  },

  burger: {
    name: 'Burger', emoji: '🍔', color: '#FFB347', bgColor: '#FFFAF0', cookingEmoji: '🍽️',
    steps: [
      { instruction: 'Place the bottom bun!', correctId: 'bun',
        options: [{id:'donut',emoji:'🍩',label:'Donut'},{id:'bun',emoji:'🥐',label:'Bun'},{id:'pancake',emoji:'🥞',label:'Pancake'},{id:'waffle',emoji:'🧇',label:'Waffle'}] },
      { instruction: 'Cook the beef patty!', correctId: 'patty',
        options: [{id:'chicken',emoji:'🍗',label:'Chicken'},{id:'fish',emoji:'🐟',label:'Fish'},{id:'patty',emoji:'🥩',label:'Beef Patty'},{id:'egg',emoji:'🥚',label:'Egg'}] },
      { instruction: 'Melt cheese on top!', correctId: 'cheese',
        options: [{id:'banana',emoji:'🍌',label:'Banana'},{id:'butter',emoji:'🧈',label:'Butter'},{id:'chocolate',emoji:'🍫',label:'Choco'},{id:'cheese',emoji:'🧀',label:'Cheese'}] },
      { instruction: 'Add lettuce & tomato!', correctId: 'lettuce',
        options: [{id:'lettuce',emoji:'🥬',label:'Lettuce'},{id:'herb',emoji:'🌿',label:'Herb'},{id:'broccoli',emoji:'🥦',label:'Broccoli'},{id:'basil',emoji:'🍃',label:'Basil'}] },
      { instruction: 'Put on the top bun!', correctId: 'topbun',
        options: [{id:'cupcake',emoji:'🧁',label:'Cupcake'},{id:'topbun',emoji:'🥖',label:'Top Bun'},{id:'bread',emoji:'🍞',label:'Bread'},{id:'cookie',emoji:'🍪',label:'Cookie'}] },
    ],
  },

  fries: {
    name: 'French Fries', emoji: '🍟', color: '#D4AC0D', bgColor: '#FFFEF0', cookingEmoji: '🍳',
    steps: [
      { instruction: 'Peel the potatoes!', correctId: 'potato',
        options: [{id:'sweetpotato',emoji:'🍠',label:'Sweet Potato'},{id:'potato',emoji:'🥔',label:'Potato'},{id:'onion',emoji:'🧅',label:'Onion'},{id:'carrot',emoji:'🥕',label:'Carrot'}] },
      { instruction: 'Cut into thin strips!', correctId: 'knife',
        options: [{id:'knife',emoji:'🔪',label:'Knife'},{id:'spoon',emoji:'🥄',label:'Spoon'},{id:'fork',emoji:'🍴',label:'Fork'},{id:'chopsticks',emoji:'🥢',label:'Chopsticks'}] },
      { instruction: 'Season with salt!', correctId: 'salt',
        options: [{id:'honey',emoji:'🍯',label:'Honey'},{id:'choco',emoji:'🍫',label:'Chocolate'},{id:'salt',emoji:'🧂',label:'Salt'},{id:'sugar',emoji:'🍬',label:'Sugar'}] },
      { instruction: 'Deep fry until golden!', correctId: 'fry',
        options: [{id:'freeze',emoji:'❄️',label:'Freeze'},{id:'fry',emoji:'🔥',label:'Fry!'},{id:'water',emoji:'💧',label:'Soak'},{id:'blow',emoji:'🌬️',label:'Blow'}] },
      { instruction: 'Dip in ketchup!', correctId: 'ketchup',
        options: [{id:'ketchup',emoji:'🍅',label:'Ketchup'},{id:'blueberry',emoji:'🫐',label:'Blueberry'},{id:'honey',emoji:'🍯',label:'Honey'},{id:'milk',emoji:'🥛',label:'Milk'}] },
    ],
  },

  icecream: {
    name: 'Ice Cream', emoji: '🍦', color: '#9B59B6', bgColor: '#F9F0FF', cookingEmoji: '🍦',
    steps: [
      { instruction: 'Grab an ice cream cone!', correctId: 'cone',
        options: [{id:'lollipop',emoji:'🍭',label:'Lollipop'},{id:'cone',emoji:'🍧',label:'Cone'},{id:'candy',emoji:'🍬',label:'Candy'},{id:'cupcake',emoji:'🧁',label:'Cupcake'}] },
      { instruction: 'Scoop vanilla ice cream!', correctId: 'vanilla',
        options: [{id:'vanilla',emoji:'⬜',label:'Vanilla'},{id:'choco',emoji:'🍫',label:'Chocolate'},{id:'strawberry',emoji:'🍓',label:'Strawberry'},{id:'lemon',emoji:'🍋',label:'Lemon'}] },
      { instruction: 'Pour chocolate sauce!', correctId: 'chocosauce',
        options: [{id:'honey',emoji:'🍯',label:'Honey'},{id:'chocosauce',emoji:'🍫',label:'Choco Sauce'},{id:'milk',emoji:'🥛',label:'Milk'},{id:'ketchup',emoji:'🍅',label:'Ketchup'}] },
      { instruction: 'Add rainbow sprinkles!', correctId: 'sprinkles',
        options: [{id:'salt',emoji:'🧂',label:'Salt'},{id:'pepper',emoji:'🌶️',label:'Pepper'},{id:'cheese',emoji:'🧀',label:'Cheese'},{id:'sprinkles',emoji:'🌈',label:'Sprinkles'}] },
      { instruction: 'Top it with a cherry!', correctId: 'cherry',
        options: [{id:'grape',emoji:'🍇',label:'Grape'},{id:'blueberry',emoji:'🫐',label:'Blueberry'},{id:'cherry',emoji:'🍒',label:'Cherry'},{id:'olive',emoji:'🫒',label:'Olive'}] },
    ],
  },

  tacos: {
    name: 'Tacos', emoji: '🌮', color: '#FF7675', bgColor: '#FFF5F5', cookingEmoji: '🍽️',
    steps: [
      { instruction: 'Warm the taco shells!', correctId: 'warm',
        options: [{id:'freeze',emoji:'❄️',label:'Freeze'},{id:'warm',emoji:'🔥',label:'Warm!'},{id:'soak',emoji:'💧',label:'Soak'},{id:'blow',emoji:'🌬️',label:'Blow'}] },
      { instruction: 'Season & cook the beef!', correctId: 'beef',
        options: [{id:'fish',emoji:'🐟',label:'Fish'},{id:'chicken',emoji:'🍗',label:'Chicken'},{id:'beef',emoji:'🥩',label:'Beef'},{id:'egg',emoji:'🥚',label:'Egg'}] },
      { instruction: 'Add shredded cheese!', correctId: 'cheese',
        options: [{id:'banana',emoji:'🍌',label:'Banana'},{id:'broccoli',emoji:'🥦',label:'Broccoli'},{id:'cheese',emoji:'🧀',label:'Cheese'},{id:'choco',emoji:'🍫',label:'Choco'}] },
      { instruction: 'Spoon on the salsa!', correctId: 'salsa',
        options: [{id:'honey',emoji:'🍯',label:'Honey'},{id:'milk',emoji:'🥛',label:'Milk'},{id:'juice',emoji:'🧃',label:'Juice'},{id:'salsa',emoji:'🍅',label:'Salsa'}] },
      { instruction: 'Add creamy guacamole!', correctId: 'guac',
        options: [{id:'orange',emoji:'🍊',label:'Orange'},{id:'grape',emoji:'🍇',label:'Grape'},{id:'guac',emoji:'🥑',label:'Guacamole'},{id:'lemon',emoji:'🍋',label:'Lemon'}] },
    ],
  },

  pancakes: {
    name: 'Pancakes', emoji: '🥞', color: '#D4A96A', bgColor: '#FFF8EE', cookingEmoji: '🍳',
    steps: [
      { instruction: 'Sift the flour!', correctId: 'flour',
        options: [{id:'salt',emoji:'🧂',label:'Salt'},{id:'flour',emoji:'🌾',label:'Flour'},{id:'coffee',emoji:'☕',label:'Coffee'},{id:'cocoa',emoji:'🍫',label:'Cocoa'}] },
      { instruction: 'Crack in the eggs!', correctId: 'egg',
        options: [{id:'lemon',emoji:'🍋',label:'Lemon'},{id:'orange',emoji:'🍊',label:'Orange'},{id:'apple',emoji:'🍎',label:'Apple'},{id:'egg',emoji:'🥚',label:'Egg'}] },
      { instruction: 'Pour in cold milk!', correctId: 'milk',
        options: [{id:'juice',emoji:'🧃',label:'Juice'},{id:'soda',emoji:'🥤',label:'Soda'},{id:'milk',emoji:'🥛',label:'Milk'},{id:'tea',emoji:'🫖',label:'Tea'}] },
      { instruction: 'Cook on the pan!', correctId: 'cook',
        options: [{id:'freeze',emoji:'❄️',label:'Freeze'},{id:'water',emoji:'💧',label:'Water'},{id:'cook',emoji:'🔥',label:'Cook!'},{id:'blow',emoji:'🌬️',label:'Blow'}] },
      { instruction: 'Drizzle maple syrup!', correctId: 'syrup',
        options: [{id:'salt',emoji:'🧂',label:'Salt'},{id:'pepper',emoji:'🌶️',label:'Pepper'},{id:'cheese',emoji:'🧀',label:'Cheese'},{id:'syrup',emoji:'🍯',label:'Maple Syrup'}] },
    ],
  },

  ramen: {
    name: 'Ramen', emoji: '🍜', color: '#3498DB', bgColor: '#EFF8FF', cookingEmoji: '🫕',
    steps: [
      { instruction: 'Make the savory broth!', correctId: 'broth',
        options: [{id:'milk',emoji:'🥛',label:'Milk'},{id:'broth',emoji:'💧',label:'Broth'},{id:'juice',emoji:'🧃',label:'Juice'},{id:'coffee',emoji:'☕',label:'Coffee'}] },
      { instruction: 'Cook the noodles!', correctId: 'noodles',
        options: [{id:'pasta',emoji:'🍝',label:'Pasta'},{id:'noodles',emoji:'🍜',label:'Noodles'},{id:'rice',emoji:'🍚',label:'Rice'},{id:'potato',emoji:'🥔',label:'Potato'}] },
      { instruction: 'Add soy sauce!', correctId: 'soysauce',
        options: [{id:'honey',emoji:'🍯',label:'Honey'},{id:'salt',emoji:'🧂',label:'Salt'},{id:'soysauce',emoji:'🍶',label:'Soy Sauce'},{id:'choco',emoji:'🍫',label:'Choco'}] },
      { instruction: 'Place a soft-boiled egg!', correctId: 'egg',
        options: [{id:'cheese',emoji:'🧀',label:'Cheese'},{id:'egg',emoji:'🥚',label:'Egg'},{id:'banana',emoji:'🍌',label:'Banana'},{id:'blueberry',emoji:'🫐',label:'Blueberry'}] },
      { instruction: 'Garnish with spring onions!', correctId: 'springonion',
        options: [{id:'springonion',emoji:'🌿',label:'Spring Onion'},{id:'basil',emoji:'🍃',label:'Basil'},{id:'lettuce',emoji:'🥬',label:'Lettuce'},{id:'clover',emoji:'🍀',label:'Clover'}] },
    ],
  },

  cupcake: {
    name: 'Cupcake', emoji: '🧁', color: '#E91E8C', bgColor: '#FFF0FB', cookingEmoji: '🥣',
    steps: [
      { instruction: 'Sift in the flour!', correctId: 'flour',
        options: [{id:'salt',emoji:'🧂',label:'Salt'},{id:'flour',emoji:'🌾',label:'Flour'},{id:'coffee',emoji:'☕',label:'Coffee'},{id:'cocoa',emoji:'🍫',label:'Cocoa'}] },
      { instruction: 'Crack in the eggs!', correctId: 'egg',
        options: [{id:'chick',emoji:'🐣',label:'Chick'},{id:'lemon',emoji:'🍋',label:'Lemon'},{id:'egg',emoji:'🥚',label:'Egg'},{id:'orange',emoji:'🍊',label:'Orange'}] },
      { instruction: 'Add melted butter!', correctId: 'butter',
        options: [{id:'cheese',emoji:'🧀',label:'Cheese'},{id:'butter',emoji:'🧈',label:'Butter'},{id:'milk',emoji:'🥛',label:'Milk'},{id:'honey',emoji:'🍯',label:'Honey'}] },
      { instruction: 'Bake until golden!', correctId: 'bake',
        options: [{id:'freeze',emoji:'❄️',label:'Freeze'},{id:'water',emoji:'💧',label:'Water'},{id:'blow',emoji:'🌬️',label:'Blow'},{id:'bake',emoji:'🔥',label:'Bake!'}] },
      { instruction: 'Swirl on the frosting!', correctId: 'frosting',
        options: [{id:'sauce',emoji:'🍅',label:'Sauce'},{id:'frosting',emoji:'🍦',label:'Frosting'},{id:'cheese',emoji:'🧀',label:'Cheese'},{id:'jam',emoji:'🫙',label:'Jam'}] },
    ],
  },

  // ── Indian ──────────────────────────────────────────────────────────────────

  biryani: {
    name: 'Biryani', emoji: '🫕', color: '#E67E22', bgColor: '#FFF7F0', cookingEmoji: '🫕',
    steps: [
      { instruction: 'Wash the basmati rice!', correctId: 'rice',
        options: [{id:'pasta',emoji:'🍝',label:'Pasta'},{id:'noodles',emoji:'🍜',label:'Noodles'},{id:'rice',emoji:'🍚',label:'Basmati Rice'},{id:'potato',emoji:'🥔',label:'Potato'}] },
      { instruction: 'Add whole spices!', correctId: 'spices',
        options: [{id:'choco',emoji:'🍫',label:'Chocolate'},{id:'sugar',emoji:'🍬',label:'Sugar'},{id:'spices',emoji:'🌶️',label:'Spices'},{id:'honey',emoji:'🍯',label:'Honey'}] },
      { instruction: 'Add marinated chicken!', correctId: 'chicken',
        options: [{id:'fish',emoji:'🐟',label:'Fish'},{id:'chicken',emoji:'🍗',label:'Chicken'},{id:'egg',emoji:'🥚',label:'Egg'},{id:'beef',emoji:'🥩',label:'Beef'}] },
      { instruction: 'Pour in saffron milk!', correctId: 'saffron',
        options: [{id:'juice',emoji:'🧃',label:'Juice'},{id:'saffron',emoji:'🥛',label:'Saffron Milk'},{id:'coffee',emoji:'☕',label:'Coffee'},{id:'ice',emoji:'🧊',label:'Ice Water'}] },
      { instruction: 'Garnish with fried onions!', correctId: 'onion',
        options: [{id:'banana',emoji:'🍌',label:'Banana'},{id:'grapes',emoji:'🍇',label:'Grapes'},{id:'onion',emoji:'🧅',label:'Fried Onion'},{id:'blueberry',emoji:'🫐',label:'Blueberry'}] },
    ],
  },

  butterchicken: {
    name: 'Butter Chicken', emoji: '🍗', color: '#E74C3C', bgColor: '#FFF5F5', cookingEmoji: '🫕',
    steps: [
      { instruction: 'Marinate chicken with spices!', correctId: 'marinade',
        options: [{id:'choco',emoji:'🍫',label:'Chocolate'},{id:'sugar',emoji:'🍬',label:'Sugar'},{id:'soda',emoji:'🥤',label:'Soda'},{id:'marinade',emoji:'🌶️',label:'Spice Marinade'}] },
      { instruction: 'Grill the chicken!', correctId: 'grill',
        options: [{id:'freeze',emoji:'❄️',label:'Freeze'},{id:'grill',emoji:'🔥',label:'Grill!'},{id:'water',emoji:'💧',label:'Water'},{id:'blow',emoji:'🌬️',label:'Blow'}] },
      { instruction: 'Cook tomato gravy!', correctId: 'tomato',
        options: [{id:'orange',emoji:'🍊',label:'Orange'},{id:'lemon',emoji:'🍋',label:'Lemon'},{id:'tomato',emoji:'🍅',label:'Tomato'},{id:'blueberry',emoji:'🫐',label:'Blueberry'}] },
      { instruction: 'Add creamy butter!', correctId: 'butter',
        options: [{id:'cheese',emoji:'🧀',label:'Cheese'},{id:'egg',emoji:'🥚',label:'Egg'},{id:'butter',emoji:'🧈',label:'Butter'},{id:'honey',emoji:'🍯',label:'Honey'}] },
      { instruction: 'Stir in fresh cream!', correctId: 'cream',
        options: [{id:'juice',emoji:'🧃',label:'Juice'},{id:'coffee',emoji:'☕',label:'Coffee'},{id:'oil',emoji:'🫙',label:'Oil'},{id:'cream',emoji:'🥛',label:'Cream'}] },
    ],
  },

  samosa: {
    name: 'Samosa', emoji: '🥟', color: '#D4AC0D', bgColor: '#FFFEF0', cookingEmoji: '🍽️',
    steps: [
      { instruction: 'Make the pastry dough!', correctId: 'flour',
        options: [{id:'rice',emoji:'🍚',label:'Rice'},{id:'onion',emoji:'🧅',label:'Onion'},{id:'flour',emoji:'🌾',label:'Flour'},{id:'salt',emoji:'🧂',label:'Salt'}] },
      { instruction: 'Boil and mash potatoes!', correctId: 'potato',
        options: [{id:'carrot',emoji:'🥕',label:'Carrot'},{id:'potato',emoji:'🥔',label:'Potato'},{id:'sweetpotato',emoji:'🍠',label:'Sweet Potato'},{id:'corn',emoji:'🌽',label:'Corn'}] },
      { instruction: 'Add peas & masala spices!', correctId: 'peas',
        options: [{id:'grapes',emoji:'🍇',label:'Grapes'},{id:'blueberry',emoji:'🫐',label:'Blueberry'},{id:'peas',emoji:'🫛',label:'Peas'},{id:'orange',emoji:'🍊',label:'Orange'}] },
      { instruction: 'Fill & fold the dough!', correctId: 'fold',
        options: [{id:'taco',emoji:'🌮',label:'Taco'},{id:'fold',emoji:'🥟',label:'Fold it!'},{id:'pizza',emoji:'🍕',label:'Pizza'},{id:'wrap',emoji:'🌯',label:'Wrap'}] },
      { instruction: 'Deep fry until crispy!', correctId: 'fry',
        options: [{id:'freeze',emoji:'❄️',label:'Freeze'},{id:'fry',emoji:'🔥',label:'Fry!'},{id:'water',emoji:'💧',label:'Boil'},{id:'blow',emoji:'🌬️',label:'Blow'}] },
    ],
  },

  dosa: {
    name: 'Dosa', emoji: '🫓', color: '#27AE60', bgColor: '#F0FFF5', cookingEmoji: '🍳',
    steps: [
      { instruction: 'Soak rice and lentils (dal)!', correctId: 'ricedal',
        options: [{id:'wheat',emoji:'🌾',label:'Wheat'},{id:'potato',emoji:'🥔',label:'Potato'},{id:'ricedal',emoji:'🍚',label:'Rice & Dal'},{id:'broccoli',emoji:'🥦',label:'Broccoli'}] },
      { instruction: 'Grind into smooth batter!', correctId: 'batter',
        options: [{id:'juice',emoji:'🧃',label:'Juice'},{id:'milk',emoji:'🥛',label:'Milk'},{id:'coffee',emoji:'☕',label:'Coffee'},{id:'batter',emoji:'🥣',label:'Batter'}] },
      { instruction: 'Ferment the batter overnight!', correctId: 'ferment',
        options: [{id:'fry',emoji:'🔥',label:'Fry Now'},{id:'freeze',emoji:'❄️',label:'Freeze'},{id:'ferment',emoji:'⏰',label:'Ferment'},{id:'dilute',emoji:'💧',label:'Add Water'}] },
      { instruction: 'Pour on the hot tawa!', correctId: 'tawa',
        options: [{id:'coldpan',emoji:'❄️',label:'Cold Pan'},{id:'tawa',emoji:'🔥',label:'Hot Tawa'},{id:'wetpan',emoji:'💧',label:'Wet Pan'},{id:'icypan',emoji:'🧊',label:'Icy Pan'}] },
      { instruction: 'Fill with potato masala!', correctId: 'masala',
        options: [{id:'choco',emoji:'🍫',label:'Chocolate'},{id:'sugar',emoji:'🍬',label:'Sugar'},{id:'berries',emoji:'🫐',label:'Berries'},{id:'masala',emoji:'🥔',label:'Potato Masala'}] },
    ],
  },

  gulabjamun: {
    name: 'Gulab Jamun', emoji: '🍮', color: '#C0392B', bgColor: '#FFF5F5', cookingEmoji: '🥣',
    steps: [
      { instruction: 'Mix milk powder & flour!', correctId: 'milkpowder',
        options: [{id:'chili',emoji:'🌶️',label:'Chilli'},{id:'salt',emoji:'🧂',label:'Salt'},{id:'milkpowder',emoji:'🥛',label:'Milk Powder'},{id:'pepper',emoji:'🫑',label:'Pepper'}] },
      { instruction: 'Add ghee to the mix!', correctId: 'ghee',
        options: [{id:'oil',emoji:'🫙',label:'Oil'},{id:'ghee',emoji:'🧈',label:'Ghee'},{id:'egg',emoji:'🥚',label:'Egg'},{id:'cheese',emoji:'🧀',label:'Cheese'}] },
      { instruction: 'Shape into smooth balls!', correctId: 'balls',
        options: [{id:'taco',emoji:'🌮',label:'Taco Shape'},{id:'balls',emoji:'⚽',label:'Round Balls'},{id:'flat',emoji:'🥙',label:'Flat Shape'},{id:'square',emoji:'🫓',label:'Square'}] },
      { instruction: 'Deep fry until golden brown!', correctId: 'fry',
        options: [{id:'freeze',emoji:'❄️',label:'Freeze'},{id:'fry',emoji:'🔥',label:'Fry!'},{id:'water',emoji:'💧',label:'Boil'},{id:'blow',emoji:'🌬️',label:'Blow'}] },
      { instruction: 'Soak in rose sugar syrup!', correctId: 'rosesyrup',
        options: [{id:'saltwater',emoji:'🧂',label:'Salt Water'},{id:'lemon',emoji:'🍋',label:'Lemon Juice'},{id:'hotsauce',emoji:'🌶️',label:'Hot Sauce'},{id:'rosesyrup',emoji:'🌹',label:'Rose Syrup'}] },
    ],
  },

  paneertikka: {
    name: 'Paneer Tikka', emoji: '🍢', color: '#8E44AD', bgColor: '#F9F0FF', cookingEmoji: '🍽️',
    steps: [
      { instruction: 'Cut paneer into cubes!', correctId: 'paneer',
        options: [{id:'egg',emoji:'🥚',label:'Egg'},{id:'meat',emoji:'🥩',label:'Meat'},{id:'fish',emoji:'🐟',label:'Fish'},{id:'paneer',emoji:'🧀',label:'Paneer'}] },
      { instruction: 'Mix spicy yogurt marinade!', correctId: 'marinade',
        options: [{id:'honey',emoji:'🍯',label:'Honey'},{id:'choco',emoji:'🍫',label:'Chocolate'},{id:'marinade',emoji:'🌶️',label:'Spice Marinade'},{id:'juice',emoji:'🧃',label:'Juice'}] },
      { instruction: 'Add bell peppers & onion!', correctId: 'onion',
        options: [{id:'banana',emoji:'🍌',label:'Banana'},{id:'grape',emoji:'🍇',label:'Grape'},{id:'cherry',emoji:'🍒',label:'Cherry'},{id:'onion',emoji:'🧅',label:'Onion'}] },
      { instruction: 'Skewer and grill!', correctId: 'grill',
        options: [{id:'freeze',emoji:'❄️',label:'Freeze'},{id:'water',emoji:'💧',label:'Boil'},{id:'blow',emoji:'🌬️',label:'Dry'},{id:'grill',emoji:'🔥',label:'Grill!'}] },
      { instruction: 'Squeeze fresh lemon!', correctId: 'lemon',
        options: [{id:'orange',emoji:'🍊',label:'Orange'},{id:'lemon',emoji:'🍋',label:'Lemon'},{id:'apple',emoji:'🍎',label:'Apple'},{id:'strawberry',emoji:'🍓',label:'Strawberry'}] },
    ],
  },

  mangolassi: {
    name: 'Mango Lassi', emoji: '🥭', color: '#F39C12', bgColor: '#FFFBF0', cookingEmoji: '🥤',
    steps: [
      { instruction: 'Pick ripe sweet mangoes!', correctId: 'mango',
        options: [{id:'orange',emoji:'🍊',label:'Orange'},{id:'lemon',emoji:'🍋',label:'Lemon'},{id:'mango',emoji:'🥭',label:'Mango'},{id:'pineapple',emoji:'🍍',label:'Pineapple'}] },
      { instruction: 'Add fresh yogurt!', correctId: 'yogurt',
        options: [{id:'cheese',emoji:'🧀',label:'Cheese'},{id:'yogurt',emoji:'🥣',label:'Yogurt'},{id:'egg',emoji:'🥚',label:'Egg'},{id:'butter',emoji:'🧈',label:'Butter'}] },
      { instruction: 'Pour in cold milk!', correctId: 'milk',
        options: [{id:'juice',emoji:'🧃',label:'Juice'},{id:'coffee',emoji:'☕',label:'Coffee'},{id:'tea',emoji:'🫖',label:'Tea'},{id:'milk',emoji:'🥛',label:'Milk'}] },
      { instruction: 'Sweeten with sugar!', correctId: 'sugar',
        options: [{id:'salt',emoji:'🧂',label:'Salt'},{id:'pepper',emoji:'🌶️',label:'Pepper'},{id:'sugar',emoji:'🍬',label:'Sugar'},{id:'choco',emoji:'🍫',label:'Cocoa'}] },
      { instruction: 'Blend until silky smooth!', correctId: 'blend',
        options: [{id:'heat',emoji:'🔥',label:'Heat'},{id:'freeze',emoji:'❄️',label:'Freeze'},{id:'smash',emoji:'🔨',label:'Smash'},{id:'blend',emoji:'🌀',label:'Blend!'}] },
    ],
  },
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function CookScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const recipe = RECIPES[id ?? 'pizza'] ?? RECIPES['pizza'];

  const [currentStep, setCurrentStep]   = useState(0);
  const [mistakes, setMistakes]         = useState(0);
  const [addedItems, setAddedItems]     = useState<{ emoji: string; label: string }[]>([]);
  const [wrongId, setWrongId]           = useState<string | null>(null);
  const [completed, setCompleted]       = useState(false);

  const shakeAnim        = useRef(new Animated.Value(0)).current;
  const plateScale       = useRef(new Animated.Value(1)).current;
  const celebrationScale = useRef(new Animated.Value(0)).current;
  const newItemScale     = useRef(new Animated.Value(0)).current;

  const step = recipe.steps[currentStep];

  // Animate new ingredient pop-in whenever addedItems grows
  useEffect(() => {
    if (addedItems.length > 0) {
      newItemScale.setValue(0);
      Animated.spring(newItemScale, { toValue: 1, friction: 4, tension: 60, useNativeDriver: true }).start();
    }
  }, [addedItems.length]);

  const handlePress = useCallback((option: Option) => {
    if (wrongId) return;

    if (option.id === step.correctId) {
      setAddedItems((prev) => [...prev, { emoji: option.emoji, label: option.label }]);

      Animated.sequence([
        Animated.spring(plateScale, { toValue: 1.12, friction: 4, useNativeDriver: true }),
        Animated.spring(plateScale, { toValue: 1, friction: 5, useNativeDriver: true }),
      ]).start();

      if (currentStep + 1 >= recipe.steps.length) {
        setTimeout(() => {
          setCompleted(true);
          Animated.spring(celebrationScale, { toValue: 1, friction: 5, tension: 50, useNativeDriver: true }).start();
        }, 500);
      } else {
        setTimeout(() => setCurrentStep((s) => s + 1), 450);
      }
    } else {
      setMistakes((m) => m + 1);
      setWrongId(option.id);
      shakeAnim.setValue(0);
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 14, duration: 55, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -14, duration: 55, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 9, duration: 55, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -9, duration: 55, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 55, useNativeDriver: true }),
      ]).start(() => setWrongId(null));
    }
  }, [wrongId, step, currentStep, recipe.steps.length, shakeAnim, plateScale, celebrationScale]);

  const handlePlayAgain = () => {
    setCurrentStep(0);
    setMistakes(0);
    setAddedItems([]);
    setWrongId(null);
    setCompleted(false);
    celebrationScale.setValue(0);
  };

  const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
  const hearts = Math.max(0, 5 - mistakes);
  const progress = currentStep / recipe.steps.length;

  // ── Completion Screen ─────────────────────────────────────────────────────
  if (completed) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: recipe.bgColor }]}>
        <StatusBar barStyle="dark-content" />
        <Animated.View style={[styles.celebWrap, { transform: [{ scale: celebrationScale }] }]}>
          <Text style={styles.celebEmoji}>{recipe.emoji}</Text>
          <Text style={styles.celebTitle}>Amazing Job! 🎉</Text>
          <Text style={[styles.celebSubtitle, { color: recipe.color }]}>{recipe.name} is ready!</Text>
          <View style={styles.starsRow}>
            {[1, 2, 3].map((s) => (
              <Text key={s} style={[styles.star, s > stars && styles.starDim]}>⭐</Text>
            ))}
          </View>
          <Text style={styles.mistakeTxt}>
            {mistakes === 0 ? '🏆 Perfect! No mistakes!' : `${mistakes} mistake${mistakes !== 1 ? 's' : ''}`}
          </Text>
          <TouchableOpacity style={[styles.playAgainBtn, { backgroundColor: recipe.color }]} onPress={handlePlayAgain}>
            <Text style={styles.playAgainTxt}>🔄  Play Again</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.chooseBtn} onPress={() => router.back()}>
            <Text style={[styles.chooseTxt, { color: recipe.color }]}>← Choose Recipe</Text>
          </TouchableOpacity>
        </Animated.View>
      </SafeAreaView>
    );
  }

  // ── Game Screen ──────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: recipe.bgColor }]}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#555" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.recipeName}>{recipe.emoji}  {recipe.name}</Text>
          <Text style={styles.stepCount}>Step {currentStep + 1} / {recipe.steps.length}</Text>
        </View>
        <Text style={styles.hearts}>{'❤️'.repeat(Math.min(hearts, 5))}</Text>
      </View>

      {/* Progress bar */}
      <View style={styles.progressTrack}>
        <Animated.View style={[styles.progressFill, {
          width: `${progress * 100}%`,
          backgroundColor: recipe.color,
        }]} />
      </View>

      {/* Cooking area */}
      <Animated.View style={[styles.cookingArea, { transform: [{ scale: plateScale }] }]}>
        <View style={[styles.plate, { borderColor: recipe.color }]}>
          {addedItems.length === 0 ? (
            <Text style={styles.platePlaceholder}>{recipe.cookingEmoji}</Text>
          ) : (
            <View style={styles.ingredientsGrid}>
              {addedItems.map((item, idx) => (
                <Animated.Text
                  key={idx}
                  style={[
                    styles.ingredientDot,
                    idx === addedItems.length - 1 && { transform: [{ scale: newItemScale }] },
                  ]}
                >
                  {item.emoji}
                </Animated.Text>
              ))}
            </View>
          )}
        </View>
      </Animated.View>

      {/* Instruction */}
      <View style={[styles.instructionBox, { borderColor: recipe.color }]}>
        <Text style={styles.instructionTxt}>{step.instruction}</Text>
      </View>

      {/* Ingredient options */}
      <View style={styles.optionsGrid}>
        {step.options.map((option) => (
          <Animated.View
            key={option.id}
            style={[
              styles.optionWrap,
              wrongId === option.id && { transform: [{ translateX: shakeAnim }] },
            ]}
          >
            <TouchableOpacity
              style={[
                styles.optionCard,
                { borderColor: wrongId === option.id ? '#FF0000' : recipe.color },
                wrongId === option.id && styles.wrongCard,
              ]}
              onPress={() => handlePress(option)}
              activeOpacity={0.75}
            >
              <Text style={styles.optionEmoji}>{option.emoji}</Text>
              <Text style={[styles.optionLabel, { color: recipe.color }]}>{option.label}</Text>
            </TouchableOpacity>
          </Animated.View>
        ))}
      </View>
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1 },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  backBtn: {
    padding: 8,
    borderRadius: 18,
    backgroundColor: '#fff',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
  },
  headerCenter: { flex: 1, alignItems: 'center' },
  recipeName: { fontSize: 17, fontWeight: '700', color: '#333' },
  stepCount: { fontSize: 12, color: '#888', marginTop: 2 },
  hearts: { fontSize: 13, letterSpacing: 1 },

  // Progress
  progressTrack: {
    height: 8, backgroundColor: '#E0E0E0',
    marginHorizontal: 16, borderRadius: 4, overflow: 'hidden',
  },
  progressFill: { height: 8, borderRadius: 4 },

  // Cooking plate
  cookingArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  plate: {
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 4,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  platePlaceholder: { fontSize: 64 },
  ingredientsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    padding: 8,
    gap: 4,
  },
  ingredientDot: { fontSize: 34 },

  // Instruction
  instructionBox: {
    marginHorizontal: 16,
    marginBottom: 12,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 14,
    borderWidth: 2,
    backgroundColor: '#fff',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  instructionTxt: { fontSize: 17, fontWeight: '600', color: '#333', textAlign: 'center' },

  // Options
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    paddingBottom: 16,
    gap: 10,
    justifyContent: 'center',
  },
  optionWrap: { width: '46%' },
  optionCard: {
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 2.5,
    backgroundColor: '#fff',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  wrongCard: { backgroundColor: '#FFF0F0' },
  optionEmoji: { fontSize: 38 },
  optionLabel: { fontSize: 12, fontWeight: '700', marginTop: 4 },

  // Completion
  celebWrap: {
    flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24,
  },
  celebEmoji: { fontSize: 96 },
  celebTitle: { fontSize: 32, fontWeight: 'bold', color: '#333', marginTop: 12 },
  celebSubtitle: { fontSize: 18, fontWeight: '600', marginTop: 4 },
  starsRow: { flexDirection: 'row', marginTop: 20, gap: 8 },
  star: { fontSize: 44 },
  starDim: { opacity: 0.25 },
  mistakeTxt: { fontSize: 15, color: '#666', marginTop: 10 },
  playAgainBtn: {
    marginTop: 28,
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 30,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  playAgainTxt: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  chooseBtn: { marginTop: 16, padding: 10 },
  chooseTxt: { fontSize: 16, fontWeight: '600' },
});
