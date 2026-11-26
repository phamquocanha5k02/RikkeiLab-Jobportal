from app.models.entities import User
from tests.helpers import auth_header, create_job, create_user


def test_admin_pending_jobs_and_user_management(client, db_session):
    admin = User(email="admin@test.com", password_hash="x", role="admin", is_active=True)
    db_session.add(admin)
    db_session.commit()
    employer, company = create_user(db_session, "employer@test.com", "employer")
    pending = create_job(db_session, company.id, status="pending")
    approved = create_job(db_session, company.id, status="published")
    headers = auth_header(admin)

    assert client.get("/api/v1/admin/jobs", headers=auth_header(employer)).status_code == 403
    response = client.get("/api/v1/admin/jobs", headers=headers)
    assert response.status_code == 200
    assert [item["id"] for item in response.json()] == [pending.id]
    assert approved.id not in [item["id"] for item in response.json()]

    users = client.get("/api/v1/admin/users", headers=headers)
    assert users.status_code == 200
    assert any(item["id"] == employer.id for item in users.json())
    changed = client.patch(f"/api/v1/admin/users/{employer.id}", json={"is_active": False}, headers=headers)
    assert changed.status_code == 200
    assert changed.json()["is_active"] is False
    assert client.patch(f"/api/v1/admin/users/{admin.id}", json={"is_active": False}, headers=headers).status_code == 409


def test_employer_company_profile_and_messages(client, db_session):
    employer, company = create_user(db_session, "employer@test.com", "employer")
    other, _ = create_user(db_session, "other@test.com", "employer")
    job = create_job(db_session, company.id, status="published")
    headers = auth_header(employer)

    assert client.get("/api/v1/employer/company", headers=headers).json()["company_name"] == company.company_name
    updated = client.patch("/api/v1/employer/company", json={
        "company_name": "Công ty mới", "company_website": "https://example.com", "description": "Giới thiệu công ty",
    }, headers=headers)
    assert updated.status_code == 200
    assert updated.json()["company_name"] == "Công ty mới"

    payload = {"job_id": job.id, "sender_name": "Nguyễn Văn A", "sender_email": "a@example.com", "content": "Tôi muốn tìm hiểu thêm về vị trí này."}
    sent = client.post("/api/v1/messages", json=payload)
    assert sent.status_code == 201
    own = client.get(f"/api/v1/employer/jobs/{job.id}/messages", headers=headers)
    assert [item["id"] for item in own.json()] == [sent.json()["id"]]
    assert client.get(f"/api/v1/employer/jobs/{job.id}/messages", headers=auth_header(other)).status_code == 403


def test_contact_messages_are_only_visible_to_admin(client, db_session):
    admin = User(email="admin@test.com", password_hash="x", role="admin", is_active=True)
    db_session.add(admin)
    db_session.commit()
    payload = {"sender_name": "Nguyễn Văn A", "sender_email": "a@example.com", "content": "Tôi cần hỗ trợ sử dụng nền tảng."}
    assert client.post("/api/v1/messages", json=payload).status_code == 201
    assert client.get("/api/v1/admin/messages").status_code == 401
    response = client.get("/api/v1/admin/messages", headers=auth_header(admin))
    assert response.status_code == 200
    assert response.json()[0]["sender_email"] == "a@example.com"


def test_public_search_matches_company_name(client, db_session):
    _, company = create_user(db_session, "search@test.com", "employer", company_name="Sao Mai Tech")
    job = create_job(db_session, company.id, title="Developer", status="published")
    response = client.get("/api/v1/jobs?q=Sao%20Mai")
    assert response.status_code == 200
    assert [item["id"] for item in response.json()] == [job.id]
