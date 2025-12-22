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
  ScrollView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import globalstyle from '../globalstyle';
import { useRouter } from 'expo-router';
import Entypo from '@expo/vector-icons/Entypo';
import AddForm from './(components)/FormModal';

const ITEMS_PER_PAGE = 9;

const DEFAULT_DATA = [
  { code: 'Ax30', name: 'Product 1', inventory: 23, unit: '1ml', category: 'Category A' },
  { code: 'Ax31', name: 'Product 2', inventory: 24, unit: '1ml', category: 'Category A' },
  { code: 'Ax32', name: 'Product 3', inventory: 30, unit: '1ml', category: 'Category A' },
  { code: 'Ax33', name: 'Product 4', inventory: 15, unit: '2ml', category: 'Category B' },
  { code: 'Ax34', name: 'Product 5', inventory: 12, unit: '2ml', category: 'Category B' },
  { code: 'Ax35', name: 'Product 6', inventory: 40, unit: '5ml', category: 'Category B' },
  { code: 'Ax30', name: 'Product 1', inventory: 23, unit: '10ml', category: 'Category C' },
  { code: 'Ax31', name: 'Product 2', inventory: 24, unit: '11ml', category: 'Category C' },
  { code: 'Ax32', name: 'Product 3', inventory: 30, unit: '12ml', category: 'Category C' },
  { code: 'Ax33', name: 'Product 4', inventory: 15, unit: '3ml', category: 'Category D' },
  { code: 'Ax34', name: 'Product 5', inventory: 12, unit: '24ml', category: 'Category D' },
  { code: 'Ax35', name: 'Product 6', inventory: 40, unit: '55ml', category: 'Category D' },
];

export default function InStockTable() {
  const [tableData, setTableData] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [editableItem, setEditableItem] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editableFields, setEditableFields] = useState({});
  const [page, setPage] = useState(1);
  const [searchItem, setsearchItem] = useState('');
  const router = useRouter();

  const [addFormVisible, setAddFormVisible] = useState(false);

  // Filter state
  const [filterModal, setFilterModal] = useState(false);
  const [filterCategories, setFilterCategories] = useState([]);
  const [filterUnits, setFilterUnits] = useState([]);
  const [sortInventory, setSortInventory] = useState(''); // 'asc' | 'desc'

  const [categoryOpen, setCategoryOpen] = useState(false);
  const [unitOpen, setUnitOpen] = useState(false);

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
    .filter(item =>
      filterCategories.length
        ? filterCategories.includes(item.category)
        : true
    )
    .filter(item =>
      filterUnits.length
        ? filterUnits.includes(item.unit)
        : true
    )
    .sort((a, b) => {
      if (!sortInventory) return 0;
      return sortInventory === 'asc'
        ? a.inventory - b.inventory
        : b.inventory - a.inventory;
    });

  /* ---------- PAGINATION ---------- */
  const totalPages = Math.max(
    1,
    Math.ceil(filteredData.length / ITEMS_PER_PAGE)
  );

  const paginatedData = filteredData.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

 const displayedData =
  searchItem.length > 0 ||
  filterCategories.length ||
  filterUnits.length ||
  sortInventory
    ? filteredData
    : paginatedData;

  const Chip = ({ label, onRemove }) => (
    <View
      style={[{
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 20,
        marginRight: 6,
        marginBottom: 6,
      }, globalstyle.themeColor1]}
    >
      <Text style={{ color: 'white', marginRight: 6 }}>{label}</Text>
      <Pressable onPress={onRemove}>
        <Text style={{ color: 'white', fontWeight: 'bold' }}>×</Text>
      </Pressable>
    </View>
  );

  /* ---------- RESET (DEV) ---------- */
  const resetInventory = async () => {
    await AsyncStorage.removeItem('inventory');
    setTableData(DEFAULT_DATA);
    setPage(1);
    setModalVisible(false);
    setsearchItem('');
    setFilterCategories([]);
    setFilterUnits([]);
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

  const uniqueCategories = [...new Set(tableData.map(item => item.category))];
  const uniqueUnits = [...new Set(tableData.map(item => item.unit))];

  const closeFilterModal = () => {
    setFilterModal(false);
    setCategoryOpen(false);
    setUnitOpen(false);
  };

  const clearAllFilters = () => {
  setFilterCategories([]);
  setFilterUnits([]);
  setSortInventory('');
  setCategoryOpen(false);
  setUnitOpen(false);
  };


  return (
    <View style={{ flex: 1, gap: 10, padding: 10 }}>

      <View style={{flexDirection:'row', gap: 10}}>
        {/* Search bar */}
        <TextInput
          value={searchItem}
          onChangeText={text => setsearchItem(text)}
          placeholder='Search'
          style={[styles.SearchBar, {flex: 4 }]}
        />
        {/* Filter */}
        <TouchableOpacity
          onPress={() => setFilterModal(true)}
          style={[{
            padding: 10,
            borderRadius: 8,
            alignItems: "center",
            justifyContent: "center",
            height: 40,
          }, globalstyle.themeColor2]}
      >  
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Text style={{ color: 'white' }}>Filter</Text>
            <Entypo name="funnel" size={20} color="white" />
          </View>
        </TouchableOpacity>
      </View>

      {/* Title + Add */}

      <AddForm
        visible={addFormVisible}
        onClose={() => setAddFormVisible(false)}
      />

      <View style={{ flexDirection: 'row', marginBottom: 10, alignItems: 'center' }}>
        <Text style={{ fontWeight: 'bold', fontSize: 25, flex: 3 }}>
          In Stock Inventory
        </Text>
        <TouchableOpacity
          onPress={() => setAddFormVisible(true)}
          style={[{
            padding: 10,
            borderRadius: 8,
            alignItems: "center",
            justifyContent: "center",
            height: 40
          }, globalstyle.themeColor1]}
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
        data={paginatedData}
        keyExtractor={(_, i) => i.toString()}
        renderItem={renderItem}
      />

      {filteredData.length > ITEMS_PER_PAGE && (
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

      {/* DEV - RESET BUTTON */}
      {__DEV__ && (
        <Pressable
          style={[styles.button, globalstyle.themeColor1, { margin: 12 }]}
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

            <View style={{flexDirection: 'row', gap: 10, marginTop: 20, justifyContent:'space-evenly'}}>
              <Pressable
                style={[styles.button, globalstyle.themeColor1, {flex:1}]}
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
                style={[styles.button, globalstyle.themeColor1, {flex:1}]}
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
      <Pressable style={styles.modalOverlay} onPress={closeFilterModal}>
        <Pressable style={styles.modalContent} onPress={e => e.stopPropagation()}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Text style={{ fontWeight: 'bold', fontSize: 20 }}>
              Filters
            </Text>

            <Pressable
              onPress={clearAllFilters}
              style={[styles.button, globalstyle.themeColor1, { paddingHorizontal: 12 }]}
            >
              <Text style={styles.buttonText}>Clear All</Text>
            </Pressable>
          </View>

         

          {/* CATEGORY */}
          <Text style={{ fontWeight: 'bold', marginTop: 10 }}>Category</Text>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginVertical: 6 }}>
            {filterCategories.map(cat => (
              <Chip
                key={cat}
                label={cat}
                onRemove={() => setFilterCategories(prev => prev.filter(c => c !== cat))}
              />
            ))}
          </View>

          <Pressable
            onPress={() => setCategoryOpen(o => !o)}
            style={{
              borderWidth: 1,
              borderRadius: 8,
              padding: 10,
              flexDirection: 'row',
              justifyContent: 'space-between',
            }}
            
          >
            <Text>Select category</Text>
            <Text>{categoryOpen ? '▲' : '▼'}</Text>
          </Pressable>

          {categoryOpen && (
            <ScrollView
              style={{
                borderWidth: 1,
                borderRadius: 8,
                marginTop: 6,
                maxHeight: 150,
              }}
            >
              {uniqueCategories.map(cat => (
                <Pressable
                  key={cat}
                  onPress={() =>
                    setFilterCategories(prev =>
                      prev.includes(cat) ? prev : [...prev, cat]
                    )
                  }
                  style={{ padding: 10 }}
                >
                  <Text>{cat}</Text>
                </Pressable>
              ))}
            </ScrollView>
          )}

          {/* UNIT */}
          <Text style={{ fontWeight: 'bold', marginTop: 16 }}>Unit</Text>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginVertical: 6 }}>
            {filterUnits.map(u => (
              <Chip
                key={u}
                label={u}
                onRemove={() => setFilterUnits(prev => prev.filter(x => x !== u))}
              />
            ))}
          </View>

          <Pressable
            onPress={() => setUnitOpen(o => !o)}
            style={{
              borderWidth: 1,
              borderRadius: 8,
              padding: 10,
              flexDirection: 'row',
              justifyContent: 'space-between',
            }}
          >
            <Text>Select unit</Text>
            <Text>{unitOpen ? '▲' : '▼'}</Text>
          </Pressable>

          {unitOpen && (
            <ScrollView
              style={{
                borderWidth: 1,
                borderRadius: 8,
                marginTop: 6,
                maxHeight: 150,
              }}
            >
              {uniqueUnits.map(u => (
                <Pressable
                  key={u}
                  onPress={() =>
                    setFilterUnits(prev =>
                      prev.includes(u) ? prev : [...prev, u]
                    )
                  }
                  style={{ padding: 10 }}
                >
                  <Text>{u}</Text>
                </Pressable>
              ))}
            </ScrollView>
          )}

          {/* SORT */}
          <Text style={{ fontWeight: 'bold', marginTop: 16 }}>
            Sort Inventory
          </Text>

          <View style={{ flexDirection: 'row', gap: 16, marginTop: 6 }}>
            <Pressable onPress={() => setSortInventory('asc')}>
              <Text style={{ color: sortInventory === 'asc' ? 'red' : 'black' }}>
                Ascending
              </Text>
            </Pressable>

            <Pressable onPress={() => setSortInventory('desc')}>
              <Text style={{ color: sortInventory === 'desc' ? 'red' : 'black' }}>
                Descending
              </Text>
            </Pressable>

            <Pressable onPress={() => setSortInventory('')}>
              <Text style={{ color: sortInventory === '' ? 'red' : 'black' }}>
                None
              </Text>
            </Pressable>
          </View>

          <Pressable
            style={[styles.button, globalstyle.themeColor1, { marginTop: 20 }]}
            onPress={closeFilterModal}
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
  button: { padding: 10, alignItems: 'center', borderRadius: 6 },
  buttonText: { color: 'white', fontWeight: 'bold'},
  SearchBar: { borderWidth: 1, borderColor: 'black', borderRadius: 10, paddingHorizontal: 10 },
});
