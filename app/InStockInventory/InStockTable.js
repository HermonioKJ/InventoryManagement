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
import Entypo from '@expo/vector-icons/Entypo';

const ITEMS_PER_PAGE = 9;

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

export default function InStockTable({ router }) {
  const [tableData, setTableData] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [editableItem, setEditableItem] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editableFields, setEditableFields] = useState({});
  const [page, setPage] = useState(1);
  const [searchItem, setsearchItem] = useState('');

  // Filter state
  const [filterModal, setFilterModal] = useState(false);
  const [filterCategory, setFilterCategory] = useState('');
  const [filterUnit, setFilterUnit] = useState('');
  const [sortInventory, setSortInventory] = useState(''); // 'asc' | 'desc'

  /* ---------- LOAD ---------- */
  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem('inventory');
      if (saved) {
        const parsed = JSON.parse(saved);
        const migrated = parsed.map(item => ({ category: 'Uncategorized', ...item }));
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

  /* ---------- FILTERED DATA ---------- */
  const filteredData = tableData
    .filter(item =>
      item.name.toLowerCase().includes(searchItem.toLowerCase()) ||
      item.code.toLowerCase().includes(searchItem.toLowerCase())
    )
    .filter(item => filterCategory ? item.category === filterCategory : true)
    .filter(item => filterUnit ? item.unit === filterUnit : true)
    .sort((a, b) => {
      if (!sortInventory) return 0;
      return sortInventory === 'asc' ? a.inventory - b.inventory : b.inventory - a.inventory;
    });

  /* ---------- PAGINATION ---------- */
  const totalPages = Math.max(1, Math.ceil(tableData.length / ITEMS_PER_PAGE));
  const paginatedData = tableData.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

  const displayedData = searchItem.length > 0 || filterCategory || filterUnit || sortInventory ? filteredData : paginatedData;

  /* ---------- RESET (DEV) ---------- */
  const resetInventory = async () => {
    await AsyncStorage.removeItem('inventory');
    setTableData(DEFAULT_DATA);
    setPage(1);
    setModalVisible(false);
    setsearchItem('');
    setFilterCategory('');
    setFilterUnit('');
    setSortInventory('');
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

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.row} onPress={() => onRowPress(item)}>
      <Text style={styles.cell}>{item.code}</Text>
      <Text style={[styles.cell, styles.name]}>{item.name}</Text>
      <Text style={styles.cell}>{item.inventory}</Text>
    </TouchableOpacity>
  );

  // Get unique categories and units for filter options
  const uniqueCategories = [...new Set(tableData.map(item => item.category))];
  const uniqueUnits = [...new Set(tableData.map(item => item.unit))];

  return (
    <View style={{ flex: 1, gap: 10, padding: 10 }}>

      <View style={{flexDirection:'row', gap: 10}}>
        {/* Search bar */}
        <TextInput
          value={searchItem}
          onChangeText={text => setsearchItem(text)}
          placeholder='Search'
          style={[styles.SearchBar, { marginBottom: 10, flex: 4 }]}
        />
        {/* Filter */}
        <TouchableOpacity
          onPress={() => setFilterModal(true)}
          style={{
            backgroundColor: "#d20000",
            padding: 10,
            borderRadius: 8,
            alignItems: "center",
            justifyContent: "center",
            height: 40,
          }}
        >
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Text style={{ color: 'white' }}>Filter</Text>
            <Entypo name="funnel" size={20} color="white" />
          </View>
        </TouchableOpacity>
      </View>

      {/* Title + Add */}
      <View style={{ flexDirection: 'row', marginBottom: 10 }}>
        <Text style={{ fontWeight: 'bold', fontSize: 25, flex: 3 }}>
          In Stock Inventory
        </Text>
        <TouchableOpacity
          onPress={() => router.push('/InStockInventory/form')}
          style={{
            backgroundColor: "#d20000",
            padding: 10,
            borderRadius: 8,
            alignItems: "center",
            justifyContent: "center",
            height: 40
          }}
        >
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Text style={{ color: 'white' }}>Add</Text>
            <Entypo name="add-to-list" size={20} color="white" />
          </View>
        </TouchableOpacity>
      </View>

      {/* HEADER */}
      <View style={[styles.row, globalstyle.themeColor2]}>
        <Text style={styles.headerText}>Code</Text>
        <Text style={[styles.headerText, styles.name]}>Name</Text>
        <Text style={styles.headerText}>Inventory</Text>
      </View>

      {/* TABLE */}
      <FlatList
        data={displayedData}
        keyExtractor={(_, i) => i.toString()}
        renderItem={renderItem}
      />

      {/* PAGINATION */}
      {(!searchItem && !filterCategory && !filterUnit && !sortInventory) && (
        <View style={styles.pagination}>
          <Pressable disabled={page === 1} onPress={() => setPage(p => p - 1)}>
            <Text style={{ opacity: page === 1 ? 0.4 : 1 }}>Prev</Text>
          </Pressable>

          <Text>Page {page} / {totalPages}</Text>

          <Pressable disabled={page === totalPages} onPress={() => setPage(p => p + 1)}>
            <Text style={{ opacity: page === totalPages ? 0.4 : 1 }}>Next</Text>
          </Pressable>
        </View>
      )}

      {/* DEV RESET */}
      {__DEV__ && (
        <Pressable
          style={[styles.button, { backgroundColor: '#dc3545', margin: 12 }]}
          onPress={resetInventory}
        >
          <Text style={styles.buttonText}>Reset Local Data</Text>
        </Pressable>
      )}

      {/* EDIT MODAL */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <Pressable style={styles.modalOverlay} onPress={() => setModalVisible(false)}>
          <Pressable style={styles.modalContent} onPress={e => e.stopPropagation()}>
            <TextInput
              style={[styles.modalHeader, { borderBottomWidth: editableItem ? 1 : 0 }]}
              value={editableFields.name ?? ''}
              editable={editableItem}
              onChangeText={t => setEditableFields(p => ({ ...p, name: t }))}
            />

            {['Code','Category','Inventory','Unit'].map((key) => (
              <View key={key} style={styles.fieldRow}>
                <Text style={styles.label}>{key}:</Text>
                <TextInput
                  style={[styles.modalText, { borderBottomWidth: editableItem ? 1 : 0 }]}
                  value={String(editableFields[key.toLowerCase()] ?? '')}
                  editable={editableItem}
                  onChangeText={t => setEditableFields(p => ({ ...p, [key.toLowerCase()]: t }))}
                />
              </View>
            ))}

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 20 }}>
              <Pressable
                style={styles.button}
                onPress={() => {
                  if (editableItem) {
                    setTableData(d =>
                      d.map(i => i.code === selectedItem.code ? editableFields : i)
                    );
                    setEditableItem(false);
                  } else setEditableItem(true);
                }}
              >
                <Text style={styles.buttonText}>{editableItem ? 'Save' : 'Edit'}</Text>
              </Pressable>

              <Pressable
                style={styles.button}
                onPress={() => Alert.alert('Delete?', 'Confirm delete', [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'OK', onPress: handleDelete },
                ])}
              >
                <Text style={styles.buttonText}>Delete</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* FILTER MODAL */}
      <Modal visible={filterModal} transparent animationType="fade">
        <Pressable style={styles.modalOverlay} onPress={() => setFilterModal(false)}>
          <Pressable style={styles.modalContent} onPress={e => e.stopPropagation()}>
            <Text style={{ fontWeight: 'bold', fontSize: 20, marginBottom: 10 }}>Filters</Text>

            <Text style={{ fontWeight: 'bold', marginTop: 10 }}>Category</Text>
            {uniqueCategories.map(cat => (
              <TouchableOpacity key={cat} onPress={() => setFilterCategory(cat)} style={{ padding: 6 }}>
                <Text style={{ color: filterCategory === cat ? 'red' : 'black' }}>{cat}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity onPress={() => setFilterCategory('')} style={{ padding: 6 }}>
              <Text style={{ color: filterCategory === '' ? 'red' : 'black' }}>All</Text>
            </TouchableOpacity>

            <Text style={{ fontWeight: 'bold', marginTop: 10 }}>Unit</Text>
            {uniqueUnits.map(u => (
              <TouchableOpacity key={u} onPress={() => setFilterUnit(u)} style={{ padding: 6 }}>
                <Text style={{ color: filterUnit === u ? 'red' : 'black' }}>{u}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity onPress={() => setFilterUnit('')} style={{ padding: 6 }}>
              <Text style={{ color: filterUnit === '' ? 'red' : 'black' }}>All</Text>
            </TouchableOpacity>

            <Text style={{ fontWeight: 'bold', marginTop: 10 }}>Sort Inventory</Text>
            <TouchableOpacity onPress={() => setSortInventory('asc')} style={{ padding: 6 }}>
              <Text style={{ color: sortInventory === 'asc' ? 'red' : 'black' }}>Ascending</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setSortInventory('desc')} style={{ padding: 6 }}>
              <Text style={{ color: sortInventory === 'desc' ? 'red' : 'black' }}>Descending</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setSortInventory('')} style={{ padding: 6 }}>
              <Text style={{ color: sortInventory === '' ? 'red' : 'black' }}>None</Text>
            </TouchableOpacity>

            <Pressable
              style={[styles.button, { marginTop: 20 }]}
              onPress={() => setFilterModal(false)}
            >
              <Text style={styles.buttonText}>Apply</Text>
            </Pressable>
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
  modalContent: { backgroundColor: 'white', width: '80%', padding: 20, borderRadius: 10 },
  modalHeader: { fontSize: 22, fontWeight: 'bold', marginBottom: 15 },
  fieldRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  label: { width: 90, fontWeight: 'bold' },
  modalText: { flex: 1, paddingVertical: 4 },
  button: { flex: 1, backgroundColor: '#d20000', padding: 10, alignItems: 'center', borderRadius: 6 },
  buttonText: { color: 'white', fontWeight: 'bold' },
  SearchBar: { borderWidth: 1, borderColor: 'black', borderRadius: 10, paddingHorizontal: 10 },
});
