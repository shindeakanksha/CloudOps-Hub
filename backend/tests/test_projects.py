import pytest

from projects.models import Project

PROJECTS_URL = "/api/projects/"


@pytest.mark.django_db
def test_manager_can_create_a_project_and_becomes_owner(client_for, manager, member):
    response = client_for(manager).post(
        PROJECTS_URL,
        {"name": "New Project", "members": [member.id]},
        format="json",
    )

    assert response.status_code == 201
    assert response.json()["owner"] == manager.username


@pytest.mark.django_db
def test_member_cannot_create_a_project(client_for, member):
    response = client_for(member).post(
        PROJECTS_URL, {"name": "Not allowed"}, format="json"
    )

    assert response.status_code == 403


@pytest.mark.django_db
def test_member_sees_only_their_own_projects(client_for, project, member, manager):
    Project.objects.create(name="Other project", owner=manager)

    response = client_for(member).get(PROJECTS_URL)

    assert response.status_code == 200
    assert response.json()["count"] == 1
    assert response.json()["results"][0]["name"] == "Website Redesign"


@pytest.mark.django_db
def test_outsider_sees_no_projects(client_for, project, outsider):
    response = client_for(outsider).get(PROJECTS_URL)

    assert response.status_code == 200
    assert response.json()["count"] == 0


@pytest.mark.django_db
def test_member_cannot_update_a_project(client_for, project, member):
    response = client_for(member).patch(
        f"{PROJECTS_URL}{project.id}/", {"status": "completed"}, format="json"
    )

    assert response.status_code == 403


@pytest.mark.django_db
def test_owner_can_update_a_project(client_for, project, manager):
    response = client_for(manager).patch(
        f"{PROJECTS_URL}{project.id}/", {"status": "completed"}, format="json"
    )

    assert response.status_code == 200
    assert response.json()["status"] == "completed"


@pytest.mark.django_db
def test_admin_sees_all_projects(client_for, project, admin_user):
    response = client_for(admin_user).get(PROJECTS_URL)

    assert response.status_code == 200
    assert response.json()["count"] == 1


@pytest.mark.django_db
def test_projects_require_login(api_client):
    response = api_client.get(PROJECTS_URL)

    assert response.status_code == 401


@pytest.mark.django_db
def test_project_response_lists_owner_id_and_member_details(
    client_for, project, manager, member
):
    response = client_for(manager).get(f"{PROJECTS_URL}{project.id}/")

    data = response.json()
    assert data["owner_id"] == manager.id
    assert data["member_details"] == [{"id": member.id, "username": member.username}]