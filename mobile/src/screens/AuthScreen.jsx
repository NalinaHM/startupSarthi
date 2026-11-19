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
import { mobileApi, session } from '../api/client';

export default function AuthScreen({ onAuthSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [startupName, setStartupName] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [startingCash, setStartingCash] = useState('50000');

  async function handleLogin() {
    if (!email.trim() || !password) {
      Alert.alert('Required', 'Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      const res = await mobileApi.login(email.trim(), password);
      session.setSession(res.access_token, res.user, res.active_workspace?.id);
      onAuthSuccess(res.user, res.active_workspace);
    } catch (err) {
      Alert.alert('Login Failed', err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister() {
    if (!email.trim() || !password || !fullName.trim()) {
      Alert.alert('Required', 'Please fill in name, email, and password.');
      return;
    }
    setLoading(true);
    try {
      const res = await mobileApi.register({
        email: email.trim(),
        password,
        full_name: fullName.trim(),
        startup_name: startupName.trim() || `${fullName.trim()}'s Startup`,
        currency,
        starting_cash: parseFloat(startingCash) || 0,
      });
      session.setSession(res.access_token, res.user, res.active_workspace?.id);
      onAuthSuccess(res.user, res.active_workspace);
    } catch (err) {
      Alert.alert('Registration Failed', err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin() {
    setLoading(true);
    try {
      const res = await mobileApi.login('demo@insightiq.local', 'password123');
      session.setSession(res.access_token, res.user, res.active_workspace?.id);
      onAuthSuccess(res.user, res.active_workspace);
    } catch (err) {
      Alert.alert('Demo Login Notice', err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.brandBox}>
          <View style={styles.brandMark}>
            <Text style={styles.brandMarkText}>IQ</Text>
          </View>
          <Text style={styles.brandTitle}>InsightIQ</Text>
          <Text style={styles.brandSub}>Financial Intelligence for Founders</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.tabRow}>
            <TouchableOpacity
              style={[styles.tabBtn, mode === 'login' && styles.tabBtnActive]}
              onPress={() => setMode('login')}
            >
              <Text style={[styles.tabBtnText, mode === 'login' && styles.tabBtnTextActive]}>Sign In</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabBtn, mode === 'register' && styles.tabBtnActive]}
              onPress={() => setMode('register')}
            >
              <Text style={[styles.tabBtnText, mode === 'register' && styles.tabBtnTextActive]}>Register</Text>
            </TouchableOpacity>
          </View>

          {mode === 'register' && (
            <>
              <Text style={styles.label}>Full Name</Text>
              <TextInput
                style={styles.input}
                placeholder="Alex Morgan"
                placeholderTextColor="#94a3b8"
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
              />

              <Text style={styles.label}>Startup / Business Name</Text>
              <TextInput
                style={styles.input}
                placeholder="Apex SaaS"
                placeholderTextColor="#94a3b8"
                value={startupName}
                onChangeText={setStartupName}
              />

              <View style={styles.row}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={styles.label}>Currency</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="USD or INR"
                    placeholderTextColor="#94a3b8"
                    value={currency}
                    onChangeText={setCurrency}
                    autoCapitalize="characters"
                  />
                </View>
                <View style={{ flex: 1, marginLeft: 8 }}>
                  <Text style={styles.label}>Opening Cash</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="50000"
                    placeholderTextColor="#94a3b8"
                    keyboardType="numeric"
                    value={startingCash}
                    onChangeText={setStartingCash}
                  />
                </View>
              </View>
            </>
          )}

          <Text style={styles.label}>Founder Email</Text>
          <TextInput
            style={styles.input}
            placeholder="founder@startup.com"
            placeholderTextColor="#94a3b8"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="••••••••••••"
            placeholderTextColor="#94a3b8"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={mode === 'login' ? handleLogin : handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryBtnText}>
                {mode === 'login' ? 'Sign In to Workspace' : 'Create Founder Account'}
              </Text>
            )}
          </TouchableOpacity>

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR QUICK TEST</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity style={styles.demoBtn} onPress={handleDemoLogin} disabled={loading}>
            <Text style={styles.demoBtnText}>⚡ 1-Click Continue as Demo Founder</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  scroll: { padding: 24, justifyContent: 'center', minHeight: '100%' },
  brandBox: { alignItems: 'center', marginBottom: 28 },
  brandMark: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: '#4f46e5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  brandMarkText: { color: '#fff', fontSize: 22, fontWeight: '900' },
  brandTitle: { color: '#fff', fontSize: 26, fontWeight: '800', letterSpacing: -0.5 },
  brandSub: { color: '#94a3b8', fontSize: 13, marginTop: 4 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 22,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    borderRadius: 10,
    padding: 4,
    marginBottom: 18,
  },
  tabBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8 },
  tabBtnActive: { backgroundColor: '#ffffff', elevation: 1 },
  tabBtnText: { color: '#64748b', fontSize: 13, fontWeight: '600' },
  tabBtnTextActive: { color: '#0f172a', fontWeight: '700' },
  label: { fontSize: 12, fontWeight: '700', color: '#475569', marginBottom: 5, marginTop: 10 },
  input: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0f172a',
  },
  row: { flexDirection: 'row' },
  primaryBtn: {
    backgroundColor: '#4f46e5',
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 18,
  },
  primaryBtnText: { color: '#ffffff', fontSize: 14, fontWeight: '700' },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#e2e8f0' },
  dividerText: { marginHorizontal: 8, fontSize: 10, fontWeight: '700', color: '#94a3b8' },
  demoBtn: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderStyle: 'dashed',
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  demoBtnText: { color: '#4f46e5', fontSize: 13, fontWeight: '700' },
});
