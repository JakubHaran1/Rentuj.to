from datetime import date
import hashlib
from urllib.parse import urlparse

from django.contrib.auth.tokens import default_token_generator
from django.core import mail
from django.test import TestCase, override_settings
from django.urls import reverse
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode
from rest_framework.test import APIClient

from common import (
    activation_token_generator,
    user_password_reset_token_generator,
)
from apps.rentals.models import BuildingType, Listing
from .models import User

from .tasks import test_task

from io import BytesIO
from tempfile import TemporaryDirectory
from django.core.files.uploadedfile import SimpleUploadedFile

from PIL import Image
from .models import UserImg


class BasicTest(TestCase):
    def test_backend_working(self):
        self.assertEqual(1+1, 2)

    def test_celery_working(self):
        result = test_task()
        self.assertEqual(result, "Celery is working!")


@override_settings(
    EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend",
    FRONTEND_URL="http://frontend.test",
)
class ActivationViewTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="resend@example.com",
            password="Old-Password!4829",
            name="resend",
            second_name="Test",
            birth_date=date(2000, 1, 1),
            is_active=True,
        )

    def test_activation_endpoint_returns_rendered_response(self):
        user = User.objects.create_user(
            email="activation@example.com",
            password="test-password",
            name="Activation",
            second_name="Test",
            birth_date=date(2000, 1, 1),
        )

        uidb64 = urlsafe_base64_encode(force_bytes(user.pk))
        token = activation_token_generator.make_token(user)

        response = self.client.post(
            reverse(
                "activate-account",
                kwargs={"uidb64": uidb64, "token": token},
            )
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            {"detail": "Account successfully activated."},
        )
        user.refresh_from_db()
        self.assertTrue(user.is_active)

    def test_resending_verification_email(self):
        uidb64 = urlsafe_base64_encode(force_bytes(self.user.pk))
        response = self.client.post(
            reverse(
                "resend-verification-link",
                kwargs={"uidb64": uidb64},
            )
        )
        self.assertEqual(response.status_code, 200)

    def test_sending_verification_email_after_email_address_change(self):
        client = APIClient()
        client.force_authenticate(user=self.user)

        response = client.patch(
            reverse("user-detail", kwargs={"pk": self.user.pk}),
            {"email": "activation2@example.com"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.user.refresh_from_db()
        self.assertEqual(self.user.new_email, "activation2@example.com")
        self.assertEqual(len(mail.outbox), 1)
        message = mail.outbox[0]
        self.assertIn("http://frontend.test/change-email/", message.body)
        self.assertIn("Verify your new email address",
                      message.alternatives[0][0])
        self.assertEqual(message.to[0], "activation2@example.com")

    def test_change_email_link_updates_email_after_verification(self):
        client = APIClient()
        client.force_authenticate(user=self.user)
        new_email = "changed@example.com"

        update_response = client.patch(
            reverse("user-detail", kwargs={"pk": self.user.pk}),
            {"email": new_email},
            format="json",
        )

        self.assertEqual(update_response.status_code, 200)
        self.user.refresh_from_db()
        self.assertEqual(self.user.email, "resend@example.com")
        self.assertEqual(self.user.new_email, new_email)
        self.assertEqual(len(mail.outbox), 1)
        self.assertIn("http://frontend.test/change-email/", mail.outbox[0].body)
        self.assertEqual(mail.outbox[0].to, [new_email])

        link = next(
            part
            for part in mail.outbox[0].body.split()
            if part.startswith("http://frontend.test/change-email/")
        )
        uidb64, token = urlparse(link).path.rstrip("/").rsplit("/", 2)[-2:]
        response = self.client.post(
            reverse(
                "change-email",
                kwargs={"uidb64": uidb64, "token": token},
            )
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            {"detail": "Email address successfully changed."},
        )
        self.user.refresh_from_db()
        self.assertEqual(self.user.email, new_email)
        self.assertIsNone(self.user.new_email)

    def test_change_email_rejects_invalid_token(self):
        self.user.new_email = "changed@example.com"
        self.user.save(update_fields=["new_email"])
        uidb64 = urlsafe_base64_encode(force_bytes(self.user.pk))
        invalid_token = activation_token_generator.make_token(self.user)

        response = self.client.post(
            reverse(
                "change-email",
                kwargs={"uidb64": uidb64, "token": invalid_token},
            )
        )

        self.assertEqual(response.status_code, 400)
        self.user.refresh_from_db()
        self.assertEqual(self.user.email, "resend@example.com")

    def test_resend_change_email_link_sends_to_pending_email(self):
        self.user.new_email = "pending@example.com"
        self.user.save(update_fields=["new_email"])
        uidb64 = urlsafe_base64_encode(force_bytes(self.user.pk))

        response = self.client.post(
            reverse(
                "change-email-resend",
                kwargs={"uidb64": uidb64},
            )
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(mail.outbox), 1)
        self.assertEqual(mail.outbox[0].to, ["pending@example.com"])
        self.assertIn("http://frontend.test/change-email/", mail.outbox[0].body)

    def test_get_user(self):
        client = APIClient()
        client.force_authenticate(user=self.user)
        response = client.get(
            reverse("me")
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["listings"], [])

    def test_get_user_includes_only_own_listing_ids(self):
        other_user = User.objects.create_user(
            email="other@example.com",
            password="test-password",
            name="Other",
            second_name="User",
            birth_date=date(2000, 1, 1),
        )

        def create_listing(owner, is_active=True):
            return Listing.objects.create(
                owner=owner,
                city="Warsaw",
                street="Street",
                square_meters=40,
                building_type=BuildingType.APARTMENT_BUILDING,
                price=1000,
                is_active=is_active,
            )

        active = create_listing(self.user)
        inactive = create_listing(self.user, is_active=False)
        create_listing(other_user)
        client = APIClient()
        client.force_authenticate(user=self.user)

        response = client.get(reverse("me"))

        self.assertEqual(response.status_code, 200)
        self.assertCountEqual(response.json()["listings"], [
                              active.pk, inactive.pk])

    @override_settings(MEDIA_ROOT="/tmp/test-media")
    def test_img_upload_with_correct_dimensions_when_old_img_doesnt_exsist(self):
        img = BytesIO()
        Image.new("RGB", (300, 300), color="pink").save(img, format="PNG")

        uploaded_img = SimpleUploadedFile(
            "avatar.png", img.getvalue(), content_type="image/png")

        client = APIClient()
        client.force_authenticate(user=self.user)
        with TemporaryDirectory() as media_root:
            with override_settings(MEDIA_ROOT=media_root):
                response = client.patch(
                    reverse("user-detail", kwargs={"pk": self.user.pk}), {"avatar": uploaded_img}, format="multipart")
                self.user.refresh_from_db()
                self.assertEqual(response.status_code, 200)
                user_img = UserImg.objects.filter(
                    user=self.user).order_by("-id").first()

                self.assertTrue(user_img.img.name.endswith(".webp"))
                self.assertTrue(user_img.img.storage.exists(user_img.img.name))

    @override_settings(MEDIA_ROOT="/tmp/test-media")
    def test_img_upload_with_correct_dimensions_when_old_img_exsist(self):
        img_old = BytesIO()
        Image.new("RGB", (300, 300), "yellow").save(img_old, "png")
        uploaded_old = SimpleUploadedFile(
            "avatar.png", img_old.getvalue(), content_type="image/png")

        img_new = BytesIO()
        Image.new("RGB", (300, 300), "blue").save(img_new, "png")
        uploaded_new = SimpleUploadedFile(
            "avatar.png", img_new.getvalue(), content_type="image/png")

        client = APIClient()
        client.force_authenticate(user=self.user)

        with TemporaryDirectory() as media_root:
            with override_settings(MEDIA_ROOT=media_root):
                response = client.patch(
                    reverse("user-detail", kwargs={"pk": self.user.pk}), {"avatar": uploaded_old}, format="multipart")

                self.user.refresh_from_db()
                self.assertEqual(response.status_code, 200)
                user_img = UserImg.objects.filter(
                    user=self.user).order_by("-id").first()

                self.assertTrue(user_img.img.name.endswith(".webp"))
                self.assertTrue(
                    user_img.img.storage.exists(user_img.img.name))

                user_img.img.open("rb")
                hash_value_old = hashlib.sha256(
                    user_img.img.read()).hexdigest()
                user_img.img.close()

                response = client.patch(
                    reverse("user-detail", kwargs={"pk": self.user.id}), {"avatar": uploaded_new}, format="multipart")

                self.user.refresh_from_db()
                self.assertEqual(response.status_code, 200)
                user_img = UserImg.objects.filter(
                    user=self.user).order_by("-id").first()

                self.assertTrue(user_img.img.name.endswith(".webp"))
                self.assertTrue(
                    user_img.img.storage.exists(user_img.img.name))

                user_img.img.open("rb")
                hash_value_new = hashlib.sha256(
                    user_img.img.read()).hexdigest()
                user_img.img.close()

                self.assertNotEqual(hash_value_new, hash_value_old)


@override_settings(
    EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend",
    FRONTEND_URL="http://frontend.test",
)
class PasswordResetViewTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="reset@example.com",
            password="Old-Password!4829",
            name="Reset",
            second_name="Test",
            birth_date=date(2000, 1, 1),
            is_active=True,
        )

    def test_forgot_password_sends_frontend_reset_link(self):
        response = self.client.post(
            reverse("forget-password"),
            {"email": self.user.email},
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(mail.outbox), 1)
        message = mail.outbox[0]
        self.assertIn("http://frontend.test/password-reset/", message.body)
        self.assertIn("Reset your password", message.alternatives[0][0])

    def test_reset_page_changes_password_after_confirmation(self):
        uidb64 = urlsafe_base64_encode(force_bytes(self.user.pk))
        token = user_password_reset_token_generator.make_token(self.user)
        reset_url = reverse(
            "password-reset",
            kwargs={"uidb64": uidb64, "token": token},
        )

        response = self.client.post(
            reset_url,
            {
                "password": "A-different-very-strong-Password-52!",
                "confirm": "A-different-very-strong-Password-52!",
            },
        )

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Your password has been changed")
        self.user.refresh_from_db()
        login_url = reverse(
            "token_obtain_pair",
        )
        response = self.client.post(
            login_url,
            {
                "email": self.user.email,
                "password": "A-different-very-strong-Password-52!"
            },
        )

        self.assertEqual(response.status_code, 200)

    def test_reset_page_rejects_mismatched_passwords(self):
        uidb64 = urlsafe_base64_encode(force_bytes(self.user.pk))
        token = user_password_reset_token_generator.make_token(self.user)
        reset_url = reverse(
            "password-reset",
            kwargs={"uidb64": uidb64, "token": token},
        )

        response = self.client.post(
            reset_url,
            {
                "password": "A-different-very-strong-Password-52!",
                "confirm": "Another-different-password-52!",
            },
        )

        self.assertEqual(response.status_code, 404)

        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password("Old-Password!4829"))

    def test_forgot_password_does_not_disclose_unknown_email(self):
        response = self.client.post(
            reverse("forget-password"),
            {"email": "unknown@example.com"},
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)

        self.assertEqual(len(mail.outbox), 0)
