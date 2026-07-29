import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, FlatList, StyleSheet, Pressable } from 'react-native';
import { Searchbar, Text, IconButton, FAB, Button } from 'react-native-paper';
import { useSQLiteContext } from 'expo-sqlite';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import type { HomeStackParamList } from '../navigation/types';
import type { Memo, SortOrder } from '../types/memo';
import { fetchMemos, setMemoChecked, PAGE_SIZE } from '../db/memos';
import { formatDate } from '../utils/date';

type Nav = NativeStackNavigationProp<HomeStackParamList, 'Home'>;

export default function HomeScreen() {
  const db = useSQLiteContext();
  const navigation = useNavigation<Nav>();
  const { t } = useTranslation();

  const [searchInput, setSearchInput] = useState('');
  const [searchText, setSearchText] = useState('');
  const [dueDateOrder, setDueDateOrder] = useState<SortOrder>('asc');
  const [memos, setMemos] = useState<Memo[]>([]);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  // Starts false: FlatList can fire onEndReached during the very first layout,
  // before loadFirstPage's useFocusEffect has even run. If hasMore defaulted to
  // true, that early call would race loadFirstPage and double-append the same
  // page (each offset:0 fetch racing the other) before loadingRef is ever set.
  const [hasMore, setHasMore] = useState(false);
  const loadingRef = useRef(false);

  const loadFirstPage = useCallback(async () => {
    loadingRef.current = true;
    try {
      const rows = await fetchMemos(db, { searchText, dueDateOrder, offset: 0 });
      setMemos(rows);
      setHasMore(rows.length === PAGE_SIZE);
    } finally {
      loadingRef.current = false;
    }
  }, [db, searchText, dueDateOrder]);

  useFocusEffect(
    useCallback(() => {
      loadFirstPage();
    }, [loadFirstPage])
  );

  useEffect(() => {
    const handle = setTimeout(() => setSearchText(searchInput), 300);
    return () => clearTimeout(handle);
  }, [searchInput]);

  const handleLoadMore = useCallback(async () => {
    if (loadingRef.current || !hasMore) return;
    loadingRef.current = true;
    try {
      const rows = await fetchMemos(db, { searchText, dueDateOrder, offset: memos.length });
      setMemos((prev) => [...prev, ...rows]);
      setHasMore(rows.length === PAGE_SIZE);
    } finally {
      loadingRef.current = false;
    }
  }, [db, searchText, dueDateOrder, memos.length, hasMore]);

  const handleToggleChecked = useCallback(
    async (id: string, checked: boolean) => {
      await setMemoChecked(db, id, checked);
      loadFirstPage();
    },
    [db, loadFirstPage]
  );

  const handleClear = () => {
    setSearchInput('');
    setSearchText('');
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <Searchbar
          placeholder={t('home.searchPlaceholder')}
          onChangeText={setSearchInput}
          value={searchInput}
          style={styles.searchbar}
        />
        <Button onPress={handleClear}>{t('home.clear')}</Button>
      </View>
      <FlatList
        data={memos}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const expanded = expandedIds.has(item.id);
          return (
            <Pressable onPress={() => toggleExpand(item.id)} style={styles.row}>
              <IconButton
                // react-native-paper's <Checkbox> renders nothing under this project's
                // New Architecture / Fabric setup (verified: zero pixels drawn where it
                // should be). IconButton uses the same MaterialCommunityIcons glyph path
                // as every other icon in the app, which does render correctly, so it's
                // used here as a drop-in checkbox toggle instead.
                icon={item.checked ? 'checkbox-marked' : 'checkbox-blank-outline'}
                onPress={() => handleToggleChecked(item.id, !item.checked)}
              />
              <View style={styles.rowContent}>
                <Text numberOfLines={expanded ? undefined : 1}>{item.content}</Text>
              </View>
              <Text style={styles.dueDate}>{formatDate(item.dueDate)}</Text>
              <IconButton icon="pencil" onPress={() => navigation.navigate('Edit', { id: item.id })} />
            </Pressable>
          );
        }}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.3}
        ListEmptyComponent={<Text style={styles.empty}>{t('home.empty')}</Text>}
      />
      <FAB
        icon={dueDateOrder === 'asc' ? 'sort-ascending' : 'sort-descending'}
        style={styles.sortFab}
        size="small"
        onPress={() => setDueDateOrder((o) => (o === 'asc' ? 'desc' : 'asc'))}
      />
      <FAB icon="plus" style={styles.fab} onPress={() => navigation.navigate('Input')} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8 },
  searchbar: { flex: 1, marginVertical: 8 },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8 },
  rowContent: { flex: 1 },
  dueDate: { marginHorizontal: 4 },
  empty: { textAlign: 'center', marginTop: 32 },
  fab: { position: 'absolute', right: 16, bottom: 16 },
  sortFab: { position: 'absolute', right: 24, bottom: 88 },
});
