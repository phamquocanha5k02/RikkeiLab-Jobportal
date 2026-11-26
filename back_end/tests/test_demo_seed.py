from sqlalchemy import func, select

from app.db.demo_seed import seed_demo_data, seed_demo_if_empty
from app.models.entities import (
    Application, CandidateEducation, CandidateExperience, CandidateProfile,
    EmployerProfile, Job, JobCategory, User,
)


def count_rows(db, model):
    return db.scalar(select(func.count()).select_from(model))


def test_demo_seed_creates_realistic_counts_and_is_idempotent(db_session):
    assert seed_demo_if_empty(db_session) is True

    assert count_rows(db_session, User) == 201
    assert count_rows(db_session, EmployerProfile) == 100
    assert count_rows(db_session, CandidateProfile) == 100
    assert count_rows(db_session, JobCategory) == 12
    for model in (Job, Application, CandidateExperience, CandidateEducation):
        assert count_rows(db_session, model) == 100

    public_jobs = db_session.scalar(select(func.count()).select_from(Job).where(
        Job.approval_status == "approved", Job.job_status == "open",
    ))
    assert public_jobs >= 75
    assert seed_demo_if_empty(db_session) is False
    assert count_rows(db_session, User) == 201
    assert count_rows(db_session, Application) == 100


def test_demo_seed_leaves_existing_content_untouched(db_session):
    db_session.add(JobCategory(name="Ngành đã có"))
    db_session.commit()

    assert seed_demo_if_empty(db_session) is False
    assert count_rows(db_session, JobCategory) == 1
    assert count_rows(db_session, User) == 0


def test_manual_seed_adds_demo_cohort_without_deleting_existing_data(db_session):
    db_session.add(JobCategory(name="Ngành đã có"))
    db_session.commit()

    assert seed_demo_data(db_session) is True
    assert count_rows(db_session, JobCategory) == 13
    assert count_rows(db_session, EmployerProfile) == 100
    assert count_rows(db_session, CandidateProfile) == 100
    assert count_rows(db_session, Job) == 100
    assert count_rows(db_session, Application) == 100
    assert db_session.scalar(select(JobCategory.id).where(JobCategory.name == "Ngành đã có")) is not None

    assert seed_demo_data(db_session) is False
    assert count_rows(db_session, User) == 201
