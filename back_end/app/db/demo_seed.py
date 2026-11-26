"""Dữ liệu minh họa cho database demo mới; không thay đổi database đã có dữ liệu."""

from datetime import date, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models.entities import (
    Application,
    CandidateEducation,
    CandidateExperience,
    CandidateProfile,
    EmployerProfile,
    Job,
    JobCategory,
    User,
)

CATEGORIES = (
    "Công nghệ thông tin", "Kinh doanh / Bán hàng", "Marketing / Truyền thông",
    "Kế toán / Tài chính", "Nhân sự", "Thiết kế", "Giáo dục / Đào tạo",
    "Vận hành / Logistics", "Y tế / Chăm sóc sức khỏe", "Sản xuất",
    "Dịch vụ khách hàng", "Du lịch / Khách sạn",
)
JOB_TITLES = (
    "Kỹ sư Backend Python", "Chuyên viên kinh doanh", "Chuyên viên Digital Marketing",
    "Kế toán tổng hợp", "Chuyên viên tuyển dụng", "Thiết kế UI/UX",
    "Chuyên viên đào tạo", "Điều phối vận hành", "Chuyên viên chăm sóc sức khỏe",
    "Kỹ sư quy trình", "Nhân viên chăm sóc khách hàng", "Điều hành tour",
    "Frontend Developer React", "Trưởng nhóm bán hàng", "Content Creator",
    "Chuyên viên phân tích tài chính", "Chuyên viên nhân sự", "Thiết kế đồ họa",
    "Giảng viên kỹ năng", "Chuyên viên logistics", "Data Analyst", "QA Engineer",
    "Business Analyst", "DevOps Engineer",
)
COMPANY_NAMES = (
    "An Phát", "Bách Việt", "Minh Châu", "Đại Dương", "Hải Đăng",
    "Thành Công", "Thiên Hà", "Vạn Xuân", "Tân Việt", "Phú Hưng",
)
SURNAMES = ("Nguyễn", "Trần", "Lê", "Phạm", "Hoàng", "Võ", "Đặng", "Bùi", "Đỗ", "Phan")
GIVEN_NAMES = ("Minh Anh", "Hoàng Nam", "Thu Hà", "Gia Huy", "Ngọc Linh", "Đức Anh", "Thanh Trúc", "Quốc Bảo", "Bảo Ngọc", "Tuấn Kiệt")
LOCATIONS = ("Hà Nội", "TP. Hồ Chí Minh", "Đà Nẵng", "Cần Thơ", "Hải Phòng", "Bình Dương")
SCHOOLS = ("Đại học Bách khoa", "Đại học Kinh tế", "Đại học Quốc gia", "Đại học FPT", "Đại học Công nghiệp")


def seed_demo_if_empty(db: Session) -> bool:
    """Tự nạp trên Render khi toàn bộ bảng nội dung còn trống."""
    content_models = (
        User, JobCategory, EmployerProfile, CandidateProfile, Job,
        Application, CandidateExperience, CandidateEducation,
    )
    if any(db.scalar(select(model.id).limit(1)) is not None for model in content_models):
        return False

    return seed_demo_data(db)


def seed_demo_data(db: Session) -> bool:
    """Thêm một bộ 100 bản ghi demo riêng, không xóa dữ liệu cũ và không tạo trùng."""
    if db.scalar(select(User.id).where(User.email == "demo-employer1@example.com")) is not None:
        return False

    today = date.today()
    admin_hash = hash_password("Admin@123")
    employer_hash = hash_password("Employer@123")
    candidate_hash = hash_password("Candidate@123")

    try:
        if db.scalar(select(User.id).where(User.email == "admin@example.com")) is None:
            db.add(User(email="admin@example.com", password_hash=admin_hash, role="admin", is_active=True))
        existing_categories = {category.name: category for category in db.scalars(select(JobCategory)).all()}
        categories = []
        for name in CATEGORIES:
            category = existing_categories.get(name)
            if category is None:
                category = JobCategory(name=name)
                db.add(category)
            categories.append(category)
        db.flush()

        employers = []
        candidates = []
        for index in range(100):
            number = index + 1
            employer = User(
                email=f"demo-employer{number}@example.com", password_hash=employer_hash,
                role="employer", is_active=True,
            )
            candidate = User(
                email=f"demo-candidate{number}@example.com", password_hash=candidate_hash,
                role="candidate", is_active=True,
            )
            db.add_all((employer, candidate))
            db.flush()

            company_name = f"{COMPANY_NAMES[index % len(COMPANY_NAMES)]} {number:03d}"
            employer_profile = EmployerProfile(
                user_id=employer.id,
                company_name=company_name,
                company_website=f"https://doanh-nghiep-{number}.example.com",
                description=(
                    f"{company_name} phát triển đội ngũ tại {LOCATIONS[index % len(LOCATIONS)]}. "
                    "Doanh nghiệp chú trọng môi trường làm việc rõ ràng, cơ hội học hỏi "
                    "và lộ trình phát triển nghề nghiệp cho nhân viên."
                ),
            )
            candidate_profile = CandidateProfile(
                user_id=candidate.id,
                full_name=f"{SURNAMES[index // 10]} {GIVEN_NAMES[index % 10]}",
                phone=f"09{number:08d}",
                skills=("Giao tiếp, làm việc nhóm, phân tích dữ liệu" if index % 2 else
                        "Python, SQL, lập kế hoạch, làm việc nhóm"),
            )
            db.add_all((employer_profile, candidate_profile))
            employers.append(employer_profile)
            candidates.append(candidate_profile)
        db.flush()

        jobs = []
        public_jobs = []
        for index, employer in enumerate(employers):
            title = JOB_TITLES[index % len(JOB_TITLES)]
            category = categories[index % len(categories)]
            location = LOCATIONS[index % len(LOCATIONS)]
            approval = "rejected" if index % 20 == 19 else "pending" if index % 10 == 9 else "approved"
            job_status = "closed" if approval == "rejected" or index % 15 == 14 else "open"
            status = "rejected" if approval == "rejected" else "pending" if approval == "pending" else "closed" if job_status == "closed" else "published"
            salary_min = 8_000_000 + (index % 8) * 2_000_000
            job = Job(
                employer_id=employer.id, category_id=category.id, title=title,
                description=(
                    f"{title} tại {employer.company_name}, {location}. "
                    f"Phụ trách công việc chuyên môn trong lĩnh vực {category.name}, "
                    "phối hợp với các bộ phận liên quan và theo dõi tiến độ thực hiện. "
                    "Ứng viên cần có kỹ năng giao tiếp, tư duy chủ động và tinh thần trách nhiệm. "
                    "Doanh nghiệp hỗ trợ đào tạo và có lộ trình phát triển rõ ràng."
                ),
                location=location, salary_min=salary_min, salary_max=salary_min + 8_000_000,
                deadline=today + timedelta(days=10 + index % 35),
                work_mode=("onsite", "remote", "hybrid")[index % 3],
                approval_status=approval, job_status=job_status, status=status,
                rejection_reason="Thông tin tuyển dụng cần được bổ sung." if approval == "rejected" else None,
            )
            jobs.append(job)
            if approval == "approved" and job_status == "open":
                public_jobs.append(job)
        db.add_all(jobs)
        db.flush()

        for index, candidate in enumerate(candidates):
            number = index + 1
            db.add(CandidateExperience(
                candidate_id=candidate.id,
                company=f"Doanh nghiệp kinh nghiệm {number:03d}",
                position=JOB_TITLES[index % len(JOB_TITLES)],
                start_date=date(2022 + index % 3, 1 + index % 12, 1),
                end_date=None,
                description="Tham gia dự án thực tế, phối hợp đội nhóm và hoàn thành mục tiêu công việc.",
            ))
            db.add(CandidateEducation(
                candidate_id=candidate.id,
                school=SCHOOLS[index % len(SCHOOLS)],
                major=CATEGORIES[index % len(CATEGORIES)],
                degree="Cử nhân" if index % 4 else "Kỹ sư",
                start_date=date(2017 + index % 4, 9, 1),
                end_date=date(2021 + index % 4, 6, 30),
            ))
            db.add(Application(
                job_id=public_jobs[index % len(public_jobs)].id,
                candidate_id=candidate.id,
                cover_letter=(
                    "Tôi quan tâm đến vị trí này và mong có cơ hội trao đổi thêm "
                    "về kinh nghiệm cũng như định hướng phát triển của mình."
                ),
                status=("submitted", "reviewing", "accepted", "rejected")[index % 4],
            ))
        db.commit()
    except Exception:
        db.rollback()
        raise
    return True
