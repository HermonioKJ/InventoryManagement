import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Pressable,
  TextInput,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import globalstyle from '../globalstyle';

const ITEMS_PER_PAGE = 10;

const DEFAULT_DATA = [
  { code: 'Ax30', name: 'Product 1', inventory: 23, unit: '1ml', category: 'Category A' },
  { code: 'Ax31', name: 'Product 2', inventory: 24, unit: '1ml', category: 'Category A' },
  { code: 'Ax32', name: 'Product 3', inventory: 30, unit: '1ml', category: 'Category A' },
  { code: 'Ax33', name: 'Product 4', inventory: 15, unit: '2ml', category: 'Category B' },
  { code: 'Ax34', name: 'Product 5', inventory: 12, unit: '2ml', category: 'Category B' },
  { code: 'Ax35', name: 'Product 6', inventory: 40, unit: '5ml', category: 'Category B' },
  { code: 'Ax30', name: 'Product 1', inventory: 23, unit: '1ml', category: 'Category C' },
  { code: 'Ax31', name: 'Product 2', inventory: 24, unit: '1ml', category: 'Category C' },
  { code: 'Ax32', name: 'Product 3', inventory: 30, unit: '1ml', category: 'Category C' },
  { code: 'Ax33', name: 'Product 4', inventory: 15, unit: '2ml', category: 'Category D' },
  { code: 'Ax34', name: 'Product 5', inventory: 12, unit: '2ml', category: 'Category D' },
  { code: 'Ax35', name: 'Product 6', inventory: 40, unit: '5ml', category: 'Category D' },
];

export default function InStockTable() {
  const [tableData, setTableData] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [editableItem, setEditableItem] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editableFields, setEditableFields] = useState({});
  const [page, setPage] = useState(1);

  /* ---------- LOAD ---------- */
  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem('inventory');

      if (saved) {
        const parsed = JSON.parse(saved);

        // migrate missing fields
        const migrated = parsed.map(item => ({
          category: 'Uncategorized',
          ...item,
        }));

        setTableData(migrated);
      } else {
        setTableData(DEFAULT_DATA);
      }
    })();
  }, []);

  /* ---------- AUTO SAVE ---------- */
  useEffect(() => {
    AsyncStorage.setItem('inventory', JSON.stringify(tableData));
  }, [tableData]);

  /* ---------- PAGINATION ---------- */
  const totalPages = Math.max(1, Math.ceil(tableData.length / ITEMS_PER_PAGE));
  const paginatedData = tableData.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

  /* ---------- RESET (DEV) ---------- */
  const resetInventory = async () => {
    await AsyncStorage.removeItem('inventory');
    setTableData(DEFAULT_DATA);
    setPage(1);
    setModalVisible(false);
    Alert.alert('Dev Reset', 'Local inventory reset to defaults');
  };

  /* ---------- ROW PRESS ---------- */
  const onRowPress = (item) => {
    setSelectedItem(item);
    setEditableFields({ ...item });
    setEditableItem(false);
    setModalVisible(true);
  };

  /* ---------- DELETE ---------- */
  const handleDelete = () => {
    const updated = tableData.filter(i => i.code !== selectedItem.code);
    setTableData(updated);

    const maxPage = Math.max(1, Math.ceil(updated.length / ITEMS_PER_PAGE));
    setPage(p => Math.min(p, maxPage));

    setModalVisible(false);
    setSelectedItem(null);
  };

  /* ---------- RENDER ROW ---------- */
  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.row} onPress={() => onRowPress(item)}>
      <Text style={styles.cell}>{item.code}</Text>
      <Text style={[styles.cell, styles.name]}>{item.name}</Text>
      <Text style={styles.cell}>{item.inventory}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1 }}>
      {/* HEADER */}
      <View style={[styles.row, globalstyle.themeColor2]}>
        <Text style={styles.headerText}>Code</Text>
        <Text style={[styles.headerText, styles.name]}>Name</Text>
        <Text style={styles.headerText}>Inventory</Text>
      </View>

      {/* TABLE */}
      <FlatList
        data={paginatedData}
        keyExtractor={(_, i) => i.toString()}
        renderItem={renderItem}
      />

      {/* PAGINATION */}
      <View style={styles.pagination}>
        <Pressable disabled={page === 1} onPress={() => setPage(p => p - 1)}>
          <Text style={{ opacity: page === 1 ? 0.4 : 1 }}>Prev</Text>
        </Pressable>

        <Text>Page {page} / {totalPages}</Text>

        <Pressable disabled={page === totalPages} onPress={() => setPage(p => p + 1)}>
          <Text style={{ opacity: page === totalPages ? 0.4 : 1 }}>Next</Text>
        </Pressable>
      </View>

      {/* DEV RESET BUTTON */}
      {__DEV__ && (
        <Pressable
          style={[styles.button, { backgroundColor: '#dc3545', margin: 12 }]}
          onPress={() =>
            Alert.alert(
              'Dev Reset',
              'This will wipe local inventory data.',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Reset', onPress: resetInventory },
              ]
            )
          }
        >
          <Text style={styles.buttonText}>Reset Local Data</Text>
        </Pressable>
      )}

      {/* MODAL */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <Pressable style={styles.modalOverlay} onPress={() => setModalVisible(false)}>
          <Pressable style={styles.modalContent} onPress={e => e.stopPropagation()}>
            <TextInput
              style={[styles.modalHeader, { borderBottomWidth: editableItem ? 1 : 0 }]}
              value={editableFields.name ?? ''}
              editable={editableItem}
              onChangeText={t => setEditableFields(p => ({ ...p, name: t }))}
            />

            {[
              ['Code', 'code'],
              ['Category', 'category'],
              ['Inventory', 'inventory'],
              ['Unit', 'unit'],
            ].map(([label, key]) => (
              <View key={key} style={styles.fieldRow}>
                <Text style={styles.label}>{label}:</Text>
                <TextInput
                  style={[styles.modalText, { borderBottomWidth: editableItem ? 1 : 0 }]}
                  value={String(editableFields[key] ?? '')}
                  editable={editableItem}
                  onChangeText={t =>
                    setEditableFields(p => ({ ...p, [key]: t }))
                  }
                />
              </View>
            ))}

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 20 }}>
              <Pressable
                style={styles.button}
                onPress={() => {
                  if (editableItem) {
                    setTableData(d =>
                      d.map(i =>
                        i.code === selectedItem.code ? editableFields : i
                      )
                    );
                    setEditableItem(false);
                  } else {
                    setEditableItem(true);
                  }
                }}
              >
                <Text style={styles.buttonText}>
                  {editableItem ? 'Save' : 'Edit'}
                </Text>
              </Pressable>

              <Pressable
                style={styles.button}
                onPress={() =>
                  Alert.alert('Delete?', 'Confirm delete', [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'OK', onPress: handleDelete },
                  ])
                }
              >
                <Text style={styles.buttonText}>Delete</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', padding: 12, borderBottomWidth: 1 },
  cell: { flex: 1, textAlign: 'center' },
  name: { flex: 2 },
  headerText: { flex: 1, textAlign: 'center', color: 'white', fontWeight: 'bold' },
  pagination: { flexDirection: 'row', justifyContent: 'space-between', padding: 12 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    width: '80%',
    padding: 20,
    borderRadius: 10,
  },
  modalHeader: { fontSize: 22, fontWeight: 'bold', marginBottom: 15 },
  fieldRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  label: { width: 90, fontWeight: 'bold' },
  modalText: { flex: 1, paddingVertical: 4 },
  button: {
    flex: 1,
    backgroundColor: '#d20000',
    padding: 10,
    alignItems: 'center',
    borderRadius: 6,
  },
  buttonText: { color: 'white', fontWeight: 'bold' },
});
