import { StyleSheet } from "react-native";

export default StyleSheet.create({
  //In Stock Inventory
  row: { flexDirection: 'row', paddingVertical: 7, paddingHorizontal: 10, borderBottomWidth: 1, alignItems: 'center', justifyContent: 'center'},
  cell: { alignItems:'center', fontSize: 11, textAlign: 'center'},
  name: { flex: 2, fontSize: 12, paddingHorizontal: 10},
  
  headerText: { flex: 1, textAlign: 'center', color: 'white', fontWeight: 'bold', paddingVertical:5},
  headerName: { flex: 2, textAlign: 'center', color: 'white', fontWeight: 'bold', paddingVertical:5},
  paginationContainer: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems:'center'},
  paginationButtons:{flex:1, height:'100%', padding: 10, justifyContent: 'center'},
  button: { padding: 10, alignItems: 'center', borderRadius: 6 },
  buttonText: { color: 'white', fontWeight: 'bold'},
  SearchBar: { borderWidth: 1, borderColor: 'black', borderRadius: 10, paddingHorizontal: 20 },
  
  //Modals (Add Form + Filter Modal)
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: { backgroundColor: 'white', width: '80%', padding: 20, borderRadius: 10 },
  modalHeader: { fontSize: 22, fontWeight: 'bold', marginBottom: 15 },
  modalText: { flex: 1, paddingVertical: 5 },
  fieldRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  label: { width: 90, fontWeight: 'bold' },
});