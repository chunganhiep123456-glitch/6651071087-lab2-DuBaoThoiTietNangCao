/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    // Đúng 3 vùng hiển thị: < 640px (mobile), 640–1024px (tablet), > 1024px (desktop)
    screens: {
      sm: '640px',
      lg: '1025px',
    },
    extend: {
      colors: {
        // C = 1 → Emerald #059669 (màu chủ đạo)
        brand: {
          DEFAULT: '#059669',
          // Bản đậm hơn dùng cho chữ/nút để đạt độ tương phản AA trên nền trắng
          dark: '#047857',
          soft: '#ecfdf5',
        },
      },
    },
  },
  plugins: [],
}
