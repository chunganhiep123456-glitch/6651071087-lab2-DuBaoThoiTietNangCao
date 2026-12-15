/**
 * Định dạng số tiền theo chuẩn Việt Nam, ví dụ 150000 → "150.000 ₫".
 */
export function formatCurrency(amount: number, currency: string = 'VND'): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency,
    maximumFractionDigits: currency === 'VND' ? 0 : 2,
  }).format(amount)
}

/**
 * Cắt chuỗi dài hơn maxLength và thêm "..." ở cuối.
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text
  }
  return `${text.slice(0, maxLength)}...`
}

/**
 * Kiểm tra email có dạng "tên@miền.đuôi" (không chứa khoảng trắng).
 */
export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

/**
 * Trả về phiên bản "trễ" của fn: chỉ chạy một lần sau khi ngừng gọi `delay` ms.
 * Dùng `never[]` thay cho `any[]` để giữ đúng yêu cầu "không dùng any" mà
 * vẫn nhận được hàm có tham số bất kỳ.
 */
export function debounce<T extends (...args: never[]) => void>(
  fn: T,
  delay: number,
): T {
  let timer: ReturnType<typeof setTimeout> | undefined

  const debounced = (...args: Parameters<T>): void => {
    if (timer !== undefined) {
      clearTimeout(timer)
    }
    timer = setTimeout(() => {
      timer = undefined
      fn(...args)
    }, delay)
  }

  return debounced as unknown as T
}
