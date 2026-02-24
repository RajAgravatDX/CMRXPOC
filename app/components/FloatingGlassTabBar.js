import React from 'react'
import { View, Pressable, StyleSheet, Platform } from 'react-native'
import { BlurView } from '@react-native-community/blur'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const FloatingGlassTabBar = ({ state, descriptors, navigation }) => {
  const insets = useSafeAreaInsets()
  const bottom = Math.max(insets.bottom, 12)

  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      <View
        style={[
          styles.wrapper,
          { paddingBottom: bottom, paddingHorizontal: 16 },
        ]}
        pointerEvents="box-none"
      >
        <View style={styles.container}>
          <BlurView
            style={StyleSheet.absoluteFill}
            blurType="light"
            blurAmount={24}
            reducedTransparencyFallbackColor="white"
          />

          <View style={styles.borderOverlay} />

          <View style={styles.row}>
            {state.routes.map((route, index) => {
              const { options } = descriptors[route.key]
              const isFocused = state.index === index

              const onPress = () => {
                const event = navigation.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                })

                if (!isFocused && !event.defaultPrevented) {
                  navigation.navigate(route.name)
                }
              }

              const onLongPress = () => {
                navigation.emit({ type: 'tabLongPress', target: route.key })
              }

              const icon = options.tabBarIcon?.({
                focused: isFocused,
                color: isFocused ? '#111' : 'rgba(17,17,17,0.45)',
                size: 22,
              })

              return (
                <Pressable
                  key={route.key}
                  onPress={onPress}
                  onLongPress={onLongPress}
                  style={({ pressed }) => [
                    styles.item,
                    pressed && styles.pressed,
                  ]}
                  hitSlop={10}
                >
                  <View style={[styles.iconWrap, isFocused && styles.focused]}>
                    {icon}
                  </View>
                </Pressable>
              )
            })}
          </View>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },

  container: {
    height: 68,
    borderRadius: 28,
    overflow: 'hidden',
    // iOS shadow (premium floating look)
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    // Android fallback
    elevation: 10,
  },

  borderOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },

  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    justifyContent: 'space-between',
  },

  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },

  focused: {
    backgroundColor: 'rgba(255,255,255,0.55)',
  },

  pressed: Platform.select({
    ios: { opacity: 0.6 },
    android: { opacity: 0.8 },
  }),
})

export default FloatingGlassTabBar
