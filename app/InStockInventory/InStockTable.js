import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Pressable,
  TextInput,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import globalstyle from '../globalstyle';
import Entypo from '@expo/vector-icons/Entypo';
import AddForm from './(components)/AddFormModal';
import FilterModal from './(components)/filterModal';
import styles from './InStock_Styles'
import EditModal from './(components)/editModal';
import {useInventory} from '.././contexts/InStockInventory'

const ITEMS_PER_PAGE = 10;

export default function InStockTable() {
  const {setFilteredData, updateGetFilteredData} = useInventory()
  const [tableData, setTableData] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [editableItem, setEditableItem] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editableFields, setEditableFields] = useState({});
  const [page, setPage] = useState(1);
  const [searchItem, setsearchItem] = useState('');

  const [filterModal, setFilterModal] = useState(false);
  const [filterCategories, setFilterCategories] = useState([]);
  const [filterUnits, setFilterUnits] = useState([]);
  const [filterPackaging, setFilterPackaging] = useState([]);
  const [sortInventory, setSortInventory] = useState('');

  const [categoryOpen, setCategoryOpen] = useState(false);
  const [unitOpen, setUnitOpen] = useState(false);

  const uniqueCategories = useMemo(() => [...new Set(tableData.map(item => item.category))], [tableData]);
  const uniqueUnits = useMemo(() => [...new Set(tableData.map(item => item.unit))], [tableData]);
  const uniquePackaging = useMemo(() => [...new Set(tableData.map(item => item.packaging))], [tableData]);

  useEffect(() => {
    const loadInventory = async () => {
      const saved = await AsyncStorage.getItem('inventory');
      setTableData(saved ? JSON.parse(saved) : []);
    };
    loadInventory();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      AsyncStorage.setItem('inventory', JSON.stringify(tableData));
    }, 1000);

    return () => clearTimeout(timer);
  }, [tableData]);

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
  }, [searchItem, filterCategories, filterPackaging, sortInventory]);

  const filteredData = useMemo(() => tableData
    .filter(item => {
      if (!item) return false;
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
    .filter(item => {
      if (!item) return false;
      return filterPackaging.length ? filterPackaging.includes(item.packaging) : true;
    })
    .sort((a, b) => {
      if (!sortInventory) return 0;
      return sortInventory === 'asc' ? (a.inventory || 0) - (b.inventory || 0) : (b.inventory || 0) - (a.inventory || 0);
    }), [tableData, searchItem, filterCategories, filterUnits, filterPackaging, sortInventory]);

  const getFilteredDataFunction = useCallback(() => filteredData, [filteredData]);

  useEffect(() => {
    setFilteredData(filteredData);
    updateGetFilteredData(getFilteredDataFunction);
  }, [filteredData, getFilteredDataFunction, setFilteredData, updateGetFilteredData]);

  const categoryPackagingMap = useMemo(() => {
    const map = {};
    tableData.forEach(item => {
      if (!map[item.category]) map[item.category] = new Set();
      map[item.category].add(item.packaging);
    });
    return map;
  }, [tableData]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredData.length / ITEMS_PER_PAGE)
  );

  const paginatedData = filteredData.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

  const onRowPress = (item) => {
    setSelectedItem(item);
    setEditableFields({ ...item });
    setEditableItem(false);
    setModalVisible(true);
  };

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
    setFilterPackaging([]);
    setSortInventory('');
    setUnitOpen(false);
    setCategoryOpen(false)
  };

  return (
    <View style={{ flex: 1, gap: 10}}>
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

      <View style={[styles.row, globalstyle.themeColor2]}>
        <Text style={[styles.headerName, {marginRight:10}]}>Code</Text>
        <Text style={[styles.headerName, {marginRight:10}]}>Name</Text>
        <Text style={styles.headerText}>Inventory</Text>
      </View>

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

      <FilterModal
        visible={filterModal}
        onClose={() => setFilterModal(false)}
        filterCategories={filterCategories}
        setFilterCategories={setFilterCategories}
        filterUnits={filterUnits}
        setFilterUnits={setFilterUnits}
        filterPackaging={filterPackaging}
        setFilterPackaging={setFilterPackaging}
        sortInventory={sortInventory}
        setSortInventory={setSortInventory}
        clearAllFilters={clearAllFilters}
        uniqueCategories={uniqueCategories}
        uniqueUnits={uniqueUnits}
        uniquePackaging={uniquePackaging}
        tableData={tableData}
        categoryPackagingMap={categoryPackagingMap}
      />
    </View>
  );
}