import { useRef } from 'react';
import { ScrollView, useWindowDimensions, type ScrollViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { keypadHeight } from './keypad-layout';
import { KeypadRevealContext, useKeypadKind } from './use-keypad';

const REVEAL_MARGIN = 24;

export function KeypadScrollView({ contentContainerStyle, onScroll, children, ...rest }: ScrollViewProps) {
  const ref = useRef<ScrollView>(null);
  const offset = useRef(0);
  const open = useKeypadKind() !== null;
  const { height: windowHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const keypad = keypadHeight(insets.bottom);

  function reveal(fieldBottom: number) {
    const limit = windowHeight - keypad - REVEAL_MARGIN;
    if (fieldBottom > limit) ref.current?.scrollTo({ y: offset.current + fieldBottom - limit, animated: true });
  }

  return (
    <KeypadRevealContext.Provider value={reveal}>
      <ScrollView
        ref={ref}
        scrollEventThrottle={16}
        onScroll={(event) => {
          offset.current = event.nativeEvent.contentOffset.y;
          onScroll?.(event);
        }}
        contentContainerStyle={[contentContainerStyle, open && { paddingBottom: keypad + REVEAL_MARGIN }]}
        {...rest}
      >
        {children}
      </ScrollView>
    </KeypadRevealContext.Provider>
  );
}
