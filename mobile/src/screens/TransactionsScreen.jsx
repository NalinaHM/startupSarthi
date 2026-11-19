import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { mobileApi } from '../api/client';
import AddTransactionModal from './AddTransactionModal';

export default function TransactionsScreen() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [filterType, setFilterType] = useState('all'); // 'all' | 'revenue' | 'expense'
  const [search, setSearch] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  const fetchTransactions = useCallback(async () => {
    try {
      const filters = {};
      if (filterType !== 'all') filters.tx_type = filterType;
      if (search.trim()) filters.search = search.trim();
      const res = await mobileApi.listTransactions(filters);
      setTransactions(res.transactions || []);
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filterType, search]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchTransactions();
  }, [fetchTransactions]);

  function handleDelete(id, desc) {
    Alert.alert('Delete Transaction', `Are you sure you want to remove "${desc || 'entry'}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await mobileApi.deleteTransaction(id);
            setTransactions((prev) => prev.filter((t) => t.id !== id));
          } catch (err) {
            Alert.alert('Delete failed', err.message);
          }
        },
      },
    ]);
  }

  function renderItem({ item }) {
    const isRev = item.tx_type === 'revenue';
    return (
      <View style={styles.card}>
        <View style={styles.cardLeft}>
          <Text style={styles.txDate}>{item.tx_date}</Text>
          <Text style={styles.txCategory}>{item.category}</Text>
          {item.description ? <Text style={styles.txDesc}>{item.description}</Text> : null}
        </View>

        <View style={styles.cardRight}>
          <Text style={[styles.txAmount, isRev ? styles.revAmount : styles.expAmount]}>
            {isRev ? '+' : '-'} {item.amount.toLocaleString()}
          </Text>
          <View style={[styles.statusBadge, item.status === 'cleared' ? styles.statusCleared : styles.statusPending]}>
            <Text style={[styles.statusText, item.status === 'cleared' ? styles.statusTextCleared : styles.statusTextPending]}>
              {item.status}
            </Text>
          </View>
          <TouchableOpacity onPress={() => handleDelete(item.id, item.description)} style={styles.delBtn}>
            <Text style={styles.delBtnText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Search & Filter Bar */}
      <View style={styles.filterSection}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search category or memo..."
          placeholderTextColor="#94a3b8"
          value={search}
          onChangeText={setSearch}
        />

        <View style={styles.filterRow}>
          {['all', 'revenue', 'expense'].map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.filterChip, filterType === t && styles.filterChipActive]}
              onPress={() => setFilterType(t)}
            >
              <Text style={[styles.filterChipText, filterType === t && styles.filterChipTextActive]}>
                {t.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* List */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color="#4f46e5" />
        </View>
      ) : (
        <FlatList
          data={transactions}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4f46e5']} />}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyText}>No transactions found for this filter.</Text>
            </View>
          }
        />
      )}

      {/* Floating Action Button */}
      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Text style={styles.fabText}>+ Log</Text>
      </TouchableOpacity>

      <AddTransactionModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onCreated={() => fetchTransactions()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  filterSection: { padding: 14, backgroundColor: '#ffffff', borderBottomWidth: 1, borderColor: '#e2e8f0' },
  searchInput: {
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: '#0f172a',
    marginBottom: 8,
  },
  filterRow: { flexDirection: 'row', gap: 6 },
  filterChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, backgroundColor: '#f1f5f9' },
  filterChipActive: { backgroundColor: '#4f46e5' },
  filterChipText: { fontSize: 11, fontWeight: '700', color: '#64748b' },
  filterChipTextActive: { color: '#ffffff' },
  list: { padding: 14, paddingBottom: 80 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardLeft: { flex: 1, marginRight: 10 },
  txDate: { fontSize: 10, color: '#94a3b8', fontWeight: '700' },
  txCategory: { fontSize: 13, fontWeight: '700', color: '#0f172a', marginVertical: 2 },
  txDesc: { fontSize: 11, color: '#64748b' },
  cardRight: { alignItems: 'flex-end', justifyContent: 'center' },
  txAmount: { fontSize: 14, fontWeight: '800' },
  revAmount: { color: '#10b981' },
  expAmount: { color: '#e11d48' },
  statusBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, marginTop: 4 },
  statusCleared: { backgroundColor: '#ecfdf5' },
  statusPending: { backgroundColor: '#fffbeb' },
  statusText: { fontSize: 9, fontWeight: '700' },
  statusTextCleared: { color: '#059669' },
  statusTextPending: { color: '#d97706' },
  delBtn: { marginTop: 4, paddingVertical: 2 },
  delBtnText: { fontSize: 10, color: '#94a3b8' },
  center: { padding: 30, alignItems: 'center' },
  emptyText: { color: '#94a3b8', fontSize: 12 },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#4f46e5',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    shadowColor: '#4f46e5',
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 5,
  },
  fabText: { color: '#fff', fontWeight: '800', fontSize: 13 },
});
