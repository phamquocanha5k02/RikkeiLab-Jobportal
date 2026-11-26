"""Nạp dữ liệu demo vào database trống từ thư mục back_end: python scripts/seed.py."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.db.demo_seed import seed_demo_data
from app.db.session import Base, SessionLocal, db_init, engine
from app.models import entities  # noqa: F401 - đăng ký các bảng


def seed() -> None:
    db_init()
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        created = seed_demo_data(db)
    if created:
        print("Đã tạo 100 công ty, ứng viên, tin tuyển dụng, đơn ứng tuyển, kinh nghiệm và học vấn; 12 ngành nghề.")
        print("Tài khoản demo: admin@example.com / Admin@123")
        print("Nhà tuyển dụng: demo-employer1@example.com / Employer@123")
        print("Ứng viên: demo-candidate1@example.com / Candidate@123")
    else:
        print("Bộ dữ liệu demo đã tồn tại; không thêm hoặc xóa bản ghi nào.")


if __name__ == "__main__":
    seed()
