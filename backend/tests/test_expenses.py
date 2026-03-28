from fastapi.testclient import TestClient


def test_create_category_and_code_happy_path(client: TestClient):
    # DB starts empty
    response = client.get("/categories")
    assert response.status_code == 200
    assert response.json() == []

    # Create a category
    response = client.post("/categories", json={"name": "Travel"})
    assert response.status_code == 201
    category = response.json()
    assert category["name"] == "Travel"
    assert category["is_active"] is True
    category_id = category["id"]

    # Appears in list
    response = client.get("/categories")
    assert len(response.json()) == 1

    # Update the category name
    response = client.put(f"/categories/{category_id}", json={"name": "Travel & Transport"})
    assert response.status_code == 200
    assert response.json()["name"] == "Travel & Transport"

    # Add a code to the category
    response = client.post(f"/categories/{category_id}/codes", json={"code": "TRV-AIR", "description": "Airfare"})
    assert response.status_code == 201
    code = response.json()
    assert code["code"] == "TRV-AIR"
    assert code["description"] == "Airfare"
    assert code["is_active"] is True
    code_id = code["id"]

    # Code appears under category
    response = client.get(f"/categories/{category_id}/codes")
    assert response.status_code == 200
    assert len(response.json()) == 1

    # Update the code — deactivate it
    response = client.put(f"/codes/{code_id}", json={"is_active": False})
    assert response.status_code == 200
    assert response.json()["is_active"] is False
    assert response.json()["description"] == "Airfare"  # unchanged


class TestCreateCategory:
    def test_empty_name(self, client: TestClient):
        response = client.post("/categories", json={"name": ""})
        assert response.status_code == 422

    def test_whitespace_name(self, client: TestClient):
        response = client.post("/categories", json={"name": "   "})
        assert response.status_code == 422

    def test_whitespace_trimmed(self, client: TestClient):
        response = client.post("/categories", json={"name": "   Travel  "})
        assert response.status_code == 201
        assert response.json()["name"] == "Travel"

    def test_duplicate_name(self, client: TestClient):
        client.post("/categories", json={"name": "Travel"})
        response = client.post("/categories", json={"name": "Travel"})
        assert response.status_code == 400
        assert "already exists" in response.json()["detail"]


class TestUpdateCategory:
    def test_not_found(self, client: TestClient):
        response = client.put("/categories/999", json={"name": "Ghost"})
        assert response.status_code == 404


class TestUpdateCode:
    def _create_category_and_code(self, client: TestClient) -> int:
        category_id = client.post("/categories", json={"name": "Travel"}).json()["id"]
        return client.post(f"/categories/{category_id}/codes", json={"code": "TRV-AIR"}).json()["id"]

    def test_not_found(self, client: TestClient):
        response = client.put("/codes/999", json={"is_active": False})
        assert response.status_code == 404

    def test_description_whitespace_trimmed(self, client: TestClient):
        code_id = self._create_category_and_code(client)
        response = client.put(f"/codes/{code_id}", json={"description": "  Updated  "})
        assert response.status_code == 200
        assert response.json()["description"] == "Updated"


class TestCreateCode:
    def _create_category(self, client: TestClient) -> int:
        response = client.post("/categories", json={"name": "Travel"})
        return response.json()["id"]

    def test_empty_code(self, client: TestClient):
        category_id = self._create_category(client)
        response = client.post(f"/categories/{category_id}/codes", json={"code": ""})
        assert response.status_code == 422

    def test_whitespace_code(self, client: TestClient):
        category_id = self._create_category(client)
        response = client.post(f"/categories/{category_id}/codes", json={"code": "   "})
        assert response.status_code == 422

    def test_code_whitespace_trimmed(self, client: TestClient):
        category_id = self._create_category(client)
        response = client.post(f"/categories/{category_id}/codes", json={"code": "  TRV-AIR  "})
        assert response.status_code == 201
        assert response.json()["code"] == "TRV-AIR"

    def test_description_whitespace_trimmed(self, client: TestClient):
        category_id = self._create_category(client)
        response = client.post(f"/categories/{category_id}/codes", json={"code": "TRV-AIR", "description": "  Airfare  "})
        assert response.status_code == 201
        assert response.json()["description"] == "Airfare"

    def test_category_not_found(self, client: TestClient):
        response = client.post("/categories/999/codes", json={"code": "TRV-AIR"})
        assert response.status_code == 404

    def test_duplicate_code_in_same_category(self, client: TestClient):
        category_id = self._create_category(client)
        client.post(f"/categories/{category_id}/codes", json={"code": "TRV-AIR"})
        response = client.post(f"/categories/{category_id}/codes", json={"code": "TRV-AIR"})
        assert response.status_code == 400
        assert "already exists" in response.json()["detail"]

    def test_same_code_allowed_in_different_categories(self, client: TestClient):
        cat1 = client.post("/categories", json={"name": "Travel"}).json()["id"]
        cat2 = client.post("/categories", json={"name": "Meals"}).json()["id"]
        client.post(f"/categories/{cat1}/codes", json={"code": "MISC"})
        response = client.post(f"/categories/{cat2}/codes", json={"code": "MISC"})
        assert response.status_code == 201
