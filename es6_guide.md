# Hướng Dẫn JavaScript ES6+ Dành Cho Người Học React

ReactJS sử dụng rất nhiều cú pháp JavaScript hiện đại (ES6+). Nắm vững các khái niệm này sẽ giúp bạn đọc và viết mã React dễ dàng hơn rất nhiều.

---

## 1. Khai Báo Biến: `const` & `let`
Trong JS hiện đại, chúng ta không dùng `var` nữa, thay vào đó là `const` và `let`:
- **`const` (Constant):** Dùng cho các giá trị không đổi hoặc các tham chiếu đối tượng không gán lại. (Trong React, hầu hết các hàm và component đều khai báo bằng `const`).
- **`let`:** Dùng cho các biến số có thể gán lại giá trị mới.

```javascript
const pi = 3.14;
// pi = 3.15; // ❌ LỖI: Không thể gán lại giá trị cho const

let count = 0;
count = count + 1; //  HỢP LỆ
```

---

## 2. Hàm Mũi Tên: Arrow Functions
Arrow Functions giúp viết các hàm ngắn gọn và tường minh hơn, đặc biệt hữu ích khi viết các Component hoặc callback trong React.

```javascript
// Cú pháp truyền thống (ES5)
function helloOld(name) {
  return "Xin chào " + name;
}

// Cú pháp Arrow Function (ES6)
const helloNew = (name) => {
  return `Xin chào ${name}`;
};

// Viết cực ngắn (nếu chỉ có một dòng return)
const double = (x) => x * 2;
```

---

## 3. Chuỗi Mẫu: Template Literals
Sử dụng dấu backtick ( \` ) và ký hiệu `${}` để chèn trực tiếp các biến số hoặc biểu thức vào trong chuỗi mà không cần dùng phép cộng chuỗi `+`.

```javascript
const name = "React";
const version = 18;

// ES5
console.log("Học " + name + " phiên bản " + version);

// ES6 (Dễ đọc hơn rất nhiều)
console.log(`Học ${name} phiên bản ${version}`);
```

---

## 4. Rút Trích Phần Tử: Destructuring
Cho phép bạn "bóc tách" nhanh các thuộc tính của Object hoặc phần tử của Array ra thành các biến riêng biệt. Đây là cú pháp cực kỳ phổ biến trong React khi nhận **Props** hoặc dùng **Hooks**.

```javascript
// --- Rút trích từ Object ---
const person = { name: "An", age: 20, role: "Developer" };

// Cách truyền thống
// const name = person.name;
// const age = person.age;

// Destructuring (ES6)
const { name, role } = person;
console.log(name); // "An"
console.log(role); // "Developer"

// --- Rút trích từ Array ---
const rgb = [255, 128, 0];
const [red, green, blue] = rgb;
console.log(red); // 255
```

---

## 5. Toán Tử Spread & Rest (`...`)
Ký hiệu ba dấu chấm `...` mang hai ý nghĩa tùy ngữ cảnh:
- **Spread (Trải rộng):** Sao chép phần tử của mảng hoặc thuộc tính của đối tượng cũ sang mảng/đối tượng mới.
- **Rest (Thu gom):** Gom các đối tượng còn lại thành một nhóm.

```javascript
// --- Spread Object (Rất hay dùng để cập nhật State trong React) ---
const user = { name: "Bình", score: 80 };
const updatedUser = { ...user, score: 90, status: "active" };
// Kết quả updatedUser: { name: "Bình", score: 90, status: "active" }

// --- Spread Array ---
const list1 = [1, 2];
const list2 = [...list1, 3, 4]; // [1, 2, 3, 4]
```

---

## 6. Các Phương Thức Xử Lý Mảng: Array Methods
React render giao diện từ dữ liệu mảng thông qua các hàm nâng cao này (đặc biệt là `map` và `filter`). Hầu như không dùng vòng lặp `for` hay `while` truyền thống.

- **`.map()`:** Biến đổi từng phần tử trong mảng cũ thành phần tử mới (Trả về mảng mới cùng độ dài).
- **`.filter()`:** Lọc các phần tử thỏa mãn điều kiện (Trả về mảng mới có thể ngắn hơn).

```javascript
const numbers = [1, 2, 3, 4];

// Nhân đôi từng số
const doubled = numbers.map(num => num * 2); // [2, 4, 6, 8]

// Lọc lấy các số lớn hơn 2
const bigNumbers = numbers.filter(num => num > 2); // [3, 4]

// Tìm số đầu tiên thỏa mãn
const found = numbers.find(num => num === 3); // 3
```

---

## 7. Xuất & Nhập Modules: `import` & `export`
Giúp chia nhỏ ứng dụng thành nhiều file code độc lập và import qua lại.

- **Named Export / Import:** Xuất/nhập các hàm/biến cụ thể bằng tên trong dấu `{}`.
- **Default Export / Import:** Xuất một thành phần chính duy nhất trong file.

```javascript
// --- File: math.js ---
export const add = (a, b) => a + b; // Named export
export const sub = (a, b) => a - b;

const calculator = { name: "Casio" };
export default calculator; // Default export


// --- File: main.js ---
import calculator, { add, sub } from './math.js';

console.log(add(5, 3)); // 8
console.log(calculator.name); // "Casio"
```
