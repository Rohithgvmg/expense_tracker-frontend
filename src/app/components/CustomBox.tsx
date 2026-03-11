import { View } from "@gluestack-ui/themed"
import { StyleSheet } from "react-native"

const CustomBox=({children,style,...props}:any)=>{
      return (
        <View style={[styles.container,style?.container]}>

           {/* shadow layer */}
           <View style={[styles.shadow,style?.shadow]}/>

           {/* Main content layer */}
           <View style={[styles.content,style?.content,props]}>
              {children}
           </View>

        </View>
      )
}


const styles=StyleSheet.create({
     container:{
        margin:10,
        position:'relative',
     },
     content:{
        backgroundColor:'white',
        borderWidth:1,
        borderColor:'black',
        padding:15,
        zIndex:2
     },
     shadow:{
        position:'absolute',
        backgroundColor:'black',
        top:6,
        left:6,
        right:-6,
        bottom:-6,
        zIndex:1
     }
})

export default CustomBox;