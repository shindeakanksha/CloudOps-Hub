import pytest

from tasks.models import Task

TASKS_URL = "/api/tasks/"


@pytest.mark.django_db
def test_project_owner_can_create_a_task(client_for, project, manager, member):
    response = client_for(manager).post(
        TASKS_URL,
        {
            "title": "Write API docs",
            "project": project.id,
            "assignee": member.id,
            "priority": "high",
        },
        format="json",
    )

    assert response.status_code == 201
    assert response.json()["created_by"] == manager.username
    assert response.json()["status"] == "todo"


@pytest.mark.django_db
def test_member_cannot_create_a_task(client_for, project, member):
    response = client_for(member).post(
        TASKS_URL,
        {"title": "Not allowed", "project": project.id},
        format="json",
    )

    assert response.status_code == 403


@pytest.mark.django_db
def test_assignee_can_change_the_status(client_for, task, member):
    response = client_for(member).patch(
        f"{TASKS_URL}{task.id}/", {"status": "in_progress"}, format="json"
    )

    assert response.status_code == 200
    assert response.json()["status"] == "in_progress"


@pytest.mark.django_db
def test_assignee_cannot_change_other_fields(client_for, task, member):
    response = client_for(member).patch(
        f"{TASKS_URL}{task.id}/", {"title": "Changed by member"}, format="json"
    )

    assert response.status_code == 400


@pytest.mark.django_db
def test_assignee_cannot_delete_the_task(client_for, task, member):
    response = client_for(member).delete(f"{TASKS_URL}{task.id}/")

    assert response.status_code == 403


@pytest.mark.django_db
def test_task_cannot_be_assigned_to_someone_outside_the_project(
    client_for, project, manager, outsider
):
    response = client_for(manager).post(
        TASKS_URL,
        {"title": "Bad assignee", "project": project.id, "assignee": outsider.id},
        format="json",
    )

    assert response.status_code == 400
    assert "assignee" in response.json()


@pytest.mark.django_db
def test_outsider_cannot_see_the_task(client_for, task, outsider):
    client = client_for(outsider)

    assert client.get(TASKS_URL).json()["count"] == 0
    assert client.get(f"{TASKS_URL}{task.id}/").status_code == 404


@pytest.mark.django_db
def test_tasks_can_be_filtered_by_status(client_for, project, task, manager):
    Task.objects.create(
        title="Finished task",
        project=project,
        created_by=manager,
        status=Task.Status.DONE,
    )

    response = client_for(manager).get(f"{TASKS_URL}?status=done")

    assert response.status_code == 200
    assert response.json()["count"] == 1
    assert response.json()["results"][0]["title"] == "Finished task"


@pytest.mark.django_db
def test_task_response_includes_project_and_assignee_names(
    client_for, task, manager, member
):
    response = client_for(manager).get(f"{TASKS_URL}{task.id}/")

    data = response.json()
    assert data["project_name"] == "Website Redesign"
    assert data["assignee_name"] == member.username


@pytest.mark.django_db
def test_unassigned_task_has_no_assignee_name(client_for, project, manager):
    unassigned = Task.objects.create(
        title="Unassigned task", project=project, created_by=manager
    )

    response = client_for(manager).get(f"{TASKS_URL}{unassigned.id}/")

    assert response.json()["assignee_name"] is None