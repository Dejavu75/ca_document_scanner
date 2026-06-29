import React from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore } from '../store/appStore';
import { HistoryEntry } from '../types';

export function HistoryScreen() {
  const history = useAppStore((s) => s.history);
  const clearHistory = useAppStore((s) => s.clearHistory);

  function handleClear() {
    Alert.alert('Limpiar historial', '¿Eliminar todos los registros?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: clearHistory },
    ]);
  }

  if (history.length === 0) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📭</Text>
          <Text style={styles.emptyText}>Todavía no enviaste ninguna foto.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={[...history].reverse()}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => <HistoryCard entry={item} />}
        ListFooterComponent={
          <TouchableOpacity style={styles.clearBtn} onPress={handleClear}>
            <Text style={styles.clearBtnText}>Limpiar historial</Text>
          </TouchableOpacity>
        }
      />
    </SafeAreaView>
  );
}

function HistoryCard({ entry }: { entry: HistoryEntry }) {
  const ok = entry.result.status === 'success';
  const date = new Date(entry.result.timestamp).toLocaleString('es-AR');

  return (
    <View style={card.container}>
      <Image source={{ uri: entry.photo.uri }} style={card.thumb} resizeMode="cover" />
      <View style={card.body}>
        <Text style={card.email} numberOfLines={1}>{entry.emailConfig.recipientEmail}</Text>
        <Text style={card.date}>{date}</Text>
        <View style={[card.badge, ok ? card.badgeOk : card.badgeErr]}>
          <Text style={card.badgeText}>{ok ? '✓ Enviado' : '✗ Error'}</Text>
        </View>
        {!ok && <Text style={card.errMsg} numberOfLines={2}>{entry.result.message}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0F172A' },
  list: { padding: 16, gap: 10 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  emptyIcon: { fontSize: 48 },
  emptyText: { color: '#475569', fontSize: 15 },
  clearBtn: { alignSelf: 'center', marginTop: 8, padding: 12 },
  clearBtnText: { color: '#EF4444', fontSize: 13 },
});

const card = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    overflow: 'hidden',
  },
  thumb: { width: 80, height: 80, backgroundColor: '#334155' },
  body: { flex: 1, padding: 12, gap: 4, justifyContent: 'center' },
  email: { color: '#F1F5F9', fontSize: 13, fontWeight: '600' },
  date: { color: '#64748B', fontSize: 11 },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 2,
  },
  badgeOk: { backgroundColor: '#14532D' },
  badgeErr: { backgroundColor: '#7F1D1D' },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  errMsg: { color: '#FCA5A5', fontSize: 11 },
});
