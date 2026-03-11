import { View, Text,TouchableOpacity, Pressable } from 'react-native'
import React, { useEffect, useState } from 'react'
import CustomBox from '../components/CustomBox'
import { StyleSheet } from 'react-native'
import CustomText from '../components/CustomText'
import { TextInput } from 'react-native'
import {Button, ButtonText} from '@gluestack-ui/themed';
import AsyncStorage from '@react-native-async-storage/async-storage'

export default function Login({navigation}:{
  navigation:any
}) {

  const [userName,setUserName]=useState('');
  const [password,setPassword]=useState('');
  const [loggedIn,setLoggedIn]=useState(Boolean);
   const SERVER_BASE_URL="http://Expens-KongA-lDL96bXNwVth-2004450224.ap-south-1.elb.amazonaws.com";
   const gotoSignup=()=>{
       navigation.navigate('SignUp',{name:'SignUp'});
   }

   const isLoggedIn=async ()=>{
       const accessToken=await AsyncStorage.getItem('accessToken');
       const response=await fetch(`${SERVER_BASE_URL}/auth/v1/ping`,{
         method:'GET',
         headers:{
            Accept:'application/json',
            'Content-Type':'application/json',
            Authorization:'Bearer '+accessToken,
            'X-Requested-With':'XMLHttpRequest'
         }
       })
       return response.ok;
   }

   const gotoHomeWithLogin=async()=>{
      const response=await fetch(`${SERVER_BASE_URL}/auth/v1/login`,{
          method:'POST',
          headers:{
            Accept:'application/json',
            'Content-Type':'application/json',
            'X-Requested-With':'XMLHttpRequest'
          },
          body:JSON.stringify({
              username:userName,
              password:password
          })
      }); 
       if(response.ok){
          const data=await response.json();
          await AsyncStorage.setItem('refreshToken',data['token']);
          await AsyncStorage.setItem('accessToken',data['accessToken']);
          navigation.navigate('Home',{name:'Home'});
       }
       
   }

   const refreshToken=async()=>{
      const refreshToken=await AsyncStorage.getItem('refreshToken');
      const response=await fetch(`${SERVER_BASE_URL}/auth/v1/refreshToken`,{
         method:'POST',
         headers:{
            Accept:'application/json',
            'Content-Type':'application/json',
            'X-Requested-With':'XMLHttpRequest',
         },
         body:JSON.stringify({
            token:refreshToken
         })
      })
      if(response.ok){
         const data=await response.json();
         await AsyncStorage.setItem('accessToken',data['accessToken']);
         await AsyncStorage.setItem('refreshToken',data['token']);
         const refreshToken=await AsyncStorage.getItem('refreshToken');
         const accessToken=await AsyncStorage.getItem('accessToken');
         console.log('Tokens after refresh are '+refreshToken+' '+accessToken);
      }
      return response.ok;
   }

   useEffect(()=>{
      const handleLogin=async()=>{
         const loggedIn=await isLoggedIn();
         setLoggedIn(loggedIn);
         if(loggedIn){
            navigation.navigate('Home',{name:'Home'})
         }else{
            const refreshed=await refreshToken();
            setLoggedIn(refreshed);
            if(refreshed){
               navigation.navigate('Home',{name:'Home'});
            }
         }
      }
      handleLogin();
      // this hook makes sure if the credentials are correct or can be made validate by using refreshToken , then the user navigates to home without struck at login page
   },[]);

  return (
     <View style={styles.loginContainer}>
       <CustomBox style={loginBox}>
          <CustomText style={styles.text}>Login</CustomText>
          <TextInput
               placeholder="User Name"
               value={userName}
               onChangeText={text => setUserName(text)}
               style={styles.textInput}
               placeholderTextColor="#888"
             />
           <TextInput
               placeholder="Password"
               value={password}
               onChangeText={text => setPassword(text)}
               style={styles.textInput}
               placeholderTextColor="#888"
             />
           
       </CustomBox>

      <Button onPressIn={()=>gotoHomeWithLogin()} style={styles.button}>
         <CustomBox style={buttonBox}>
          <CustomText style={{textAlign:'center'}}>Submit</CustomText>
         </CustomBox>
      </Button>
      <Button onPressIn={()=>{gotoSignup()}} style={styles.button}>
         <CustomBox style={buttonBox}>
          <CustomText style={{textAlign:'center'}}>Signup</CustomText>
         </CustomBox>
      </Button>

     </View>
  )
}

const styles=StyleSheet.create({
   text:{
       fontSize:24,
       fontWeight:'bold',
       marginBottom:20     
   },
   textInput:{
      backgroundColor:'#f0f0f0',
      borderRadius:5,
      padding: 10,
      marginBottom: 10,
      width: '100%',
      color: 'black' 
   },
   loginContainer:{
      flex:1,
      justifyContent:'center',
      alignItems:'center',
      padding:10
   },
   button:{
       marginTop:20,
       width:'30%'
   }
})

const buttonBox={
     content:{
        backgroundColor:'#fff',
        borderColor:'black',
        borderWidth:1,
        borderRadius:10,
        padding:10
     },
     shadow:{
      backgroundColor:'gray',
      borderRadius:10
     }
}

const loginBox={
    container:{
      backgroundColor:'#fff',
      borderRadius: 10,
      padding: 2,
      margin:20,
      width:'80%'
    },
    content:{
      backgroundColor:'white',
      padding:20,
      borderRadius:0,
    },
    shadow:{
      backgroundColor:'gray',
      borderRadius: 10
    }
}

