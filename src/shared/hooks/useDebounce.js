import { useEffect, useState } from "react";

// 특정 값이 변경된 후 일정 시간 지나야 반영되도록 하는 hook
export function useDebounce(value, delay = 500) {
  // 실제로 사용할 debounce된 값
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    // delay 시간 후 값 업데이트
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // value가 바뀌면 이전 타이머 취소
    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}
