# Job Portal — Nền tảng kết nối việc làm

Job Portal là dự án của Nhóm 6, gồm cổng tìm việc cho ứng viên, không gian làm việc cho nhà tuyển dụng và khu vực quản trị. Frontend dùng Next.js và React; backend dùng FastAPI, SQLAlchemy và cơ sở dữ liệu SQLite hoặc MySQL.

## Chạy dự án trên máy cá nhân

Cần có Node.js, npm và Python. Mở hai terminal từ thư mục gốc của repository.

### 1. Backend

```powershell
cd back_end
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
python -m uvicorn app.main:app --reload
```

Trên macOS/Linux, thay lệnh kích hoạt bằng `source .venv/bin/activate` và sao chép file môi trường bằng `cp .env.example .env`.

Backend mặc định chạy tại `http://localhost:8000`. Xem tài liệu API tại `http://localhost:8000/docs` và kiểm tra sức khỏe tại `http://localhost:8000/api/v1/health`. Với SQLite mới, backend tạo các bảng khi khởi động.

### 2. Frontend

```powershell
cd front_end
npm ci
Copy-Item .env.example .env
npm run dev
```

Mở `http://localhost:5173`. Next.js chuyển tiếp `/api/v1/*` đến backend theo `JOB_PORTAL_API_URL` trong `front_end/.env` (mặc định `http://localhost:8000/api/v1`). Chạy bản production bằng `npm run build` rồi `npm start`.

## Các khu vực chính

| Khu vực | Đường dẫn | Nội dung |
| --- | --- | --- |
| Trang chủ ứng viên | `/candidate/index.html` | Tìm kiếm, việc làm mới và thông tin doanh nghiệp |
| Danh sách việc làm | `/candidate/pages/jobs.html` | Tìm kiếm và bộ lọc theo khả năng của API |
| Đăng nhập | `/candidate/pages/login.html` | Chuyển đến khu vực phù hợp với vai trò tài khoản |
| Đăng ký ứng viên | `/candidate/pages/register.html` | Tạo tài khoản ứng viên |
| Hồ sơ ứng viên | `/candidate/pages/profile.html` | Cập nhật hồ sơ, kinh nghiệm và học vấn |
| Nhà tuyển dụng | `/employer/jobs` | Quản lý tin tuyển dụng và đơn ứng tuyển |
| Quản trị | `/admin/jobs` | Duyệt tin và các chức năng quản trị hiện có |

Các trang ứng viên dùng HTML/CSS/JavaScript trong `front_end/candidate`. Trang đăng nhập, đăng ký và dashboard dùng React trong `front_end/src/features`. Tất cả được phục vụ từ cùng ứng dụng Next.js. Giao diện dùng design tokens trong `front_end/candidate/css/palette.css`; chuyển động nền tắt theo `prefers-reduced-motion`.

## Cấu hình

| File | Biến chính | Ý nghĩa |
| --- | --- | --- |
| `back_end/.env` | `DATABASE_URL` | Kết nối SQLite hoặc MySQL |
| `back_end/.env` | `JWT_SECRET_KEY` | Khóa ký token; đổi giá trị mẫu khi triển khai |
| `back_end/.env` | `CORS_ORIGINS` | Origin được phép gọi backend |
| `back_end/.env` | `UPLOAD_DIR`, `MAX_CV_SIZE_MB` | Thư mục và giới hạn tải CV |
| `front_end/.env` | `JOB_PORTAL_API_URL` | API đích cho Next.js proxy |

Ví dụ dùng MySQL: tạo database `job_platform`, sau đó đặt `DATABASE_URL=mysql+pymysql://user:password@localhost:3306/job_platform?charset=utf8mb4` trong `back_end/.env`.

## Dữ liệu cũ và dữ liệu mẫu

Với database đã tồn tại, sao lưu dữ liệu và dừng backend trước khi chạy migration từ thư mục `back_end`:

```powershell
python -m scripts.migrate_job_fields
```

Script này cập nhật các trường tin tuyển dụng mà `create_all()` không tự thêm vào bảng cũ. Xem chi tiết tại [hướng dẫn kiểm thử backend](./back_end/tests/README.md).

Có thể nạp dữ liệu demo bằng `python scripts/seed.py` từ thư mục `back_end`. **Script seed xóa dữ liệu hiện có trước khi nạp lại**, chỉ dùng cho database demo hoặc phát triển.

## Kiểm tra

```powershell
cd front_end
npm run build
```

```powershell
cd back_end
python -m pytest tests -q
```

## Đưa bản demo lên một Web Service Render miễn phí

Repository có `Dockerfile` ở thư mục gốc để chạy Next.js và FastAPI trong cùng một container. Next.js nhận truy cập từ Internet và chuyển `/api/v1/*` đến FastAPI nội bộ. Không cần tạo hai dịch vụ hay tải file ZIP thủ công.

1. Đăng nhập Render, kết nối GitHub và chọn **New → Web Service**.
2. Chọn repository `phamquocanha5k02/RikkeiLab-Jobportal`, nhánh `main`.
3. Đặt tên dịch vụ, ví dụ `rikkeilab-jobportal`. Chọn **Language: Docker**, **Dockerfile Path: `./Dockerfile`**, để trống **Root Directory**, và chọn **Instance Type: Free**. Giữ Docker Command mặc định để chạy lệnh trong Dockerfile.
4. Trong **Environment**, thêm `JWT_SECRET_KEY` với một chuỗi ngẫu nhiên dài, không dùng giá trị mẫu. Có thể đặt `CORS_ORIGINS=https://rikkeilab-jobportal.onrender.com` theo URL dịch vụ thực tế. Không cần đặt `JOB_PORTAL_API_URL`: Dockerfile đã trỏ đến FastAPI nội bộ.
5. Bấm **Deploy Web Service**. Khi trạng thái chuyển thành **Live**, mở `https://rikkeilab-jobportal.onrender.com/` và kiểm tra API tại `/api/v1/health` trên cùng tên miền. Nếu triển khai lỗi, xem tab **Logs** của dịch vụ.

**Giới hạn dữ liệu demo:** dịch vụ Render miễn phí dùng filesystem tạm. SQLite (`job_platform.db`) và CV trong `back_end/uploads/` sẽ mất khi dịch vụ ngủ, khởi động lại hoặc triển khai lại. Muốn dữ liệu tồn tại lâu dài, cần chuyển `DATABASE_URL` sang cơ sở dữ liệu lưu trữ bền vững và thay nơi lưu CV bằng object storage trước khi sử dụng thật. Không chạy `scripts/seed.py` trên dữ liệu cần giữ.

Các tài liệu kỹ thuật: [hợp đồng API](./docs/API_CONTRACT.md), [sơ đồ dữ liệu](./docs/ERD.md), [schema SQL](./docs/SCHEMA.sql) và [quy trình nhóm](./docs/TEAM_WORKFLOW.md).

## Lưu ý hiện trạng

Một số màn hình phụ thuộc endpoint backend chưa triển khai đầy đủ; giao diện hiển thị thông báo chờ API ở các vị trí đó. Bộ lọc danh sách việc làm chỉ gửi những điều kiện mà API hiện hỗ trợ. Dữ liệu thống kê hoặc nội dung demo trên giao diện cần được thay bằng dữ liệu sản phẩm trước khi triển khai công khai.
