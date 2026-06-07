# Lộ Trình Học ReactJS Từ Con Số 0

Chào mừng bạn đến với hành trình chinh phục **ReactJS**! Dưới đây là lộ trình học tập chi tiết, từ các kiến thức nền tảng đến các khái niệm nâng cao, kèm theo các bài thực hành thực tế.

---

## 🗺️ Bản Đồ Lộ Trình (Roadmap)

### 📌 Bước 1: Kiến thức nền tảng (Prerequisites)
Trước khi học ReactJS, bạn cần nắm vững các khái niệm JavaScript ES6+ sau:
- **Khai báo biến:** `const`, `let`
- **Arrow Functions:** Cú pháp viết hàm ngắn gọn `const myFunc = () => {}`
- **Template Literals:** Chuỗi động với dấu backtick ` `${variable}` `
- **Destructuring:** Rút trích phần tử từ Array và Object (`const { name } = user`)
- **Spread & Rest Operator:** Toán tử `...` để sao chép hoặc thu gom dữ liệu
- **Array Methods:** `map()`, `filter()`, `reduce()`, `find()` (Rất quan trọng trong React)
- **Module:** `import` và `export`

---

### 📌 Bước 2: Khái niệm cốt lõi của React (React Core Concepts)
Đây là "trái tim" của React. Hãy học kỹ từng phần sau:
1. **JSX (JavaScript XML):** Cách viết giao diện giống HTML ngay trong file JavaScript.
2. **Components:**
   - Cách chia nhỏ giao diện thành các khối độc lập, tái sử dụng được (Functional Components).
3. **Props (Properties):**
   - Cách truyền dữ liệu từ Component cha xuống Component con. Props là read-only (chỉ đọc).
4. **State (Trạng thái) & `useState` Hook:**
   - Cách lưu trữ và quản lý dữ liệu có thể thay đổi trong một Component để kích hoạt render lại giao diện.
5. **Event Handling:**
   - Xử lý các sự kiện click, nhập liệu (`onClick`, `onChange`...).
6. **Rendering Lists & Keys:**
   - Dùng `.map()` để hiển thị danh sách các phần tử và hiểu tại sao cần thuộc tính `key`.
7. **Conditional Rendering:**
   - Hiển thị giao diện dựa trên điều kiện (sử dụng toán tử 3 ngôi hoặc toán tử logic `&&`).

---

### 📌 Bước 3: React Hooks & Gọi API
Khi đã nắm vững cơ bản, bạn sẽ học cách kết nối ứng dụng với bên ngoài:
1. **`useEffect` Hook:**
   - Quản lý vòng đời component, thực hiện side-effects (gọi API lấy dữ liệu, lắng nghe sự kiện, thiết lập timer).
2. **Custom Hooks:**
   - Tự viết Hook của riêng bạn để tách biệt logic xử lý ra khỏi giao diện.
3. **Handling Forms:**
   - Quản lý input và submit form (Controlled vs Uncontrolled Components).

---

### 📌 Bước 4: Điều hướng trang & Quản lý trạng thái toàn cục
Dành cho ứng dụng lớn hơn có nhiều trang và cần chia sẻ dữ liệu giữa các trang xa nhau:
1. **React Router (ví dụ: `react-router-dom`):**
   - Tạo ứng dụng Single Page Application (SPA) có nhiều trang (`/`, `/about`, `/profile`).
2. **React Context API:**
   - Truyền dữ liệu xuyên suốt cây component mà không cần truyền props thủ công qua nhiều tầng (prop drilling).
3. **Global State Management:**
   - Học thêm các thư viện quản lý state nâng cao như **Zustand** (khuyên dùng vì đơn giản) hoặc **Redux Toolkit** (phổ biến trong dự án lớn).

---

## 🛠️ Kế Hoạch Bắt Đầu Thực Hành Ngay Bây Giờ

Để học React hiệu quả nhất, cách tốt nhất là **vừa học vừa thực hành**. Chúng ta sẽ thiết lập một dự án ReactJS hoàn chỉnh ngay tại thư mục workspace của bạn:

1. **Khởi tạo dự án với Vite**: Vite là công cụ build nhanh và hiện đại nhất hiện nay cho React. *(Đã khởi tạo xong)*
2. **Cài đặt thư viện (npm install)**: Cài đặt các thư viện cần thiết.
3. **Chạy ứng dụng thử nghiệm**: Xem kết quả thay đổi ngay lập tức trên trình duyệt mỗi khi bạn sửa code.
4. **Học qua các ví dụ thực tế**:
   - Bài 1: Tạo Component đầu tiên.
   - Bài 2: Sử dụng Props để tùy biến Component.
   - Bài 3: Tạo một bộ đếm (Counter) sử dụng State.
   - Bài 4: Tạo ứng dụng Todo List (Danh sách việc cần làm) đơn giản.
