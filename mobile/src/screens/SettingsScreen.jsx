import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { mobileApi, session } from '../api/client';

export default function SettingsScreen({ user, onSignOut, onWorkspaceSwitched }) {
  const [workspaces, setWorkspaces] = useState([]);
  const [apiHost, setApiHost] = useState(session.getApiBase());
  const [newWsName, setNewWsName] = useState('');
  const [creatingWs, setCreatingWs] = useState(false);

  useEffect(() => {
    loadWorkspaces();
  }, []);

  async function loadWorkspaces() {
    try {
      const res = await mobileApi.listWorkspaces();
      setWorkspaces(res || []);
    } catch {
      // Ignored if offline
    }
  }

  function handleSaveHost() {
    session.setApiBase(apiHost.trim());
    Alert.alert('Saved', `API host updated to:\n${session.getApiBase()}`);
  }

  async function handleSwitchWorkspace(ws) {
    session.setSession(session.getToken(), user, ws.id);
    Alert.alert('Switched', `Active workspace is now "${ws.name}"`);
    if (onWorkspaceSwitched) onWorkspaceSwitched(ws);
  }

  async function handleCreateWorkspace() {
    if (!newWsName.trim()) {
      Alert.alert('Required', 'Please enter a startup name.');
      return;
    }
    setCreatingWs(true);
    try {
      const res = await mobileApi.createWorkspace({
        name: newWsName.trim(),
        currency: 'USD',
        starting_cash: 50000,
      });
      setNewWsName('');
      Alert.alert('Success', `Workspace "${res.name}" created!`);
      loadWorkspaces();
      handleSwitchWorkspace(res);
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setCreatingWs(false);
    }
  }

  async function handleSeedDemo() {
    try {
      const res = await mobileApi.seedDemo();
      Alert.alert('Success', res.message || 'Loaded 8-month SaaS demo transactions.');
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  }

  async function handleReset() {
    Alert.alert('Clear Ledger', 'Are you sure you want to delete all transactions in this workspace?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear All',
        style: 'destructive',
        onPress: async () => {
          try {
            await mobileApi.resetWorkspace();
            Alert.alert('Cleared', 'All workspace records cleared.');
          } catch (err) {
            Alert.alert('Error', err.message);
          }
        },
      },
    ]);
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      {/* User Identity Card */}
      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user?.full_name ? user.full_name.charAt(0).toUpperCase() : 'F'}
          </Text>
        </View>
        <Text style={styles.userName}>{user?.full_name || 'Founder'}</Text>
        <Text style={styles.userEmail}>{user?.email || 'founder@startup.com'}</Text>
      </View>

      {/* Startup Workspaces Switcher */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Your Startup Workspaces</Text>
        {workspaces.map((ws) => (
          <TouchableOpacity
            key={ws.id}
            style={[styles.wsRow, session.getWorkspaceId() === ws.id && styles.wsRowActive]}
            onPress={() => handleSwitchWorkspace(ws)}
          >
            <View>
              <Text style={styles.wsName}>{ws.name}</Text>
              <Text style={styles.wsRole}>{ws.currency} • {ws.role}</Text>
            </View>
            {session.getWorkspaceId() === ws.id && (
              <View style={styles.activeTag}>
                <Text style={styles.activeTagText}>Active</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}

        <View style={styles.addWsRow}>
          <TextInput
            style={styles.addWsInput}
            placeholder="New Startup Name..."
            placeholderTextColor="#94a3b8"
            value={newWsName}
            onChangeText={setNewWsName}
          />
          <TouchableOpacity style={styles.addWsBtn} onPress={handleCreateWorkspace} disabled={creatingWs}>
            <Text style={styles.addWsBtnText}>+ Add</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Server Connection URL */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Backend API Endpoint</Text>
        <Text style={styles.hint}>
          Android Emulator: http://10.0.2.2:8000/api{'\n'}
          Physical Phone on LAN: http://192.168.x.x:8000/api
        </Text>
        <TextInput
          style={styles.input}
          value={apiHost}
          onChangeText={setApiHost}
          placeholder="http://10.0.2.2:8000/api"
          placeholderTextColor="#94a3b8"
          autoCapitalize="none"
        />
        <TouchableOpacity style={styles.saveHostBtn} onPress={handleSaveHost}>
          <Text style={styles.saveHostBtnText}>Save Server URL</Text>
        </TouchableOpacity>
      </View>

      {/* Demo Controls */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Quick Demo Controls</Text>
        <TouchableOpacity style={styles.actionBtn} onPress={handleSeedDemo}>
          <Text style={styles.actionBtnText}>⚡ Load 8-Month SaaS Demo Dataset</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, styles.dangerBtn]} onPress={handleReset}>
          <Text style={[styles.actionBtnText, styles.dangerBtnText]}>🗑 Clear Workspace Ledger</Text>
        </TouchableOpacity>
      </View>

      {/* Sign Out */}
      <TouchableOpacity style={styles.signOutBtn} onPress={onSignOut}>
        <Text style={styles.signOutText}>Sign Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scroll: { padding: 16, paddingBottom: 40 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#4f46e5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    alignSelf: 'center',
  },
  avatarText: { color: '#fff', fontSize: 18, fontWeight: '800' },
  userName: { fontSize: 16, fontWeight: '800', color: '#0f172a', textAlign: 'center' },
  userEmail: { fontSize: 12, color: '#64748b', textAlign: 'center', marginTop: 2 },
  sectionTitle: { fontSize: 13, fontWeight: '800', color: '#0f172a', marginBottom: 10 },
  wsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#f8fafc',
    marginBottom: 6,
  },
  wsRowActive: { backgroundColor: '#eef2ff', borderWidth: 1, borderColor: '#6366f1' },
  wsName: { fontSize: 13, fontWeight: '700', color: '#0f172a' },
  wsRole: { fontSize: 11, color: '#64748b', marginTop: 1 },
  activeTag: { backgroundColor: '#4f46e5', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
  activeTagText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  addWsRow: { flexDirection: 'row', marginTop: 8 },
  addWsInput: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontSize: 12,
    color: '#0f172a',
    marginRight: 6,
  },
  addWsBtn: { backgroundColor: '#4f46e5', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  addWsBtnText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  hint: { fontSize: 11, color: '#64748b', lineHeight: 16, marginBottom: 8 },
  input: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 12,
    color: '#0f172a',
    marginBottom: 8,
  },
  saveHostBtn: { backgroundColor: '#0f172a', paddingVertical: 9, borderRadius: 8, alignItems: 'center' },
  saveHostBtnText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  actionBtn: { backgroundColor: '#f1f5f9', paddingVertical: 10, borderRadius: 8, alignItems: 'center', marginBottom: 6 },
  actionBtnText: { fontSize: 12, fontWeight: '700', color: '#0f172a' },
  dangerBtn: { backgroundColor: '#fff1f2' },
  dangerBtnText: { color: '#e11d48' },
  signOutBtn: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 4,
  },
  signOutText: { color: '#e11d48', fontWeight: '700', fontSize: 13 },
});
