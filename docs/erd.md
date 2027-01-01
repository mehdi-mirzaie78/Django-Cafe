# Entity Relationship Diagram

Generated from the current Django models across `accounts`, `actions`, `core`, `home`, `orders`, and `products`.

> **Shared fields (`core.BaseModel`):** Every model below except `USER` inherits `created_at`, `updated_at`, `deleted_at`, `restored_at`, `is_deleted`, and `is_active`. `CAFE` and `CONTACT` also inherit `core.SingletonModel` (`pk = 1`).

```mermaid
erDiagram
    USER {
        bigint id PK
        string phone UK "unique login identifier"
        string email UK
        string first_name
        string last_name
        string image
        string gender "male | female | other | not_specified"
        bool is_active
        bool is_admin
        bool is_staff
        bool is_superuser
    }

    ADDRESS {
        bigint id PK
        bigint user_id FK
        string city
        text detail
        string zip_code
    }

    CAFE {
        bigint id PK "singleton"
        string title
        string motto "nullable"
        text about "nullable"
        string logo
        string icon
        string video
    }

    CONTACT {
        bigint id PK "singleton"
        bigint cafe_id FK "1:1 unique"
        string email "nullable"
        string phone "nullable"
        string instagram "nullable"
        string telegram "nullable"
        string whatsapp "nullable"
        string facebook "nullable"
    }

    CATEGORY {
        bigint id PK
        bigint parent_category_id FK "nullable self-ref"
        bool is_parent
        string name
        string slug UK
        text description "nullable"
        string image
    }

    PRODUCT {
        bigint id PK
        string name
        string slug UK
        text description "nullable"
        decimal unit_price
        int discount "0-70"
        decimal price "computed on save"
        int stock
        int refill_quantity
        decimal rating "0-5"
    }

    MEDIA {
        bigint id PK
        bigint product_id FK
        string file_type "image | video"
        string file
    }

    LIKE {
        bigint id PK
        bigint user_id FK "unique with product_id"
        bigint product_id FK "unique with user_id"
    }

    REVIEW {
        bigint id PK
        bigint user_id FK "unique with product_id"
        bigint product_id FK "unique with user_id"
        int score "0-5"
        text comment "nullable"
        bool is_approved
    }

    TABLE {
        bigint id PK
        string name
        int capacity
        bool is_available
    }

    RESERVATION {
        bigint id PK
        bigint user_id FK
        bigint table_id FK
        datetime reservation_datetime "nullable"
    }

    STATUS {
        bigint id PK
        string name
        text description "nullable"
    }

    CART {
        uuid id PK
    }

    CART_ITEM {
        bigint id PK
        uuid cart_id FK "unique with product_id"
        bigint product_id FK "unique with cart_id"
        int quantity
    }

    ORDER {
        bigint id PK
        bigint user_id FK
        bigint table_id FK "nullable"
        bigint status_id FK "nullable"
        bool is_paid
        int discount
        text address "nullable"
        string phone "nullable"
        text note "nullable"
        string transaction_code
        string order_type "delivery | takeaway | dinein"
    }

    ORDER_ITEM {
        bigint id PK
        bigint order_id FK
        bigint product_id FK
        int quantity
        decimal unit_price
        decimal total_price
    }

    COUPON {
        bigint id PK
        bigint order_id FK "nullable 1:1 unique"
        int discount "5-70"
        string code
        datetime expiration_date
    }

    DELIVERY {
        bigint id PK
        bigint order_id FK "1:1 unique"
        bigint courier_id FK "references USER"
        bool is_delivered
        datetime departure_time "auto_now_add"
        datetime arrival_time "nullable"
    }

    USER ||--o{ ADDRESS : "has"
    CAFE ||--|| CONTACT : "has"

    CATEGORY |o--o{ CATEGORY : "parent of"
    CATEGORY }o--o{ PRODUCT : "categorizes"
    PRODUCT ||--o{ MEDIA : "has"

    USER ||--o{ LIKE : "creates"
    PRODUCT ||--o{ LIKE : "receives"
    USER ||--o{ REVIEW : "writes"
    PRODUCT ||--o{ REVIEW : "receives"

    USER ||--o{ RESERVATION : "books"
    TABLE ||--o{ RESERVATION : "reserved in"

    CART ||--o{ CART_ITEM : "contains"
    PRODUCT ||--o{ CART_ITEM : "added to"

    USER ||--o{ ORDER : "places"
    TABLE |o--o{ ORDER : "assigned to"
    STATUS |o--o{ ORDER : "tracks"
    ORDER ||--o{ ORDER_ITEM : "contains"
    PRODUCT ||--o{ ORDER_ITEM : "ordered as"
    ORDER |o--o| COUPON : "applies"
    ORDER ||--o| DELIVERY : "fulfilled by"
    USER ||--o{ DELIVERY : "delivers as courier"
```
