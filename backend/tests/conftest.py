import pytest
from rest_framework.test import APIClient

from projects.models import Project
from tasks.models import Task
from users.models import User

PASSWORD = "Test#Pass2026!"


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def client_for():
    """Returns an API client that is already logged in as the given user."""

    def _client_for(user):
        client = APIClient()
        client.force_authenticate(user=user)
        return client

    return _client_for


@pytest.fixture
def make_user(db):
    def _make_user(username, role=User.Role.MEMBER):
        return User.objects.create_user(
            username=username,
            email=f"{username}@example.com",
            password=PASSWORD,
            role=role,
        )

    return _make_user


@pytest.fixture
def admin_user(make_user):
    return make_user("admin1", role=User.Role.ADMIN)


@pytest.fixture
def manager(make_user):
    return make_user("manager1", role=User.Role.PROJECT_MANAGER)


@pytest.fixture
def member(make_user):
    return make_user("member1")


@pytest.fixture
def outsider(make_user):
    """A user who does not belong to any project."""
    return make_user("outsider1")


@pytest.fixture
def project(manager, member):
    """A project owned by the manager, with the member inside it."""
    project = Project.objects.create(name="Website Redesign", owner=manager)
    project.members.add(member)
    return project


@pytest.fixture
def task(project, manager, member):
    """A task in that project, assigned to the member."""
    return Task.objects.create(
        title="Design homepage",
        project=project,
        assignee=member,
        created_by=manager,
        priority=Task.Priority.HIGH,
    )

@pytest.fixture(autouse=True)
def fast_password_hashing(settings):
    """Tests only: use a fast password hasher. Production keeps the secure default."""
    settings.PASSWORD_HASHERS = ["django.contrib.auth.hashers.MD5PasswordHasher"]