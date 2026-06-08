# Schedule-Calendar (Quản lý Công việc)

Dự án **Schedule-Calendar** là một ứng dụng Fullstack giúp quản lý công việc và thời gian hiệu quả.

## 🚀 Công nghệ sử dụng
- **Frontend**: ReactJS (Vite), Axios, React Router DOM, Dnd-Kit (Kéo thả), React OAuth Google, Facebook Login.
- **Backend**: Java Spring Boot, Spring Data JPA, Spring Security (JWT), Hibernate.
- **Database**: Microsoft SQL Server.

---

## 📁 Cấu trúc thư mục

```text
d:\OJT\
├── backend/    # Mã nguồn Spring Boot Backend (Cổng mặc định: 8080)
├── frontend/   # Mã nguồn ReactJS Frontend (Cổng mặc định: 5173)
├── database/   # Các script SQL để khởi tạo Database
└── README.md   # Hướng dẫn dự án
```

---

## 🛠️ Hướng dẫn tự khởi tạo lại dự án từ con số 0 (From Scratch)

Nếu bạn muốn tự tay setup một dự án Fullstack hoàn toàn trống và code lại từ đầu (thay vì chạy code có sẵn), hãy làm theo các bước chuẩn sau:

### Bước 1: Khởi tạo Database (SQL Server)
Mở công cụ SSMS, tạo một Database trắng và tạo một bảng cơ bản để bắt đầu:
```sql
CREATE DATABASE TaskDb;
GO
USE TaskDb;
CREATE TABLE tasks (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    title NVARCHAR(255) NOT NULL,
    description NVARCHAR(MAX),
    completed BIT DEFAULT 0,
    created_at DATETIME DEFAULT GETDATE()
);
```

### Bước 2: Khởi tạo Backend (Spring Boot)
1. Truy cập công cụ sinh code của Spring: **[Spring Initializr](https://start.spring.io/)**.
2. Thiết lập các thông số sau:
   - **Project**: Maven
   - **Language**: Java
   - **Spring Boot**: Chọn bản mới nhất ổn định (ví dụ 3.2.x hoặc 3.3.x)
   - **Group**: `com.example`
   - **Artifact**: `taskmanager` (hoặc tên dự án bạn thích)
   - **Packaging**: Jar
   - **Java**: 17 (hoặc phiên bản bạn đang cài trong máy)
3. Bấm nút `ADD DEPENDENCIES` góc phải và chọn các thư viện bắt buộc sau:
   - **Spring Web**: Để tạo các API RESTful giao tiếp với Frontend.
   - **Spring Data JPA**: Cung cấp công cụ thao tác với Database.
   - **MS SQL Server Driver**: Driver để kết nối với SQL Server.
   - **Lombok** (Tùy chọn): Giúp code gọn hơn, tự sinh các hàm Getter/Setter.
4. Nhấn **Generate** để tải file `.zip` về. Giải nén và mở thư mục đó bằng IDE của bạn (IntelliJ IDEA, Eclipse).
5. Mở file `src/main/resources/application.properties` và cấu hình kết nối:
   ```properties
   server.port=8080
   spring.datasource.url=jdbc:sqlserver://localhost:1433;databaseName=TaskDb;encrypt=true;trustServerCertificate=true
   spring.datasource.username=sa
   spring.datasource.password=123
   
   spring.jpa.hibernate.ddl-auto=update
   spring.jpa.show-sql=true
   ```

### Bước 3: Khởi tạo Frontend (ReactJS với Vite)
1. Mở Terminal (hoặc Command Prompt), di chuyển tới thư mục bạn muốn chứa code.
2. Chạy lệnh để tạo một dự án React siêu tốc bằng Vite:
   ```bash
   npm create vite@latest frontend -- --template react
   ```
3. Di chuyển vào thư mục vừa tạo và cài đặt core của React:
   ```bash
   cd frontend
   npm install
   ```
4. Cài đặt thêm các thư viện bổ trợ cần thiết cho đồ án này:
   ```bash
   # 1. Thư viện gọi API (axios) và chuyển trang (react-router-dom):
   npm install axios react-router-dom
   
   # 2. Thư viện làm chức năng Kéo thả Kanban (Drag & Drop):
   npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
   
   # 3. Thư viện xử lý đăng nhập Google/Facebook:
   npm install @react-oauth/google react-facebook-login
   ```
5. Khởi chạy Frontend:
   ```bash
   npm run dev
   ```
6. Truy cập `http://localhost:5173` để bắt đầu vào code giao diện.

---

## 🔑 Các tính năng chính
Dựa vào các module đã được setup, đây là các flow chính bạn sẽ code trong dự án:
- **Xác thực người dùng**: Code chức năng đăng nhập qua Google (`@react-oauth/google`) và Facebook (`react-facebook-login`), kết hợp với cơ chế phân quyền bằng token JWT trên Spring Boot.
- **Giao diện Kanban/Lịch**: Xây dựng UI danh sách công việc.
- **Tính năng kéo thả (Drag & Drop)**: Áp dụng thư viện `@dnd-kit` để cho phép người dùng kéo thả, thay đổi trạng thái công việc dễ dàng.
- **Kết nối API**: Sử dụng `axios` tại Frontend để gọi các RESTful APIs (GET, POST, PUT, DELETE) từ Backend.

---

## 📝 Lưu ý quan trọng
- **OAuth2**: Để chức năng đăng nhập Google hoạt động thật, bạn cần thay thế chuỗi `YOUR_GOOGLE_CLIENT_ID_HERE` trong file `application.properties` bằng Client ID được cấp từ Google Cloud Console.
- **SQL Server**: Đảm bảo dịch vụ của SQL Server (Service `MSSQLSERVER`) và tính năng TCP/IP Port 1433 đã được bật trước khi khởi động Backend để tránh lỗi `Connection refused`.

---

## 📖 Hướng dẫn chi tiết code một tính năng từ A-Z (Ví dụ: Hiển thị danh sách công việc)

Để bạn dễ hình dung quy trình phát triển Fullstack, dưới đây là luồng làm việc (workflow) từng bước để code một tính năng hoàn chỉnh nối từ Database -> Backend -> Frontend.

### Bước 1: Backend - Tạo Entity (Model)
Đại diện cho một bảng trong Database.
1. Tạo file `Task.java` trong thư mục `backend/src/main/java/.../entity/`.
2. Định nghĩa các trường dữ liệu khớp với bảng `tasks` trong SQL (`id`, `title`, `description`, `completed`).
3. Sử dụng các Annotation của JPA (`@Entity`, `@Table`, `@Id`, `@GeneratedValue`).

### Bước 2: Backend - Tạo Repository
Đảm nhiệm việc giao tiếp với Database (Thêm/Sửa/Xóa/Tìm kiếm).
1. Tạo Interface `TaskRepository.java` trong thư mục `backend/src/main/java/.../repository/`.
2. Cho nó kế thừa `JpaRepository<Task, Long>`.
*(Spring Data JPA sẽ tự động cung cấp sẵn các hàm như `findAll()`, `findById()`, `save()`, `delete()` cho bạn mà không cần viết lệnh SQL).*

### Bước 3: Backend - Tạo Service (Logic Nghiệp Vụ)
Chứa các logic xử lý dữ liệu phức tạp.
1. Tạo class `TaskService.java` trong `backend/src/main/java/.../service/`.
2. Khai báo (Inject) `TaskRepository` vào Service.
3. Viết hàm `getAllTasks()` bằng cách gọi `taskRepository.findAll()`.

### Bước 4: Backend - Tạo Controller (Tạo API)
Cung cấp Endpoint (URL) để Frontend gọi lấy dữ liệu.
1. Tạo file `TaskController.java` trong `backend/src/main/java/.../controller/`.
2. Dùng Annotation `@RestController` và `@RequestMapping("/api/tasks")`.
3. Viết hàm `getTasks()`, gắn `@GetMapping` và gọi `taskService.getAllTasks()`.
*(Lúc này bạn đã tạo thành công một API GET `http://localhost:8080/api/tasks` trả về dữ liệu dạng JSON).*

### Bước 5: Frontend - Khai báo gọi API
Giúp code gọi mạng tập trung ở 1 nơi, gọn gàng và dễ bảo trì.
1. Mở file `frontend/src/services/api.js`.
2. Viết hàm dùng Axios để gọi API Backend:
   ```javascript
   import axios from 'axios';
   
   export const fetchTasks = async () => {
       const response = await axios.get('http://localhost:8080/api/tasks');
       return response.data;
   };
   ```

### Bước 6: Frontend - Xây dựng Component Giao Diện
Hiển thị dữ liệu lên màn hình cho người dùng.
1. Tạo file `frontend/src/components/TaskList.jsx`.
2. Khai báo state để chứa dữ liệu: `const [tasks, setTasks] = useState([]);`
3. Dùng `useEffect` để gọi hàm `fetchTasks()` ngay khi component vừa hiển thị ra màn hình.
4. Render mảng `tasks` ra thành các thẻ HTML:
   ```jsx
   import React, { useEffect, useState } from 'react';
   import { fetchTasks } from '../services/api';

   const TaskList = () => {
       const [tasks, setTasks] = useState([]);

       useEffect(() => {
           // Gọi API và lấy dữ liệu cập nhật vào State
           fetchTasks().then(data => setTasks(data));
       }, []);

       return (
           <div>
               <h2>Danh sách công việc</h2>
               <ul>
                   {tasks.map(task => (
                       <li key={task.id}>
                           {task.title} - {task.completed ? "Đã xong" : "Chưa xong"}
                       </li>
                   ))}
               </ul>
           </div>
       );
   };
   
   export default TaskList;
   ```

### Bước 7: Frontend - Đưa Component vào màn hình chính
1. Mở file `frontend/src/App.jsx`.
2. Import `<TaskList />` và đặt nó vào bên trong giao diện.
3. Chạy lệnh `npm run dev`, ra trình duyệt để tận hưởng thành quả!

💡 **Mẹo nhỏ**: Quy trình 7 bước này được áp dụng lặp đi lặp lại cho hầu hết các tính năng chuẩn (Thêm mới, Chỉnh sửa, Xóa, Tìm kiếm). Một khi bạn quen với luồng từ Backend đổ ra Frontend này, bạn có thể tự tin code bất kỳ dự án Fullstack nào!

---

## 🚀 Hướng dẫn mở rộng: Thêm mới dữ liệu (POST) và cách kiểm tra JSON

Nếu GET là lấy dữ liệu về, thì POST là gửi dữ liệu từ Frontend lên Backend để lưu vào Database (Ví dụ: Thêm một công việc mới).

### 1. Code Backend cho phương thức POST
- **Controller**: Thêm hàm xử lý với `@PostMapping`. Chú ý dùng `@RequestBody` để Backend hiểu được dữ liệu JSON từ Frontend gửi lên:
  ```java
  @PostMapping
  public Task createTask(@RequestBody Task newTask) {
      return taskService.saveTask(newTask); // Thường sẽ trả về chính JSON của object vừa được lưu thành công (bao gồm cả ID mới)
  }
  ```

### 2. Code Frontend cho phương thức POST
- **api.js**: Khi dùng POST, tham số thứ 2 của `axios.post` chính là "Cục dữ liệu" (Payload) bạn muốn gửi đi.
  ```javascript
  export const createTask = async (taskData) => {
      // taskData là một object ví dụ: { title: "Học React", description: "Cực hay" }
      const response = await axios.post('http://localhost:8080/api/tasks', taskData);
      return response.data; // Đây chính là cục JSON backend trả về
  }
  ```

### 3. Làm sao để biết API trả về JSON trông như thế nào?

Trong quá trình làm Fullstack, việc không biết Backend trả về cái gì là vấn đề rất thường gặp. Để xem cấu trúc JSON, bạn có **3 cách chuẩn nhất**:

**Cách 1: Xem trên trình duyệt (Mục Network) - Cách chuyên nghiệp nhất cho Frontend**
1. Mở trang web React của bạn (ví dụ: http://localhost:5173).
2. Nhấn `F12` (hoặc chuột phải -> Inspect/Kiểm tra), chuyển sang tab **Network** (Mạng).
3. Thao tác trên web (ví dụ điền form và bấm nút "Thêm").
4. Tìm tên API (ví dụ `tasks`) vừa xuất hiện trong danh sách -> Click vào nó -> Chuyển sang tab **Preview** hoặc **Response**. Toàn bộ cấu trúc JSON sẽ hiện ra rõ ràng tại đây.

**Cách 2: Log thẳng ra Console (Cách nhanh nhất khi đang debug code Frontend)**
- Trong hàm xử lý ở React, bạn cứ `console.log()` kết quả trả về ra xem:
  ```javascript
  createTask({ title: "Viết bài" }).then(data => {
      console.log("Dữ liệu JSON Backend trả về đây nhé:", data);
  });
  ```
- Nhấn `F12` -> Sang tab **Console** để xem cấu trúc object.

**Cách 3: Dùng Postman (Hoặc Swagger) - Cách chuẩn nhất để test Backend độc lập**
Dùng cách này khi Backend đã code xong nhưng Frontend chưa code tới, bạn muốn test xem API chạy đúng chưa.
1. Tải phần mềm **Postman**.
2. Tạo một Request mới, đổi Method thành `POST`, điền URL: `http://localhost:8080/api/tasks`.
3. Chuyển sang tab **Body**, chọn `raw` và `JSON`, nhập thử dữ liệu bạn muốn gửi:
   ```json
   {
       "title": "Test Postman",
       "description": "Thử nghiệm API POST"
   }
   ```
4. Bấm nút **Send**. Xem kết quả trả về ở khung bên dưới. Bạn sẽ thấy ngay cấu trúc JSON Backend nhả ra (thường Backend sẽ tự sinh thêm trường `id`).

---

### 4. Làm sao để Frontend biết cần phải GỬI LÊN (truyền) những trường dữ liệu gì?

Một câu hỏi rất thực tế: *"Tôi code Frontend, làm sao tôi biết Backend cần tôi gửi lên cục JSON có những thuộc tính gì (Ví dụ: `title`, `description`...) để gọi API thành công?"*

Để biết chính xác Frontend cần truyền lên những key/value nào, bạn có **3 cách dò tìm**:

**Cách 1: Đọc thẳng file Entity/DTO của Backend (Nhanh nhất nếu bạn làm Fullstack)**
Vì bạn có sẵn source code Backend, hãy mở file Model tương ứng (ví dụ: `backend/.../entity/Task.java`).
Nhìn vào các thuộc tính (biến) được khai báo trong class đó.
Ví dụ file `Task.java` có:
```java
private String title;
private String description;
// id và completed thường có logic tự sinh hoặc mặc định
```
=> Vậy khi code `axios.post()`, Frontend chắc chắn phải lấy dữ liệu từ Form để gộp thành object: `{ "title": "Nội dung...", "description": "Nội dung..." }`.

**Cách 2: Đọc file cấu trúc Database (setup.sql)**
Mở file `database/setup.sql` ra xem lệnh `CREATE TABLE tasks`.
Nếu bảng quy định cột `title` là `NOT NULL` (bắt buộc) -> Frontend buộc phải truyền trường `title`.
*(Lưu ý: Thường các trường như `id` và ngày tạo `created_at` sẽ do Database/Backend tự động sinh ra, Frontend **KHÔNG** cần truyền lên lúc POST).*

**Cách 3: Xem tài liệu API (Swagger hoặc API Docs)**
Trong môi trường công ty làm việc nhóm, Backend sẽ cung cấp cho Frontend một tài liệu API (thường dùng Swagger truy cập qua `http://localhost:8080/swagger-ui.html`).
Khi mở tài liệu đó ra, Swagger sẽ **viết sẵn một đoạn JSON mẫu** liệt kê đầy đủ các trường mà API đó yêu cầu. Frontend chỉ việc copy cấu trúc JSON mẫu đó, điền giá trị thực tế của User vào và gửi đi là xong.

---

## 🎯 Góc học tập: Để làm một dự án "Chuẩn Thực Tế", bạn còn thiếu những mảnh ghép nào?

Các bước setup ở trên là đủ để dự án của bạn chạy được và thêm/sửa/xóa thành công. Tuy nhiên, nếu mục đích của bạn là **học để đi làm**, thì dưới đây là những kiến thức nâng cao mà một dự án thực tế luôn có. Bạn hãy ghi chú lại để tự tìm hiểu và "đắp" dần vào dự án này nhé:

### 1. Về phía Backend (Spring Boot)
- **Cấu hình CORS (Cross-Origin Resource Sharing)**: Mặc định trình duyệt sẽ chặn không cho Frontend (cổng `5173`) gọi API sang Backend (cổng `8080`) vì khác Origin. Bạn cần học cách viết một class `WebMvcConfigurer` (gắn `@Configuration`) để mở khóa CORS cho Backend.
- **Xử lý lỗi tập trung (Global Exception Handling)**: Không ai muốn API trả về nguyên một đống lỗi code Java dài loằng ngoằng cho Frontend. Bạn nên tìm hiểu `@ControllerAdvice` và `@ExceptionHandler` để luôn bắt lỗi và trả về một định dạng JSON đẹp mắt (ví dụ: `{ "status": 400, "message": "Tiêu đề không được để trống" }`).
- **Validate dữ liệu đầu vào (Validation)**: Cần cài thêm thư viện `spring-boot-starter-validation` để có thể dùng các Annotation như `@NotBlank`, `@Size` kiểm tra dữ liệu JSON Frontend gửi lên có hợp lệ không trước khi lưu vào Database.
- **Xử lý Token (JWT)**: Mặc dù đã có Spring Security, bạn vẫn cần thư viện `jjwt` (Java JWT) để tự tay viết logic tạo ra chuỗi token khi đăng nhập thành công, và giải mã token đó ở các API cần bảo mật.

### 2. Về phía Frontend (ReactJS)
- **Quản lý biến môi trường (.env)**: Không nên hardcode các URL như `http://localhost:8080/api...` thẳng vào code (vì lúc deploy lên mạng server sẽ có tên miền khác). Hãy học cách tạo file `.env` chứa `VITE_API_URL` và gọi nó ra dùng.
- **CSS Framework / UI Library**: Dự án trắng hiện tại giao diện sẽ không có gì. Để làm được giao diện Kanban/Lịch đẹp, bạn nên học cài đặt **Tailwind CSS** (rất phổ biến hiện nay), hoặc dùng các thư viện UI có sẵn như **MUI (Material UI)** hay **Ant Design**.
- **Xử lý Form chuyên nghiệp**: Nếu form thêm task có nhiều trường, dùng `useState` thông thường sẽ dài dòng. Thực tế họ thường dùng **React Hook Form** kết hợp với **Yup/Zod** để bắt lỗi người dùng nhập bậy trước khi bấm nút Submit.
- **Quản lý State toàn cục (State Management)**: Khi dự án to lên, bạn có thông tin User đã đăng nhập cần dùng ở mọi màn hình. Hãy học cách dùng **Context API** (trong source bạn đang có sẵn `AuthContext`) hoặc dùng các thư viện ngoài như **Zustand** / **Redux Toolkit**.

💡 *Lộ trình gợi ý: Cứ code cho nó chạy được luồng cơ bản (GET/POST) trước, sau đó hẵng đắp dần các kĩ thuật nâng cao này vào sau.*
