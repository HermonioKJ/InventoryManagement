import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Modal,
  Pressable,
  TextInput,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import globalstyle from '../globalstyle';
import Entypo from '@expo/vector-icons/Entypo';
import AddForm from './(components)/AddFormModal';
import FilterModal from './(components)/filterModal';
import styles from './InStock_Styles'
import EditModal from './(components)/editModal';

const ITEMS_PER_PAGE = 10;

const DEFAULT_DATA = [
  { code: 'MO-STM-40-1L', name: 'STM 40', inventory: 0, unit: '1L', packaging: '24X1', wholesale: 190, retail: 195, category: 'Motor Oil' },
  { code: 'MO-RVX-HD40-1L', name: 'REVX HD 40', inventory: 0, unit: '1L', packaging: '24X1', wholesale: 185, retail: 200, category: 'Motor Oil' },
  { code: 'MO-RVX-HD40-4L', name: 'REVX HD 40', inventory: 0, unit: '4L', packaging: '6x4L', wholesale: 740, retail: 800, category: 'Motor Oil' },
  { code: 'MO-RVX-HD40-18L', name: 'REVX HD 40', inventory: 0, unit: '18L', packaging: '18L/pail', wholesale: 0, retail: 3300, category: 'Motor Oil' },
  { code: 'MO-RVX-HTP-1L', name: 'REV-X TURBO HTP 5W-40', inventory: 0, unit: '1L', packaging: '12x1', wholesale: 510, retail: 610, category: 'Motor Oil' },
  { code: 'MO-RVX-830-1L', name: 'REV-X RX830 FULLY SYN.5W-30', inventory: 0, unit: '1L', packaging: '12X1', wholesale: 535, retail: 595, category: 'Motor Oil' },
  { code: 'MO-RVX-830-4L', name: 'REV-X RX830 FULLY SYN.5W-30', inventory: 0, unit: '4L', packaging: '6X4L', wholesale: 2140, retail: 2380, category: 'Motor Oil' },
  { code: 'MO-RVX-800-6L', name: 'REV-X RX800 FULLY SYN.5W-40', inventory: 0, unit: '6L', packaging: '4x6L', wholesale: 3210, retail: 3570, category: 'Motor Oil' },
  { code: 'MO-RVX-800-4L', name: 'REV-X RX800 FULLY SYN.5W-40', inventory: 0, unit: '4L', packaging: '6x4L', wholesale: 2140, retail: 2380, category: 'Motor Oil' },
  { code: 'MO-RVX-800-1L', name: 'REV-X RX800 FULLY SYN.5W-40', inventory: 0, unit: '1L', packaging: '12x1', wholesale: 535, retail: 595, category: 'Motor Oil' },
  { code: 'MO-RVX-600-1L', name: 'REV-X RX600 SYN. BLEND 10W-40', inventory: 0, unit: '1L', packaging: '12x1', wholesale: 445, retail: 495, category: 'Motor Oil' },
  { code: 'MO-RVX-600-4L', name: 'REV-X RX600 SYN. BLEND 10W-40', inventory: 0, unit: '4L', packaging: '6X4L', wholesale: 1780, retail: 1980, category: 'Motor Oil' },
  { code: 'MO-RVX-600-6L', name: 'REV-X RX600 SYN. BLEND 10W-40', inventory: 0, unit: '6L', packaging: '4x6L', wholesale: 2670, retail: 2970, category: 'Motor Oil' },
  { code: 'MO-RVX-530-1L', name: 'REV-X SUV RX530 10W-30', inventory: 0, unit: '1L', packaging: '12x1', wholesale: 240, retail: 260, category: 'Motor Oil' },
  { code: 'MO-RVX-530-4L', name: 'REV-X SUV RX530 10W-30', inventory: 0, unit: '4L', packaging: '6x4L', wholesale: 960, retail: 1040, category: 'Motor Oil' },
  { code: 'MO-RVX-HD30-1L', name: 'REV-X HD 30', inventory: 0, unit: '1L', packaging: '24X1', wholesale: 210, retail: 230, category: 'Motor Oil' },
  { code: 'MO-RVX-TRK-1L', name: 'REV-X 400 TREKKER 15w40', inventory: 0, unit: '1L', packaging: '24X1', wholesale: 230, retail: 250, category: 'Motor Oil' },
  { code: 'MO-RVX-TRK-4L', name: 'REV-X 400 TREKKER 15w40', inventory: 0, unit: '4L', packaging: '6x4L', wholesale: 920, retail: 1000, category: 'Motor Oil' },
  { code: 'MO-RVX-TRK-6L', name: 'REV-X 400 TREKKER 15w40', inventory: 0, unit: '6L', packaging: '4x6L', wholesale: 1380, retail: 1500, category: 'Motor Oil' },
  { code: 'MO-RVX-TRK-18L', name: 'REV-X 400 TREKKER 15w40', inventory: 0, unit: '18L', packaging: '18L/pail', wholesale: 0, retail: 4300, category: 'Motor Oil' },
  { code: 'MO-RVX-HD4X-18L', name: 'REV-X HD 4X 15W40', inventory: 0, unit: '18L', packaging: '18L/pail', wholesale: 0, retail: 3800, category: 'Motor Oil' },
  { code: 'MO-RVX-HD4X-4L', name: 'REV-X HD 4X 15W40', inventory: 0, unit: '4L', packaging: '6x4L', wholesale: 840, retail: 920, category: 'Motor Oil' },
  { code: 'MO-RVX-HD4X-1L', name: 'REV-X HD 4X 15W40', inventory: 0, unit: '1L', packaging: '24X1', wholesale: 210, retail: 230, category: 'Motor Oil' },
  { code: 'MO-BLZ-HTP-1L', name: 'BLAZE RACING HTP 0W-40', inventory: 0, unit: '1L', packaging: '12x1', wholesale: 510, retail: 610, category: 'Motor Oil' },
  { code: 'MO-BLZ-830-1L', name: 'BLAZE RACING BR830 FULLY SYN. 5W30', inventory: 0, unit: '1L', packaging: '12x1', wholesale: 560, retail: 610, category: 'Motor Oil' },
  { code: 'MO-BLZ-830-4L', name: 'BLAZE RACING BR830 FULLY SYN. 5W30', inventory: 0, unit: '4L', packaging: '6x4L', wholesale: 2240, retail: 2440, category: 'Motor Oil' },
  { code: 'MO-BLZ-200-1L', name: 'BLAZE RACING 20w40 BR200', inventory: 0, unit: '1L', packaging: '12x1', wholesale: 210, retail: 220, category: 'Motor Oil' },
  { code: 'MO-BLZ-200-4L', name: 'BLAZE RACING 20w40 BR200', inventory: 0, unit: '4L', packaging: '6x4L', wholesale: 840, retail: 880, category: 'Motor Oil' },
  { code: 'MO-BLZ-800-4L', name: 'BLAZE RACING BR800 FULLY SYN.5W-40', inventory: 0, unit: '4L', packaging: '6x4L', wholesale: 2220, retail: 2450, category: 'Motor Oil' },
  { code: 'MO-BLZ-800-1L', name: 'BLAZE RACING BR800 FULLY SYN.5W-40', inventory: 0, unit: '1L', packaging: '12x1', wholesale: 555, retail: 605, category: 'Motor Oil' },
  { code: 'MO-BLZ-600-4L', name: 'BLAZE RACING BR600 SYN. BLEND 10W-40', inventory: 0, unit: '4L', packaging: '6x4L', wholesale: 1420, retail: 1650, category: 'Motor Oil' },
  { code: 'MO-BLZ-600-1L', name: 'BLAZE RACING BR600 SYN. BLEND 10W-40', inventory: 0, unit: '1L', packaging: '12x1', wholesale: 385, retail: 425, category: 'Motor Oil' },
  { code: 'MO-BLZ-630-1L', name: 'BLAZE RACING BR630 SYN. BLEND 5W-30', inventory: 0, unit: '1L', packaging: '12x1', wholesale: 385, retail: 425, category: 'Motor Oil' },
  { code: 'MO-BLZ-630-4L', name: 'BLAZE RACING BR630 SYN. BLEND 5W-30', inventory: 0, unit: '4L', packaging: '6x4L', wholesale: 1420, retail: 1650, category: 'Motor Oil' },
  { code: 'MO-BLZ-450-1L', name: 'BLAZE RACING 20w50 BR450', inventory: 0, unit: '1L', packaging: '12x1', wholesale: 250, retail: 265, category: 'Motor Oil' },
  { code: 'MO-BLZ-450-4L', name: 'BLAZE RACING 20w50 BR450', inventory: 0, unit: '4L', packaging: '6x4L', wholesale: 1000, retail: 1060, category: 'Motor Oil' },
  { code: 'MO-BLZ-400-1L', name: 'BLAZE RACING BR400 15W-40', inventory: 0, unit: '1L', packaging: '12x1', wholesale: 250, retail: 265, category: 'Motor Oil' },
  { code: 'MO-BLZ-400-4L', name: 'BLAZE RACING BR400 15W-40', inventory: 0, unit: '4L', packaging: '6x4L', wholesale: 1000, retail: 1060, category: 'Motor Oil' },
];


export default function InStockTable() {
  const [tableData, setTableData] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [editableItem, setEditableItem] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editableFields, setEditableFields] = useState({});
  const [page, setPage] = useState(1);
  const [searchItem, setsearchItem] = useState('');

  // Filter state
  const [filterModal, setFilterModal] = useState(false);
  const [filterCategories, setFilterCategories] = useState([]);
  const [filterUnits, setFilterUnits] = useState([]);
  const [sortInventory, setSortInventory] = useState(''); // 'asc' | 'desc'

  const [categoryOpen, setCategoryOpen] = useState(false);
  const [unitOpen, setUnitOpen] = useState(false);

  const uniqueCategories = useMemo(() => [...new Set(tableData.map(item => item.category))], [tableData]);
  const uniqueUnits = useMemo(() => [...new Set(tableData.map(item => item.unit))], [tableData]);


  //local load
  useEffect(() => {
    const loadInventory = async () => {
      const saved = await AsyncStorage.getItem('inventory');
      setTableData(saved ? JSON.parse(saved) : DEFAULT_DATA);
    };
    loadInventory();
  }, []);

  // Auto Save
  useEffect(() => {
    const timer = setTimeout(() => {
      AsyncStorage.setItem('inventory', JSON.stringify(tableData));
    }, 1000);

    return () => clearTimeout(timer);
  }, [tableData]);


  //Add Modal visible
  const [AddFormModal, setAddFormModal] = useState(false)
  
  const openAddModal = () => {
    setAddFormModal(true);
  };

  const handleCloseAddModal = useCallback(() => {
    setAddFormModal(false);
  }, []);

  const handleAddItem = useCallback((item) => {
    setTableData(prev => [...prev, item]);
  }, []);


  useEffect(() => {
    setPage(1);
  }, [searchItem, filterCategories, filterUnits, sortInventory]);

  //Filtered Data 
    const filteredData = tableData
      .filter(item => {
        if (!item) return false; // Check if item exists
        const name = String(item.name || '').toLowerCase();
        const code = String(item.code || '').toLowerCase();
        const packaging = String(item.packaging || '').toLowerCase();
        const search = searchItem.toLowerCase();
        
        return name.includes(search) || 
              code.includes(search) || 
              packaging.includes(search);
      })
      .filter(item => {
        if (!item) return false;
        return filterCategories.length ? filterCategories.includes(item.category) : true;
      })
      .filter(item => {
        if (!item) return false;
        return filterUnits.length ? filterUnits.includes(item.unit) : true;
      })
      .sort((a, b) => {
        if (!sortInventory) return 0;
        return sortInventory === 'asc' ? (a.inventory || 0) - (b.inventory || 0) : (b.inventory || 0) - (a.inventory || 0);
      });

  //pagination logic
  const totalPages = Math.max(
    1,
    Math.ceil(filteredData.length / ITEMS_PER_PAGE)
  );

    const paginatedData = filteredData.slice(
      (page - 1) * ITEMS_PER_PAGE,
      page * ITEMS_PER_PAGE
    );
 
  // //reset button just for dev
  // const resetInventory = async () => {
  //   await AsyncStorage.removeItem('inventory');
  //   setTableData(DEFAULT_DATA);
  //   setPage(1);
  //   setModalVisible(false);
  //   setsearchItem('');
  //   setFilterCategories([]);
  //   setFilterUnits([]);
  //   setSortInventory('');
  //   Alert.alert('Dev Reset', 'Local inventory reset to defaults');
  // };

  //when pressed the row tables
  const onRowPress = (item) => {
    setSelectedItem(item);
    setEditableFields({ ...item });
    setEditableItem(false);
    setModalVisible(true);
  };

  //delete function
  const handleDelete = () => {
    const updated = tableData.filter(i => i.code !== selectedItem.code);
    setTableData(updated);

    const maxPage = Math.max(1, Math.ceil(updated.length / ITEMS_PER_PAGE));
    setPage(p => Math.min(p, maxPage));

    setModalVisible(false);
    setSelectedItem(null);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={[styles.row, {height:45}]} onPress={() => onRowPress(item)}>
      <Text style={[{fontWeight:'bold', flex: 2},styles.cell]}>{item.code}</Text>
      <Text style={[styles.cell, styles.name, {flex: 2}]}>{item.name}</Text>
      <Text style={[{flex: 1}, styles.cell]}>{item.inventory}</Text>
    </TouchableOpacity>
  );

  const clearAllFilters = () => {
    setFilterCategories([]);
    setFilterUnits([]);
    setSortInventory('');
    setUnitOpen(false);
    setCategoryOpen(false)
  };

console.log('Parent rendered');

  return (
    <View style={{ flex: 1, gap: 10}}>
      {/* Search Bar + Filter Button */}
      <View style={{flexDirection:'row', gap: 10}}>
        <TextInput
          value={searchItem}
          onChangeText={setsearchItem}
          placeholder='Search'
          style={[styles.SearchBar, {flex: 4}]}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
        {/* Filter Button*/}
        <TouchableOpacity
          onPress={() => setFilterModal(true)}
          style={[{
            padding: 10,
            borderRadius: 8,
            alignItems: "center",
            justifyContent: "center",
            height: 40,
          }, globalstyle.themeColor2]}>  
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Text style={{ color: 'white' }}>Filter</Text>
            <Entypo name="funnel" size={20} color="white" />
          </View>
        </TouchableOpacity>
      </View>

      <AddForm
        visible={AddFormModal}
        onClose={handleCloseAddModal}
        addItem={handleAddItem}
      />

      {/* Title + Add Button */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10}}>
        <Text style={{ fontWeight: 'bold', fontSize: 25, flex: 3 }}>
          In Stock Inventory
        </Text>
        <TouchableOpacity
          onPress={openAddModal}
          style={[{
            padding: 10,
            borderRadius: 8,
            alignItems: "center",
            justifyContent: "center",
            height: 40
          }, globalstyle.themeColor1]}
        >
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <Text style={{ color: 'white' }}>Add</Text>
            <Entypo name="add-to-list" size={20} color="white" />
          </View>
        </TouchableOpacity>
      </View>

      {/* HEADER */}
      <View style={[styles.row, globalstyle.themeColor2]}>
        <Text style={[styles.headerName, {marginRight:10}]}>Code</Text>
        <Text style={[styles.headerName, {marginRight:10}]}>Name</Text>
        <Text style={styles.headerText}>Inventory</Text>
      </View>

      {/* TABLE */}
    <View style={{ flex: 5 }}>
      <FlatList
        data={paginatedData}
        keyExtractor={(_, i) => i.toString()}
        renderItem={renderItem}
        scrollEnabled={false}
        style={{flex:1}}
        contentContainerStyle={{ flexGrow: 1 }}
      />
    </View>

      {/* pagination  */}
      {filteredData.length > ITEMS_PER_PAGE && (
        <View style={styles.paginationContainer}>
          <Pressable style={[styles.paginationButtons]} disabled={page === 1} onPress={() => setPage(p => 1)}>
            <Text style={{ opacity: page === 1 ? 0.4 : 1 }}>Top</Text>
          </Pressable>

          <Pressable style={[styles.paginationButtons]} disabled={page === 1} onPress={() => setPage(p => p - 1)}>
            <Text style={{ opacity: page === 1 ? 0.4 : 1 }}>Prev</Text>
          </Pressable>

          <Text>Page {page} / {totalPages}</Text>

          <Pressable style={[styles.paginationButtons, {alignItems:'flex-end'} ]} disabled={page === totalPages} onPress={() => setPage(p => p + 1)}>
            <Text style={{ opacity: page === totalPages ? 0.4 : 1 }}>Next</Text>
          </Pressable>

          <Pressable style={[styles.paginationButtons, {alignItems:'flex-end'}]} disabled={page === totalPages} onPress={() => setPage(totalPages)}>
            <Text style={{ opacity: page === totalPages ? 0.4 : 1 }}>Last</Text>
          </Pressable>
        </View>
      )}

      {/* DEV - RESET BUTTON
      {__DEV__ && (
        <Pressable
          style={[styles.button, globalstyle.themeColor1, { margin: 12 }]}
          onPress={resetInventory}
        >
          <Text style={styles.buttonText}>Reset Local Data</Text>
        </Pressable>
      )} */}

      {/* From editModal.js */}
      <EditModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        editableItem={editableItem}
        editableFields={editableFields}
        setEditableFields={setEditableFields}
        setEditableItem={setEditableItem}
        onSave={(fields) => {
          setTableData(d =>
            d.map(i => i.code === selectedItem.code ? fields : i)
          );
        }}
        onDelete={handleDelete}
      />

      {/* From filterModal.js */}
      <FilterModal
        visible={filterModal}
        onClose={() => setFilterModal(false)}
        filterCategories={filterCategories}
        setFilterCategories={setFilterCategories}
        filterUnits={filterUnits}
        setFilterUnits={setFilterUnits}
        sortInventory={sortInventory}
        setSortInventory={setSortInventory}
        clearAllFilters={clearAllFilters}
        uniqueCategories={uniqueCategories}
        uniqueUnits={uniqueUnits}
      />
    </View>
  );
}