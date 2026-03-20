// import axios from 'axios';
// import ApiPaths from './ApiPaths.json'
// import AsyncStorage from '@react-native-async-storage/async-storage';
// const instance = axios.create({
//   baseURL: ApiPaths.BaseUrl,
//   timeout: 10000,
//   headers: {
//     "Content-Type": "application/json",
//     "access-control-allow-origin": "https://tokenapp.ratnamstaging.in"

//   }
// });

// instance.interceptors.request.use(async (config) => {
//   let token = await AsyncStorage.getItem('token');
//   if (token) {
//     config.headers.authorization = 'Bearer ' + token;
//     return config;
//   } else {
//     return config;
//   }
// }, (error) => {
//   console.log('error in helper module----', error)
//   return Promise.reject(error);
// });

// export default {
//   getData: (actionUrl) => instance({
//     method: "GET",
//     url: actionUrl,
//     transformResponse: [function (data) {
//       const json = JSON.parse(data)
//       return json;
//     }]
//   }).catch(function (error) {
//     if (error.response) {

//     } else if (error.request) {

//       console.log(error.request);
//     } else {
//       console.log('Error', error.message);
//     }
//     console.log(error.config);
//   }),

//   postData: (actionUrl, requestData) => instance({
//     method: "POST",
//     url: actionUrl,
//     data: requestData,
//     transformResponse: [function (data) {
//       const json = JSON.parse(data)
//       return json;
//     }]
//   }).catch(function (error) {
//     //console.log(error);
//   }),
//   putData: (actionUrl, requestData) => instance({
//     method: "PUT",
//     url: actionUrl,
//     data: requestData,
//     transformResponse: [function (data) {
//       const json = JSON.parse(data)
//       return json;
//     }]
//   }).catch(function (error) {
//     //console.log(error);
//   }),
// }

import axios from 'axios';
import ApiPaths from './ApiPaths.json'
import AsyncStorage from '@react-native-async-storage/async-storage';
const instance = axios.create({
  baseURL: ApiPaths.BaseUrl,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
    // "access-control-allow-origin": "https://tokenapp.ratnamstaging.in"

  }
});
instance.interceptors.request.use(
  async config => {
    let token = await AsyncStorage.getItem('token');

    if (token) {
      config.headers.authorization = 'Bearer ' + token;
      return config;
    } else {
      return config;
    }
  },
  error => {
    console.log('error in helper module----', error);
    if (error.response) {
      console.error(
        'Server responded with error:',
        error.response.status,
        error.response.data,
      );
    } else if (error.request) {
      console.error('No response received:', error.request);
    } else {
      console.error('Error setting up request:', error.message);
    }
    return Promise.reject(error);
  },
);
export  {instance} ;
// export default instance