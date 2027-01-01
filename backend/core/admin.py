from django.contrib import admin
from django.utils import timezone


class BaseAdmin(admin.ModelAdmin):
    @admin.action(description="Logical Delete")
    def logical_delete(self, request, queryset):
        now = timezone.now()
        queryset.update(
            deleted_at=now,
            updated_at=now,
            is_deleted=True,
            is_active=False,
        )

    @admin.action(description="Logical Restore")
    def logical_restore(self, request, queryset):
        now = timezone.now()
        queryset.update(
            restored_at=now,
            updated_at=now,
            is_deleted=False,
            is_active=True,
        )

    @admin.action(description="Deactivate")
    def deactivate(self, request, queryset):
        queryset.update(is_active=False, updated_at=timezone.now())

    @admin.action(description="Activate")
    def activate(self, request, queryset):
        queryset.update(is_active=True, updated_at=timezone.now())

    readonly_fields = [
        "created_at",
        "deleted_at",
        "restored_at",
        "updated_at",
        "is_deleted",
        "is_active",
    ]

    actions = ["logical_delete", "logical_restore", "deactivate", "activate"]


class BaseTabularInline(admin.TabularInline):
    readonly_fields = [
        "created_at",
        "deleted_at",
        "restored_at",
        "updated_at",
        "is_deleted",
        "is_active",
    ]
    
    def get_extra(self, request, obj=None, **kwargs):
        if obj:
            return 0
        return 1
