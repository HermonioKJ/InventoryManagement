import { StyleSheet } from "react-native";
//just some random css styles i cant be bothered lmao
export default StyleSheet.create({
  container: {
     padding: 50,flex: 1, justifyContent: 'center', alignItems: 'center'
    },
  logo: {
      height:300, width:300,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 1,
      shadowRadius: 10,
      elevation: 5, 
      borderRadius: 15, 
      overflow: "hidden", 
    },
  ButtonContainer: {
     flex: 10 ,justifyContent: 'top', width: '100%', gap: 30 
    },
  SearchBar: {
    borderWidth: 1, borderColor: '#4a4c50ff', borderRadius: 10, padding: 5, paddingHorizontal: 10
  },
  themeColor1: {
    backgroundColor: "#f6d657",
  },
  themeColor2: {
    backgroundColor: "#4a4c50ff",
  },
  background: {
    backgroundColor: '#fff'
  }
});