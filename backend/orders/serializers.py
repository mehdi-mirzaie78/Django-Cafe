from typing import List
from django.db import transaction
from rest_framework import serializers
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import extend_schema_field
from accounts.models import Address, User
from core.validators import phone_regex_validator
from products.models import Product
from .models import Cart, CartItem, Order, OrderItem, Status, Table
from .payments import get_payment_gateway


class SimpleProductSerializer(serializers.ModelSerializer):
    medias = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = ["id", "slug", "name", "price", "medias"]

    @extend_schema_field(List[OpenApiTypes.URI])
    def get_medias(self, obj: Product):
        return [media.file.url for media in obj.medias.all()]


class CartItemSerializer(serializers.ModelSerializer):
    product = SimpleProductSerializer(read_only=True)
    total_price = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = ["id", "product", "quantity", "total_price"]

    @extend_schema_field(OpenApiTypes.DECIMAL)
    def get_total_price(self, obj: CartItem):
        return obj.quantity * obj.product.price


class CartSerializer(serializers.ModelSerializer):
    id = serializers.UUIDField(read_only=True)
    items = CartItemSerializer(read_only=True, many=True)
    total_price = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = ["id", "items", "total_price"]

    @extend_schema_field(OpenApiTypes.DECIMAL)
    def get_total_price(self, obj: Cart):
        return sum([item.product.price * item.quantity for item in obj.items.all()])


class AddCartItemSerializer(serializers.ModelSerializer):
    product_id = serializers.IntegerField()

    class Meta:
        model = CartItem
        fields = ["id", "product_id", "quantity"]

    def validate_product_id(self, value):
        if not Product.objects.filter(pk=value).exists():
            raise serializers.ValidationError("No product with the given ID was found.")
        return value

    def validate(self, data):
        product = Product.objects.get(pk=data["product_id"])
        existing_item = CartItem.objects.filter(
            cart_id=self.context["cart_id"], product_id=data["product_id"]
        ).first()
        requested_quantity = data["quantity"] + (
            existing_item.quantity if existing_item else 0
        )
        if product.stock < requested_quantity:
            raise serializers.ValidationError(
                f"Product {product.name}'s stock: {product.stock} is less than {requested_quantity}"
            )
        return data

    def save(self, **kwargs):
        cart_id = self.context["cart_id"]
        product_id = self.validated_data["product_id"]
        quantity = self.validated_data["quantity"]

        queryset = CartItem.objects.filter(cart_id=cart_id, product_id=product_id)
        # if the cart item exists we update the quantity of it
        if queryset.exists():
            cart_item = queryset.get()
            cart_item.quantity += quantity
            cart_item.save()
            self.instance = cart_item
        # if there is no cart item for an specific cart and specific product so we need to create it
        else:
            self.instance = CartItem.objects.create(
                cart_id=cart_id, **self.validated_data
            )

        return self.instance


class UpdateCartItemSerializer(serializers.ModelSerializer):

    class Meta:
        model = CartItem
        fields = ["quantity"]

    def validate(self, data):
        product = self.instance.product
        if product.stock < data["quantity"]:
            raise serializers.ValidationError(
                f"Quantity is more than {product.name}'s stock"
            )
        return data


class TableSerializer(serializers.ModelSerializer):
    class Meta:
        model = Table
        fields = ["id", "name", "capacity", "is_available"]


class OrderItemSerializer(serializers.ModelSerializer):
    product = SimpleProductSerializer(read_only=True)

    class Meta:
        model = OrderItem
        fields = ["id", "quantity", "unit_price", "total_price", "product"]


class OrderSerializer(serializers.ModelSerializer):
    order_items = OrderItemSerializer(read_only=True, many=True)
    user = serializers.StringRelatedField()
    status = serializers.StringRelatedField()
    table = serializers.StringRelatedField()

    class Meta:
        model = Order
        fields = [
            "id",
            "user",
            "created_at",
            "status",
            "order_items",
            "discount",
            "total_price",
            "is_paid",
            "order_type",
            "table",
            "phone",
            "address",
            "note",
            "transaction_code",
        ]


class CreateOrderSerializer(serializers.Serializer):
    cart_id = serializers.UUIDField(write_only=True)
    order_type = serializers.ChoiceField(choices=Order.OrderType.choices)
    table_id = serializers.IntegerField(required=False, allow_null=True)
    address_id = serializers.IntegerField(
        required=False, allow_null=True, write_only=True
    )
    phone = serializers.CharField(
        max_length=13,
        required=False,
        allow_blank=True,
        allow_null=True,
    )
    address = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    note = serializers.CharField(
        required=False, allow_blank=True, allow_null=True, max_length=500
    )

    def validate_cart_id(self, cart_id):
        if not Cart.objects.filter(pk=cart_id).exists():
            raise serializers.ValidationError("No cart with the given ID was found.")
        if CartItem.objects.filter(cart_id=cart_id).count() == 0:
            raise serializers.ValidationError("The cart is empty.")
        return cart_id

    def validate_table_id(self, table_id):
        if table_id is not None and not Table.objects.filter(
            pk=table_id, is_available=True
        ).exists():
            raise serializers.ValidationError(
                "No available table with the given ID was found."
            )
        return table_id

    def validate_address_id(self, address_id):
        if address_id is None:
            return None
        user_id = self.context.get("user_id")
        if not Address.objects.filter(
            pk=address_id,
            user_id=user_id,
            is_deleted=False,
            is_active=True,
        ).exists():
            raise serializers.ValidationError(
                "No saved address with the given ID was found."
            )
        return address_id

    def validate_phone(self, value):
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            return None
        phone_regex_validator(cleaned)
        return cleaned

    def validate(self, attrs):
        order_type = attrs.get("order_type")

        if order_type == Order.OrderType.DINEIN:
            if not attrs.get("table_id"):
                raise serializers.ValidationError(
                    {"table_id": "A table is required for dine-in orders."}
                )
            attrs["address_id"] = None
            attrs["address"] = None
        else:
            attrs["table_id"] = None

        if order_type == Order.OrderType.DELIVERY:
            has_address_id = attrs.get("address_id") is not None
            has_address_text = bool((attrs.get("address") or "").strip())
            if not has_address_id and not has_address_text:
                raise serializers.ValidationError(
                    {"address_id": "Please select or add a delivery address."}
                )
        else:
            attrs["address_id"] = None
            attrs["address"] = None

        return attrs

    def save(self, **kwargs):
        with transaction.atomic():
            user_id = self.context["user_id"]
            user = User.objects.only("id", "phone").get(pk=user_id)
            cart_id = self.validated_data["cart_id"]
            order_type = self.validated_data["order_type"]
            table_id = self.validated_data.get("table_id")
            phone = self.validated_data.get("phone") or user.phone
            note = (self.validated_data.get("note") or "").strip() or None

            address = (self.validated_data.get("address") or "").strip() or None
            address_id = self.validated_data.get("address_id")
            if address_id is not None:
                saved_address = Address.objects.get(
                    pk=address_id,
                    user_id=user_id,
                    is_deleted=False,
                    is_active=True,
                )
                address = (
                    f"{saved_address.city}, {saved_address.detail} "
                    f"(ZIP: {saved_address.zip_code})"
                )

            order = Order(
                user_id=user_id,
                order_type=order_type,
                table_id=table_id,
                status=Status.get_default(Status.PENDING),
                phone=phone,
                address=address,
                note=note,
            )
            cart_items = CartItem.objects.select_related("product").filter(
                cart_id=cart_id
            )

            order_items = [
                OrderItem(
                    order=order,
                    product=item.product,
                    quantity=item.quantity,
                    unit_price=item.product.price,
                    total_price=item.total_price,
                )
                for item in cart_items
            ]

            order.save()
            OrderItem.objects.bulk_create(order_items)
            Cart.objects.filter(pk=cart_id).delete()
            return order


class OrderPaymentSerializer(serializers.ModelSerializer):
    payment_method = serializers.CharField(
        write_only=True, required=False, default="mock"
    )

    class Meta:
        model = Order
        fields = ["id", "payment_method", "transaction_code"]
        read_only_fields = ["id", "transaction_code"]

    def validate(self, data):
        if self.instance.is_paid:
            raise serializers.ValidationError("This order is already paid.")
        if self.instance.is_deleted:
            raise serializers.ValidationError("This order has been cancelled.")
        if not self.instance.order_items.exists():
            raise serializers.ValidationError("Cannot pay for an empty order.")
        return data

    def save(self, **kwargs):
        with transaction.atomic():
            order: Order = self.instance
            gateway = get_payment_gateway()
            result = gateway.charge(
                order,
                payment_method=self.validated_data.get("payment_method", "mock"),
            )
            if not result.success:
                raise serializers.ValidationError(
                    {"detail": result.message or "Payment was declined."}
                )

            products_to_update = {}
            for item in order.order_items.select_related("product").all():
                if item.quantity > item.product.stock:
                    products_to_update[item.product.id] = {
                        "stock": 0,
                        "refill_quantity": item.product.refill_quantity
                        + (item.quantity - item.product.stock),
                    }
                else:
                    products_to_update[item.product.id] = {
                        "stock": item.product.stock - item.quantity,
                        "refill_quantity": item.product.refill_quantity,
                    }

            if products_to_update:
                Product.objects.bulk_update(
                    [
                        Product(pk=product_id, **data)
                        for product_id, data in products_to_update.items()
                    ],
                    fields=["stock", "refill_quantity"],
                )

            order.is_paid = True
            order.transaction_code = result.transaction_code
            order.status = Status.get_default(Status.PROCESSING)
            order.save()
            return order
