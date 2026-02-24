// import LinearGradient from 'react-native-linear-gradient'
// import { BlurView } from '@react-native-community/blur'
// import { View, StyleSheet, Pressable, Dimensions } from 'react-native'
// import { useSafeAreaInsets } from 'react-native-safe-area-context'

// const { width } = Dimensions.get('window')

// function GlassTabBar({ state, descriptors, navigation }) {
//   const insets = useSafeAreaInsets()
//   const bottom = Math.max(insets.bottom, 15)

//   return (
//     <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
//       <View style={[styles.wrapper, { paddingBottom: bottom }]}>
//         <View style={styles.container}>
          
//           {/* Blur Layer */}
//           <BlurView
//             style={StyleSheet.absoluteFill}
//             blurType="light"
//             blurAmount={35}
//             reducedTransparencyFallbackColor="white"
//           />

//           {/* White Transparency Layer */}
//           <View style={styles.overlay} />

//           {/* Top Shine Gradient */}
//           <LinearGradient
//             colors={[
//               'rgba(255,255,255,0.7)',
//               'rgba(255,255,255,0.25)',
//               'rgba(255,255,255,0.05)',
//               'transparent',
//             ]}
//             start={{ x: 0.5, y: 0 }}
//             end={{ x: 0.5, y: 1 }}
//             style={styles.shine}
//           />

//           {/* Glass Border */}
//           <View style={styles.border} />

//           <View style={styles.row}>
//             {state.routes.map((route, index) => {
//               const { options } = descriptors[route.key]
//               const isFocused = state.index === index

//               const onPress = () => {
//                 if (!isFocused) {
//                   navigation.navigate(route.name)
//                 }
//               }

//               const icon = options.tabBarIcon?.({
//                 focused: isFocused,
//                 color: isFocused ? '#111' : 'rgba(17,17,17,0.5)',
//                 size: 24,
//               })

//               return (
//                 <Pressable
//                   key={route.key}
//                   onPress={onPress}
//                   style={styles.tabItem}
//                 >
//                   <View style={[styles.iconWrap, isFocused && styles.activeIcon]}>
//                     {icon}
//                   </View>
//                 </Pressable>
//               )
//             })}
//           </View>
//         </View>
//       </View>
//     </View>
//   )
// }

// const styles = StyleSheet.create({
//   wrapper: {
//     position: 'absolute',
//     bottom: 0,
//     width: width,
//     alignItems: 'center',
//   },

//   container: {
//     width: width - 40,
//     height: 72,
//     borderRadius: 36,
//     overflow: 'hidden',

//     // Floating premium shadow
//     shadowColor: '#000',
//     shadowOpacity: 0.2,
//     shadowRadius: 25,
//     shadowOffset: { width: 0, height: 12 },
//     elevation: 20,
//   },

//   overlay: {
//     ...StyleSheet.absoluteFillObject,
//     backgroundColor: 'rgba(255,255,255,0.22)',
//   },

//   shine: {
//     position: 'absolute',
//     top: 0,
//     left: 0,
//     right: 0,
//     height: 40,
//     borderTopLeftRadius: 36,
//     borderTopRightRadius: 36,
//   },

//   border: {
//     ...StyleSheet.absoluteFillObject,
//     borderRadius: 36,
//     borderWidth: 1,
//     borderColor: 'rgba(255,255,255,0.5)',
//   },

//   row: {
//     flex: 1,
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-around',
//   },

//   tabItem: {
//     flex: 1,
//     alignItems: 'center',
//     justifyContent: 'center',
//   },

//   iconWrap: {
//     width: 44,
//     height: 44,
//     borderRadius: 22,
//     alignItems: 'center',
//     justifyContent: 'center',
//   },

//   activeIcon: {
//     backgroundColor: 'rgba(255,255,255,0.6)',
//   },
// })

// export default GlassTabBar

//////////


import React from 'react'
import {
  View,
  StyleSheet,
  Pressable,
  Dimensions,
} from 'react-native'
import { BlurView } from '@react-native-community/blur'
import LinearGradient from 'react-native-linear-gradient'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const { width } = Dimensions.get('window')

function HorizontalGlassTabBar({ state, descriptors, navigation }) {
  const insets = useSafeAreaInsets()
  const bottom = Math.max(insets.bottom, 15)

  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      <View style={[styles.wrapper, { paddingBottom: bottom }]}>
        <View style={styles.container}>
          
          {/* Blur Base */}
          <BlurView
            style={StyleSheet.absoluteFill}
            blurType="light"
            blurAmount={40}
            reducedTransparencyFallbackColor="white"
          />

          {/* Horizontal Shine Gradient */}
          <LinearGradient
            colors={[
              'rgba(255,255,255,0.8)',   // strong left shine
              'rgba(255,255,255,0.4)',   // center glow
              'rgba(255,255,255,0.1)',   // fade
              'transparent',
            ]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />

          {/* Glass Border */}
          <View style={styles.border} />

          {/* Tab Items */}
          <View style={styles.row}>
            {state.routes.map((route, index) => {
              const { options } = descriptors[route.key]
              const isFocused = state.index === index

              const onPress = () => {
                if (!isFocused) {
                  navigation.navigate(route.name)
                }
              }

              const icon = options.tabBarIcon?.({
                focused: isFocused,
                color: isFocused ? '#111' : 'rgba(17,17,17,0.5)',
                size: 24,
              })

              return (
                <Pressable
                  key={route.key}
                  onPress={onPress}
                  style={styles.tabItem}
                >
                  <View style={[styles.iconWrap, isFocused && styles.activeIcon]}>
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
    bottom: 0,
    width: width,
    alignItems: 'center',
  },

  container: {
    width: width - 40,
    height: 75,
    borderRadius: 38,
    overflow: 'hidden',

    // Premium floating shadow
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 15 },
    elevation: 25,
  },

  border: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 38,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
  },

  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },

  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },

  activeIcon: {
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
})

export default HorizontalGlassTabBar

