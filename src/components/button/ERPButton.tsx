import React, { useEffect, useRef } from 'react';
import { TouchableOpacity, Animated } from 'react-native';
import { ERPButtonProps } from './type';
import { styles } from './style';
import { ERP_COLOR_CODE } from '../../utils/constants';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import TranslatedText from '../../screens/dashboard/tabs/home/TranslatedText'; 

const ERPButton: React.FC<ERPButtonProps> = ({
  text = '',
  onPress,
  color = ERP_COLOR_CODE.ERP_COLOR,
  disabled = false,
  style,
  textStyle,
  activeOpacity = 0.8,
  isLoading,
  isApiLoading,
  actionStatus,
}) => {
  const pressAnim = useRef(new Animated.Value(1)).current;
  const statusScale = useRef(new Animated.Value(1)).current;
  const statusRotation = useRef(new Animated.Value(0)).current;
  const isRunning = actionStatus === 'running' || (!actionStatus && (isLoading || isApiLoading));
  const status = isRunning ? 'running' : actionStatus ?? 'idle';

  useEffect(() => {
    statusRotation.stopAnimation();
    statusRotation.setValue(0);

    if (status === 'running') {
      statusScale.setValue(1);
      const rotationLoop = Animated.loop(
        Animated.timing(statusRotation, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      );
      rotationLoop.start();
      return () => rotationLoop.stop();
    }

    if (status === 'idle') {
      statusScale.setValue(1);
      return;
    }

    statusScale.setValue(0.65);
    Animated.spring(statusScale, {
      toValue: 1,
      friction: 4,
      tension: 150,
      useNativeDriver: true,
    }).start();
  }, [status, statusRotation, statusScale]);

  const onPressIn = () => {
    Animated.spring(pressAnim, {
      toValue: 0.86,
      useNativeDriver: true,
    }).start();
  };

  const onPressOut = () => {
    Animated.spring(pressAnim, {
      toValue: 1,
      friction: 4,
      tension: 150,
      useNativeDriver: true,
    }).start();
  };

  const statusIcon = status === 'done'
    ? 'check-circle'
    : status === 'failed'
      ? 'error'
      : status === 'running'
        ? 'autorenew'
        : 'lock-outline';
  const iconRotation = statusRotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.View
      style={{
        transform: [

          { scale: pressAnim },
        ],
      }}
    >
      <TouchableOpacity
        style={[styles.button, {
          flexDirection: 'row',
          justifyContent: 'center',
          gap: 8,
          backgroundColor: color, opacity: disabled || isRunning ? 0.6 : 1
        }, style]}
        onPress={onPress}

        onPressIn={onPressIn}
        onPressOut={onPressOut}
        disabled={disabled || isRunning}
        activeOpacity={activeOpacity}
      >
        <Animated.View
          style={{
            transform: [
              { scale: statusScale },
              { rotate: iconRotation },
            ],
          }}
        >
          <MaterialIcons name={statusIcon} color={'white'} size={20} />
        </Animated.View>
        <TranslatedText
        text={text}
        numberOfLines={1}
        style={[styles.buttonText, textStyle]}></TranslatedText>
      </TouchableOpacity>
    </Animated.View>
  )
};

export default ERPButton;
