import pytest

DASHBOARD_URL = "/api/dashboard/"


@pytest.mark.django_db
def test_member_sees_statistics_for_their_project(client_for, task, member):
    response = client_for(member).get(DASHBOARD_URL)

    assert response.status_code == 200
    data = response.json()
    assert data["total_projects"] == 1
    assert data["total_tasks"] == 1
    assert data["completed_tasks"] == 0
    assert data["pending_tasks"] == 1
    assert data["tasks_by_status"]["todo"] == 1
    assert data["tasks_by_priority"]["high"] == 1
    assert data["recent_tasks"][0]["title"] == "Design homepage"


@pytest.mark.django_db
def test_outsider_sees_only_zeros(client_for, task, outsider):
    response = client_for(outsider).get(DASHBOARD_URL)

    assert response.status_code == 200
    data = response.json()
    assert data["total_projects"] == 0
    assert data["total_tasks"] == 0
    assert data["recent_tasks"] == []


@pytest.mark.django_db
def test_admin_sees_everything(client_for, task, admin_user):
    response = client_for(admin_user).get(DASHBOARD_URL)

    assert response.status_code == 200
    assert response.json()["total_projects"] == 1
    assert response.json()["total_tasks"] == 1


@pytest.mark.django_db
def test_dashboard_requires_login(api_client):
    response = api_client.get(DASHBOARD_URL)

    assert response.status_code == 401