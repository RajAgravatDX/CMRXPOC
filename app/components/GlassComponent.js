import React from 'react';
import {
  LiquidGlassView,
  isLiquidGlassSupported,
} from '@callstack/liquid-glass';

export const GlassComponent = ({ style, children }: any) => {
  return (
    <LiquidGlassView
      style={[
        style,
        !isLiquidGlassSupported && {
          backgroundColor: 'rgba(255,255,255,0.15)',
        },
      ]}
    //   interactive
      effect="clear"
      tintColor="rgba(1,1,1,0.15)"
      backgroundColor="rgba(255,255,255,0.1)"
    >
      {children}
    </LiquidGlassView>
  );
};


// import {
//     LiquidGlassView,
//     LiquidGlassContainerView,
//     isLiquidGlassSupported,
//   } from '@callstack/liquid-glass';
// import { Text } from 'react-native';
  
//   export const GlassComponent = ({style, ...props}) => {
//     return (
//       <LiquidGlassView
//         style={[
//           {flex:1 },
//         {...style},
//           !isLiquidGlassSupported && { backgroundColor: 'rgba(255,255,255,0.5)' },
//         ]}
//         interactive
//         effect="clear"
//       >
//         {/* <Text>Hello World</Text> */}
//         {props.children}
//       </LiquidGlassView>
//     );
//   }
  
//   // For combining multiple glass elements
//   export const MergingGlassElements = () => {
//     return (
//       <LiquidGlassContainerView spacing={20}>
//         <LiquidGlassView style={{ width: 100, height: 100, borderRadius: 50 }} />
//         <LiquidGlassView style={{ width: 100, height: 100, borderRadius: 50 }} />
//       </LiquidGlassContainerView>
//     );
//   }