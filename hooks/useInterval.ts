
import { useEffect, useRef } from 'react';

export function useInterval(callback: () => void, delay: number | null) {
  // Fix: Initialize useRef with the callback to ensure it's always defined.
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delay !== null) {
      // Fix: Use an inline function for setInterval to call the latest callback.
      const id = setInterval(() => savedCallback.current(), delay);
      return () => clearInterval(id);
    }
  }, [delay]);
}
