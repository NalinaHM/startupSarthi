import React, { useState } from 'react';
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { session } from './src/api/client';
import AskAssistantScreen from './src/screens/AskAssistantScreen';
import AuthScreen from './src/screens/AuthScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import TransactionsScreen from './src/screens/TransactionsScreen';

const TABS = [
  { id: 'dashboard', label: 'Cockpit', icon: '📊' },
  { id: 'transactions', label: 'Ledger', icon: '📋' },
  { id: 'assistant', label: 'Assistant', icon: '🤖' },
  { id: 'settings', label: 'Settings', icon: '⚙️' },
];

export default function App() {
  const [user, setUser] = useState(null);
  const [activeWorkspace, setActiveWorkspace] = useState(null);
  const [currentTab, setCurrentTab] = useState('dashboard');

  function handleAuthSuccess(loggedInUser, workspace) {
    setUser(loggedInUser);
    setActiveWorkspace(workspace);
  }

  function handleSignOut() {
    session.clearSession();
    setUser(null);
    setActiveWorkspace(null);
    setCurrentTab('dashboard');
  }

  function handleWorkspaceSwitched(newWs) {
    setActiveWorkspace(newWs);
  }

  if (!user) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor="#0f172a" />
        <AuthScreen onAuthSuccess={handleAuthSuccess} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

      {/* Top Mobile Brand Bar */}
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <View style={styles.brandMark}>
            <Text style={styles.brandMarkText}>IQ</Text>
          </View>
          <View>
            <Text style={styles.brandTitle}>InsightIQ</Text>
            <Text style={styles.workspaceText}>
              {activeWorkspace?.name || 'SaaS Workspace'} • {activeWorkspace?.currency || 'USD'}
            </Text>
          </View>
        </View>
      </View>

      {/* Tab Screen Content */}
      <View style={styles.content}>
        {currentTab === 'dashboard' && <DashboardScreen />}
        {currentTab === 'transactions' && <TransactionsScreen />}
        {currentTab === 'assistant' && <AskAssistantScreen />}
        {currentTab === 'settings' && (
          <SettingsScreen
            user={user}
            onSignOut={handleSignOut}
            onWorkspaceSwitched={handleWorkspaceSwitched}
          />
        )}
      </View>

      {/* Bottom Navigation Bar */}
      <View style={styles.bottomNav}>
        {TABS.map((tab) => {
          const isActive = currentTab === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={[styles.navItem, isActive && styles.navItemActive]}
              onPress={() => setCurrentTab(tab.id)}
            >
              <Text style={styles.navIcon}>{tab.icon}</Text>
              <Text style={[styles.navLabel, isActive && styles.navLabelActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#ffffff' },
  topBar: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderColor: '#e2e8f0',
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandMark: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#4f46e5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandMarkText: { color: '#ffffff', fontWeight: '900', fontSize: 14 },
  brandTitle: { fontSize: 16, fontWeight: '800', color: '#0f172a', letterSpacing: -0.3 },
  workspaceText: { fontSize: 11, color: '#64748b', fontWeight: '600' },
  content: { flex: 1, backgroundColor: '#f8fafc' },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderColor: '#e2e8f0',
    paddingVertical: 8,
    paddingBottom: 10,
  },
  navItem: { flex: 1, alignItems: 'center', paddingVertical: 4 },
  navItemActive: {},
  navIcon: { fontSize: 18, marginBottom: 2 },
  navLabel: { fontSize: 10, fontWeight: '600', color: '#64748b' },
  navLabelActive: { color: '#4f46e5', fontWeight: '800' },
});
