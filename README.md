# Transfer Banking

Module chuyển tiền viết bằng NestJS, TypeORM và PostgreSQL.

> Trạng thái: đã có cấu hình và entity `Account`, `Transfer`. API tài khoản và nghiệp vụ chuyển tiền đang được phát triển.

## Yêu cầu

- Docker và Docker Compose
- Node.js 24 và npm (nếu chạy app ngoài Docker)

## Cấu hình

Tạo file `.env` từ file mẫu `.env.example`:

```bash
cp .env.example .env          # macOS, Linux, Git Bash
Copy-Item .env.example .env   # Windows PowerShell
```

Sau đó điền giá trị cho các biến trong `.env`:

| Biến          | Ý nghĩa                                                     | Giá trị khi học    |
| ------------- | ----------------------------------------------------------- | ------------------ |
| `DB_HOST`     | Địa chỉ database (Docker Compose tự đổi thành `db` cho app) | `localhost`        |
| `DB_PORT`     | Cổng database trên máy                                      | `5432`             |
| `DB_USERNAME` | Tên đăng nhập                                               | `postgres`         |
| `DB_PASSWORD` | Mật khẩu                                                    | `postgres`         |
| `DB_NAME`     | Tên database                                                | `transfer_banking` |

## Cách 1: chạy toàn bộ bằng Docker

```bash
docker compose up --build
```

App chạy tại http://localhost:3000. Trong Docker, app kết nối database qua host `db`.

## Cách 2: database trong Docker, app chạy trên máy

```bash
docker compose up -d db
npm install
npm run start:dev
```

## Tự cập nhật khi sửa code (watch)

Cần Docker Compose 2.22 trở lên. Trong `docker-compose.yml`, ở service `app`, bỏ phần `volumes` (`./src:/app/src`) và thêm:

```yaml
develop:
  watch:
    - action: sync
      path: ./src
      target: /app/src
    - action: rebuild
      path: ./package.json
    - action: rebuild
      path: ./package-lock.json
```

Chạy:

```bash
docker compose up --build --watch
```

- Sửa file trong `src`: file được chép vào container, NestJS tự biên dịch lại.
- Đổi `package.json` hoặc `package-lock.json`: image được build lại.
- Đổi `.env`: chạy lại lệnh trên.

## Xem bảng và theo dõi dữ liệu

```bash
docker compose exec db psql -U postgres -d transfer_banking
```

```sql
\dt
SELECT * FROM accounts ORDER BY id;
\watch 2
```

`\watch 2` chạy lại câu truy vấn vừa rồi mỗi 2 giây. Nhấn `Ctrl+C` để dừng.

## Kiểm tra

```bash
curl http://localhost:3000
docker compose exec db psql -U postgres -d transfer_banking -c '\dt'
```

Lệnh thứ hai liệt kê các bảng. Bạn sẽ thấy `accounts` và `transfers`.

## Dừng project

```bash
docker compose down       # giữ lại dữ liệu
docker compose down -v    # XÓA toàn bộ dữ liệu
```

## Lỗi thường gặp

| Hiện tượng                                   | Cách xử lý                                                                |
| -------------------------------------------- | ------------------------------------------------------------------------- |
| Cổng 5432 đã được dùng                       | Đổi `DB_PORT=5433` trong `.env`                                           |
| Cổng 3000 đã được dùng                       | Đổi `ports` của service `app` thành `"3001:3000"`                         |
| Sai mật khẩu sau khi sửa `.env`              | Database vẫn giữ mật khẩu cũ. Chạy `docker compose down -v` (mất dữ liệu) |
| Cài thêm thư viện nhưng container không nhận | Chạy `docker compose up --build -V`                                       |
| Không thấy bảng                              | Kiểm tra `TypeOrmModule.forFeature([...])` trong từng module              |
| Sửa code không tự reload (Windows)           | Chạy `docker compose up --build --watch`, hoặc dùng cách 2                |

## Lưu ý

`synchronize: true` chỉ dùng ở môi trường phát triển. Trên môi trường thật hãy dùng migration.
