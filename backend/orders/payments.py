from abc import ABC, abstractmethod
from dataclasses import dataclass
from uuid import uuid4
from django.conf import settings
from django.utils.module_loading import import_string


@dataclass(frozen=True)
class PaymentResult:
    success: bool
    transaction_code: str
    provider: str
    message: str = ""


class BasePaymentGateway(ABC):
    provider_name: str = "base"

    @abstractmethod
    def charge(self, order, **kwargs) -> PaymentResult:
        """Process payment for an unpaid order and return a PaymentResult."""


class MockPaymentGateway(BasePaymentGateway):
    provider_name = "mock"

    def charge(self, order, **kwargs) -> PaymentResult:
        transaction_code = f"MOCK-{order.pk}-{uuid4().hex[:10].upper()}"
        return PaymentResult(
            success=True,
            transaction_code=transaction_code,
            provider=self.provider_name,
            message="Payment approved.",
        )


def get_payment_gateway() -> BasePaymentGateway:
    gateway_path = getattr(
        settings,
        "PAYMENT_GATEWAY",
        "orders.payments.MockPaymentGateway",
    )
    gateway_cls = import_string(gateway_path)
    return gateway_cls()
