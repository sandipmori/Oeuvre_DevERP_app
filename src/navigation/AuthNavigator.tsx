import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

import { AuthStackParamList } from './types';
import { ERP_COLOR_CODE } from '../utils/constants';
import { Platform } from 'react-native';

const Stack = createStackNavigator<AuthStackParamList>();

const AuthNavigator = () => {
  const isTv =  Platform.isTV;
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: ERP_COLOR_CODE.ERP_ACTIVE_BACKGROUND,
        },
        headerTintColor: ERP_COLOR_CODE.ERP_WHITE,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        headerShown: false,
      }}
    >
      {
        !isTv &&  <Stack.Screen
        screenOptions={{
          headerShown: false,
        }}
        name="Onboarding"
        getComponent={() => require('../screens/Onboarding/Onboarding').default}
      />
      }
      <Stack.Screen
        name="Login"
        getComponent={() => require('../screens/auth/login/LoginScreen').default}
      />
    </Stack.Navigator>
  );
};

export default AuthNavigator;
