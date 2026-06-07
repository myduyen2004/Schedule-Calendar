/**
 * BÀI TẬP & VÍ DỤ JAVASCRIPT ES6+ CƠ BẢN
 * (Kiến thức nền tảng bắt buộc trước khi học ReactJS)
 * 
 * Bạn có thể chạy file này bằng lệnh: node es6_prerequisites.js
 */

console.log("=== BẮT ĐẦU CHẠY VÍ DỤ JAVASCRIPT ES6+ ===\n");

// ==========================================
// 1. KHAI BÁO BIẾN (const & let)
// ==========================================
console.log("--- 1. Khai báo biến (const & let) ---");

const name = "Antigravity"; // Không thay đổi được giá trị gán
let score = 10;            // Có thể thay đổi được giá trị

score = score + 5; // Hợp lệ
// name = "New Name"; // ❌ Lỗi nếu bỏ comment dòng này vì const không thể gán lại

console.log("Tên (const):", name);
console.log("Điểm (let):", score);
console.log("\n");


// ==========================================
// 2. HÀM MŨI TÊN (Arrow Functions)
// ==========================================
console.log("--- 2. Hàm mũi tên (Arrow Functions) ---");

// Cách viết cũ (ES5)
function tichES5(a, b) {
  return a * b;
}

// Cách viết mới (Arrow Function)
const tichES6 = (a, b) => {
  return a * b;
};

// Hàm mũi tên rút gọn (nếu chỉ có 1 câu lệnh return)
const binhPhuong = (x) => x * x;

console.log("Tích ES5 (5 * 4):", tichES5(5, 4));
console.log("Tích ES6 (5 * 4):", tichES6(5, 4));
console.log("Bình phương (6):", binhPhuong(6));
console.log("\n");


// ==========================================
// 3. CHUỖI MẪU (Template Literals)
// ==========================================
console.log("--- 3. Chuỗi mẫu (Template Literals) ---");

const framework = "ReactJS";
const author = "Meta (Facebook)";

// Nối chuỗi kiểu cũ (ES5)
const infoOld = "Thư viện " + framework + " được phát triển bởi " + author;

// Nối chuỗi kiểu mới (ES6) dùng dấu backtick ` và ${}
const infoNew = `Thư viện ${framework} được phát triển bởi ${author}`;

console.log("Cách cũ:", infoOld);
console.log("Cách mới (Template Literals):", infoNew);
console.log("\n");


// ==========================================
// 4. RÚT TRÍCH PHẦN TỬ (Destructuring)
// ==========================================
console.log("--- 4. Rút trích phần tử (Destructuring) ---");

// Rút trích Object
const smartphone = {
  brand: "Apple",
  model: "iPhone 15",
  price: 999
};

// Thay vì viết: const brand = smartphone.brand; const price = smartphone.price;
const { brand, price, model } = smartphone; // Rút trích trực tiếp thuộc tính ra thành biến độc lập
console.log(`Điện thoại: ${brand}, Giá: $${price}, Model: ${model}`);

// Rút trích Array
const colors = ["Đỏ", "Xanh", "Vàng"];
const [firstColor, secondColor] = colors; // Lấy phần tử thứ 1 và 2 của mảng
console.log(`Màu thứ nhất: ${firstColor}, Màu thứ hai: ${secondColor}`);
console.log("\n");


// ==========================================
// 5. TOÁN TỬ SPREAD & REST (...)
// ==========================================
console.log("--- 5. Toán tử Spread & Rest (...) ---");

// Ví dụ Spread (sao chép mảng & đối tượng)
//khai trực tiếp mảng mới
const coordinates = { x: 10, y: 20 };
const newCoordinates = { ...coordinates, z: 30 }; // Sao chép x, y và thêm z
console.log("Coordinates ban đầu:", coordinates);
console.log("Coordinates mới (đã sao chép và thêm z):", newCoordinates);

const numList = [1, 2, 3];
const newNumList = [...numList, 4, 5]; // Sao chép mảng cũ và thêm phần tử
console.log("Mảng số mới:", newNumList);

// Ví dụ Rest (thu gom tham số còn lại)
//có hàm xong mới khai
const sumAll = (first, ...others) => {
  console.log("Số đầu tiên:", first);
  console.log("Các số còn lại (dạng mảng):", others);
};
sumAll(100, 200, 300, 400);
console.log("\n");


// ==========================================
// 6. PHƯƠNG THỨC MẢNG (map, filter, find, reduce)
// ==========================================
console.log("--- 6. Các phương thức xử lý mảng (Array Methods) ---");

const listStudents = [
  { id: 1, name: "Nam", point: 8 },
  { id: 2, name: "Hoa", point: 5 },
  { id: 3, name: "Hải", point: 9 },
  { id: 4, name: "Tuấn", point: 4 }
];

// .map() - Tạo ra một mảng mới từ mảng cũ (rất hay dùng để render JSX)
//này là mảng
const listNames = listStudents.map(student => student.name);
const listIds = listStudents.map(student => student.id);

console.log("Danh sách tên học sinh (map):", listNames);
console.log("Danh sách tên học sinh (map):", listIds);

// .filter() - Lọc phần tử thỏa mãn điều kiện
const studentsPassed = listStudents.filter(student => student.point >= 5);
console.log("Học sinh đỗ (filter):", studentsPassed.map(s => `${s.name} (${s.point}đ)`));

// .find() - Tìm kiếm phần tử đầu tiên thỏa mãn điều kiện
const topStudent = listStudents.find(student => student.point >= 9);
console.log("Học sinh điểm cao nhất đầu tiên tìm thấy (find):", topStudent);

// --- Ví dụ nâng cao: In ra 2 học sinh có điểm cao nhất ---
// 1. Dùng toán tử Spread [...] để copy mảng gốc (tránh thay đổi mảng ban đầu)
// 2. Dùng .sort() để sắp xếp điểm giảm dần (b.point - a.point)
// 3. Dùng .slice(0, 2) để lấy ra 2 phần tử đầu tiên
const topTwoStudents = [...listStudents]
  .sort((a, b) => b.point - a.point)
  .slice(0, 2);

console.log("2 học sinh có điểm cao nhất là:", topTwoStudents);

// .reduce() - Tính toán lũy kế các giá trị trong mảng thành 1 giá trị duy nhất
const totalPoint = listStudents.reduce((sum, student) => sum + student.point, 0);
const averagePoint = totalPoint / listStudents.length;
console.log(`Trung bình điểm (reduce): ${averagePoint}đ`);
console.log("\n");


// ==========================================
// 7. XUẤT NHẬP MODULE (import & export)
// ==========================================
console.log("--- 7. Xuất & nhập Modules (import & export) ---");
console.log("Lưu ý: Khái niệm này cần chạy trong môi trường dự án (như Vite/Webpack).");
console.log("Bạn có thể viết:");
console.log("  - Để xuất: export const hello = () => { ... }");
console.log("  - Để nhập: import { hello } from './file.js'");
console.log("\n=============================================");
