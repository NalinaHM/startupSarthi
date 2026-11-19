import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { mobileApi } from '../api/client';

const COMMON_CATEGORIES = [
  'SaaS Subscriptions',
  'Consulting & Services',
  'Payroll & Founders',
  'Cloud & Hosting',
  'Marketing & Growth',
  'Software & Tools',
  'Operations & Legal',
];

export default function AddTransactionModal({ visible, onClose, onCreated }) {
  const [loading, setLoading] = useState(false);
  const [txType, setTxType] = useState('expense'); // 'revenue' | 'expense'
  const [status, setStatus] = useState('cleared'); // 'cleared' | 'pending'
  const [category, setCategory] = useState('Payroll & Founders');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [txDate, setTxDate] = useState(new Date().toISOString().slice(0, 10));

  async function handleSubmit() {
    const val = parseFloat(amount);
    if (!val || val <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a positive numeric amount.');
      return;
    }
    if (!category.trim()) {
      Alert.alert('Required', 'Category cannot be empty.');
      return;
    }

    setLoading(true);
    try {
      const res = await mobileApi.createTransaction({
        tx_date: txDate.trim(),
        tx_type: txType,
        category: category.trim(),
        amount: val,
        description: description.trim(),
        status,
      });
      onCreated(res);
      // Reset
      setAmount('');
      setDescription('');
      onClose();
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <Text style={styles.title}>Log Transaction</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {/* Type Switcher */}
            <View style={styles.toggleRow}>
              <TouchableOpacity
                style={[styles.toggleBtn, txType === 'revenue' && styles.toggleRevenue]}
                onPress={() => {
                  setTxType('revenue');
                  setCategory('SaaS Subscriptions');
                }}
              >
                <Text style={[styles.toggleText, txType === 'revenue' && styles.toggleTextActive]}>
                  + Revenue Inflow
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleBtn, txType === 'expense' && styles.toggleExpense]}
                onPress={() => {
                  setTxType('expense');
                  setCategory('Payroll & Founders');
                }}
              >
                <Text style={[styles.toggleText, txType === 'expense' && styles.toggleTextActive]}>
                  - Expense Outflow
                </Text>
              </TouchableOpacity>
            </View>

            {/* Amount */}
            <Text style={styles.label}>Amount</Text>
            <TextInput
              style={styles.amountInput}
              placeholder="0.00"
              placeholderTextColor="#94a3b8"
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
              autoFocus
            />

            {/* Quick Category Chips */}
            <Text style={styles.label}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsRow}>
              {COMMON_CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.chip, category === cat && styles.chipActive]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={[styles.chipText, category === cat && styles.chipTextActive]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TextInput
              style={styles.input}
              placeholder="Custom category name"
              placeholderTextColor="#94a3b8"
              value={category}
              onChangeText={setCategory}
            />

            {/* Description */}
            <Text style={styles.label}>Description / Note</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. AWS monthly bill or Enterprise client invoice"
              placeholderTextColor="#94a3b8"
              value={description}
              onChangeText={setDescription}
            />

            {/* Date & Cash Timing Status */}
            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Text style={styles.label}>Date (YYYY-MM-DD)</Text>
                <TextInput
                  style={styles.input}
                  value={txDate}
                  onChangeText={setTxDate}
                  placeholder="2026-11-16"
                  placeholderTextColor="#94a3b8"
                />
              </View>
              <View style={{ flex: 1, marginLeft: 8 }}>
                <Text style={styles.label}>Cash Timing</Text>
                <View style={styles.statusRow}>
                  <TouchableOpacity
                    style={[styles.statusBtn, status === 'cleared' && styles.statusBtnActive]}
                    onPress={() => setStatus('cleared')}
                  >
                    <Text style={[styles.statusBtnText, status === 'cleared' && styles.statusBtnTextActive]}>
                      Cleared
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.statusBtn, status === 'pending' && styles.statusBtnActive]}
                    onPress={() => setStatus('pending')}
                  >
                    <Text style={[styles.statusBtnText, status === 'pending' && styles.statusBtnTextActive]}>
                      Pending
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={loading}>
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitBtnText}>Save Entry to Ledger</Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.6)', justifyContent: 'flex-end' },
  card: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '90%',
  },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  title: { fontSize: 17, fontWeight: '800', color: '#0f172a' },
  closeBtn: { padding: 6 },
  closeBtnText: { fontSize: 16, color: '#64748b', fontWeight: '700' },
  body: { paddingBottom: 20 },
  toggleRow: { flexDirection: 'row', backgroundColor: '#f1f5f9', borderRadius: 10, padding: 3, marginBottom: 14 },
  toggleBtn: { flex: 1, paddingVertical: 9, alignItems: 'center', borderRadius: 8 },
  toggleRevenue: { backgroundColor: '#10b981' },
  toggleExpense: { backgroundColor: '#e11d48' },
  toggleText: { fontSize: 12, fontWeight: '700', color: '#64748b' },
  toggleTextActive: { color: '#ffffff' },
  label: { fontSize: 12, fontWeight: '700', color: '#475569', marginBottom: 6, marginTop: 10 },
  amountInput: {
    backgroundColor: '#f8fafc',
    borderWidth: 2,
    borderColor: '#4f46e5',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 22,
    fontWeight: '800',
    color: '#0f172a',
  },
  chipsRow: { flexDirection: 'row', marginBottom: 8 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    marginRight: 6,
  },
  chipActive: { backgroundColor: '#eef2ff', borderWidth: 1, borderColor: '#6366f1' },
  chipText: { fontSize: 11, color: '#64748b', fontWeight: '600' },
  chipTextActive: { color: '#4f46e5', fontWeight: '700' },
  input: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: '#0f172a',
  },
  row: { flexDirection: 'row', marginTop: 4 },
  statusRow: { flexDirection: 'row', gap: 4 },
  statusBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8, backgroundColor: '#f1f5f9' },
  statusBtnActive: { backgroundColor: '#0f172a' },
  statusBtnText: { fontSize: 11, fontWeight: '700', color: '#64748b' },
  statusBtnTextActive: { color: '#ffffff' },
  submitBtn: {
    backgroundColor: '#4f46e5',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 10,
  },
  submitBtnText: { color: '#ffffff', fontSize: 14, fontWeight: '700' },
});
