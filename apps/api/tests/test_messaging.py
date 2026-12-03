from unittest.mock import AsyncMock, patch

import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.ai_draft import AIDraft
from app.models.enums import DraftStatus, InquiryChannel, InquiryStatus
from app.models.inquiry import Inquiry
from app.services import email_service, whatsapp_service


@pytest.fixture
async def email_inquiry(db_session: AsyncSession) -> Inquiry:
    inquiry = Inquiry(
        name="Elena Rostova",
        email="elena@example.com",
        phone="+977 9811111111",
        message="What equipment is needed for Annapurna Base Camp in autumn?",
        channel=InquiryChannel.email,
        status=InquiryStatus.in_progress,
    )
    db_session.add(inquiry)
    await db_session.commit()
    await db_session.refresh(inquiry)
    return inquiry


@pytest.fixture
async def whatsapp_inquiry(db_session: AsyncSession) -> Inquiry:
    inquiry = Inquiry(
        name="Rajesh Patel",
        email="rajesh@example.com",
        phone="+977 9822222222",
        message="Is Poon Hill trek open during Dashain festival?",
        channel=InquiryChannel.whatsapp,
        status=InquiryStatus.in_progress,
    )
    db_session.add(inquiry)
    await db_session.commit()
    await db_session.refresh(inquiry)
    return inquiry


@pytest.fixture
async def approved_draft(
    db_session: AsyncSession,
    email_inquiry: Inquiry,
    test_admin,
) -> AIDraft:
    draft = AIDraft(
        inquiry_id=email_inquiry.id,
        admin_user_id=test_admin.id,
        generated_text="Namaste Elena! For ABC in autumn, bring layers and a sturdy sleeping bag.",
        edited_text="Namaste Elena! Autumn on ABC offers clear skies. We supply certified guides and gear lists.",
        model_used="gemini-2.5-flash",
        status=DraftStatus.approved,
        approved_at=email_inquiry.created_at,
        approved_by=test_admin.id,
    )
    db_session.add(draft)
    await db_session.commit()
    await db_session.refresh(draft)
    return draft


@pytest.mark.asyncio
async def test_email_service_resend_mock():
    """Verify Resend API payload construction and dispatch."""
    with patch("httpx.AsyncClient.post", new_callable=AsyncMock) as mock_post:
        import httpx

        mock_post.return_value = httpx.Response(
            status_code=200,
            json={"id": "resend_test_12345"},
            request=httpx.Request("POST", "https://api.resend.com/emails"),
        )

        with patch("app.core.config.settings.RESEND_API_KEY", "re_test_key_123"):
            res = await email_service.send_inquiry_reply_email(
                to_email="test@example.com",
                recipient_name="Test Traveler",
                draft_text="Your customized itinerary is ready.",
                route_title="Annapurna Base Camp",
            )
            assert res["status"] == "sent"
            assert res["id"] == "resend_test_12345"
            assert mock_post.called
            call_kwargs = mock_post.call_args.kwargs
            assert "resend.com" in mock_post.call_args.args[0]
            assert call_kwargs["json"]["to"] == ["test@example.com"]
            assert "Annapurna Base Camp" in call_kwargs["json"]["subject"]


@pytest.mark.asyncio
async def test_whatsapp_service_direct_messaging():
    """Verify direct WhatsApp messaging constructs valid wa.me link to business number."""
    res = await whatsapp_service.send_inquiry_reply_whatsapp(
        phone_number="+977 9815238021",
        recipient_name="Traveler",
        message_text="Hello from Trekking Adventure Nepal",
    )
    assert res["status"] == "sent"
    assert "wa.me/9779815238021" in res["url"]
    assert "Trekking%20Adventure%20Nepal" in res["url"]


@pytest.mark.asyncio
async def test_send_approved_draft_triggers_delivery(
    client: AsyncClient,
    auth_headers: dict[str, str],
    email_inquiry: Inquiry,
    approved_draft: AIDraft,
):
    """End-to-end test of Phase 3 dispatch: approved draft triggers email and transitions status."""
    with patch(
        "app.services.email_service.send_inquiry_reply_email",
        new_callable=AsyncMock,
    ) as mock_send_email:
        mock_send_email.return_value = {"id": "email_sent_999", "status": "sent"}

        resp = await client.post(
            f"/api/admin/inquiries/{email_inquiry.id}/draft/{approved_draft.id}/send",
            headers=auth_headers,
        )

        assert resp.status_code == 200
        data = resp.json()
        assert data["status"] == "sent"
        assert data["sent_at"] is not None

        # Assert email service was invoked
        mock_send_email.assert_called_once()
        call_kwargs = mock_send_email.call_args.kwargs
        assert call_kwargs["to_email"] == "elena@example.com"
        assert "certified guides" in call_kwargs["draft_text"]


@pytest.mark.asyncio
async def test_unapproved_draft_strictly_forbidden_from_sending(
    client: AsyncClient,
    auth_headers: dict[str, str],
    email_inquiry: Inquiry,
    db_session: AsyncSession,
):
    """Critical HITL Security Rule: Unapproved draft MUST return 403 and never trigger delivery."""
    unapproved_draft = AIDraft(
        inquiry_id=email_inquiry.id,
        generated_text="Unapproved AI text that must not be sent.",
        model_used="gemini-2.5-flash",
        status=DraftStatus.pending,
    )
    db_session.add(unapproved_draft)
    await db_session.commit()
    await db_session.refresh(unapproved_draft)

    with patch(
        "app.services.email_service.send_inquiry_reply_email",
        new_callable=AsyncMock,
    ) as mock_send_email:
        resp = await client.post(
            f"/api/admin/inquiries/{email_inquiry.id}/draft/{unapproved_draft.id}/send",
            headers=auth_headers,
        )

        assert resp.status_code == 403
        assert "must be explicitly approved" in resp.json()["detail"]
        mock_send_email.assert_not_called()
