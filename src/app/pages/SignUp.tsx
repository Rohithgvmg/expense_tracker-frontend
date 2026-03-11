import { View, Text,TouchableOpacity, Pressable } from 'react-native'
import React, { useState } from 'react'
import CustomBox from '../components/CustomBox'
import { StyleSheet } from 'react-native'
import CustomText from '../components/CustomText'
import { TextInput } from 'react-native'
import {Button, ButtonText} from '@gluestack-ui/themed';
import AsyncStorage from '@react-native-async-storage/async-storage'
export default function SignUp({navigation}:{
  navigation:any
}) {

  const gotoLoginWithoutValidation=()=>{
     navigation.navigate('Login',{name:'Login'});
  }

  const navigateToLoginScreen=async()=>{
      try{
        const SERVER_BASE_URL="http://Expens-KongA-lDL96bXNwVth-2004450224.ap-south-1.elb.amazonaws.com";
        const response=await fetch(`${SERVER_BASE_URL}/auth/v1/signup`,{
          method:'POST',
          headers:{
            'Accept':'application/json',
           'Content-Type':'application/json',
           'X-Requested-With':'XMLHttpRequest'
          },
          body:JSON.stringify({
            'first_name':firstName,
            'last_name':lastName,
            'email':email,
            'phone_number':phoneNumber,
            'password':password,
            'username':userName
          })
        });
       console.log(response);
        const data=await response.json();

        if(response.ok && data.accessToken){
           //@ts-ignore
        await AsyncStorage.setItem('accessToken',data["accessToken"]);
        //@ts-ignore
        await AsyncStorage.setItem('refreshToken',data["token"]);
        const refreshToken=await AsyncStorage.getItem('refreshToken');
         const accessToken=await AsyncStorage.getItem('accessToken');
         console.log('Tokens after signup are '+refreshToken+' '+accessToken);
        navigation.navigate('Home',{name:'Home'});
        }else{
           console.log(data.message);
        }
      }catch(error){
        console.error('Error during sign up'+error);
      }
  }

  const [firstName,setFirstName]=useState('');
  const [lastName,setLastName]=useState('');
  const [email, setEmail] = useState('');
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  return (
     <View style={styles.signupContainer}>
       <CustomBox style={signUpBox}>
          <CustomText style={styles.text}>Sign Up</CustomText>
          <TextInput
               placeholder="First Name"
               value={firstName}
               onChangeText={text => setFirstName(text)}
               style={styles.textInput}
               placeholderTextColor="#888"
             />
           <TextInput
               placeholder="Last Name"
               value={lastName}
               onChangeText={text => setLastName(text)}
               style={styles.textInput}
               placeholderTextColor="#888"
             />
            <TextInput
            placeholder="User Name"
            value={userName}
            onChangeText={text => setUserName(text)}
            style={styles.textInput}
            placeholderTextColor="#888"
          />
          <TextInput
            placeholder="Email"
            value={email}
            onChangeText={text => setEmail(text)}
            style={styles.textInput}
            placeholderTextColor="#888"
            keyboardType="email-address"
          />
          <TextInput
            placeholder="Password"
            value={password}
            onChangeText={text => setPassword(text)}
            style={styles.textInput}
            placeholderTextColor="#888"
            secureTextEntry
          />
          <TextInput
            placeholder="Phone Number"
            value={phoneNumber}
            onChangeText={text => setPhoneNumber(text)}
            style={styles.textInput}
            placeholderTextColor="#888"
            keyboardType="phone-pad"
          />
       </CustomBox>

      <Button onPressIn={()=>navigateToLoginScreen()} style={styles.button}>
         <CustomBox style={buttonBox}>
          <CustomText style={{textAlign:'center'}}>Submit</CustomText>
         </CustomBox>
      </Button>
      <Button onPressIn={()=>{gotoLoginWithoutValidation()}} style={styles.button}>
         <CustomBox style={buttonBox}>
          <CustomText style={{textAlign:'center'}}>Login</CustomText>
         </CustomBox>
      </Button>
     </View>
  )
}

const styles=StyleSheet.create({
    signupContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  button: {
    marginTop: 20,
    width: "30%",
  },
  text: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  textInput: {
    backgroundColor: '#f0f0f0',
    borderRadius: 5,
    padding: 10,
    marginBottom: 10,
    width: '100%',
    color: 'black',
  }
})


const signUpBox = {
    container:{
        width:'80%'
    },
  content: {
    backgroundColor: '#fff',
    borderColor: 'black',
    borderWidth: 1,
    borderRadius: 10,
    padding: 20,
  },
  shadow: {
    backgroundColor: 'gray',
    borderRadius: 10,
  },
};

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


