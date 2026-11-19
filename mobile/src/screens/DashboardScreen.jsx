import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { mobileApi, session } from '../api/client';

export default function DashboardScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState(null);

  const fetchDashboard = useCallback(async () => {
    try {
      setError(null);
      const data = await mobileApi.getDashboard();
      setDashboard(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4f46e5" />
        <Text style={styles.loadingText}>Calculating runway and burn metrics...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>Cannot Connect to Backend</Text>
        <Text style={styles.errorSub}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={fetchDashboard}>
          <Text style={styles.retryBtnText}>Retry Connection</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const kpis = dashboard?.kpis || {};
  const ws = dashboard?.workspace || {};
  const alerts = dashboard?.alerts || [];
  const currency = ws?.currency || 'USD';

  function formatMoney(amount) {
    if (amount === undefined || amount === null) return `${currency} 0`;
    return `${currency} ${amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
  }

  const runwayStatusColors = {
    critical: { bg: '#fee2e2', text: '#dc2626' },
    warning: { bg: '#fef3c7', text: '#d97706' },
    moderate: { bg: '#fef9c3', text: '#ca8a04' },
    healthy: { bg: '#dcfce7', text: '#15803d' },
  };

  const statusStyle = runwayStatusColors[kpis.runway_status] || runwayStatusColors.healthy;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scroll}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4f46e5']} />}
    >
      {/* Workspace Header */}
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.workspaceName}>{ws.name || 'Startup Workspace'}</Text>
          <Text style={styles.workspaceSub}>
            Financial Intelligence Cockpit • {currency}
          </Text>
        </View>
      </View>

      {/* Hero Cash Balance Card */}
      <View style={styles.heroCard}>
        <Text style={styles.heroLabel}>Available Cash Balance</Text>
        <Text style={styles.heroValue}>{formatMoney(kpis.current_cash)}</Text>
        <View style={styles.heroBadgeRow}>
          <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
            <Text style={[styles.statusBadgeText, { color: statusStyle.text }]}>
              {kpis.runway_label || 'Calculated'}
            </Text>
          </View>
          <Text style={styles.heroSubText}>
            Runway: {kpis.runway_months !== null ? `${kpis.runway_months} months` : 'Sustainable'}
          </Text>
        </View>
      </View>

      {/* 3 Secondary KPI Cards */}
      <View style={styles.kpiGrid}>
        <View style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>Net Monthly Burn</Text>
          <Text style={[styles.kpiValue, { color: kpis.trailing_net_burn > 0 ? '#dc2626' : '#15803d' }]}>
            {formatMoney(kpis.trailing_net_burn)}
          </Text>
          <Text style={styles.kpiNote}>Trailing 3-mo avg</Text>
        </View>

        <View style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>Gross Burn</Text>
          <Text style={styles.kpiValue}>{formatMoney(kpis.trailing_gross_burn)}</Text>
          <Text style={styles.kpiNote}>Monthly outflow</Text>
        </View>
      </View>

      <View style={styles.kpiGrid}>
        <View style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>Latest Revenue</Text>
          <Text style={[styles.kpiValue, { color: '#15803d' }]}>{formatMoney(kpis.latest_revenue)}</Text>
          <Text style={styles.kpiNote}>Month: {kpis.latest_month || 'Current'}</Text>
        </View>

        <View style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>Net Profit / Loss</Text>
          <Text style={[styles.kpiValue, { color: kpis.latest_net_profit >= 0 ? '#15803d' : '#dc2626' }]}>
            {formatMoney(kpis.latest_net_profit)}
          </Text>
          <Text style={styles.kpiNote}>Accrual P&L</Text>
        </View>
      </View>

      {/* Early Risk Warnings */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Early Risk Warnings & Alerts</Text>
        {alerts.length > 0 ? (
          alerts.map((alert, idx) => (
            <View key={idx} style={[styles.alertItem, alert.severity === 'critical' ? styles.alertCrit : styles.alertWarn]}>
              <Text style={styles.alertTitle}>{alert.title}</Text>
              <Text style={styles.alertDetail}>{alert.detail}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.noAlertsText}>✅ No immediate liquidity or burn alerts detected.</Text>
        )}
      </View>

      {/* Plain-English Monthly Summary */}
      {dashboard?.summary && (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Founder Monthly Briefing</Text>
          <Text style={styles.summaryHeadline}>{dashboard.summary.headline}</Text>
          <Text style={styles.summaryBody}>{dashboard.summary.narrative}</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scroll: { padding: 16, paddingBottom: 32 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: '#f8fafc' },
  loadingText: { marginTop: 12, fontSize: 13, color: '#64748b' },
  errorTitle: { fontSize: 16, fontWeight: '700', color: '#0f172a', marginBottom: 6 },
  errorSub: { fontSize: 13, color: '#64748b', textAlign: 'center', marginBottom: 16 },
  retryBtn: { backgroundColor: '#4f46e5', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  retryBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  headerRow: { marginBottom: 14 },
  workspaceName: { fontSize: 20, fontWeight: '800', color: '#0f172a', letterSpacing: -0.3 },
  workspaceSub: { fontSize: 12, color: '#64748b', marginTop: 2 },
  heroCard: {
    backgroundColor: '#0f172a',
    borderRadius: 16,
    padding: 20,
    marginBottom: 14,
    shadowColor: '#0f172a',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 3,
  },
  heroLabel: { fontSize: 12, fontWeight: '600', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.5 },
  heroValue: { fontSize: 32, fontWeight: '900', color: '#ffffff', marginVertical: 6, letterSpacing: -0.5 },
  heroBadgeRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  statusBadgeText: { fontSize: 11, fontWeight: '800' },
  heroSubText: { fontSize: 12, color: '#cbd5e1', fontWeight: '600' },
  kpiGrid: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  kpiCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  kpiLabel: { fontSize: 11, fontWeight: '700', color: '#64748b' },
  kpiValue: { fontSize: 17, fontWeight: '800', color: '#0f172a', marginVertical: 4 },
  kpiNote: { fontSize: 10, color: '#94a3b8' },
  sectionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginTop: 10,
  },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: '#0f172a', marginBottom: 12 },
  alertItem: { padding: 12, borderRadius: 10, marginBottom: 8 },
  alertCrit: { backgroundColor: '#fff1f2', borderWidth: 1, borderColor: '#fecdd3' },
  alertWarn: { backgroundColor: '#fffbeb', borderWidth: 1, borderColor: '#fde68a' },
  alertTitle: { fontSize: 13, fontWeight: '700', color: '#0f172a', marginBottom: 3 },
  alertDetail: { fontSize: 11, color: '#475569', lineHeight: 16 },
  noAlertsText: { fontSize: 12, color: '#15803d', fontWeight: '600' },
  summaryHeadline: { fontSize: 14, fontWeight: '700', color: '#0f172a', marginBottom: 6 },
  summaryBody: { fontSize: 12, color: '#475569', lineHeight: 18 },
});
