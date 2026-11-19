import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { mobileApi } from '../api/client';

const SUGGESTIONS = [
  'What is my burn rate and runway?',
  'What were my top expenses?',
  'What is my latest net profit?',
];

export default function AskAssistantScreen() {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'ai',
      text: 'Hello Founder! I am your InsightIQ Assistant. All answers are grounded strictly in your verified backend financial calculations (zero invented math). Ask me about your burn rate, runway, or spending.',
      metrics: null,
    },
  ]);

  async function handleSend(qToSend) {
    const q = (qToSend || question).trim();
    if (!q) return;

    const userMsg = { role: 'user', text: q };
    setMessages((prev) => [...prev, userMsg]);
    setQuestion('');
    setLoading(true);

    try {
      const res = await mobileApi.askAssistant(q);
      const aiMsg = {
        role: 'ai',
        text: res.answer,
        metrics: res.cited_metrics || null,
        mode: res.mode,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      Alert.alert('Assistant Error', err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <ScrollView style={styles.chatArea} contentContainerStyle={styles.scroll}>
        {messages.map((msg, idx) => (
          <View
            key={idx}
            style={[styles.bubble, msg.role === 'user' ? styles.userBubble : styles.aiBubble]}
          >
            <Text style={[styles.bubbleText, msg.role === 'user' ? styles.userText : styles.aiText]}>
              {msg.text}
            </Text>

            {msg.metrics && (
              <View style={styles.metricsBox}>
                <Text style={styles.metricsTitle}>Verified Cited Metrics:</Text>
                {Object.entries(msg.metrics).map(([k, v]) => (
                  <Text key={k} style={styles.metricItem}>
                    • {k}: {typeof v === 'object' ? JSON.stringify(v) : String(v)}
                  </Text>
                ))}
              </View>
            )}
          </View>
        ))}

        {loading && (
          <View style={[styles.bubble, styles.aiBubble, styles.loadingRow]}>
            <ActivityIndicator size="small" color="#4f46e5" />
            <Text style={styles.loadingText}>Checking verified ledger KPIs...</Text>
          </View>
        )}
      </ScrollView>

      {/* Suggestion Chips */}
      <View style={styles.suggestionsRow}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {SUGGESTIONS.map((s, i) => (
            <TouchableOpacity key={i} style={styles.chip} onPress={() => handleSend(s)}>
              <Text style={styles.chipText}>{s}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Input Box */}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Ask a question about your finances..."
          placeholderTextColor="#94a3b8"
          value={question}
          onChangeText={setQuestion}
          onSubmitEditing={() => handleSend()}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={() => handleSend()} disabled={loading}>
          <Text style={styles.sendBtnText}>Ask</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  chatArea: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 20 },
  bubble: { padding: 14, borderRadius: 14, marginBottom: 12, maxWidth: '85%' },
  userBubble: { alignSelf: 'flex-end', backgroundColor: '#4f46e5' },
  aiBubble: { alignSelf: 'flex-start', backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e2e8f0' },
  bubbleText: { fontSize: 13, lineHeight: 18 },
  userText: { color: '#ffffff', fontWeight: '500' },
  aiText: { color: '#0f172a' },
  metricsBox: { marginTop: 10, paddingTop: 8, borderTopWidth: 1, borderColor: '#e2e8f0' },
  metricsTitle: { fontSize: 10, fontWeight: '700', color: '#64748b', textTransform: 'uppercase' },
  metricItem: { fontSize: 11, color: '#059669', fontWeight: '600', marginTop: 2 },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  loadingText: { fontSize: 12, color: '#64748b' },
  suggestionsRow: { paddingHorizontal: 12, paddingBottom: 8 },
  chip: { backgroundColor: '#eef2ff', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, marginRight: 6 },
  chipText: { color: '#4f46e5', fontSize: 11, fontWeight: '600' },
  inputRow: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: '#0f172a',
    marginRight: 8,
  },
  sendBtn: { backgroundColor: '#4f46e5', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 },
  sendBtnText: { color: '#ffffff', fontWeight: '700', fontSize: 13 },
});
