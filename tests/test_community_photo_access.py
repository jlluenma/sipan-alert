import pytest
from fastapi import HTTPException

from api import community, main


def test_regular_user_is_rejected_by_admin_guard():
    user = {"id": "user-id", "roles": ["usuario"]}

    with pytest.raises(HTTPException) as error:
        main.administrator(user)

    assert error.value.status_code == 403


def test_reviewer_is_rejected_by_admin_guard():
    user = {"id": "reviewer-id", "roles": ["revisor", "usuario"]}

    with pytest.raises(HTTPException) as error:
        main.administrator(user)

    assert error.value.status_code == 403


def test_both_community_photo_routes_require_admin_dependency():
    router = community.community_router(
        main.current_user,
        main.reviewer,
        main.administrator,
    )
    photo_routes = [
        route
        for route in router.routes
        if getattr(route, "path", "").startswith("/api/community/{post_id}/photos/")
    ]

    assert len(photo_routes) == 2
    assert all(
        any(dependency.call is main.administrator for dependency in route.dependant.dependencies)
        for route in photo_routes
    )


def test_admin_is_allowed_by_admin_guard():
    user = {"id": "admin-id", "roles": ["administrador", "usuario"]}

    assert main.administrator(user) is user


def test_feed_hides_photo_positions_from_non_admins():
    posts = [{"id": "post-1", "photos": [1, 2], "content": "experiencia"}]

    assert community.posts_for_role(posts, ["usuario"]) == [
        {"id": "post-1", "photos": [], "content": "experiencia"}
    ]


def test_feed_preserves_photo_positions_for_admins():
    posts = [{"id": "post-1", "photos": [1, 2], "content": "experiencia"}]

    assert community.posts_for_role(posts, ["administrador", "usuario"]) == posts
