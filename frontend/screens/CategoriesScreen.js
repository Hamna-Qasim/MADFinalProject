// frontend/screens/CategoriesScreen.js

import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, SafeAreaView, StatusBar, ImageBackground,
} from 'react-native';

// ─── Theme ────────────────────────────────────────────────────
const DARK   = '#1A1A1A';
const CREAM  = '#F5F0EB';
const LIGHT  = '#F8F6F3';
const MUTED  = '#BBBAB5';
const BORDER = '#EAE6E0';

// ─── Data ─────────────────────────────────────────────────────
const CATEGORIES = [
  {
    id: '1',
    name: 'Women',
    image: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c',
    sub: ['Summer', 'Winter', 'Stitch', 'Unstitch'],
  },
  {
    id: '2',
    name: 'Men',
    image: 'https://images.pexels.com/photos/30953649/pexels-photo-30953649.jpeg?cs=srgb&dl=pexels-niko-mondi-313367152-30953649.jpg&fm=jpg',
    sub: ['Summer', 'Winter', 'Stitch', 'Unstitch'],
  },
  {
    id: '3',
    name: 'Fragrance',
    image: 'https://images.unsplash.com/photo-1541643600914-78b084683601',
    sub: ['Male', 'Female'],
  },
  {
    id: '4',
    name: 'Sale',
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8',
    sub: ['Discounted Products'],
  },
];

// ─────────────────────────────────────────────────────────────
const CategoriesScreen = ({ navigation }) => {
  const [expanded, setExpanded] = useState(null);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={LIGHT} />

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── HEADER ── */}
        <View style={styles.top}>
          <Text style={styles.eyebrow}>LUXURY COLLECTION</Text>
          <Text style={styles.title}>Shop By{'\n'}Category</Text>
        </View>

        {/* ── CATEGORY CARDS ── */}
        {CATEGORIES.map((item) => (
          <View key={item.id}>
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => setExpanded(expanded === item.id ? null : item.id)}
            >
              <ImageBackground
                source={{ uri: item.image }}
                imageStyle={{ borderRadius: 20 }}
                style={styles.card}
              >
                <View style={styles.overlay}>
                  <Text style={styles.cardTitle}>{item.name.toUpperCase()}</Text>
                  <Text style={styles.cardSub}>PREMIUM COLLECTION</Text>
                </View>

                <View style={styles.expandPill}>
                  <Text style={styles.expandTxt}>
                    {expanded === item.id ? '−' : '+'}
                  </Text>
                </View>
              </ImageBackground>
            </TouchableOpacity>

            {/* ── SUBCATEGORIES ── */}
            {expanded === item.id && (
              <View style={styles.subContainer}>
                {item.sub.map((sub, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.subBtn}
                    activeOpacity={0.7}
                    onPress={() =>
                      navigation.navigate('CategoryDetail', {
                        category: {
                          parentCategory: item.name,
                          subCategory: sub,
                        },
                      })
                    }
                  >
                    <Text style={styles.subText}>{sub.toUpperCase()}</Text>
                    <Text style={styles.arrow}>→</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        ))}

        <View style={{ height: 48 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

export default CategoriesScreen;

// ─── Styles (unchanged) ───────────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: LIGHT },
  top: { paddingHorizontal: 24, paddingTop: 28, marginBottom: 24 },
  eyebrow: { color: MUTED, fontSize: 11, fontWeight: '700', letterSpacing: 3, marginBottom: 10 },
  title: { color: DARK, fontSize: 40, fontWeight: '900', lineHeight: 46, letterSpacing: -0.5 },
  card: { height: 230, marginHorizontal: 18, marginBottom: 14, justifyContent: 'flex-end', borderRadius: 20, overflow: 'hidden', shadowColor: DARK, shadowOpacity: 0.1, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
  overlay: { backgroundColor: 'rgba(26,26,26,0.42)', borderRadius: 20, padding: 24 },
  cardTitle: { color: '#FFFFFF', fontSize: 30, fontWeight: '900', letterSpacing: 2 },
  cardSub: { color: CREAM, marginTop: 6, fontSize: 11, fontWeight: '600', letterSpacing: 2 },
  expandPill: { position: 'absolute', top: 16, right: 16, width: 34, height: 34, borderRadius: 10, backgroundColor: 'rgba(245,240,235,0.92)', justifyContent: 'center', alignItems: 'center' },
  expandTxt: { color: DARK, fontSize: 20, fontWeight: '700', lineHeight: 22 },
  subContainer: { marginHorizontal: 22, marginTop: -4, marginBottom: 16, backgroundColor: CREAM, borderRadius: 16, padding: 12, borderWidth: 1, borderColor: BORDER },
  subBtn: { backgroundColor: '#FFFFFF', paddingVertical: 16, paddingHorizontal: 18, borderRadius: 12, marginBottom: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: BORDER },
  subText: { color: DARK, fontSize: 12, fontWeight: '800', letterSpacing: 1.5 },
  arrow: { color: MUTED, fontSize: 16, fontWeight: '700' },
});