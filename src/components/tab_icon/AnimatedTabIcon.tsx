
import React, { useEffect, useRef } from "react";

import {
  Animated,
  Easing,
  StyleSheet,
} from "react-native";

import TabIcon from "./TabIcon";

interface Props {
  name: string;
  color: string;
  size: number;
  focused: boolean;
}

const AnimatedTabIcon: React.FC<Props> = ({
  name,
  color,
  size,
  focused,
}) => {
  const scale = useRef(new Animated.Value(1)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0.75)).current;

  useEffect(() => {
    const animation = Animated.parallel([
      Animated.spring(scale, {
        toValue: focused ? 1.07 : 1,
        damping: 15,
        stiffness: 180,
        mass: 0.5,
        useNativeDriver: true,
      }),

      Animated.spring(translateY, {
        toValue: focused ? -1 : 0,
        damping: 15,
        stiffness: 180,
        mass: 0.5,
        useNativeDriver: true,
      }),

      Animated.timing(opacity, {
        toValue: focused ? 1 : 0.75,
        duration: 180,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]);

    animation.start();

    return () => animation.stop();
  }, [focused, scale, translateY, opacity]);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity,
          transform: [
            { scale },
            { translateY },
          ],
        },
        focused ? {
          
        } : {
          marginTop: 36
        }
      ]}
    >
      <TabIcon
        name={name}
        color={'#fff'}
        size={size}
        focused={focused}
      />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
});

export default AnimatedTabIcon;