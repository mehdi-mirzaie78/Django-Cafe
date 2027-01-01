from datetime import timedelta
from io import BytesIO
from pathlib import Path
import shutil

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone
from PIL import Image, ImageDraw, ImageFont
import requests

from accounts.models import Address
from actions.models import Like, Review
from core.seed_catalog import (
    CAFE_DATA,
    CATEGORIES,
    CONTACT_DATA,
    COUPONS,
    DEMO_USERS,
    PRODUCTS,
    SAMPLE_LIKES,
    SAMPLE_ORDERS,
    SAMPLE_REVIEWS,
    STATUSES,
    TABLES,
)
from home.models import Cafe, Contact
from orders.models import Cart, Coupon, Order, OrderItem, Status, Table
from products.models import Category, Media, Product

User = get_user_model()

IMAGE_SIZE = (900, 675)
REQUEST_HEADERS = {"User-Agent": "CuppaCloudSeeder/1.0"}


class Command(BaseCommand):
    help = "Idempotently seed Cuppa Cloud with realistic demo users, catalog, media, and sample orders."

    def add_arguments(self, parser):
        parser.add_argument(
            "--reset",
            action="store_true",
            help="Clear existing demo catalog, orders, and non-superuser demo users before seeding.",
        )
        parser.add_argument(
            "--offline",
            action="store_true",
            help="Skip downloading remote photos/video and generate local Pillow placeholder images instead.",
        )
        parser.add_argument(
            "--refresh-media",
            action="store_true",
            help="Re-download or regenerate media files even if they already exist locally.",
        )
        parser.add_argument(
            "--password",
            default="DemoPass123!",
            help="Password for seeded demo users (default: DemoPass123!).",
        )

    def handle(self, *args, **options):
        self.offline = options["offline"]
        self.refresh_media = options["refresh_media"]
        self.demo_password = options["password"]
        self.media_root = Path(settings.MEDIA_ROOT)
        self.media_root.mkdir(parents=True, exist_ok=True)
        (self.media_root / "seed").mkdir(parents=True, exist_ok=True)
        self.downloaded_count = 0
        self.fallback_count = 0

        if options["reset"]:
            self._reset_demo_data()

        self._ensure_default_avatar()
        logo_rel, icon_rel = self._ensure_cafe_branding()
        video_rel = self._ensure_cafe_video()

        with transaction.atomic():
            cafe = self._seed_cafe_and_contact(logo_rel, icon_rel, video_rel)
            users_by_phone = self._seed_users_and_addresses()
            tables_by_name = self._seed_tables()
            statuses_by_name = self._seed_statuses()
            categories_by_slug = self._seed_categories()
            products_by_slug = self._seed_products(categories_by_slug)
            self._seed_coupons()
            self._seed_sample_orders(
                users_by_phone, tables_by_name, statuses_by_name, products_by_slug
            )
            self._seed_likes_and_reviews(users_by_phone, products_by_slug)

        self._print_summary(cafe, users_by_phone, categories_by_slug, products_by_slug)

    def _reset_demo_data(self):
        self.stdout.write(self.style.WARNING("Resetting existing demo data..."))
        OrderItem.objects.all().delete()
        Order.objects.all().delete()
        Cart.objects.all().delete()
        Coupon.objects.all().delete()
        Like.objects.all().delete()
        Review.objects.all().delete()
        Media.objects.all().delete()
        Product.objects.all().delete()
        Category.objects.all().delete()
        Table.objects.all().delete()
        Address.objects.all().delete()
        demo_phones = [u["phone"] for u in DEMO_USERS]
        User.objects.filter(phone__in=demo_phones, is_superuser=False).delete()

    def _ensure_default_avatar(self):
        target = self.media_root / "default.png"
        if target.exists() and not self.refresh_media:
            return
        self._generate_placeholder_image(
            target,
            title="CC",
            subtitle="Member",
            accent=(74, 85, 104),
            size=(300, 300),
            fmt="PNG",
        )

    def _ensure_cafe_branding(self):
        frontend_logo = (
            Path(settings.BASE_DIR).parent / "frontend" / "src" / "assets" / "logo.webp"
        )
        logo_rel = "seed/logo.webp"
        icon_rel = "seed/icon.webp"
        logo_dest = self.media_root / logo_rel
        icon_dest = self.media_root / icon_rel

        if frontend_logo.exists():
            if self.refresh_media or not logo_dest.exists():
                shutil.copyfile(frontend_logo, logo_dest)
            if self.refresh_media or not icon_dest.exists():
                shutil.copyfile(frontend_logo, icon_dest)
            return logo_rel, icon_rel

        logo_rel = "seed/logo.png"
        icon_rel = "seed/icon.png"
        if self.refresh_media or not (self.media_root / logo_rel).exists():
            self._generate_placeholder_image(
                self.media_root / logo_rel,
                title="Cuppa Cloud",
                subtitle="Specialty Cafe",
                accent=(92, 58, 33),
                size=(512, 512),
                fmt="PNG",
            )
        if self.refresh_media or not (self.media_root / icon_rel).exists():
            shutil.copyfile(self.media_root / logo_rel, self.media_root / icon_rel)
        return logo_rel, icon_rel

    def _ensure_cafe_video(self):
        rel_path = CAFE_DATA["video_filename"]
        dest = self.media_root / rel_path
        if dest.exists() and dest.stat().st_size > 1024 and not self.refresh_media:
            return rel_path

        if not self.offline:
            for url in CAFE_DATA["video_urls"]:
                try:
                    resp = requests.get(
                        url, headers=REQUEST_HEADERS, timeout=25, stream=True
                    )
                    content_type = resp.headers.get("Content-Type", "")
                    if resp.status_code == 200 and (
                        "video" in content_type or "octet-stream" in content_type
                    ):
                        with open(dest, "wb") as fh:
                            for chunk in resp.iter_content(chunk_size=65536):
                                if chunk:
                                    fh.write(chunk)
                        if dest.stat().st_size > 1024:
                            self.downloaded_count += 1
                            return rel_path
                except requests.RequestException:
                    continue

        return rel_path

    def _ensure_image(
        self, rel_path: str, url: str, title: str, accent=(92, 58, 33)
    ) -> str:
        dest = self.media_root / rel_path
        if dest.exists() and dest.stat().st_size > 512 and not self.refresh_media:
            return rel_path

        if not self.offline and url:
            try:
                resp = requests.get(url, headers=REQUEST_HEADERS, timeout=20)
                if resp.status_code == 200:
                    img = Image.open(BytesIO(resp.content)).convert("RGB")
                    img = self._center_crop_resize(img, IMAGE_SIZE)
                    img.save(dest, format="JPEG", quality=85, optimize=True)
                    self.downloaded_count += 1
                    return rel_path
            except Exception:
                pass

        self._generate_placeholder_image(
            dest, title=title, subtitle="Cuppa Cloud", accent=accent
        )
        self.fallback_count += 1
        return rel_path

    @staticmethod
    def _center_crop_resize(img: Image.Image, target_size: tuple[int, int]) -> Image.Image:
        target_w, target_h = target_size
        target_ratio = target_w / target_h
        src_w, src_h = img.size
        src_ratio = src_w / src_h

        if src_ratio > target_ratio:
            new_w = int(src_h * target_ratio)
            left = (src_w - new_w) // 2
            img = img.crop((left, 0, left + new_w, src_h))
        else:
            new_h = int(src_w / target_ratio)
            top = (src_h - new_h) // 2
            img = img.crop((0, top, src_w, top + new_h))

        return img.resize(target_size, Image.Resampling.LANCZOS)

    @staticmethod
    def _generate_placeholder_image(
        dest: Path,
        title: str,
        subtitle: str,
        accent: tuple[int, int, int],
        size: tuple[int, int] = IMAGE_SIZE,
        fmt: str = "JPEG",
    ):
        width, height = size
        img = Image.new("RGB", size, accent)
        draw = ImageDraw.Draw(img)

        # Subtle vertical gradient
        for y in range(height):
            factor = 0.72 + 0.28 * (y / max(height - 1, 1))
            row_color = tuple(min(255, int(c * factor)) for c in accent)
            draw.line([(0, y), (width, y)], fill=row_color)

        # Decorative border
        margin = max(16, width // 30)
        draw.rectangle(
            [margin, margin, width - margin, height - margin],
            outline=(245, 236, 224),
            width=3,
        )

        font_large = ImageFont.load_default(size=max(28, width // 18))
        font_small = ImageFont.load_default(size=max(16, width // 34))

        draw.text(
            (width / 2, height * 0.44),
            title,
            fill=(255, 250, 244),
            font=font_large,
            anchor="mm",
        )
        draw.text(
            (width / 2, height * 0.58),
            subtitle,
            fill=(235, 222, 206),
            font=font_small,
            anchor="mm",
        )
        img.save(dest, format=fmt)

    def _seed_cafe_and_contact(self, logo_rel: str, icon_rel: str, video_rel: str):
        cafe = Cafe.load()
        cafe.title = CAFE_DATA["title"]
        cafe.motto = CAFE_DATA["motto"]
        cafe.about = CAFE_DATA["about"]
        cafe.logo = logo_rel
        cafe.icon = icon_rel
        cafe.video = video_rel
        cafe.save()

        contact = Contact.load()
        contact.cafe = cafe
        for field, value in CONTACT_DATA.items():
            setattr(contact, field, value)
        contact.save()
        return cafe

    def _seed_users_and_addresses(self):
        users_by_phone = {}
        for item in DEMO_USERS:
            user, created = User.objects.get_or_create(
                phone=item["phone"],
                defaults={
                    "email": item["email"],
                    "first_name": item["first_name"],
                    "last_name": item["last_name"],
                    "gender": item["gender"],
                    "is_staff": item["is_staff"],
                    "is_admin": item["is_admin"],
                    "is_active": True,
                },
            )
            if created:
                user.set_password(self.demo_password)
                user.save()
            users_by_phone[user.phone] = user

            for addr in item["addresses"]:
                Address.objects.get_or_create(
                    user=user,
                    city=addr["city"],
                    detail=addr["detail"],
                    zip_code=addr["zip_code"],
                    defaults={"is_deleted": False, "is_active": True},
                )
        return users_by_phone

    def _seed_tables(self):
        tables_by_name = {}
        for item in TABLES:
            table, _ = Table.objects.update_or_create(
                name=item["name"],
                defaults={
                    "capacity": item["capacity"],
                    "is_available": item["is_available"],
                    "is_deleted": False,
                    "is_active": True,
                },
            )
            tables_by_name[table.name] = table
        return tables_by_name

    def _seed_statuses(self):
        statuses_by_name = {}
        for name, description in STATUSES:
            status_obj, _ = Status.objects.update_or_create(
                name=name,
                defaults={
                    "description": description,
                    "is_deleted": False,
                    "is_active": True,
                },
            )
            statuses_by_name[name] = status_obj
        return statuses_by_name

    def _seed_categories(self):
        categories_by_slug = {}
        for item in CATEGORIES:
            image_rel = self._ensure_image(
                item["image_filename"],
                item["image_url"],
                title=item["name"],
                accent=item["accent_color"],
            )
            category, _ = Category.objects.update_or_create(
                slug=item["slug"],
                defaults={
                    "name": item["name"],
                    "description": item["description"],
                    "is_parent": item["is_parent"],
                    "image": image_rel,
                    "is_deleted": False,
                    "is_active": True,
                },
            )
            categories_by_slug[category.slug] = category
        return categories_by_slug

    def _seed_products(self, categories_by_slug):
        accent_by_cat = {c["slug"]: c["accent_color"] for c in CATEGORIES}
        products_by_slug = {}

        for item in PRODUCTS:
            primary_cat = item["categories"][0]
            accent = accent_by_cat.get(primary_cat, (92, 58, 33))
            product, _ = Product.objects.update_or_create(
                slug=item["slug"],
                defaults={
                    "name": item["name"],
                    "description": item["description"],
                    "unit_price": item["unit_price"],
                    "discount": item["discount"],
                    "stock": item["stock"],
                    "rating": item["rating"],
                    "is_deleted": False,
                    "is_active": True,
                },
            )
            product.categories.set(
                [categories_by_slug[slug] for slug in item["categories"]]
            )

            expected_files = []
            for filename, url in item["media"]:
                image_rel = self._ensure_image(
                    filename, url, title=item["name"], accent=accent
                )
                expected_files.append(image_rel)
                Media.objects.update_or_create(
                    product=product,
                    file=image_rel,
                    defaults={
                        "file_type": Media.MediaTypeChoices.IMAGE,
                        "is_deleted": False,
                        "is_active": True,
                    },
                )

            # Remove stale media entries no longer in seed catalog for this product
            product.medias.exclude(file__in=expected_files).delete()
            products_by_slug[product.slug] = product

        return products_by_slug

    def _seed_coupons(self):
        now = timezone.now()
        for item in COUPONS:
            Coupon.objects.update_or_create(
                code=item["code"],
                defaults={
                    "discount": item["discount"],
                    "expiration_date": now + timedelta(days=item["valid_days"]),
                    "is_deleted": False,
                    "is_active": True,
                },
            )

    def _seed_sample_orders(
        self, users_by_phone, tables_by_name, statuses_by_name, products_by_slug
    ):
        for item in SAMPLE_ORDERS:
            if Order.objects.filter(transaction_code=item["transaction_code"]).exists():
                continue

            user = users_by_phone[item["user_phone"]]
            table = (
                tables_by_name.get(item["table_name"])
                if item.get("table_name")
                else None
            )
            address_snapshot = None
            if item["order_type"] == Order.OrderType.DELIVERY:
                first_addr = user.addresses.filter(
                    is_deleted=False, is_active=True
                ).first()
                if first_addr:
                    address_snapshot = (
                        f"{first_addr.city}, {first_addr.detail} "
                        f"(ZIP: {first_addr.zip_code})"
                    )

            order = Order.objects.create(
                user=user,
                table=table,
                status=statuses_by_name[item["status"]],
                is_paid=item["is_paid"],
                discount=item["discount"],
                phone=user.phone,
                address=address_snapshot,
                note=item.get("note"),
                transaction_code=item["transaction_code"],
                order_type=item["order_type"],
            )
            OrderItem.objects.bulk_create(
                [
                    OrderItem(
                        order=order,
                        product=products_by_slug[prod_slug],
                        quantity=qty,
                        unit_price=products_by_slug[prod_slug].price,
                        total_price=products_by_slug[prod_slug].price * qty,
                    )
                    for prod_slug, qty in item["items"]
                ]
            )

    def _seed_likes_and_reviews(self, users_by_phone, products_by_slug):
        for phone, prod_slug in SAMPLE_LIKES:
            Like.objects.get_or_create(
                user=users_by_phone[phone],
                product=products_by_slug[prod_slug],
            )
        for phone, prod_slug, score, comment in SAMPLE_REVIEWS:
            Review.objects.update_or_create(
                user=users_by_phone[phone],
                product=products_by_slug[prod_slug],
                defaults={"score": score, "comment": comment, "is_approved": True},
            )

    def _print_summary(self, cafe, users_by_phone, categories_by_slug, products_by_slug):
        self.stdout.write(self.style.SUCCESS("\nCuppa Cloud demo data seeded successfully!"))
        self.stdout.write(
            f"  Cafe: {cafe.title} | Categories: {len(categories_by_slug)} | "
            f"Products: {len(products_by_slug)} | Media items: {Media.objects.count()}"
        )
        self.stdout.write(
            f"  Demo Users: {len(users_by_phone)} | Addresses: {Address.objects.count()} | "
            f"Tables: {Table.objects.count()} | Sample Orders: {Order.objects.count()}"
        )
        self.stdout.write(
            f"  Media fetched online: {self.downloaded_count} | "
            f"Generated placeholders: {self.fallback_count}"
        )
        self.stdout.write(f"\n  Demo accounts (password: {self.demo_password}):")
        for u in DEMO_USERS:
            role = "staff" if u["is_staff"] else "customer"
            self.stdout.write(f"    - [{role}] {u['phone']} / {u['email']}")
