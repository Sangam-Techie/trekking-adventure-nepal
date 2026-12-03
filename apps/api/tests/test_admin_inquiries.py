import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.enums import InquiryChannel, InquiryStatus
from app.models.inquiry import Inquiry


@pytest.fixture
async def sample_inquiry(db_session: AsyncSession) -> Inquiry:
    inquiry = Inquiry(
        name="Alex Mountain",
        email="alex@example.com",
        phone="+123456789",
        message="I would like to do the Annapurna Circuit in November.",
        group_size=4,
        preferred_dates="November 2026",
        channel=InquiryChannel.web_form,
        status=InquiryStatus.new,
    )
    db_session.add(inquiry)
    await db_session.commit()
    await db_session.refresh(inquiry)
    return inquiry


@pytest.mark.asyncio
async def test_admin_inquiries_auth_required(client: AsyncClient, sample_inquiry: Inquiry):
    # Unauthenticated request returns 401
    resp = await client.get("/api/admin/inquiries")
    assert resp.status_code == 401


@pytest.mark.asyncio
async def test_admin_inquiries_list_and_filter(
    client: AsyncClient,
    auth_headers: dict[str, str],
    sample_inquiry: Inquiry,
    db_session: AsyncSession,
):
    # Add a second inquiry with different status and channel
    inquiry2 = Inquiry(
        name="Sarah Walker",
        email="sarah@example.com",
        message="General questions about permits.",
        channel=InquiryChannel.email,
        status=InquiryStatus.in_progress,
    )
    db_session.add(inquiry2)
    await db_session.commit()

    # List all
    resp = await client.get("/api/admin/inquiries", headers=auth_headers)
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) >= 2

    # Filter by status=new
    resp_filtered = await client.get("/api/admin/inquiries?status=new", headers=auth_headers)
    assert resp_filtered.status_code == 200
    data_filtered = resp_filtered.json()
    assert all(item["status"] == "new" for item in data_filtered)

    # Filter by channel=email
    resp_channel = await client.get("/api/admin/inquiries?channel=email", headers=auth_headers)
    assert resp_channel.status_code == 200
    data_channel = resp_channel.json()
    assert all(item["channel"] == "email" for item in data_channel)


@pytest.mark.asyncio
async def test_admin_inquiry_detail_and_status_update(
    client: AsyncClient,
    auth_headers: dict[str, str],
    sample_inquiry: Inquiry,
):
    # Get detail
    resp = await client.get(f"/api/admin/inquiries/{sample_inquiry.id}", headers=auth_headers)
    assert resp.status_code == 200
    detail = resp.json()
    assert detail["name"] == "Alex Mountain"
    assert detail["status"] == "new"
    assert "ai_drafts" in detail

    # Update status to in_progress
    put_resp = await client.put(
        f"/api/admin/inquiries/{sample_inquiry.id}",
        json={"status": "in_progress"},
        headers=auth_headers,
    )
    assert put_resp.status_code == 200
    assert put_resp.json()["status"] == "in_progress"


@pytest.mark.asyncio
async def test_ai_draft_hitl_workflow(
    client: AsyncClient,
    auth_headers: dict[str, str],
    sample_inquiry: Inquiry,
    monkeypatch,
):
    """Full end-to-end test of the Human-In-The-Loop AI workflow:

    1. Generate AI draft -> status pending
    2. Edit draft -> status edited
    3. ATTEMPT SEND BEFORE APPROVAL -> 403 Forbidden (HITL gate test!)
    4. Approve draft -> status approved, sets approved_at and approved_by
    5. Send draft after approval -> 200 OK, status sent
    """

    async def mock_generate(*args, **kwargs):
        return (
            "Namaste! We look forward to guiding you on the Annapurna Circuit.",
            "gemini-2.5-flash",
        )

    monkeypatch.setattr("app.services.gemini_service.generate_inquiry_draft", mock_generate)

    inquiry_id = str(sample_inquiry.id)

    # 1. Generate AI draft
    gen_resp = await client.post(
        f"/api/admin/inquiries/{inquiry_id}/ai-draft",
        json={"tone": "friendly"},
        headers=auth_headers,
    )

    assert gen_resp.status_code == 200
    draft_data = gen_resp.json()
    draft_id = draft_data["draft_id"]
    assert draft_data["status"] == "pending"
    assert draft_data["model_used"] == "gemini-2.5-flash"
    assert "Namaste" in draft_data["generated_text"] or "Hello" in draft_data["generated_text"]

    # 2. Edit draft text
    edited_text = "Customized reply: We have availability for November 2026!"
    edit_resp = await client.put(
        f"/api/admin/inquiries/{inquiry_id}/draft/{draft_id}",
        json={"edited_text": edited_text},
        headers=auth_headers,
    )
    assert edit_resp.status_code == 200
    edited_data = edit_resp.json()
    assert edited_data["status"] == "edited"
    assert edited_data["edited_text"] == edited_text

    # 3. CRITICAL HITL GATE TEST: Attempt to send unapproved draft MUST return 403
    send_unapproved_resp = await client.post(
        f"/api/admin/inquiries/{inquiry_id}/draft/{draft_id}/send",
        headers=auth_headers,
    )
    assert send_unapproved_resp.status_code == 403
    assert "must be explicitly approved" in send_unapproved_resp.json()["detail"]

    # 4. Human Approval
    approve_resp = await client.post(
        f"/api/admin/inquiries/{inquiry_id}/draft/{draft_id}/approve",
        headers=auth_headers,
    )
    assert approve_resp.status_code == 200
    approved_data = approve_resp.json()
    assert approved_data["status"] == "approved"
    assert approved_data["approved_at"] is not None
    assert approved_data["approved_by"] is not None

    # 5. Send after approval succeeds
    send_resp = await client.post(
        f"/api/admin/inquiries/{inquiry_id}/draft/{draft_id}/send",
        headers=auth_headers,
    )
    assert send_resp.status_code == 200
    sent_data = send_resp.json()
    assert sent_data["status"] == "sent"
    assert sent_data["sent_at"] is not None

    # Verify inquiry status transitioned to responded
    detail_resp = await client.get(f"/api/admin/inquiries/{inquiry_id}", headers=auth_headers)
    assert detail_resp.status_code == 200
    assert detail_resp.json()["status"] == "responded"


@pytest.mark.asyncio
async def test_admin_inquiry_full_crud(
    client: AsyncClient,
    auth_headers: dict[str, str],
) -> None:
    # 1. Create inquiry manually as staff
    create_payload = {
        "name": "Maria Garcia",
        "email": "maria@example.com",
        "phone": "+9779800000000",
        "whatsapp_number": "+9779811111111",
        "message": "Walked into Pokhara office asking about Mardi Himal trek in October.",
        "group_size": 3,
        "preferred_dates": "October 10-16",
        "channel": "whatsapp",
        "status": "new",
    }
    create_resp = await client.post(
        "/api/admin/inquiries",
        json=create_payload,
        headers=auth_headers,
    )
    assert create_resp.status_code == 201
    data = create_resp.json()
    inquiry_id = data["id"]
    assert data["name"] == "Maria Garcia"
    assert data["whatsapp_number"] == "+9779811111111"
    assert data["channel"] == "whatsapp"

    # 2. Get inquiry detail
    get_resp = await client.get(f"/api/admin/inquiries/{inquiry_id}", headers=auth_headers)
    assert get_resp.status_code == 200
    assert get_resp.json()["email"] == "maria@example.com"

    # 3. Update customer information and status
    update_payload = {
        "name": "Maria Garcia-Lopez",
        "group_size": 4,
        "status": "in_progress",
        "message": "Updated: Added 1 more traveler to the group.",
    }
    update_resp = await client.put(
        f"/api/admin/inquiries/{inquiry_id}",
        json=update_payload,
        headers=auth_headers,
    )
    assert update_resp.status_code == 200
    updated_data = update_resp.json()
    assert updated_data["name"] == "Maria Garcia-Lopez"
    assert updated_data["group_size"] == 4
    assert updated_data["status"] == "in_progress"

    # 4. Delete inquiry
    del_resp = await client.delete(f"/api/admin/inquiries/{inquiry_id}", headers=auth_headers)
    assert del_resp.status_code == 204

    # 5. Verify deleted
    get_after_del = await client.get(f"/api/admin/inquiries/{inquiry_id}", headers=auth_headers)
    assert get_after_del.status_code == 404
