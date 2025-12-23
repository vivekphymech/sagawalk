I'll fix the missing expo-blur dependency and update the modal to use a standard approach without blur effects.

<sagawalkArtifact type="shell">
npm install expo-blur
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/components/CryptoDetailModal.tsx">
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { CryptoAsset } from '../types/Crypto';

interface CryptoDetailModalProps {
  crypto: CryptoAsset;
  onClose: () => void;
  visible: boolean;
}

const CryptoDetailModal: React.FC<CryptoDetailModalProps> = ({ crypto, onClose, visible }) => {
  const formatPrice = (price: number) => {
    if (price < 1) return `$${price.toFixed(4)}`;
    return `$${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatNumber = (num: number) => {
    if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
    return `$${num.toLocaleString()}`;
  };

  const isPositive = crypto.change24h >= 0;

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modalBackground}>
        <View style={styles.modal}>
          <View style={styles.header}>
            <Text style={styles.title}>{crypto.name}</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.content}>
              <View style={styles.priceSection}>
                <Text style={styles.price}>{formatPrice(crypto.price)}</Text>
                <Text style={[styles.change, isPositive ? styles.positive : styles.negative]}>
                  {isPositive ? '+' : ''}{crypto.change24h.toFixed(2)}%
                </Text>
              </View>

              <View style={styles.stats}>
                <View style={styles.statRow}>
                  <Text style={styles.statLabel}>Symbol</Text>
                  <Text style={styles.statValue}>{crypto.symbol}</Text>
                </View>
                
                <View style={styles.statRow}>
                  <Text style={styles.statLabel}>Market Cap</Text>
                  <Text style={styles.statValue}>{formatNumber(crypto.marketCap)}</Text>
                </View>
                
                <View style={styles.statRow}>
                  <Text style={styles.statLabel}>24h Volume</Text>
                  <Text style={styles.statValue}>{formatNumber(crypto.volume)}</Text>
                </View>
              </View>

              <View style={styles.description}>
                <Text style={styles.descriptionTitle}>About {crypto.name}</Text>
                <Text style={styles.descriptionText}>
                  {crypto.name} ({crypto.symbol}) is a digital asset that has been trading in the cryptocurrency market. 
                  Current market data shows {isPositive ? 'positive' : 'negative'} momentum with a 
                  {isPositive ? '+' : ''}{crypto.change24h.toFixed(2)}% change in the last 24 hours.
                </Text>
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modal: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
    maxHeight: '80%',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    fontSize: 18,
    color: '#6b7280',
  },
  content: {
    flex: 1,
  },
  priceSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  price: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  change: {
    fontSize: 18,
    fontWeight: '600',
  },
  positive: {
    color: '#10b981',
  },
  negative: {
    color: '#ef4444',
  },
  stats: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  statValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  description: {
    marginBottom: 16,
  },
  descriptionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#6b7280',
  },
});

export default CryptoDetailModal;
</sagawalkArtifact>

<sagawalkArtifact type="file" filePath="app/screens/CryptoScreen.tsx">
import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet, SafeAreaView, Platform, TextInput } from 'react-native';
import { CryptoAsset } from '../types/Crypto';
import { mockCryptoData } from '../data/cryptoData';
import CryptoCard from '../components/CryptoCard';
import CryptoDetailModal from '../components/CryptoDetailModal';

const CryptoScreen: React.FC = () => {
  const [selectedCrypto, setSelectedCrypto] = useState<CryptoAsset | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredData = mockCryptoData.filter(crypto =>
    crypto.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    crypto.symbol.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCryptoPress = (crypto: CryptoAsset) => {
    setSelectedCrypto(crypto);
  };

  const handleCloseModal = () => {
    setSelectedCrypto(null);
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Text style={styles.title}>Crypto Tracker</Text>
          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search crypto..."
              placeholderTextColor="#9ca3af"
              value={searchTerm}
              onChangeText={setSearchTerm}
            />
          </View>
        </View>

        <FlatList
          data={filteredData}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <CryptoCard
              crypto={item}
              onPress={() => handleCryptoPress(item)}
            />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />

        <CryptoDetailModal
          crypto={selectedCrypto}
          visible={selectedCrypto !== null}
          onClose={handleCloseModal}
        />
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'web' ? 50 : 0,
  },
  header: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 16,
  },
  searchContainer: {
    position: 'relative',
  },
  searchInput: {
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1a1a1a',
  },
  list: {
    paddingTop: 8,
    paddingBottom: 20,
  },
});

export default CryptoScreen;
</sagawalkArtifact>